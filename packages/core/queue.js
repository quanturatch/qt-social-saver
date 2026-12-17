export function latestJobsByItem(jobs) {
  const map = new Map();
  for (const job of jobs) {
    if (!job?.itemId) continue;
    const previous = map.get(job.itemId);
    if (!previous || (job.addedAt ?? 0) >= (previous.addedAt ?? 0)) map.set(job.itemId, job);
  }
  return map;
}

/** Items the Download button should count and retry. Completed and in-flight items are excluded. */
export function idsToDownload(selectedIds, jobs) {
  const latest = latestJobsByItem(jobs);
  const ids = selectedIds instanceof Set ? [...selectedIds] : [...selectedIds];
  return ids.filter((id) => {
    const job = latest.get(id);
    if (!job) return true;
    if (job.status === "completed" || job.status === "running" || job.status === "queued") return false;
    return true;
  });
}

export function sortJobs(jobs, key, direction = "asc") {
  const multiplier = direction === "desc" ? -1 : 1;
  const rank = { running: 0, queued: 1, error: 2, cancelled: 3, completed: 4 };
  return [...jobs].sort((a, b) => {
    let delta = 0;
    if (key === "status") delta = (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
    else if (key === "progress") delta = (a.percent || 0) - (b.percent || 0);
    else if (key === "title") delta = String(a.title || "").localeCompare(String(b.title || ""));
    else if (key === "added") delta = (a.addedAt || 0) - (b.addedAt || 0);
    else delta = (a.index || 0) - (b.index || 0);
    if (delta === 0) delta = String(a.itemId || a.id || "").localeCompare(String(b.itemId || b.id || ""));
    return delta * multiplier;
  });
}

export function compareVersions(left, right) {
  const parse = (value) => String(value || "").split(/[^0-9]+/).filter(Boolean).map((part) => Number(part));
  const a = parse(left);
  const b = parse(right);
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    const delta = (a[index] || 0) - (b[index] || 0);
    if (delta) return delta < 0 ? -1 : 1;
  }
  return 0;
}

export function formatCommandFailure(command, code, stderr, stdout) {
  const detail = String(stderr || stdout || "").trim();
  if (!detail) return `${command} failed with exit code ${code}. The command returned no output.`;
  return `${command} failed with exit code ${code}.\n${detail}`;
}

export function ytdlpAssetName(platform) {
  if (platform === "win32") return "yt-dlp.exe";
  if (platform === "darwin") return "yt-dlp_macos";
  return "yt-dlp_linux";
}

export function pickReleaseAsset(assets, preferredName) {
  const list = Array.isArray(assets) ? assets : [];
  const exact = list.find((asset) => asset?.name === preferredName);
  if (exact?.browser_download_url) return exact;
  const names = list.map((asset) => asset?.name).filter(Boolean);
  throw new Error(
    `This release has no ${preferredName} download. Assets: ${names.join(", ") || "none"}.`,
  );
}
