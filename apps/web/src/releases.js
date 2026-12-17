const units = ["B", "KB", "MB", "GB"];

export function formatFileSize(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value < 0) return "";
  let size = value;
  let index = 0;
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }
  const digits = size >= 10 || index === 0 ? 0 : 1;
  return `${size.toFixed(digits)} ${units[index]}`;
}

/** Group GitHub-style release assets the way the download page shows them. */
export function classifyReleaseAssets(assets) {
  const grouped = { windows: [], mac: [], linux: [] };
  for (const asset of assets || []) {
    const filename = String(asset?.name || "");
    const lower = filename.toLowerCase();
    if (!filename || lower.endsWith(".blockmap") || lower.endsWith(".yml") || lower.endsWith(".yaml")) continue;
    const item = {
      filename,
      size: formatFileSize(asset.size),
      downloadUrl: asset.browser_download_url || "",
    };
    if (lower.endsWith(".exe")) {
      const portable = lower.includes("portable");
      grouped.windows.push({
        ...item,
        name: portable ? "Windows Portable (.exe)" : "Windows Installer (.exe)",
        type: "exe",
        description: portable ? "No installation needed (.exe)" : "Recommended (.exe)",
      });
    } else if (lower.endsWith(".dmg")) {
      grouped.mac.push({ ...item, name: "macOS Disk Image", type: "dmg", description: "Recommended (.dmg)" });
    } else if (lower.endsWith(".zip")) {
      grouped.mac.push({ ...item, name: "macOS ZIP Archive", type: "zip", description: "Alternative format (.zip)" });
    } else if (lower.endsWith(".appimage")) {
      grouped.linux.push({ ...item, name: "Linux AppImage", type: "appimage", description: "Works on most Linux distros" });
    } else if (lower.endsWith(".deb")) {
      grouped.linux.push({ ...item, name: "Debian/Ubuntu Package", type: "deb", description: "For .deb systems" });
    } else if (lower.endsWith(".rpm")) {
      grouped.linux.push({ ...item, name: "Fedora/RHEL Package", type: "rpm", description: "For .rpm systems" });
    }
  }
  const byName = (left, right) => left.name.localeCompare(right.name);
  grouped.windows.sort(byName);
  grouped.mac.sort(byName);
  grouped.linux.sort(byName);
  return grouped;
}

export function detectOS(userAgent) {
  const agent = String(userAgent || "");
  if (/Windows/i.test(agent)) return "windows";
  if (/Mac OS|Macintosh/i.test(agent)) return "mac";
  if (/Linux|X11|Android/i.test(agent)) return "linux";
  return "windows";
}
