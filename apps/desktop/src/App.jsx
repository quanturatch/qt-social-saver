import { useEffect, useMemo, useState } from "react";
import { brand } from "@brand";
import { getApi } from "./api.js";
import { ActivePage, EnginesPage, GalleryPage, HistoryPage, SettingsPage, VideoPage } from "./pages.jsx";

const nav = [
  ["video", "Video"],
  ["gallery", "Gallery"],
  ["active", "Active"],
  ["history", "History"],
  ["settings", "Settings"],
  ["engines", "Engines"],
];

function upsert(list, job) {
  const index = list.findIndex((item) => item.id === job.id);
  if (index === -1) return [job, ...list];
  const next = list.slice();
  next[index] = job;
  return next;
}

export function App() {
  const api = useMemo(() => getApi(), []);
  const [page, setPage] = useState("video");
  const [jobs, setJobs] = useState([]);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let stop = () => {};
    api.getSettings().then(setSettings);
    api.listJobs().then((items) => setJobs(items || []));
    const unsubscribe = api.onJob((job) => setJobs((current) => upsert(current, job)));
    if (typeof unsubscribe === "function") stop = unsubscribe;
    return () => stop();
  }, [api]);

  useEffect(() => {
    if (!settings) return;
    const theme = settings.theme === "system"
      ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
      : settings.theme;
    document.documentElement.dataset.theme = theme || "dark";
  }, [settings]);

  async function saveSettings(patch) {
    const next = await api.setSettings(patch);
    setSettings(next);
  }

  const activeCount = jobs.filter((job) => job.status === "running" || job.status === "queued").length;
  const pageProps = { api, jobs, settings, saveSettings };

  return (
    <div className="shell">
      <aside>
        <div className="logo">
          <img src="./logo.png" alt="" />
          <div>
            <strong>{brand.name}</strong>
            <small>{brand.version}</small>
          </div>
        </div>
        {nav.map(([id, label]) => (
          <button key={id} type="button" className={page === id ? "active" : ""} onClick={() => setPage(id)}>
            {label}
            {id === "active" && activeCount ? <em>{activeCount}</em> : null}
          </button>
        ))}
      </aside>
      <section>
        {!settings ? <p className="muted">Loading settings…</p> : null}
        {settings && page === "video" ? <VideoPage {...pageProps} /> : null}
        {settings && page === "gallery" ? <GalleryPage {...pageProps} /> : null}
        {settings && page === "active" ? <ActivePage {...pageProps} /> : null}
        {settings && page === "history" ? <HistoryPage {...pageProps} /> : null}
        {settings && page === "settings" ? <SettingsPage {...pageProps} /> : null}
        {settings && page === "engines" ? <EnginesPage {...pageProps} /> : null}
      </section>
    </div>
  );
}
