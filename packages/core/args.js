function basename(value) {
  return String(value || "").split(/[\\/]/).pop().replace(/\.exe$/i, "");
}

function safeToken(value) {
  return String(value || "").replace(/[^A-Za-z0-9_-]/g, "");
}

export function buildFormatSelector(spec) {
  if (spec.formatId) return String(spec.formatId);
  if (spec.mode === "video") return "bv*";
  if (spec.mode === "audio") return "ba/b";
  const language = safeToken(spec.audioLanguage);
  if (language) return `bv*+ba[language^=${language}]/bv*+ba/b`;
  return "bv*+ba/b";
}

function commonArgs(settings) {
  const args = ["--newline", "--retries", String(settings.retries ?? 10), "--fragment-retries", String(settings.retries ?? 10)];
  if (settings.socketTimeout) args.push("--socket-timeout", String(settings.socketTimeout));
  if (settings.proxy) args.push("--proxy", settings.proxy);
  if (settings.cookiesFile) args.push("--cookies", settings.cookiesFile);
  if (settings.cookiesBrowser) args.push("--cookies-from-browser", settings.cookiesBrowser);
  if (settings.ffmpegPath) args.push("--ffmpeg-location", settings.ffmpegPath);
  if (settings.restrictFilenames) args.push("--restrict-filenames");
  if (settings.sponsorblockEnabled && settings.sponsorblockCategories?.length) {
    args.push("--sponsorblock-remove", settings.sponsorblockCategories.join(","));
  }
  if (settings.aria2Enabled) {
    const bin = settings.aria2Path || "aria2c";
    const connections = Math.min(16, Math.max(1, Number(settings.aria2Connections) || 16));
    args.push("--downloader", bin, "--downloader-args", `${basename(bin) || "aria2c"}:-x ${connections} -k 1M`);
  }
  return args;
}

export function buildProbeArgs(url, settings, { flat = false } = {}) {
  const args = ["-J", "--ignore-errors", ...commonArgs(settings)];
  args.push(flat ? "--flat-playlist" : "--no-flat-playlist");
  args.push("--no-download", url);
  return args;
}

export function buildDownloadArgs(spec, settings) {
  const directory = spec.mode === "audio" ? settings.audioDir : settings.videoDir;
  const template = spec.chapters?.mode === "split"
    ? "%(title)s - %(section_number)03d %(section_title)s.%(ext)s"
    : settings.filenameTemplate || "%(title)s.%(ext)s";
  const args = [...commonArgs(settings), "--no-mtime", "-f", buildFormatSelector(spec)];
  if (directory) args.push("-P", directory);
  args.push("-o", template);
  if (spec.mode === "audio" && !spec.formatId) {
    args.push("-x", "--audio-format", spec.audioFormat || settings.audioFormat || "mp3");
  } else if (spec.mode !== "audio" && !spec.formatId) {
    args.push("--merge-output-format", spec.videoFormat || settings.videoContainer || "mp4");
  }
  if (spec.chapters?.mode === "split") {
    args.push("--split-chapters");
  } else if (spec.chapters?.mode === "sections" && spec.chapters.items?.length) {
    for (const chapter of spec.chapters.items) {
      args.push("--download-sections", `*${chapter.start}-${chapter.end}`);
    }
  }
  args.push("--", spec.url);
  return args;
}

export function buildGalleryArgs(url, settings) {
  const args = [];
  if (settings.imageDir) args.push("-d", settings.imageDir);
  if (settings.cookiesFile) args.push("--cookies", settings.cookiesFile);
  if (settings.cookiesBrowser) args.push("--cookies-from-browser", settings.cookiesBrowser);
  if (settings.proxy) args.push("--proxy", settings.proxy);
  args.push(url);
  return args;
}
