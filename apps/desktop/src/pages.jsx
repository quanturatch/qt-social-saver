import { useMemo, useState } from "react";
import {
  formatBytes,
  formatDuration,
  idsToDownload,
  latestJobsByItem,
  prepareMediaUrl,
  sortJobs,
  SPONSORBLOCK_CATEGORIES,
} from "@core";

function statusOf(itemId, jobs) {
  return latestJobsByItem(jobs).get(itemId);
}

export function VideoPage({ api, jobs, settings }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [probe, setProbe] = useState(null);
  const [selected, setSelected] = useState(() => new Set());
  const [mode, setMode] = useState("video+audio");
  const [formatId, setFormatId] = useState("");
  const [language, setLanguage] = useState("");
  const [chapters, setChapters] = useState(() => new Set());
  const [splitAll, setSplitAll] = useState(false);
  const [sortKey, setSortKey] = useState("index");
  const [sortDir, setSortDir] = useState("asc");

  async function search(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setProbe(null);
    const result = await api.probe(url);
    setBusy(false);
    if (!result?.ok) {
      setError(result?.error || "Search failed.");
      return;
    }
    setProbe(result);
    setSelected(new Set(result.kind === "playlist" ? result.items.filter((item) => item.url).map((item) => item.itemId) : []));
    setFormatId("");
    setChapters(new Set());
  }

  function chapterPayload() {
    if (!probe || probe.kind !== "video") return null;
    if (splitAll) return { mode: "split", items: [] };
    const items = (probe.chapters || []).filter((chapter) => chapters.has(chapter.index));
    return items.length ? { mode: "sections", items } : null;
  }

  async function download() {
    if (!probe) return;
    const base = { mode, formatId, audioLanguage: language, audioFormat: settings.audioFormat, videoFormat: settings.videoContainer, chapters: chapterPayload(), kind: "video" };
    let specs = [];
    if (probe.kind === "video") {
      const itemId = probe.id || probe.url;
      if (!idsToDownload([itemId], jobs).length) return;
      specs = [{ ...base, itemId, url: probe.url || url, title: probe.title }];
    } else {
      const wanted = new Set(idsToDownload(selected, jobs));
      specs = probe.items
        .filter((item) => wanted.has(item.itemId) && item.url)
        .map((item) => ({ ...base, itemId: item.itemId, url: item.url, title: item.title, index: item.index }));
    }
    if (!specs.length) return;
    await api.startDownloads(specs);
  }

  const count = useMemo(() => {
    if (!probe) return 0;
    if (probe.kind === "video") return idsToDownload([probe.id || probe.url], jobs).length;
    return idsToDownload(selected, jobs).length;
  }, [probe, jobs, selected]);

  const rows = useMemo(() => {
    if (probe?.kind !== "playlist") return [];
    const withStatus = probe.items.map((item) => {
      const job = statusOf(item.itemId, jobs);
      return { ...item, status: job?.status || "", percent: job?.percent || 0, error: job?.error || "" };
    });
    return sortJobs(withStatus, sortKey, sortDir);
  }, [probe, jobs, sortKey, sortDir]);

  return (
    <div>
      <h1>Video and audio</h1>
      <p className="muted">Paste a video, playlist, channel, or radio URL. YouTube mixes that include <code>list=RD</code> stay as playlists.</p>
      <form className="row" onSubmit={search}>
        <input className="url" data-testid="url-input" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" />
        <button className="primary" data-testid="search-button" disabled={busy}>{busy ? "Searching…" : "Search"}</button>
      </form>
      {error ? <p className="banner error" data-testid="probe-error">{error}</p> : null}
      {probe?.warning ? <p className="banner">{probe.warning}</p> : null}
      {probe ? (
        <div data-testid="result">
          <div className="row" style={{ marginTop: 16 }}>
            <strong>{probe.title}</strong>
            <select value={mode} onChange={(event) => setMode(event.target.value)} aria-label="Download type">
              <option value="video+audio">Video + audio</option>
              <option value="video">Video only (muted)</option>
              <option value="audio">Audio only</option>
            </select>
            {probe.kind === "video" && probe.languages?.length ? (
              <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Audio language">
                <option value="">Any language</option>
                {probe.languages.map((code) => <option key={code} value={code}>{code}</option>)}
              </select>
            ) : null}
            <button className="primary" type="button" data-testid="download-button" disabled={!count} onClick={download}>
              Download ({count})
            </button>
          </div>
          {probe.kind === "video" ? (
            <>
              <div className="card">
                <table data-testid="formats">
                  <thead>
                    <tr><th></th><th>Format</th><th>Ext</th><th>Resolution</th><th>Language</th><th>Note</th><th>Size</th></tr>
                  </thead>
                  <tbody>
                    {probe.formats.map((format) => (
                      <tr key={format.id}>
                        <td><input type="radio" name="format" checked={formatId === format.id} onChange={() => setFormatId(format.id)} aria-label={format.id} /></td>
                        <td>{format.id}</td>
                        <td>{format.ext}</td>
                        <td>{format.resolution}</td>
                        <td>{format.language || "—"}</td>
                        <td>{format.premium ? <span className="star">★ {format.note}</span> : (format.note || "—")}</td>
                        <td>{formatBytes(format.filesize)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {formatId ? <button className="ghost" type="button" onClick={() => setFormatId("")}>Use quality preset instead</button> : null}
              </div>
              {probe.chapters?.length ? (
                <div className="card">
                  <h2>Chapters</h2>
                  <label className="checks"><input type="checkbox" checked={splitAll} onChange={(event) => setSplitAll(event.target.checked)} /> Split all chapters into files</label>
                  {probe.chapters.map((chapter) => (
                    <label key={chapter.index} className="checks">
                      <input
                        type="checkbox"
                        checked={chapters.has(chapter.index)}
                        onChange={(event) => {
                          const next = new Set(chapters);
                          if (event.target.checked) next.add(chapter.index);
                          else next.delete(chapter.index);
                          setChapters(next);
                        }}
                      />
                      {chapter.title} ({formatDuration(chapter.start)}–{formatDuration(chapter.end)})
                    </label>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <div className="card">
              <div className="row">
                <button className="ghost" type="button" onClick={() => setSelected(new Set(probe.items.filter((item) => item.url).map((item) => item.itemId)))}>Select all</button>
                <button className="ghost" type="button" onClick={() => setSelected(new Set())}>Clear</button>
                <label>
                  Sort
                  <select data-testid="sort-key" value={sortKey} onChange={(event) => setSortKey(event.target.value)}>
                    <option value="index">Order</option>
                    <option value="title">Title</option>
                    <option value="status">Status</option>
                    <option value="progress">Progress</option>
                  </select>
                </label>
                <button className="ghost" type="button" onClick={() => setSortDir((dir) => (dir === "asc" ? "desc" : "asc"))}>{sortDir}</button>
              </div>
              <table data-testid="playlist">
                <thead><tr><th></th><th>Title</th><th>Time</th><th>Status</th><th>Progress</th></tr></thead>
                <tbody>
                  {rows.map((item) => (
                    <tr key={item.itemId}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.has(item.itemId)}
                          disabled={!item.url}
                          onChange={(event) => {
                            const next = new Set(selected);
                            if (event.target.checked) next.add(item.itemId);
                            else next.delete(item.itemId);
                            setSelected(next);
                          }}
                          aria-label={item.title}
                        />
                      </td>
                      <td>{item.title}{item.url ? "" : " (no URL from the engine)"}</td>
                      <td>{formatDuration(item.duration)}</td>
                      <td>{item.status || "—"}</td>
                      <td>
                        <div className="bar" data-testid="progress"><span style={{ width: `${item.percent || 0}%` }} /></div>
                        {item.error ? <div className="error" data-testid="row-error">{item.error}</div> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export function GalleryPage({ api, jobs }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const latest = jobs.find((job) => job.kind === "gallery");

  async function start(event) {
    event.preventDefault();
    setError("");
    try {
      prepareMediaUrl(url);
    } catch (reason) {
      setError(reason.message);
      return;
    }
    await api.startDownloads([{ kind: "gallery", url: url.trim(), title: url.trim(), itemId: url.trim() }]);
  }

  return (
    <div>
      <h1>Galleries</h1>
      <p className="muted">gallery-dl saves the images into the folder from Settings. Cookies from Settings are passed through.</p>
      <form className="row" onSubmit={start}>
        <input className="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" />
        <button className="primary">Download gallery</button>
      </form>
      {error ? <p className="error">{error}</p> : null}
      {latest ? (
        <div className="card">
          <strong>{latest.status}</strong>
          {latest.error ? <p className="error">{latest.error}</p> : null}
          <div className="log">{(latest.log || []).join("\n")}</div>
        </div>
      ) : null}
    </div>
  );
}

export function ActivePage({ api, jobs }) {
  const [sortKey, setSortKey] = useState("status");
  const [sortDir, setSortDir] = useState("asc");
  const visible = sortJobs(jobs.filter((job) => job.status === "running" || job.status === "queued"), sortKey, sortDir);
  return (
    <div>
      <h1>Active downloads</h1>
      <div className="row">
        <label>Sort
          <select data-testid="active-sort" value={sortKey} onChange={(event) => setSortKey(event.target.value)}>
            <option value="status">Status</option>
            <option value="progress">Progress</option>
            <option value="title">Title</option>
            <option value="added">Added</option>
          </select>
        </label>
        <button className="ghost" type="button" onClick={() => setSortDir((dir) => (dir === "asc" ? "desc" : "asc"))}>{sortDir}</button>
      </div>
      <div className="jobs">
        {visible.length === 0 ? <p className="muted">Nothing is downloading.</p> : null}
        {visible.map((job) => (
          <article key={job.id} className="job" data-testid="job-row">
            <div className="row">
              <strong>{job.title || job.url}</strong>
              <span className="muted">{job.status} {job.percent || 0}%</span>
              <button className="danger" type="button" onClick={() => api.cancel(job.id)}>Cancel</button>
            </div>
            <div className="bar"><span style={{ width: `${job.percent || 0}%` }} /></div>
            <p className="muted">{[job.speed, job.eta && `ETA ${job.eta}`, job.detail].filter(Boolean).join(" · ")}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function HistoryPage({ api, jobs }) {
  const [sortKey, setSortKey] = useState("added");
  const done = sortJobs(jobs.filter((job) => job.status !== "running" && job.status !== "queued"), sortKey, "desc");
  return (
    <div>
      <div className="row">
        <h1>History</h1>
        <button className="ghost" type="button" onClick={() => api.clearHistory()}>Clear finished</button>
        <select value={sortKey} onChange={(event) => setSortKey(event.target.value)} aria-label="Sort history">
          <option value="added">Newest</option>
          <option value="status">Status</option>
          <option value="title">Title</option>
          <option value="progress">Progress</option>
        </select>
      </div>
      <div className="jobs">
        {done.length === 0 ? <p className="muted">Finished downloads will show up here.</p> : null}
        {done.map((job) => (
          <article key={job.id} className="job">
            <strong>{job.title || job.url}</strong>
            <p className="muted">{job.status}{job.file ? ` · ${job.file}` : ""}</p>
            {job.error ? <p className="error">{job.error}</p> : null}
            {job.file ? <button className="ghost" type="button" onClick={() => api.showPath(job.file)}>Show file</button> : null}
          </article>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage({ settings, saveSettings, api }) {
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);
  function set(key, value) {
    setSaved(false);
    setDraft((current) => ({ ...current, [key]: value }));
  }
  async function browse(key) {
    const folder = await api.pickDirectory();
    if (folder) set(key, folder);
  }
  return (
    <form className="form" onSubmit={async (event) => { event.preventDefault(); await saveSettings(draft); setSaved(true); }}>
      <h1>Settings</h1>
      {["videoDir", "audioDir", "imageDir"].map((key) => (
        <label key={key}>{key === "videoDir" ? "Video folder" : key === "audioDir" ? "Audio folder" : "Image folder"}
          <span className="split">
            <input type="text" value={draft[key] || ""} onChange={(event) => set(key, event.target.value)} />
            <button className="ghost" type="button" onClick={() => browse(key)}>Browse</button>
          </span>
        </label>
      ))}
      <label>Filename template
        <input type="text" value={draft.filenameTemplate} onChange={(event) => set("filenameTemplate", event.target.value)} />
      </label>
      <div className="row">
        <label>Concurrent
          <input type="number" min="1" max="8" value={draft.maxConcurrent} onChange={(event) => set("maxConcurrent", Number(event.target.value))} />
        </label>
        <label>Cooldown seconds
          <input type="number" min="0" value={draft.cooldownSeconds} onChange={(event) => set("cooldownSeconds", Number(event.target.value))} />
        </label>
        <label>Video container
          <select value={draft.videoContainer} onChange={(event) => set("videoContainer", event.target.value)}>
            {["mp4", "mkv", "webm"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>Audio format
          <select value={draft.audioFormat} onChange={(event) => set("audioFormat", event.target.value)}>
            {["mp3", "m4a", "opus", "flac", "wav"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <label>Cookies file
        <input type="text" value={draft.cookiesFile} onChange={(event) => set("cookiesFile", event.target.value)} placeholder="/path/cookies.txt" />
      </label>
      <label>Cookies from browser
        <input type="text" value={draft.cookiesBrowser} onChange={(event) => set("cookiesBrowser", event.target.value)} placeholder="firefox or chrome" />
      </label>
      <label>ffmpeg path
        <input type="text" value={draft.ffmpegPath} onChange={(event) => set("ffmpegPath", event.target.value)} placeholder="/usr/bin/ffmpeg" />
      </label>
      <label>yt-dlp path (blank uses PATH or the managed copy)
        <input type="text" value={draft.ytdlpPath} onChange={(event) => set("ytdlpPath", event.target.value)} />
      </label>
      <label>gallery-dl path
        <input type="text" value={draft.galleryDlPath} onChange={(event) => set("galleryDlPath", event.target.value)} />
      </label>
      <label className="checks"><input type="checkbox" checked={draft.aria2Enabled} onChange={(event) => set("aria2Enabled", event.target.checked)} /> Download with aria2c</label>
      <div className="row">
        <label>aria2c path
          <input type="text" value={draft.aria2Path} onChange={(event) => set("aria2Path", event.target.value)} />
        </label>
        <label>Connections
          <input type="number" min="1" max="16" value={draft.aria2Connections} onChange={(event) => set("aria2Connections", Number(event.target.value))} />
        </label>
      </div>
      <label className="checks"><input type="checkbox" checked={draft.sponsorblockEnabled} onChange={(event) => set("sponsorblockEnabled", event.target.checked)} /> Remove SponsorBlock segments</label>
      <div className="checks">
        {SPONSORBLOCK_CATEGORIES.map((category) => (
          <label key={category}>
            <input
              type="checkbox"
              checked={draft.sponsorblockCategories.includes(category)}
              onChange={(event) => {
                const next = new Set(draft.sponsorblockCategories);
                if (event.target.checked) next.add(category);
                else next.delete(category);
                set("sponsorblockCategories", [...next]);
              }}
            />
            {category}
          </label>
        ))}
      </div>
      <label>Proxy
        <input type="text" value={draft.proxy} onChange={(event) => set("proxy", event.target.value)} placeholder="http://127.0.0.1:8080" />
      </label>
      <div className="row">
        <label>Retries
          <input type="number" min="0" value={draft.retries} onChange={(event) => set("retries", Number(event.target.value))} />
        </label>
        <label>Socket timeout
          <input type="number" min="5" value={draft.socketTimeout} onChange={(event) => set("socketTimeout", Number(event.target.value))} />
        </label>
        <label>Theme
          <select value={draft.theme} onChange={(event) => set("theme", event.target.value)}>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
            <option value="system">System</option>
          </select>
        </label>
      </div>
      <label className="checks"><input type="checkbox" checked={draft.closeToTray} onChange={(event) => set("closeToTray", event.target.checked)} /> Close the window to the tray</label>
      <label className="checks"><input type="checkbox" checked={draft.minimizeToTray} onChange={(event) => set("minimizeToTray", event.target.checked)} /> Minimize to the tray</label>
      <label className="checks"><input type="checkbox" checked={draft.keepHistory} onChange={(event) => set("keepHistory", event.target.checked)} /> Keep download history on this computer</label>
      <label className="checks"><input type="checkbox" checked={draft.restrictFilenames} onChange={(event) => set("restrictFilenames", event.target.checked)} /> Restrict filenames to ASCII</label>
      <button className="primary" type="submit">Save settings</button>
      {saved ? <p className="muted">Saved.</p> : null}
    </form>
  );
}

export function EnginesPage({ api }) {
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function check() {
    setBusy(true);
    setMessage("");
    setStatus(await api.engineStatus());
    setBusy(false);
  }
  async function update(request) {
    setBusy(true);
    const result = await api.engineUpdate(request);
    setMessage(result?.ok ? `Updated ${request.name}${result.version ? ` to ${result.version}` : ""}.` : (result?.error || "Update failed."));
    setStatus(await api.engineStatus());
    setBusy(false);
  }

  const blocks = status ? [
    ["yt-dlp", status.ytdlp],
    ["gallery-dl", status.gallery],
    ["ffmpeg", status.ffmpeg],
    ["aria2c", status.aria],
  ] : [];

  return (
    <div>
      <h1>Engines</h1>
      <p className="muted">Version checks show the command’s exit code and output when they fail.</p>
      <div className="row">
        <button className="primary" type="button" onClick={check} disabled={busy}>{busy ? "Working…" : "Check"}</button>
        <button className="ghost" type="button" onClick={() => update({ name: "ytdlp", channel: "stable" })} disabled={busy}>Update yt-dlp stable</button>
        <button className="ghost" type="button" onClick={() => update({ name: "ytdlp", channel: "nightly" })} disabled={busy}>Update yt-dlp nightly</button>
        <button className="ghost" type="button" onClick={() => update({ name: "gallery" })} disabled={busy}>Update gallery-dl</button>
      </div>
      {message ? <p className={/fail|not found|exit code|error/i.test(message) ? "error" : "muted"} data-testid="engine-message">{message}</p> : null}
      {blocks.map(([name, info]) => (
        <article key={name} className="card" data-testid="engine-card">
          <h2>{name}</h2>
          {info?.ok ? <p>{info.version}</p> : <p className="error" data-testid="engine-error">{info?.error}</p>}
          <p className="muted">{info?.path}{info?.latest ? ` · latest ${info.latest}` : ""}{info?.updateAvailable ? " · update available" : ""}{info?.latestError ? ` · ${info.latestError}` : ""}</p>
        </article>
      ))}
    </div>
  );
}
