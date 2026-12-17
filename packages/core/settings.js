export const defaultSettings = {
  theme: "dark",
  videoDir: "",
  audioDir: "",
  imageDir: "",
  filenameTemplate: "%(uploader)s - %(title)s.%(ext)s",
  maxConcurrent: 2,
  cooldownSeconds: 0,
  videoContainer: "mp4",
  audioFormat: "mp3",
  cookiesFile: "",
  cookiesBrowser: "",
  ffmpegPath: "",
  ytdlpPath: "",
  galleryDlPath: "",
  aria2Enabled: false,
  aria2Path: "",
  aria2Connections: 16,
  sponsorblockEnabled: false,
  sponsorblockCategories: ["sponsor", "intro", "outro", "selfpromo"],
  closeToTray: false,
  minimizeToTray: false,
  keepHistory: true,
  proxy: "",
  retries: 10,
  socketTimeout: 20,
  restrictFilenames: false,
};

const sponsorCategories = new Set([
  "sponsor",
  "intro",
  "outro",
  "selfpromo",
  "preview",
  "filler",
  "interaction",
  "music_offtopic",
]);

function clamp(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

export function sanitizeSettings(input = {}) {
  const source = input && typeof input === "object" ? input : {};
  const categories = Array.isArray(source.sponsorblockCategories)
    ? source.sponsorblockCategories.filter((item) => sponsorCategories.has(item))
    : defaultSettings.sponsorblockCategories;
  return {
    ...defaultSettings,
    ...source,
    theme: ["light", "dark", "system"].includes(source.theme) ? source.theme : defaultSettings.theme,
    maxConcurrent: clamp(source.maxConcurrent, 1, 8, defaultSettings.maxConcurrent),
    cooldownSeconds: clamp(source.cooldownSeconds, 0, 3600, defaultSettings.cooldownSeconds),
    aria2Connections: clamp(source.aria2Connections, 1, 16, defaultSettings.aria2Connections),
    retries: clamp(source.retries, 0, 50, defaultSettings.retries),
    socketTimeout: clamp(source.socketTimeout, 5, 300, defaultSettings.socketTimeout),
    sponsorblockCategories: categories,
    sponsorblockEnabled: Boolean(source.sponsorblockEnabled),
    aria2Enabled: Boolean(source.aria2Enabled),
    closeToTray: Boolean(source.closeToTray),
    minimizeToTray: Boolean(source.minimizeToTray),
    keepHistory: source.keepHistory !== false,
    restrictFilenames: Boolean(source.restrictFilenames),
    filenameTemplate: String(source.filenameTemplate || defaultSettings.filenameTemplate),
  };
}

export const SPONSORBLOCK_CATEGORIES = [...sponsorCategories];
