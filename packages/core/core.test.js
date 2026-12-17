import assert from "node:assert/strict";
import test from "node:test";
import {
  applyProgress,
  buildDownloadArgs,
  buildFormatSelector,
  buildProbeArgs,
  compareVersions,
  consumeStream,
  describeProbeFailure,
  formatCommandFailure,
  idsToDownload,
  interpretProbe,
  latestJobsByItem,
  normalizeProbe,
  parseProgressLine,
  pickReleaseAsset,
  prepareMediaUrl,
  sanitizeSettings,
  sortJobs,
  ytdlpAssetName,
} from "./index.js";

const radio = "https://www.youtube.com/watch?v=Bb-wSBR5Zx0&list=RDBb-wSBR5Zx0&start_radio=1";

test("radio and mix URLs are passed through unchanged", () => {
  assert.equal(prepareMediaUrl(`  ${radio}  `), radio);
  const args = buildProbeArgs(radio, sanitizeSettings(), { flat: true });
  assert.equal(args.at(-1), radio);
  assert.equal(args.includes("--no-playlist"), false);
  assert.ok(args.includes("--flat-playlist"));
});

test("probe failure surfaces the engine message instead of a generic type error", () => {
  const error = describeProbeFailure({
    code: 1,
    stdout: "",
    stderr: "ERROR: [youtube] M9JO9Hyrzi4: Sign in to confirm you’re not a bot.",
  });
  assert.match(error, /Sign in to confirm/);
  assert.equal(error.includes("Invalid data type"), false);
  const parsed = interpretProbe({
    code: 1,
    stdout: "WARNING: something\n",
    stderr: "ERROR: [youtube] abc: Sign in to confirm you’re not a bot.",
  });
  assert.equal(parsed.ok, false);
  assert.match(parsed.error, /Sign in to confirm/);
});

test("flat playlist entries keep a real URL and every format id is kept", () => {
  const result = normalizeProbe({
    _type: "playlist",
    id: "PL1",
    title: "Channel videos",
    extractor: "youtube",
    entries: [
      { id: "aaaaaaaaaaa", title: "One", duration: 10 },
      "skip-me",
      { id: "bbbbbbbbbbb", title: "Two", url: "https://www.youtube.com/watch?v=bbbbbbbbbbb" },
    ],
  });
  assert.equal(result.ok, true);
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].url, "https://www.youtube.com/watch?v=aaaaaaaaaaa");
});

test("single video lists every format, language, premium flag, and chapters", () => {
  const result = interpretProbe({
    code: 0,
    stderr: "",
    stdout: JSON.stringify({
      id: "M9JO9Hyrzi4",
      title: "Multi audio",
      webpage_url: "https://www.youtube.com/watch?v=M9JO9Hyrzi4",
      extractor: "youtube",
      duration: 120,
      formats: [
        { format_id: "140", ext: "m4a", vcodec: "none", acodec: "mp4a", language: "en", format_note: "medium" },
        { format_id: "140-pt", ext: "m4a", vcodec: "none", acodec: "mp4a", language: "pt", format_note: "medium" },
        { format_id: "399", ext: "mp4", height: 1080, vcodec: "av01", acodec: "none", format_note: "Premium" },
        { format_id: "18", ext: "mp4", height: 360, vcodec: "avc1", acodec: "mp4a", language: "en" },
      ],
      chapters: [
        { title: "Intro", start_time: 0, end_time: 15 },
        { title: "Song", start_time: 15, end_time: 90 },
      ],
    }),
  });
  assert.equal(result.ok, true);
  assert.deepEqual(result.formats.map((format) => format.id), ["140", "140-pt", "399", "18"]);
  assert.deepEqual(result.languages.sort(), ["en", "pt"]);
  assert.equal(result.formats.find((format) => format.id === "399").premium, true);
  assert.equal(result.chapters.length, 2);
});

test("carriage-return progress updates move the percent", () => {
  const chunk = "[download]   1.0% of 10.00MiB at  1.00MiB/s ETA 00:09\r[download]  55.5% of 10.00MiB at  2.00MiB/s ETA 00:02\r";
  const { lines, buffer } = consumeStream("", chunk);
  assert.equal(lines.length, 2);
  assert.equal(buffer, "");
  const last = parseProgressLine(lines[1]);
  assert.equal(last.percent, 55.5);
  assert.equal(last.speed, "2.00MiB/s");
  const job = applyProgress({ percent: 0 }, last);
  assert.equal(job.percent, 55.5);
});

test("download button counts the failed remainder, not a collapsed counter", () => {
  const selected = Array.from({ length: 70 }, (_, index) => `v${index}`);
  const jobs = selected.map((itemId, index) => ({
    id: `job-${index}`,
    itemId,
    addedAt: index,
    status: index < 40 ? "completed" : "error",
    error: index < 40 ? "" : "ERROR: [youtube] Sign in to confirm you’re not a bot.",
  }));
  const retry = idsToDownload(selected, jobs);
  assert.equal(retry.length, 30);
  assert.equal(retry[0], "v40");
  assert.equal(latestJobsByItem(jobs).size, 70);
  const running = [{ id: "1", itemId: "v40", addedAt: 1, status: "running" }];
  assert.equal(idsToDownload(["v40", "v41"], running).join(), "v41");
});

test("jobs sort by status and progress", () => {
  const jobs = [
    { id: "a", title: "B", status: "completed", percent: 100, addedAt: 1 },
    { id: "b", title: "A", status: "error", percent: 10, addedAt: 2 },
    { id: "c", title: "C", status: "running", percent: 40, addedAt: 3 },
  ];
  assert.deepEqual(sortJobs(jobs, "status").map((job) => job.id), ["c", "b", "a"]);
  assert.deepEqual(sortJobs(jobs, "progress", "desc").map((job) => job.id), ["a", "c", "b"]);
});

test("download args include chapters, language, sponsorblock, ffmpeg, and aria2", () => {
  const settings = sanitizeSettings({
    videoDir: "/videos",
    ffmpegPath: "/usr/bin/ffmpeg",
    aria2Enabled: true,
    aria2Path: "/usr/bin/aria2c",
    aria2Connections: 8,
    sponsorblockEnabled: true,
    sponsorblockCategories: ["sponsor", "intro"],
    cookiesFile: "/tmp/cookies.txt",
  });
  const args = buildDownloadArgs({
    url: "https://www.youtube.com/watch?v=M9JO9Hyrzi4",
    mode: "video+audio",
    audioLanguage: "pt",
    chapters: { mode: "sections", items: [{ start: 0, end: 15 }, { start: 15, end: 40 }] },
  }, settings);
  assert.ok(args.includes("--ffmpeg-location"));
  assert.ok(args.includes("/usr/bin/ffmpeg"));
  assert.ok(args.includes("--sponsorblock-remove"));
  assert.ok(args.includes("sponsor,intro"));
  assert.ok(args.includes("--downloader"));
  assert.ok(args.includes("aria2c:-x 8 -k 1M"));
  assert.equal(buildFormatSelector({ mode: "video+audio", audioLanguage: "pt" }).includes("language^=pt"), true);
  assert.equal(args.filter((arg) => arg === "--download-sections").length, 2);
  assert.ok(args.includes("*0-15"));
  assert.equal(args.at(-1), "https://www.youtube.com/watch?v=M9JO9Hyrzi4");
  const muted = buildDownloadArgs({ url: "https://example.com/v", mode: "video" }, settings);
  assert.ok(muted.includes("bv*"));
});

test("engine failures keep the real exit output", () => {
  const message = formatCommandFailure("yt-dlp --version", 1, "", "");
  assert.match(message, /exit code 1/);
  assert.equal(/unknown error/i.test(message), false);
  const detailed = formatCommandFailure("yt-dlp -U", 1, "Permission denied", "");
  assert.match(detailed, /Permission denied/);
  assert.equal(ytdlpAssetName("linux"), "yt-dlp_linux");
  assert.equal(ytdlpAssetName("darwin"), "yt-dlp_macos");
  assert.throws(
    () => pickReleaseAsset([{ name: "yt-dlp.exe" }], "yt-dlp_linux"),
    /no yt-dlp_linux/,
  );
  assert.equal(compareVersions("2025.12.08", "2026.03.17"), -1);
});

test("settings clamp concurrency and cooldown", () => {
  const settings = sanitizeSettings({ maxConcurrent: 0, cooldownSeconds: 32.2, aria2Connections: 99 });
  assert.equal(settings.maxConcurrent, 1);
  assert.equal(settings.cooldownSeconds, 32);
  assert.equal(settings.aria2Connections, 16);
});
