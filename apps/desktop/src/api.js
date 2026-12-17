import {
  formatCommandFailure,
  prepareMediaUrl,
  sanitizeSettings,
} from "@core";

const memory = { jobs: [], settings: null };
const listeners = new Set();

function emit(job) {
  const copy = { ...job, log: [...(job.log || [])] };
  const index = memory.jobs.findIndex((item) => item.id === copy.id);
  if (index === -1) memory.jobs.unshift(copy);
  else memory.jobs[index] = copy;
  for (const listener of listeners) listener(copy);
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function videoProbe(url) {
  return {
    ok: true,
    kind: "video",
    id: "M9JO9Hyrzi4",
    title: "Multi-language sample",
    url,
    extractor: "youtube",
    duration: 212,
    thumbnail: "",
    languages: ["en", "pt"],
    chapters: [
      { index: 0, title: "Intro", start: 0, end: 18 },
      { index: 1, title: "Main", start: 18, end: 150 },
      { index: 2, title: "Credits", start: 150, end: 212 },
    ],
    formats: [
      { id: "140", ext: "m4a", resolution: "audio", language: "en", note: "medium", premium: false, vcodec: "none", acodec: "mp4a", filesize: 3200000, label: "140" },
      { id: "140-pt", ext: "m4a", resolution: "audio", language: "pt", note: "medium", premium: false, vcodec: "none", acodec: "mp4a", filesize: 3100000, label: "140-pt" },
      { id: "399", ext: "mp4", resolution: "1080p", language: "", note: "Premium", premium: true, vcodec: "av01", acodec: "none", filesize: 80000000, label: "399" },
      { id: "18", ext: "mp4", resolution: "360p", language: "en", note: "", premium: false, vcodec: "avc1", acodec: "mp4a", filesize: 9000000, label: "18" },
    ],
  };
}

function playlistProbe(url) {
  const radio = /list=RD|start_radio/.test(url);
  return {
    ok: true,
    kind: "playlist",
    id: radio ? "RD-sample" : "PL-sample",
    title: radio ? "Radio mix" : "Channel videos",
    url,
    extractor: "youtube",
    items: Array.from({ length: 12 }, (_, index) => ({
      itemId: `track-${index + 1}`,
      index,
      title: `Track ${index + 1}`,
      url: `https://www.youtube.com/watch?v=sample${index + 1}`,
      duration: 90 + index,
    })),
  };
}

async function simulate(job) {
  const fail = /Track (9|10|11|12)/.test(job.title || "");
  for (const percent of [12, 38, 64, 100]) {
    await wait(30);
    const current = memory.jobs.find((item) => item.id === job.id);
    if (current?.status === "cancelled") return;
    if (fail && percent >= 64) {
      emit({
        ...job,
        status: "error",
        percent: 38,
        error: `ERROR: [youtube] ${job.itemId}: Sign in to confirm you’re not a bot. Use --cookies-from-browser or --cookies.`,
      });
      return;
    }
    emit({ ...job, status: "running", percent, speed: "2.4MiB/s", eta: "00:02" });
    job.percent = percent;
  }
  emit({ ...job, status: "completed", percent: 100, speed: "", eta: "", file: `/tmp/${job.title || "file"}.mp4`, error: "" });
}

function createMock() {
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem("quantura-saver-settings") || "null");
  } catch {
    stored = null;
  }
  memory.settings = sanitizeSettings(stored || {});
  return {
    async probe(raw) {
      try {
        const url = prepareMediaUrl(raw);
        await wait(40);
        if (/list=|\/videos|\/playlist|start_radio/i.test(url)) return playlistProbe(url);
        return videoProbe(url);
      } catch (error) {
        return { ok: false, error: error.message };
      }
    },
    async startDownloads(specs) {
      const created = [];
      for (const spec of specs) {
        const job = {
          id: crypto.randomUUID(),
          status: "queued",
          percent: 0,
          addedAt: Date.now(),
          log: spec.kind === "gallery" ? ["# gallery-dl started", spec.url] : [],
          error: "",
          file: "",
          speed: "",
          eta: "",
          ...spec,
        };
        created.push(job);
        emit(job);
        simulate(job);
      }
      return created;
    },
    async cancel(id) {
      const job = memory.jobs.find((item) => item.id === id);
      if (!job) return null;
      emit({ ...job, status: "cancelled" });
      return job;
    },
    async listJobs() {
      return memory.jobs;
    },
    async clearHistory() {
      memory.jobs = memory.jobs.filter((job) => job.status === "running" || job.status === "queued");
      return memory.jobs;
    },
    async getSettings() {
      return memory.settings;
    },
    async setSettings(patch) {
      memory.settings = sanitizeSettings({ ...memory.settings, ...patch });
      localStorage.setItem("quantura-saver-settings", JSON.stringify(memory.settings));
      return memory.settings;
    },
    async pickDirectory() {
      return "/home/user/Downloads/Qt Social Saver";
    },
    async showPath(target) {
      return target || "";
    },
    async engineStatus() {
      return {
        ytdlp: { ok: true, version: "2026.03.17", path: "yt-dlp", latest: "2026.03.17", updateAvailable: false },
        gallery: { ok: false, path: "gallery-dl", error: formatCommandFailure("gallery-dl --version", 1, "gallery-dl was not found on PATH. Install it with: python3 -m pip install -U gallery-dl", "") },
        ffmpeg: { ok: true, version: "ffmpeg version 7.1", path: "/usr/bin/ffmpeg" },
        aria: { ok: false, path: "aria2c", error: "aria2c was not found. Set the path in Settings or install aria2c." },
      };
    },
    async engineUpdate(request) {
      if (request?.name === "gallery") {
        return { ok: false, error: formatCommandFailure("python3 -m pip install -U gallery-dl", 1, "No module named pip", "") };
      }
      if (request?.name === "ffmpeg" || request?.name === "aria") {
        return { ok: false, error: "ffmpeg and aria2c are installed separately. Set the executable path in Settings." };
      }
      return { ok: true, version: "2026.03.18", path: "managed/yt-dlp" };
    },
    onJob(callback) {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
  };
}

let mockApi;
export function getApi() {
  if (typeof window !== "undefined" && window.savery) return window.savery;
  if (!mockApi) mockApi = createMock();
  return mockApi;
}
