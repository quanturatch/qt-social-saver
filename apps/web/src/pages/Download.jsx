import { useEffect, useState } from "react";
import { brand } from "@brand";
import { Icon } from "../icons.jsx";
import { classifyReleaseAssets, detectOS } from "../releases.js";

const tabs = [
  ["windows", "Windows", "monitor"],
  ["mac", "macOS", "apple"],
  ["linux", "Linux", "linux"],
];

const descriptions = {
  windows: "For Windows 10 and 11 (64-bit).",
  mac: "For macOS 11 and newer. A Mac build is produced on a Mac.",
  linux: "For Linux distributions (64-bit).",
};

export function DownloadPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [release, setRelease] = useState(null);
  const [os, setOs] = useState("windows");
  const [detected, setDetected] = useState("");

  useEffect(() => {
    const found = detectOS(navigator.userAgent);
    setOs(found);
    setDetected(found);
    const controller = new AbortController();
    fetch("/downloads/latest.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`The release list returned ${response.status}.`);
        return response.json();
      })
      .then((data) => {
        setRelease(data);
        setLoading(false);
      })
      .catch((reason) => {
        if (reason.name === "AbortError") return;
        setError(reason.message || "Could not load release information.");
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const files = classifyReleaseAssets(release?.assets);
  const current = files[os] || [];
  const osLabel = tabs.find(([id]) => id === os)?.[1];

  return (
    <>
    <div className="page-banner">
      <div className="wrap">
        <p className="eyebrow">Installers</p>
        <h1>Download {brand.name}</h1>
        <p>Free desktop app to download videos, audio, and photos. The file runs on your laptop. This page is only where you get it.</p>
      </div>
    </div>
    <article className="page-narrow download-page">
      {loading ? <p className="loading-release" data-testid="release-loading">Loading latest release...</p> : null}
      {error ? <p className="banner error" data-testid="release-error">{error}. Could not load release information.</p> : null}
      {release ? (
        <>
          <header className="center-head">
            <p className="release-meta">
              <span className="version-pill">Latest: {release.tag_name}</span>
              {brand.githubUrl ? <a href={brand.githubUrl}>View release notes on GitHub</a> : null}
            </p>
          </header>
          {detected ? (
            <div className="detect-card" data-testid="os-banner">
              <span className="icon-bubble"><Icon name={tabs.find(([id]) => id === detected)?.[2] || "monitor"} /></span>
              <div>
                <strong>We detected you're likely using {tabs.find(([id]) => id === detected)?.[1]}</strong>
                <p>{os === detected ? `The ${tabs.find(([id]) => id === detected)?.[1]} tab is selected for you below.` : `Choose the ${tabs.find(([id]) => id === detected)?.[1]} tab to see that download.`}</p>
              </div>
            </div>
          ) : null}
          <div className="os-tabs" role="tablist">
            {tabs.map(([id, label, icon]) => (
              <button key={id} type="button" role="tab" aria-selected={os === id} onClick={() => setOs(id)}>
                <Icon name={icon} size={18} /> {label}
              </button>
            ))}
          </div>
          <div role="tabpanel">
            <div className="section-title">
              <span className="icon-bubble"><Icon name={tabs.find(([id]) => id === os)?.[2] || "monitor"} /></span>
              <div>
                <h2>{osLabel} downloads</h2>
                <p>{descriptions[os]} Requires {release.tag_name}.</p>
              </div>
            </div>
            {current.length ? (
              <div className="file-list" data-testid="file-list">
                {current.map((file) => (
                  <article key={file.filename} className="card file-card" title={file.filename}>
                    <h3>{file.name}</h3>
                    <p className="desc">{file.description}</p>
                    <div className="file-meta-row">
                      <span className="size-pill">{file.size}</span>
                      <span className="type-pill">{file.type}</span>
                    </div>
                    <a className="button block" href={file.downloadUrl} download={file.filename}>
                      <Icon name="download" size={18} /> Download
                    </a>
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty-files" data-testid="empty-files">
                No {osLabel} downloads found for this release.
                This might be temporary, or {osLabel} builds might not be available for this version.
              </p>
            )}
            <Instructions os={os} />
          </div>
        </>
      ) : null}
    </article>
    </>
  );
}

function Instructions({ os }) {
  return (
    <section className="card instructions">
      <h2 className="section-title"><Icon name="book" /> Installation instructions</h2>
      {os === "windows" ? (
        <>
          <h3>Windows installer (.exe)</h3>
          <ol>
            <li>Download the setup file.</li>
            <li>Double-click it and follow the wizard. You can choose the install folder.</li>
            <li>Open {brand.name} from the Start menu or the desktop shortcut.</li>
          </ol>
          <p>Windows SmartScreen can warn about an unsigned app. Choose More info, then Run anyway. This build is not signed with a paid certificate.</p>
          <h3>Windows portable (.exe)</h3>
          <ol>
            <li>Download the portable file.</li>
            <li>Put it in any folder, including a USB drive.</li>
            <li>Double-click it. Nothing is installed.</li>
          </ol>
        </>
      ) : null}
      {os === "mac" ? (
        <>
          <h3>macOS disk image (.dmg)</h3>
          <ol>
            <li>Download the disk image.</li>
            <li>Double-click it, then drag {brand.name} into Applications.</li>
            <li>Eject the image and open the app from Applications.</li>
          </ol>
          <h3>macOS zip (.zip)</h3>
          <ol>
            <li>Download the zip and double-click it to unpack {brand.name}.app.</li>
            <li>Move that app into Applications.</li>
          </ol>
          <div className="notice">
            <h3>macOS security notice</h3>
            <p>The app is not notarized, so macOS can say it is damaged or not supported. In Privacy & Security, allow the app. Or, in Terminal:</p>
            <pre>xattr -dr com.apple.quarantine "/Applications/Qt Social Saver.app"</pre>
            <p>You can also right-click the app and choose Open. A universal build, required on Apple silicon including Sequoia, is made on a Mac.</p>
          </div>
        </>
      ) : null}
      {os === "linux" ? (
        <>
          <h3>Linux AppImage</h3>
          <ol>
            <li>Download the .AppImage file.</li>
            <li>Allow it to run: <code>chmod +x QuanturaSaver*.AppImage</code></li>
            <li>Start it: <code>./QuanturaSaver*.AppImage</code></li>
          </ol>
          <h3>Debian and Ubuntu (.deb)</h3>
          <ol>
            <li>Download the .deb file.</li>
            <li>Install it with <code>sudo dpkg -i QuanturaSaver*.deb</code> or your package installer.</li>
            <li>If dependencies are missing, run <code>sudo apt --fix-broken install</code></li>
          </ol>
          <h3>Fedora and RHEL (.rpm)</h3>
          <ol>
            <li>Download the .rpm file when this release includes one.</li>
            <li>Install it with <code>sudo dnf install ./QuanturaSaver*.rpm</code></li>
          </ol>
        </>
      ) : null}
    </section>
  );
}
