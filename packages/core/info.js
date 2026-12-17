export function prepareMediaUrl(input) {
  const url = String(input ?? "").trim();
  if (!/^https?:\/\//i.test(url)) {
    throw new Error("Enter a full URL that starts with http:// or https://.");
  }
  return url;
}

export function extractJson(stdout) {
  const text = String(stdout ?? "");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new Error("Engine did not return a JSON record.");
  }
  const value = JSON.parse(text.slice(start, end + 1));
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Engine JSON is not a media record.");
  }
  return value;
}

function basenameOf(value) {
  return String(value).split(/[\\/]/).pop();
}

export function entryUrl(entry, parent = {}) {
  if (!entry || typeof entry !== "object") return null;
  for (const key of ["webpage_url", "original_url", "url"]) {
    const value = entry[key];
    if (typeof value === "string" && /^https?:\/\//i.test(value)) return value;
  }
  const id = entry.id || (typeof entry.url === "string" ? entry.url : "");
  const extractor = String(entry.ie_key || entry.extractor || parent.extractor || parent.ie_key || "").toLowerCase();
  if (!id) return null;
  if (extractor.includes("youtube")) return `https://www.youtube.com/watch?v=${id}`;
  if (extractor.includes("vimeo")) return `https://vimeo.com/${id}`;
  if (extractor.includes("soundcloud") && typeof entry.url === "string" && entry.url.startsWith("http")) return entry.url;
  return null;
}

export function normalizeFormat(format) {
  if (!format || typeof format !== "object") return null;
  if (format.format_id == null || format.format_id === "") return null;
  const note = String(format.format_note || "");
  const label = String(format.format || "");
  const language = typeof format.language === "string" ? format.language : "";
  return {
    id: String(format.format_id),
    ext: format.ext || "",
    resolution: format.resolution || (format.height ? `${format.height}p` : format.vcodec === "none" ? "audio" : ""),
    height: Number.isFinite(format.height) ? format.height : null,
    fps: Number.isFinite(format.fps) ? format.fps : null,
    vcodec: format.vcodec || "none",
    acodec: format.acodec || "none",
    language,
    note,
    premium: /premium/i.test(note) || /premium/i.test(label),
    filesize: format.filesize || format.filesize_approx || null,
    tbr: format.tbr || null,
    label,
  };
}

export function normalizeChapters(chapters) {
  if (!Array.isArray(chapters)) return [];
  return chapters
    .map((chapter, index) => {
      if (!chapter || typeof chapter !== "object") return null;
      const start = Number(chapter.start_time);
      const end = Number(chapter.end_time);
      if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;
      return {
        index,
        title: chapter.title || `Chapter ${index + 1}`,
        start,
        end,
      };
    })
    .filter(Boolean);
}

function videoRecord(data) {
  const formats = Array.isArray(data.formats) ? data.formats.map(normalizeFormat).filter(Boolean) : [];
  return {
    ok: true,
    kind: "video",
    id: String(data.id || ""),
    title: data.title || data.id || "Untitled",
    url: data.webpage_url || data.original_url || data.url || "",
    extractor: data.extractor || data.ie_key || "",
    duration: Number.isFinite(data.duration) ? data.duration : null,
    thumbnail: typeof data.thumbnail === "string" ? data.thumbnail : "",
    formats,
    chapters: normalizeChapters(data.chapters),
    languages: [...new Set(formats.map((format) => format.language).filter(Boolean))],
  };
}

export function normalizeProbe(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { ok: false, error: "Engine returned a response that is not a media record." };
  }
  const entries = Array.isArray(data.entries) ? data.entries : null;
  const isPlaylist = entries !== null || data._type === "playlist" || data._type === "multi_video";
  if (isPlaylist) {
    const items = (entries || [])
      .map((entry, index) => {
        if (!entry || typeof entry !== "object") return null;
        const url = entryUrl(entry, data);
        return {
          itemId: String(entry.id || url || index),
          index,
          title: entry.title || entry.id || `Item ${index + 1}`,
          url,
          duration: Number.isFinite(entry.duration) ? entry.duration : null,
          thumbnail: typeof entry.thumbnail === "string" ? entry.thumbnail : "",
        };
      })
      .filter(Boolean);
    if (!items.length) {
      return { ok: false, error: "The playlist response did not include any entries." };
    }
    const missing = items.filter((item) => !item.url).length;
    return {
      ok: true,
      kind: "playlist",
      id: String(data.id || ""),
      title: data.title || "Playlist",
      extractor: data.extractor || data.ie_key || "",
      url: data.webpage_url || data.original_url || "",
      items,
      missingUrls: missing,
    };
  }
  return videoRecord(data);
}

export function describeProbeFailure({ code, stdout, stderr }) {
  const err = String(stderr || "").trim();
  const out = String(stdout || "").trim();
  if (err) return err;
  if (!out) return `yt-dlp exited with code ${code ?? "unknown"} and returned no media information.`;
  return `Could not read media information from yt-dlp (exit ${code ?? "?"}).\n${out.slice(0, 1200)}`;
}

export function interpretProbe({ code, stdout, stderr }) {
  let data = null;
  let parseError = "";
  try {
    data = extractJson(stdout);
  } catch (error) {
    parseError = error.message;
  }
  if (!data) {
    const reason = describeProbeFailure({ code, stdout, stderr });
    return { ok: false, error: reason || parseError };
  }
  const normalized = normalizeProbe(data);
  if (!normalized.ok) {
    const extra = String(stderr || "").trim();
    return { ...normalized, error: extra ? `${normalized.error}\n${extra}` : normalized.error };
  }
  const warning = String(stderr || "").trim();
  return { ...normalized, warning: warning || null, exitCode: code ?? 0 };
}

export function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  const digits = size >= 10 || index === 0 ? 0 : 1;
  return `${size.toFixed(digits)} ${units[index]}`;
}

export function formatDuration(seconds) {
  const total = Math.round(Number(seconds));
  if (!Number.isFinite(total) || total < 0) return "";
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  if (hours) return `${hours}:${pad(minutes)}:${pad(secs)}`;
  return `${minutes}:${pad(secs)}`;
}

export { basenameOf };
