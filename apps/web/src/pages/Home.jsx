import { Link } from "react-router-dom";
import { brand } from "@brand";
import { Icon } from "../icons.jsx";
import { Shot } from "../shell.jsx";

const features = [
  ["video", "Video downloads", "Save a video in the quality you pick, from a small preview up to the best stream the site offers. Shorts and ordinary videos both show up as a format list."],
  ["list", "Playlist batch saver", "Open a playlist, a channel, or a YouTube radio mix and tick the items you want. After a batch, the button counts only the ones that still need another try."],
  ["audio", "Audio extraction", "Keep the sound as MP3, M4A, FLAC, Opus, or a specific format id. Language tags stay on the row so you can pick the track you actually want."],
  ["image", "Image gallery archiver", "Save photo albums and profile galleries with gallery-dl. The log on screen is the engine’s own output."],
  ["lock", "Login-required content", "Point the app at a cookies file or a browser profile when a page is private or asks you to sign in."],
  ["sliders", "Full customization", "Choose folders, a filename template, SponsorBlock categories, aria2c, an ffmpeg path, and whether the window closes to the tray."],
];

const steps = [
  ["1. Copy the URL", "Copy the address of a video, playlist, radio mix, or gallery from your browser."],
  ["2. Paste and choose", "Paste it into the app and pick the quality, format, language, chapters, or playlist rows."],
  ["3. Download and keep it", "The file lands in the folder you set. If a row fails, the message is the one the engine printed."],
];

const reasons = [
  ["shield", "On your computer", "There is no account and no ads. The links you paste and the history you keep stay in the app’s data folder."],
  ["bolt", "A real desktop app", "You install the setup file, or you run the portable file. It is not a website you have to keep open."],
  ["globe", "Wide site support", "Video and audio go through yt-dlp. Galleries go through gallery-dl. ffmpeg merges and converts."],
  ["refresh", "Engines you can update", "The Engines page checks yt-dlp, gallery-dl, and ffmpeg. A failed check shows the exit code and the output."],
  ["offline", "Watch it later", "Saved files stay in the folders you chose, so you can open them without going back to the site."],
  ["spark", "Clear when it fails", "A refused download shows the engine’s text, not a blank error. The download count drops only for items that finished."],
];

const included = [
  "Unlimited local downloads",
  "Every format id, with language and a premium marker",
  "Playlists, channels, and radio mixes",
  "Chapters, SponsorBlock, aria2c, and a custom ffmpeg path",
  "Close or minimize to the tray",
];

const shots = [
  ["/screenshots/formats.svg", "Precise format list", "Every format id, with resolution, codec, language, and a star when the note says premium."],
  ["/screenshots/playlist.svg", "Playlist queue", "Select rows, sort by title, status, or progress, and retry what failed."],
  ["/screenshots/gallery.svg", "Gallery saver", "A running log for image collections and profiles."],
  ["/screenshots/history.svg", "Download history", "Finished, failed, and cancelled jobs, with the file path when one exists."],
  ["/screenshots/settings.svg", "Settings", "Folders, filename template, cookies, SponsorBlock, aria2c, and the tray."],
  ["/screenshots/engines.svg", "Engine updates", "Version checks for yt-dlp, gallery-dl, and ffmpeg, with the real error text."],
];

const tools = [
  ["Electron", "Desktop shell"],
  ["React", "App and this site"],
  ["yt-dlp", "Video and audio"],
  ["gallery-dl", "Images"],
  ["ffmpeg", "Merge and convert"],
];

export function HomePage() {
  return (
    <>
      <section className="wrap center">
        <span className="pill"><Icon name="spark" size={16} /> Free for Windows, Mac, and Linux</span>
        <h1>{brand.name}: Desktop Media Downloader</h1>
        <p className="lede">Download videos, audio, playlists, and image galleries from the sites you already use. The file runs on your computer. This site is where you get it.</p>
        <div className="cta-row">
          <Link className="button" to="/download"><Icon name="download" size={18} /> Download free</Link>
          <a className="button ghost" href="#features">Explore features <Icon name="arrow" size={16} /></a>
        </div>
        <p className="meta">Version {brand.version} · Always free · Built by {brand.publisher}</p>
        <div className="hero-visual">
          <div className="hero-panel">
            <div className="hero-layout">
              <div className="hero-copy">
                <img src="/logo.png" alt="" width="72" height="72" />
                <strong>{brand.name}</strong>
                <p>Desktop media downloader for the sites you already use. The file runs on your computer.</p>
                <ul className="hero-chips">
                  <li>Video downloads</li>
                  <li>Audio extraction</li>
                  <li>Playlists and galleries</li>
                  <li>On your computer</li>
                </ul>
                <div className="hero-actions">
                  <Link className="button" to="/download"><Icon name="download" size={18} /> Download free</Link>
                  <span className="hero-version">v{brand.version} latest</span>
                </div>
              </div>
              <div className="hero-app" aria-hidden="true">
                <header><b>Download options</b><span>Pick a format</span></header>
                <div className="seg"><span>Combined</span><span className="on">Video + audio</span><span>Audio only</span></div>
                <div className="fmt"><i /> 1080p · en · mp4 <em>★ premium</em></div>
                <div className="fmt"><i /> 720p · pt · webm</div>
                <div className="fmt"><i /> audio · m4a · en</div>
                <div className="go">Download selected</div>
              </div>
            </div>
            <ul className="hero-facts">
              <li><b>Desktop</b><span>Windows, Mac, Linux</span></li>
              <li><b>Free</b><span>No account</span></li>
              <li><b>yt-dlp</b><span>Video and audio</span></li>
              <li><b>gallery-dl</b><span>Image galleries</span></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="band-full">
        <div className="wrap center">
          <p className="kicker">Works with the sites you already open</p>
          <ul className="platform-row">
            <li><Icon name="video" size={18} /> YouTube</li>
            <li><Icon name="image" size={18} /> Instagram</li>
            <li><Icon name="audio" size={18} /> TikTok</li>
            <li><Icon name="globe" size={18} /> X</li>
            <li><Icon name="share" size={18} /> Facebook</li>
            <li><Icon name="audio" size={18} /> SoundCloud</li>
            <li><Icon name="globe" size={18} /> and many more</li>
          </ul>
        </div>
      </section>

      <section id="features" className="wrap section center">
        <span className="pill">What you can save</span>
        <h2>Download Any Media, From Anywhere</h2>
        <p className="center-copy">{brand.name} is the desktop app for keeping a copy of a video, a playlist, or a gallery on your own machine.</p>
        <div className="grid three">
          {features.map(([icon, title, text]) => (
            <article key={title} className="card center-card">
              <span className="icon-bubble"><Icon name={icon} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap section center">
        <span className="pill">Three steps</span>
        <h2>Downloading Made Simple</h2>
        <div className="grid three">
          {steps.map(([title, text]) => (
            <article key={title} className="card">
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <div className="center">
          <span className="pill">In the app</span>
          <h2>One Window for the Whole Download</h2>
          <p className="center-copy">Paste a link, pick the format, and the progress stays on this screen.</p>
        </div>
        <div className="interface-frame">
          <div className="mock-window">
            <div className="mock-top"><span /><span /><span /><b>{brand.name}</b></div>
            <div className="mock-body">
              <div className="mock-side">
                <b>Video</b>
                <span>Gallery</span>
                <span>Active</span>
                <span>History</span>
                <span>Settings</span>
                <span>Engines</span>
              </div>
              <div className="mock-main">
                <div className="mock-tabs">Combined · Video + audio · Audio only</div>
                <div className="mock-row"><i /> 1080p · en · mp4 <em>★ premium</em></div>
                <div className="mock-row"><i /> 720p · pt · webm</div>
                <div className="mock-row"><i /> audio · m4a · en</div>
                <div className="mock-bar"><span /></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section center">
        <span className="pill">Why this app</span>
        <h2>Built for the Desktop, Not a Browser Tab</h2>
        <div className="grid three">
          {reasons.map(([icon, title, text]) => (
            <article key={title} className="card">
              <span className="icon-bubble"><Icon name={icon} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap">
        <div className="checklist-band">
          <div>
            <h2>Every Feature Is Included</h2>
            <p>There is no account, no plan, and no locked quality setting.</p>
          </div>
          <ul className="checklist">
            {included.map((item) => (
              <li key={item}><Icon name="spark" size={16} /> {item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap section">
        <div className="center">
          <span className="pill">The interface</span>
          <h2>See the App</h2>
          <p className="center-copy">Click a picture to open it. The picture is a normal image, and the link does not force a download.</p>
        </div>
        <div className="grid two">
          {shots.map(([src, title, text]) => <Shot key={src} src={src} title={title} text={text} />)}
        </div>
      </section>

      <section className="wrap section center">
        <h2>Built with Open Engines</h2>
        <p className="center-copy">The interface is ours. The downloading is done by these projects.</p>
        <ul className="tool-row">
          {tools.map(([name, text]) => (
            <li key={name}><b>{name}</b><span>{text}</span></li>
          ))}
        </ul>
      </section>

      <section className="wrap closing">
        <h2>Ready to save it on your computer?</h2>
        <p>Get the Windows setup or portable .exe, or a Linux package, and run it on your machine.</p>
        <div className="cta-row">
          <Link className="button" to="/download"><Icon name="download" size={18} /> Download {brand.name}</Link>
          <Link className="button ghost" to="/docs">Read the docs</Link>
        </div>
      </section>
    </>
  );
}
