import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { brand } from "@brand";
import { Icon } from "../icons.jsx";

const groups = [
  ["Getting started", [
    ["/docs", "Overview"],
    ["/docs/getting-started", "Installation"],
  ]],
  ["Basic usage", [
    ["/docs/downloading-media", "Downloading videos and audio"],
    ["/docs/galleries", "Downloading images and galleries"],
    ["/docs/playlists", "Downloading playlists"],
    ["/docs/download-options", "Download options"],
    ["/docs/settings", "Settings"],
  ]],
  ["Advanced topics", [
    ["/docs/advanced/cookies", "Using cookies"],
    ["/docs/advanced/filename-templates", "Filename templates"],
    ["/docs/advanced/network", "Network settings"],
  ]],
  ["Help and support", [
    ["/docs/troubleshooting", "Troubleshooting"],
    ["/docs/updating", "Updating"],
  ]],
];

const indexCards = [
  ["download", "Getting started", "Install and open the app.", [
    ["/docs/getting-started", "Installation guide", "Download and install the app"],
    ["/docs/downloading-media", "First download", "Learn the basics"],
  ]],
  ["video", "Downloading media", "Save videos and audio from websites.", [
    ["/docs/downloading-media", "Single videos and audio", "Download individual files"],
    ["/docs/download-options", "Quality and format options", "Choose the right settings"],
  ]],
  ["list", "Playlists and batch downloads", "Download more than one video.", [
    ["/docs/playlists", "Downloading playlists", "Save a whole collection"],
    ["/docs/playlists", "Filtering and selection", "Choose specific videos"],
  ]],
  ["sliders", "Customization", "Configure the app.", [
    ["/docs/settings", "Settings overview", "All configuration options"],
    ["/docs/advanced/filename-templates", "Filename templates", "Create a naming scheme"],
  ]],
  ["lock", "Advanced features", "Options for a signed-in session.", [
    ["/docs/advanced/cookies", "Using cookies", "Access private content"],
    ["/docs/advanced/network", "Network settings", "Speed and connection options"],
  ]],
  ["warning", "Troubleshooting", "Fix common problems.", [
    ["/docs/troubleshooting", "Common problems", "Solutions to frequent issues"],
    ["/docs/updating", "Updating", "Keep the engines current"],
  ]],
];

const articles = {
  "/docs/getting-started": {
    title: "Install and open the app",
    lede: "Get the official file from this site, then open it on Windows, macOS, or Linux.",
    blocks: [
      ["h2", "1. Download the app"],
      ["p", "Use the download page and take the file for your computer. That is the setup .exe or the portable .exe on Windows, the AppImage, deb, or rpm on Linux, and the disk image or zip on macOS."],
      ["p", "A Mac build is made on a Mac. If the macOS tab is empty, that release does not include one yet."],
      ["h2", "2. Windows"],
      ["ol", [
        "Find the file that ends in .exe.",
        "Double-click the setup file and follow the wizard, or double-click the portable file and skip installation.",
        "If SmartScreen warns you, choose More info, then Run anyway. The build is not signed with a paid certificate.",
      ]],
      ["h2", "3. macOS"],
      ["ol", [
        "Open the .dmg and drag the app into Applications, or unzip the archive and move the app there.",
        "The first time, right-click the app and choose Open. You may also need to allow it in Privacy & Security.",
        "If macOS says the app is damaged, clear quarantine: xattr -dr com.apple.quarantine \"/Applications/Qt Social Saver.app\".",
      ]],
      ["h2", "4. Linux"],
      ["ul", [
        "AppImage: chmod +x QuanturaSaver*.AppImage and then run ./QuanturaSaver*.AppImage.",
        "deb: sudo dpkg -i QuanturaSaver*.deb. If dependencies are missing, sudo apt --fix-broken install.",
        "rpm, when the release includes one: sudo dnf install ./QuanturaSaver*.rpm.",
      ]],
      ["h2", "5. A look around"],
      ["p", "The sidebar has Video, Gallery, Active, History, Settings, and Engines. Paste a link in Video and press Search. History and Settings are in the sidebar."],
    ],
  },
  "/docs/downloading-media": {
    title: "Download one video or song",
    lede: "Paste a page address, choose what to save, and watch the progress.",
    blocks: [
      ["h2", "Copy the link"],
      ["p", "Copy the full address from the browser, including the https:// part."],
      ["h2", "Paste it and search"],
      ["p", "Open the Video page, paste the address, and press Search. A single video lists every format the engine returned. A playlist, channel, or radio mix opens as a checklist instead."],
      ["h2", "Choose the kind of file"],
      ["ul", [
        "Video + audio merges the best picture and sound, then writes the container you picked. mp4 is the default.",
        "Video only saves a muted picture stream.",
        "Audio only extracts the sound in the audio format you picked.",
        "A specific format id is saved as the engine provides it.",
      ]],
      ["h2", "Pick quality, language, and chapters"],
      ["p", "Each row shows the format id, resolution or bitrate, codec, and the language tag yt-dlp reported. A note that contains “premium” gets a star. Premium tracks still need an account that can play them. Cookies are how you provide that account."],
      ["p", "When the video has chapters, check the ones you want. Each checked chapter is requested with --download-sections. Split all chapters uses --split-chapters and names files with the section title."],
      ["h2", "Start the download"],
      ["p", "Press Download. Active shows the queue. The bar follows yt-dlp’s live updates, including the ones that rewrite the same line with a carriage return. Post-processing, such as merging, shows under the bar."],
      ["h2", "Find the file"],
      ["p", "Finished, failed, and cancelled jobs stay in History when that setting is on. The row includes the path when a file was written."],
    ],
  },
  "/docs/download-options": {
    title: "Quality, format, and extras",
    lede: "What the format list, language menu, chapters, and SponsorBlock actually change.",
    blocks: [
      ["h2", "Format rows"],
      ["p", "The list is the engine’s list. Nothing is hidden to make the screen shorter. You can select a row, or leave the merge on and let the app ask for the best picture plus the audio language you chose."],
      ["h2", "Language"],
      ["p", "The language menu limits the merged audio track. If that language is missing, the app falls back to any audio."],
      ["h2", "Chapters"],
      ["p", "Checked chapters become --download-sections. Split all chapters becomes --split-chapters. The filename can include %(section_title)s."],
      ["h2", "SponsorBlock"],
      ["p", "Settings can remove sponsor, intro, outro, self-promotion, preview, filler, interaction, and non-music segments. The choice is passed as --sponsorblock-remove. Leave it off to keep the file intact."],
    ],
  },
  "/docs/galleries": {
    title: "Images and galleries",
    lede: "Gallery uses gallery-dl. Video uses yt-dlp. They are separate pages.",
    blocks: [
      ["h2", "Paste a gallery or profile"],
      ["p", "On the Gallery page, paste the address of an album or a profile. Output goes to the image folder from Settings. The log is the engine’s own output, so a failure is the text gallery-dl printed."],
      ["h2", "Login-only galleries"],
      ["p", "Set a cookies file or a browser profile on the page’s settings. The app only reads that file to hand it to the engine."],
    ],
  },
  "/docs/playlists": {
    title: "Playlists, channels, and radio",
    lede: "A list stays a list. You choose the rows, and a failed row stays available to retry.",
    blocks: [
      ["h2", "What counts as a list"],
      ["p", "Playlists, channel /videos pages, and YouTube mix links are searched as playlists. Mix links contain list=RD and start_radio. The app does not strip the list parameter."],
      ["h2", "Choose rows"],
      ["p", "Each row needs a URL. If the engine omitted one, that row cannot be queued and the table says so. Sort the list by title, status, or progress. Status comes from the latest job for that row."],
      ["h2", "The download count"],
      ["p", "The button counts selected items that are not already running and not already complete. After a batch, finished rows drop out of that count and failed rows stay. If 40 of 70 finish and 30 fail, the button reads 30, and pressing it queues those 30 again."],
      ["p", "The error on the row is the text yt-dlp printed, such as a sign-in or bot check, rather than a generic type error."],
    ],
  },
  "/docs/settings": {
    title: "Settings",
    lede: "Folders, names, cookies, the tray, and how many downloads run at once.",
    blocks: [
      ["h2", "Folders"],
      ["p", "Video, audio, and images each have a folder. On a new install they sit under Downloads / Qt Social Saver."],
      ["h2", "History"],
      ["p", "History is stored on this computer. You can turn it off or clear it. A job that was still running when the app closed is marked stopped, with that reason, the next time you open the app."],
      ["h2", "Tray"],
      ["p", "Two switches: close the window to the tray, and minimize to the tray. The tray menu can show the window or quit. Both switches start off, so the window behaves like a normal app until you turn one on. Quit leaves the tray."],
      ["h2", "Queue"],
      ["p", "Max concurrent downloads is 1 to 8. Cooldown is the pause between finished jobs, in seconds, which helps when a site rate-limits a long queue."],
    ],
  },
  "/docs/advanced/cookies": {
    title: "Cookies",
    lede: "Private or member videos, and some YouTube sessions, need the cookies from a browser where you are already signed in.",
    blocks: [
      ["h2", "A cookies file"],
      ["p", "Point Settings at a Netscape cookies.txt file. The app reads it only to pass it to yt-dlp or gallery-dl. It is not uploaded."],
      ["h2", "A browser profile"],
      ["p", "Or name a browser for --cookies-from-browser, for example firefox or chrome. Use the same browser you are signed in with."],
    ],
  },
  "/docs/advanced/filename-templates": {
    title: "Filename templates and ffmpeg",
    lede: "The filename template is a yt-dlp template. ffmpeg is how picture and sound get merged.",
    blocks: [
      ["h2", "Useful fields"],
      ["p", "%(title)s, %(uploader)s, %(id)s, %(ext)s, %(upload_date)s, and %(section_title)s for chapters."],
      ["h2", "ffmpeg location"],
      ["p", "The ffmpeg path is sent as --ffmpeg-location. Set it when the AppImage or package cannot see the ffmpeg you installed."],
    ],
  },
  "/docs/advanced/network": {
    title: "Network and speed",
    lede: "aria2c is optional. The queue limit and the cooldown are always available.",
    blocks: [
      ["h2", "aria2c"],
      ["p", "Turn on the external downloader to pass aria2c, the connection count (1–16), and a 1 MiB piece size. Set the aria2c path if it is not on PATH. ffmpeg and aria2c are installed separately. The Engines page will not download them for you."],
      ["h2", "When a long list gets refused"],
      ["p", "Raise the cooldown, lower the number of concurrent downloads, and add cookies if the error mentions a sign-in or a bot check. Then press Download again. Only the unfinished rows are queued."],
    ],
  },
  "/docs/troubleshooting": {
    title: "Troubleshooting",
    lede: "Read the line under the box. It is the engine’s message.",
    blocks: [
      ["ul", [
        "Search says the engine returned nothing: install or update yt-dlp, then try cookies if the message mentions a sign-in or a bot check.",
        "The bar stays empty: open Active and read the log. A file that finishes in one step can jump to 100%. A hang with no lines means the process produced no output yet.",
        "ffmpeg was not found: install it, or set the executable path in Settings.",
        "gallery-dl was not found: install it, then press Check again on Engines. The previous error stays visible until the check succeeds.",
        "A later item in a long channel list fails: the row shows the engine text. Add a cooldown and retry the remaining count.",
        "Windows SmartScreen blocks the installer: More info, then Run anyway.",
        "macOS says the app is damaged: clear the quarantine flag, documented on the download page.",
      ]],
    ],
  },
  "/docs/updating": {
    title: "Updating the engines",
    lede: "The app itself is updated by downloading a new installer from this site. yt-dlp and gallery-dl can be updated from the Engines page.",
    blocks: [
      ["h2", "What a check shows"],
      ["p", "The Engines page runs --version. For yt-dlp it also compares that version with the GitHub release. A missing program or a failed command shows the exit code and the output. It does not say “unknown error” when the command returned nothing."],
      ["h2", "Updating yt-dlp"],
      ["p", "The update downloads the Linux, macOS, or Windows asset into the app’s bin folder."],
      ["h2", "Updating gallery-dl"],
      ["p", "gallery-dl is updated with the local installer when one is available, and the installer output is shown if it fails."],
      ["h2", "The app"],
      ["p", `${brand.name} does not update itself in the background. Download the new setup, portable file, or package from the download page.`],
    ],
  },
};

export function DocsPage() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "") || "/docs";
  const article = articles[path];
  const [menu, setMenu] = useState(false);

  return (
    <div className="docs-page">
      <div className="page-banner">
        <div className="wrap">
          <p className="eyebrow">Guide</p>
          <p className="banner-title">Documentation</p>
        </div>
      </div>
      <button className="doc-toggle button ghost" type="button" aria-expanded={menu} onClick={() => setMenu((value) => !value)}>
        Toggle documentation menu
      </button>
      <div className="docs-shell">
      <aside className={menu ? "docs-side open" : "docs-side"}>
        {groups.map(([title, links]) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(([href, label]) => (
                <li key={href + label}>
                  <NavLink to={href} end={href === "/docs"} onClick={() => setMenu(false)}>{label}</NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>
      <div className="docs-main">
        {article ? <Article article={article} /> : path === "/docs" ? <Index /> : <Missing />}
      </div>
      </div>
    </div>
  );
}

function Index() {
  return (
    <article className="doc-article">
      <h1>{brand.name} Documentation</h1>
      <p className="lede">How to install the app and how downloads, playlists, galleries, and engine errors behave.</p>
      <div className="doc-grid">
        {indexCards.map(([icon, title, text, links]) => (
          <section key={title} className="card doc-card">
            <h2><Icon name={icon} /> {title}</h2>
            <p>{text}</p>
            <ul>
              {links.map(([href, label, hint]) => (
                <li key={label}><Link to={href}><strong>{label}</strong></Link> — {hint}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <h2>Quick Start Guide</h2>
      <div className="grid three">
        <article className="card">
          <h3>1. Install {brand.name}</h3>
          <p>Download the file for your system and open it.</p>
          <Link to="/docs/getting-started">See installation instructions</Link>
        </article>
        <article className="card">
          <h3>2. Copy a video URL</h3>
          <p>Find a video, playlist, or gallery and copy its address.</p>
        </article>
        <article className="card">
          <h3>3. Paste and download</h3>
          <p>Paste the address, choose a format, and press Download.</p>
          <Link to="/docs/downloading-media">Learn more about downloading</Link>
        </article>
      </div>
    </article>
  );
}

function Article({ article }) {
  return (
    <article className="doc-article">
      <h1>{article.title}</h1>
      <p className="lede">{article.lede}</p>
      {article.blocks.map((block, index) => {
        const [type, value] = block;
        if (type === "h2") return <h2 key={index}>{value}</h2>;
        if (type === "p") return <p key={index}>{value}</p>;
        if (type === "ol") return <ol key={index}>{value.map((item) => <li key={item}>{item}</li>)}</ol>;
        if (type === "ul") return <ul key={index}>{value.map((item) => <li key={item}>{item}</li>)}</ul>;
        return null;
      })}
    </article>
  );
}

function Missing() {
  return (
    <article className="doc-article">
      <h1>That page is not in the docs</h1>
      <p>The guide you asked for is not here. Start from the overview.</p>
      <Link to="/docs">Back to documentation</Link>
    </article>
  );
}
