export function consumeStream(buffer, chunk) {
  const text = String(buffer ?? "") + String(chunk ?? "");
  const parts = text.split(/\r\n|\n|\r/);
  const rest = parts.pop() ?? "";
  return { lines: parts.filter((line) => line.length > 0), buffer: rest };
}

export function parseProgressLine(line) {
  const text = String(line ?? "").trim();
  if (!text) return null;
  const destination = text.match(/^\[download\] Destination:\s+(.+)$/);
  if (destination) return { type: "destination", filename: destination[1].trim() };
  const merger = text.match(/^\[(?:Merger|ExtractAudio|FixupM4a|VideoRemuxer)\]\s+(.+)$/);
  if (merger) return { type: "postprocess", message: text };
  const percent = text.match(/^\[download\]\s+(\d+(?:\.\d+)?)%/);
  if (percent) {
    const size = text.match(/of\s+~?\s*([\d.]+\s*[KMG]?i?B)/i);
    const speed = text.match(/at\s+(\S+(?:\/s)?)/i);
    const eta = text.match(/ETA\s+(\S+)/);
    let rate = speed?.[1] || null;
    if (rate && /^(unknown|na|n\/a)$/i.test(rate)) rate = null;
    return {
      type: "progress",
      percent: Math.max(0, Math.min(100, Number(percent[1]))),
      size: size?.[1]?.replace(/\s+/g, "") || null,
      speed: rate,
      eta: eta?.[1] && !/^unknown$/i.test(eta[1]) ? eta[1] : null,
    };
  }
  if (/^ERROR:/i.test(text)) return { type: "error", message: text };
  return null;
}

export function applyProgress(job, event) {
  if (!event) return job;
  if (event.type === "progress") {
    return {
      ...job,
      percent: event.percent,
      size: event.size || job.size || "",
      speed: event.speed || "",
      eta: event.eta || "",
    };
  }
  if (event.type === "destination") return { ...job, file: event.filename };
  if (event.type === "error") return { ...job, error: event.message };
  if (event.type === "postprocess") return { ...job, detail: event.message };
  return job;
}
