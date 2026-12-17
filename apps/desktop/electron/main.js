import { app, BrowserWindow, dialog, ipcMain, Menu, Tray, nativeImage, shell } from "electron";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyProgress,
  buildDownloadArgs,
  buildGalleryArgs,
  buildProbeArgs,
  compareVersions,
  consumeStream,
  formatCommandFailure,
  interpretProbe,
  parseProgressLine,
  pickReleaseAsset,
  prepareMediaUrl,
  sanitizeSettings,
  ytdlpAssetName,
} from "../../../packages/core/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jobs = new Map();
const procs = new Map();
const pending = [];
let active = 0;
let win = null;
let tray = null;
let settings = null;

function settingsFile() {
  return path.join(app.getPath("userData"), "settings.json");
}

function historyFile() {
  return path.join(app.getPath("userData"), "history.json");
}

function readSettings() {
  try {
    return sanitizeSettings(JSON.parse(fs.readFileSync(settingsFile(), "utf8")));
  } catch {
    return sanitizeSettings({});
  }
}

function getSettings() {
  if (!settings) settings = readSettings();
  const base = path.join(app.getPath("downloads"), "Qt Social Saver");
  if (!settings.videoDir) settings.videoDir = path.join(base, "Video");
  if (!settings.audioDir) settings.audioDir = path.join(base, "Audio");
  if (!settings.imageDir) settings.imageDir = path.join(base, "Images");
  return settings;
}

function writeSettings(next) {
  settings = sanitizeSettings(next);
  fs.mkdirSync(path.dirname(settingsFile()), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2));
  for (const dir of [settings.videoDir, settings.audioDir, settings.imageDir]) {
    if (dir) fs.mkdirSync(dir, { recursive: true });
  }
  return settings;
}

function loadHistory() {
  try {
    const saved = JSON.parse(fs.readFileSync(historyFile(), "utf8"));
    if (!Array.isArray(saved)) return;
    for (const job of saved) {
      if (job.status === "running" || job.status === "queued") {
        job.status = "error";
        job.error = "Stopped because the app closed before this item finished.";
      }
      jobs.set(job.id, job);
    }
  } catch {
    // First launch has no history.
  }
}

function saveHistory() {
  if (!getSettings().keepHistory) return;
  const list = [...jobs.values()].sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)).slice(0, 500);
  fs.writeFileSync(historyFile(), JSON.stringify(list));
}

function broadcast(job) {
  const payload = { ...job, log: (job.log || []).slice(-80) };
  for (const window of BrowserWindow.getAllWindows()) window.webContents.send("job", payload);
  saveHistory();
}

function resolveTool(kind) {
  const current = getSettings();
  const override = kind === "ytdlp" ? current.ytdlpPath : kind === "gallery" ? current.galleryDlPath : kind === "ffmpeg" ? current.ffmpegPath : current.aria2Path;
  if (override) return override;
  const filename = kind === "ytdlp"
    ? (process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp")
    : kind === "gallery" ? "gallery-dl" : kind === "ffmpeg" ? "ffmpeg" : "aria2c";
  const managed = path.join(app.getPath("userData"), "bin", filename);
  if (fs.existsSync(managed)) return managed;
  return filename;
}

function run(bin, args, timeoutMs = 0) {
  return new Promise((resolve) => {
    let settled = false;
    let timedOut = false;
    const finish = (value) => {
      if (!settled) {
        settled = true;
        resolve(value);
      }
    };
    const child = spawn(bin, args, { windowsHide: true });
    let stdout = "";
    let stderr = "";
    child.stdout?.on("data", (chunk) => { stdout += chunk.toString(); });
    child.stderr?.on("data", (chunk) => { stderr += chunk.toString(); });
    child.on("error", (error) => {
      const missing = error.code === "ENOENT" ? `${bin} was not found. Install it or set its path in Settings.` : error.message;
      finish({ code: 1, stdout, stderr: stderr || missing });
    });
    child.on("close", (code) => {
      finish({
        code: timedOut ? 1 : (code ?? 1),
        stdout,
        stderr: timedOut ? `${stderr}\nTimed out after ${Math.round(timeoutMs / 1000)}s waiting for ${bin}.` : stderr,
      });
    });
    if (timeoutMs) {
      setTimeout(() => {
        timedOut = true;
        child.kill("SIGKILL");
      }, timeoutMs);
    }
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function pump() {
  const max = getSettings().maxConcurrent;
  while (active < max && pending.length) {
    const id = pending.shift();
    const job = jobs.get(id);
    if (!job || job.status !== "queued") continue;
    active += 1;
    job.status = "running";
    job.updatedAt = Date.now();
    broadcast(job);
    runJob(job).finally(async () => {
      active -= 1;
      const cooldown = getSettings().cooldownSeconds;
      if (cooldown > 0 && pending.length) await delay(cooldown * 1000);
      pump();
    });
  }
}

function runJob(job) {
  return new Promise((resolve) => {
    if (job.status === "cancelled") {
      resolve();
      return;
    }
    const current = getSettings();
    const gallery = job.kind === "gallery";
    const bin = resolveTool(gallery ? "gallery" : "ytdlp");
    const args = gallery ? buildGalleryArgs(job.url, current) : buildDownloadArgs(job, current);
    const child = spawn(bin, args, { windowsHide: true });
    procs.set(job.id, child);
    let stdoutBuf = "";
    let stderrBuf = "";
    let stderr = "";
    const take = (buffer, chunk, stream) => {
      const consumed = consumeStream(buffer, chunk.toString());
      for (const line of consumed.lines) {
        if (stream === "stderr") stderr += `${line}\n`;
        const event = parseProgressLine(line);
        if (event) {
          const next = applyProgress(job, event);
          job.percent = next.percent ?? job.percent;
          job.size = next.size || job.size;
          job.speed = next.speed ?? job.speed;
          job.eta = next.eta ?? job.eta;
          job.file = next.file || job.file;
          job.detail = next.detail || job.detail;
          if (event.type === "error") job.error = event.message;
        } else if (line.trim()) {
          job.log = [...(job.log || []), line.trim()].slice(-120);
        }
        broadcast(job);
      }
      return consumed.buffer;
    };
    child.stdout?.on("data", (chunk) => { stdoutBuf = take(stdoutBuf, chunk, "stdout"); });
    child.stderr?.on("data", (chunk) => { stderrBuf = take(stderrBuf, chunk, "stderr"); });
    child.on("error", (error) => {
      if (job.status !== "cancelled") {
        job.status = "error";
        job.error = error.code === "ENOENT"
          ? `${bin} was not found. Install it or set its path in Settings.`
          : error.message;
        broadcast(job);
      }
      procs.delete(job.id);
      resolve();
    });
    child.on("close", (code) => {
      if (stdoutBuf.trim()) job.log = [...(job.log || []), stdoutBuf.trim()].slice(-120);
      if (stderrBuf.trim()) stderr += stderrBuf;
      if (job.status !== "cancelled") {
        if (code === 0) {
          job.status = "completed";
          job.percent = 100;
          job.error = "";
        } else {
          job.status = "error";
          const detail = (job.error || stderr || job.log?.at(-1) || "").trim();
          job.error = detail || `${bin} exited with code ${code} and returned no output.`;
        }
        broadcast(job);
      }
      procs.delete(job.id);
      resolve();
    });
  });
}

async function probeUrl(raw) {
  let url;
  try {
    url = prepareMediaUrl(raw);
  } catch (error) {
    return { ok: false, error: error.message };
  }
  const bin = resolveTool("ytdlp");
  const current = getSettings();
  const flat = await run(bin, buildProbeArgs(url, current, { flat: true }), 120000);
  let result = interpretProbe(flat);
  const needsFullVideo = result.ok && result.kind === "video" && result.formats.length === 0;
  if (!result.ok || needsFullVideo) {
    const full = await run(bin, buildProbeArgs(url, current, { flat: false }), 180000);
    const second = interpretProbe(full);
    if (second.ok) result = second;
    else if (!result.ok && (second.error || "").length > (result.error || "").length) result = second;
  }
  return result;
}

function enqueue(specs) {
  const created = [];
  for (const spec of specs || []) {
    let url;
    try {
      url = prepareMediaUrl(spec.url);
    } catch (error) {
      created.push({ id: crypto.randomUUID(), status: "error", error: error.message, title: spec.title || spec.url, itemId: spec.itemId });
      continue;
    }
    const job = {
      id: crypto.randomUUID(),
      status: "queued",
      percent: 0,
      addedAt: Date.now(),
      log: [],
      speed: "",
      eta: "",
      error: "",
      file: "",
      ...spec,
      url,
    };
    jobs.set(job.id, job);
    pending.push(job.id);
    broadcast(job);
    created.push(job);
  }
  pump();
  return created;
}

async function commandVersion(bin, args) {
  const result = await run(bin, args, 20000);
  if (result.code !== 0) {
    return { ok: false, path: bin, error: formatCommandFailure(`${bin} ${args.join(" ")}`, result.code, result.stderr, result.stdout) };
  }
  const line = `${result.stdout}\n${result.stderr}`.trim().split("\n").find(Boolean) || "";
  return { ok: true, path: bin, version: line };
}

async function engineStatus() {
  const [ytdlp, gallery, ffmpeg, aria] = await Promise.all([
    commandVersion(resolveTool("ytdlp"), ["--version"]),
    commandVersion(resolveTool("gallery"), ["--version"]),
    commandVersion(resolveTool("ffmpeg"), ["-version"]),
    commandVersion(resolveTool("aria2"), ["--version"]),
  ]);
  if (ytdlp.ok) {
    try {
      const response = await fetch("https://api.github.com/repos/yt-dlp/yt-dlp/releases/latest", {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "QuanturaSaver" },
      });
      if (!response.ok) ytdlp.latestError = `GitHub returned ${response.status} for yt-dlp/yt-dlp.`;
      else {
        const release = await response.json();
        ytdlp.latest = release.tag_name;
        ytdlp.updateAvailable = compareVersions(ytdlp.version, release.tag_name) < 0;
      }
    } catch (error) {
      ytdlp.latestError = error.message;
    }
  }
  return { ytdlp, gallery, ffmpeg, aria };
}

async function updateYtDlp(channel) {
  const repo = channel === "nightly" ? "yt-dlp/yt-dlp-nightly-builds" : "yt-dlp/yt-dlp";
  const response = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "QuanturaSaver" },
  });
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${repo}.`);
  const release = await response.json();
  const asset = pickReleaseAsset(release.assets, ytdlpAssetName(process.platform));
  const download = await fetch(asset.browser_download_url, { headers: { "User-Agent": "QuanturaSaver" } });
  if (!download.ok) throw new Error(`Download of ${asset.name} failed with HTTP ${download.status}.`);
  const binDir = path.join(app.getPath("userData"), "bin");
  fs.mkdirSync(binDir, { recursive: true });
  const filename = process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp";
  const destination = path.join(binDir, filename);
  fs.writeFileSync(destination, Buffer.from(await download.arrayBuffer()));
  if (process.platform !== "win32") fs.chmodSync(destination, 0o755);
  const checked = await commandVersion(destination, ["--version"]);
  return { ok: true, path: destination, version: checked.version || release.tag_name, release: release.tag_name };
}

async function updateGallery() {
  const python = process.platform === "win32" ? "python" : "python3";
  const result = await run(python, ["-m", "pip", "install", "-U", "gallery-dl"], 180000);
  if (result.code !== 0) {
    return { ok: false, error: formatCommandFailure(`${python} -m pip install -U gallery-dl`, result.code, result.stderr, result.stdout) };
  }
  return { ok: true, message: (result.stdout || "gallery-dl update finished.").trim() };
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 960,
    minHeight: 640,
    title: "Qt Social Saver",
    icon: path.join(__dirname, "../public/logo.png"),
    backgroundColor: "#0c1020",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  if (process.env.SAVERY_DEV === "1") win.loadURL("http://127.0.0.1:5174");
  else win.loadFile(path.join(__dirname, "../dist/index.html"));
  win.on("minimize", (event) => {
    if (getSettings().minimizeToTray) {
      event.preventDefault();
      win.hide();
    }
  });
  win.on("close", (event) => {
    if (!app.isQuitting && getSettings().closeToTray) {
      event.preventDefault();
      win.hide();
    }
  });
}

function showWindow() {
  if (!win) createWindow();
  win.show();
  win.focus();
}

function createTray() {
  try {
    const image = nativeImage.createFromPath(path.join(__dirname, "../public/logo.png")).resize({ width: 16, height: 16 });
    tray = new Tray(image);
    tray.setToolTip("Qt Social Saver");
    tray.setContextMenu(Menu.buildFromTemplate([
      { label: "Show Qt Social Saver", click: showWindow },
      { label: "Quit", click: () => { app.isQuitting = true; app.quit(); } },
    ]));
    tray.on("click", showWindow);
  } catch (error) {
    console.error("Tray unavailable:", error.message);
  }
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => showWindow());
  app.whenReady().then(() => {
    getSettings();
    writeSettings(settings);
    loadHistory();
    createWindow();
    createTray();
    app.on("activate", () => showWindow());
  });
}

app.on("before-quit", () => { app.isQuitting = true; });
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

ipcMain.handle("get-settings", () => getSettings());
ipcMain.handle("set-settings", (_event, value) => writeSettings({ ...getSettings(), ...value }));
ipcMain.handle("probe", (_event, url) => probeUrl(url));
ipcMain.handle("start-downloads", (_event, specs) => enqueue(specs));
ipcMain.handle("list-jobs", () => [...jobs.values()].sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)));
ipcMain.handle("cancel", (_event, id) => {
  const job = jobs.get(id);
  if (!job) return null;
  const index = pending.indexOf(id);
  if (index >= 0) pending.splice(index, 1);
  procs.get(id)?.kill("SIGTERM");
  job.status = "cancelled";
  broadcast(job);
  return job;
});
ipcMain.handle("clear-history", () => {
  for (const [id, job] of jobs) {
    if (job.status !== "running" && job.status !== "queued") jobs.delete(id);
  }
  saveHistory();
  return [...jobs.values()];
});
ipcMain.handle("pick-directory", async () => {
  const result = await dialog.showOpenDialog(win, { properties: ["openDirectory", "createDirectory"] });
  return result.canceled ? "" : result.filePaths[0];
});
ipcMain.handle("show-path", async (_event, target) => {
  if (target && fs.existsSync(target)) {
    shell.showItemInFolder(target);
    return target;
  }
  return "";
});
ipcMain.handle("engine-status", () => engineStatus());
ipcMain.handle("engine-update", async (_event, request) => {
  try {
    if (request?.name === "ytdlp") return await updateYtDlp(request.channel === "nightly" ? "nightly" : "stable");
    if (request?.name === "gallery") return await updateGallery();
    return { ok: false, error: "ffmpeg and aria2c are installed separately. Set the executable path in Settings." };
  } catch (error) {
    return { ok: false, error: error.message };
  }
});
