import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { brand } from "@brand";
import { Icon } from "../icons.jsx";
import { Shot } from "../shell.jsx";
import { pieces, stories, faqs, sitePages } from "./catalog.js";

function Banner({ page }) {
  const lede = page.lede || (page.kind === "element"
    ? "A sample of this control on the download site. It does not add a feature to the desktop app."
    : "");
  return (
    <section className="page-banner">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span aria-hidden="true">/</span>
          <span>{page.kicker}</span>
        </nav>
        <h1>{page.title}</h1>
        {lede ? <p>{lede}</p> : null}
      </div>
    </section>
  );
}

function AppCard() {
  return (
    <div className="hero-app" aria-hidden="true">
      <header><b>Download options</b><span>Pick a format</span></header>
      <div className="seg"><span>Combined</span><span className="on">Video + audio</span><span>Audio only</span></div>
      <div className="fmt"><i /> 1080p · en · mp4 <em>★ premium</em></div>
      <div className="fmt"><i /> 720p · pt · webm</div>
      <div className="fmt"><i /> audio · m4a · en</div>
      <div className="go">Download selected</div>
    </div>
  );
}

function Points({ points }) {
  return (
    <ul className="point-list">
      {points.map((point) => (
        <li key={point}><Icon name="dot" size={16} /> {point}</li>
      ))}
    </ul>
  );
}

function MailForm({ id }) {
  function onSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    const subject = encodeURIComponent(name ? `Message from ${name}` : "Message from the website");
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    window.location.href = `mailto:${brand.contactEmail}?subject=${subject}&body=${body}`;
  }

  return (
    <form className="contact-form" id={id} onSubmit={onSubmit}>
      <label>Name <input name="name" autoComplete="name" required /></label>
      <label>Email <input name="email" type="email" autoComplete="email" required /></label>
      <label>Message <textarea name="message" rows={5} required /></label>
      <button className="button" type="submit">Open an email</button>
      <p className="meta">This opens your mail app addressed to {brand.contactEmail}. The site does not store the message.</p>
    </form>
  );
}

function PieceSlider() {
  const [index, setIndex] = useState(0);
  const item = pieces[index];
  return (
    <div className="piece-slider">
      <Shot src={item.src} title={item.title} text={item.text} />
      <div className="slider-controls">
        <button type="button" className="button ghost" onClick={() => setIndex((value) => (value + pieces.length - 1) % pieces.length)}>Previous</button>
        <span>{index + 1} / {pieces.length}</span>
        <button type="button" className="button ghost" onClick={() => setIndex((value) => (value + 1) % pieces.length)}>Next</button>
      </div>
    </div>
  );
}

function WorkTiles({ layout }) {
  return (
    <div className={`work-grid ${layout}`}>
      {pieces.map((item) => {
        const href = ["formats", "playlists", "gallery", "engines"].includes(item.slug)
          ? `/work/case/${item.slug}`
          : "/services/desktop";
        return (
          <article key={item.slug} className="work-tile card">
            {layout.includes("text-only") ? null : <img src={item.src} alt="" />}
            <div>
              <p className="kicker">{item.tag}</p>
              <h2><Link to={href}>{item.title}</Link></h2>
              <p>{item.text}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function Work({ layout }) {
  const [filter, setFilter] = useState("All");
  const tags = ["All", ...new Set(pieces.map((item) => item.tag))];
  if (layout === "slider") {
    return (
      <section className="wrap section">
        <PieceSlider />
      </section>
    );
  }
  if (layout === "filter") {
    const shown = filter === "All" ? pieces : pieces.filter((item) => item.tag === filter);
    return (
      <section className="wrap section">
        <div className="filter-row" role="tablist" aria-label="Filter screens">
          {tags.map((tag) => (
            <button key={tag} type="button" role="tab" aria-selected={filter === tag} onClick={() => setFilter(tag)}>{tag}</button>
          ))}
        </div>
        <div className="work-grid metro cols-3">
          {shown.map((item) => (
            <article key={item.slug} className="work-tile card">
              <img src={item.src} alt="" />
              <div>
                <p className="kicker">{item.tag}</p>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }
  const dark = layout.includes("dark-board");
  return (
    <section className={dark ? "work-section dark-board" : "wrap section"}>
      <div className={dark ? "wrap" : undefined}>
        <WorkTiles layout={layout} />
      </div>
    </section>
  );
}

function Demo({ variant }) {
  const titles = {
    "agency-classic": "A desktop app for the files you meant to keep",
    trendy: "Save the file. Leave the tab.",
    modern: `${brand.name} on the computer you already use`,
    studio: "Six screens. One program.",
    creative: "Formats, queues, and the real error",
    digital: "Video, audio, and galleries",
    portfolio: "What the app looks like",
    corporate: `${brand.publisher} ships the installer`,
    personal: brand.publisher,
  };
  return (
    <div className={`demo demo-${variant}`}>
      <DemoTop variant={variant} title={titles[variant]} />
      <DemoRest variant={variant} />
    </div>
  );
}

function DemoTop({ variant, title }) {
  if (variant === "trendy") {
    return (
      <section className="demo-hero trendy">
        <div className="wrap">
          <p className="eyebrow">01 — Desktop</p>
          <h1>{title}</h1>
          <ol className="trend-index">
            <li><b>01</b><span>Every format id, with the language tag and a premium mark</span></li>
            <li><b>02</b><span>Playlists, channels, and radio mixes stay intact</span></li>
            <li><b>03</b><span>Galleries go through gallery-dl, and the log is the engine’s own text</span></li>
          </ol>
          <Link className="button" to="/download">Download free</Link>
        </div>
      </section>
    );
  }
  if (variant === "studio") {
    return (
      <section className="demo-hero studio">
        <div className="wrap">
          <p className="eyebrow">Studio</p>
          <h1>{title}</h1>
          <PieceSlider />
        </div>
      </section>
    );
  }
  if (variant === "digital") {
    return (
      <section className="demo-hero digital">
        <div className="wrap">
          <p className="eyebrow">Three jobs</p>
          <h1>{title}</h1>
          <div className="letter-row">
            <article><b>V</b><h2>Video</h2><p>yt-dlp lists every format. You pick the row.</p></article>
            <article><b>A</b><h2>Audio</h2><p>Keep MP3, M4A, FLAC, Opus, or a format id.</p></article>
            <article><b>G</b><h2>Galleries</h2><p>gallery-dl saves albums and profiles.</p></article>
          </div>
        </div>
      </section>
    );
  }
  if (variant === "personal") {
    return (
      <section className="demo-hero personal">
        <div className="wrap personal-layout">
          <img src="/logo.png" alt="" width="88" height="88" />
          <div>
            <p className="eyebrow">Publisher</p>
            <h1>{title}</h1>
            <p className="lede">{brand.name} {brand.version}. This is the publisher, not a staff profile.</p>
            <p><a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a></p>
            <p><a href={brand.publisherUrl}>{brand.publisherUrl}</a></p>
          </div>
        </div>
      </section>
    );
  }
  if (variant === "portfolio") {
    return (
      <section className="demo-hero portfolio">
        <div className="wrap">
          <p className="eyebrow">Screens</p>
          <h1>{title}</h1>
          <WorkTiles layout="cols-3" />
        </div>
      </section>
    );
  }
  return (
    <section className={`demo-hero split ${variant}`}>
      <div className="wrap hero-layout">
        <div>
          <p className="eyebrow">{variant === "corporate" ? brand.publisher : "Free for Windows, Mac, and Linux"}</p>
          <h1>{title}</h1>
          <p className="lede">{brand.tagline} The website is only the download page.</p>
          <div className="cta-row">
            <Link className="button" to="/download"><Icon name="download" size={18} /> Download free</Link>
            <Link className="button ghost" to="/services">What it saves</Link>
          </div>
        </div>
        {variant === "creative" ? (
          <ul className="creative-side">
            {pieces.map((item) => <li key={item.slug}><b>{item.title}</b><span>{item.tag}</span></li>)}
          </ul>
        ) : <AppCard />}
      </div>
    </section>
  );
}

function DemoRest({ variant }) {
  if (variant === "studio" || variant === "portfolio") {
    return (
      <section className="wrap section closing">
        <h2>Install it, then use the app</h2>
        <Link className="button" to="/download">Download {brand.name}</Link>
      </section>
    );
  }
  if (variant === "digital" || variant === "agency-classic") {
    return (
      <section className="wrap section">
        <div className="grid three">
          {pieces.slice(0, 3).map((item) => (
            <article key={item.slug} className="card">
              <h2>{item.title}</h2>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }
  if (variant === "corporate") {
    return (
      <section className="wrap section grid two">
        <article className="card">
          <p className="kicker">Price</p>
          <h2>Free</h2>
          <p>Version {brand.version} includes the whole app. There is no paid tier.</p>
          <Link className="button" to="/pricing">Pricing</Link>
        </article>
        <article className="card">
          <p className="kicker">Write</p>
          <h2>{brand.contactEmail}</h2>
          <p>No street address is published.</p>
          <Link className="button ghost" to="/contact">Contact</Link>
        </article>
      </section>
    );
  }
  if (variant === "personal") {
    return (
      <section className="wrap section">
        <div className="journal-grid cols-3">
          {stories.slice(0, 3).map((story) => (
            <article key={story.slug} className="card">
              <h2><Link to={story.href}>{story.title}</Link></h2>
              <p>{story.text}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }
  return (
    <section className="wrap section grid two">
      <article>
        <h2>On the computer</h2>
        <p>Settings, history, and the files stay in folders you choose. There is no account.</p>
      </article>
      <article>
        <h2>On this website</h2>
        <p>The installers for this version are listed on the download page. A Mac file appears there only after a Mac build exists.</p>
        <Link className="button" to="/download">Download page</Link>
      </article>
    </section>
  );
}

function HeroSample({ variant }) {
  return (
    <section className={`hero-sample hero-${variant}`}>
      <div className="wrap">
        <HeroInner variant={variant} />
      </div>
    </section>
  );
}

function HeroInner({ variant }) {
  if (variant === "form") {
    return (
      <div className="hero-form">
        <p className="eyebrow">Hero</p>
        <h1>Paste a link in the app</h1>
        <form onSubmit={(event) => event.preventDefault()}>
          <label>Page address <input name="url" type="url" placeholder="https://" autoComplete="off" /></label>
          <button className="button" type="submit">This page does not download</button>
        </form>
        <p>The field is a picture of the app. Saving a file happens after you install {brand.name}.</p>
        <Link to="/download">Get the installer</Link>
      </div>
    );
  }
  if (variant === "title-video") {
    return (
      <div className="hero-video">
        <h1>The file plays later, from your disk</h1>
        <Link className="play-badge" to="/docs/downloading-media" aria-label="Read how a download works"><Icon name="play" size={28} /></Link>
      </div>
    );
  }
  if (variant === "split") {
    return (
      <div className="hero-layout">
        <div>
          <p className="eyebrow">Hero</p>
          <h1>{brand.name}</h1>
          <p className="lede">{brand.tagline}</p>
        </div>
        <AppCard />
      </div>
    );
  }
  if (variant === "company") {
    return (
      <div>
        <p className="eyebrow">Publisher</p>
        <h1>{brand.publisher}</h1>
        <ul className="hero-facts company-facts">
          <li><b>{brand.version}</b><span>App version</span></li>
          <li><b>3</b><span>Engines: yt-dlp, gallery-dl, ffmpeg</span></li>
          <li><b>0</b><span>Accounts required</span></li>
          <li><b>Free</b><span>No paid plan</span></li>
        </ul>
      </div>
    );
  }
  if (variant === "vector") {
    return (
      <div className="vector-hero">
        <div className="vector-shapes" aria-hidden="true"><i /><i /><i /></div>
        <h1>Local files. Visible errors.</h1>
      </div>
    );
  }
  if (variant === "type") {
    return <h1 className="type-hero">Keep the file.</h1>;
  }
  if (variant === "overlap") {
    return (
      <div className="overlap-hero">
        <h1>Install once. Download from the app.</h1>
        <article className="card overlap-card">
          <h2>Windows, Linux, and Mac</h2>
          <p>The Mac tab stays empty until a universal build is produced on a Mac.</p>
          <Link className="button" to="/download">See the files</Link>
        </article>
      </div>
    );
  }
  if (variant === "device") {
    return (
      <div>
        <p className="eyebrow">Hero</p>
        <h1>The window you install</h1>
        <div className="interface-frame">
          <div className="mock-window">
            <div className="mock-top"><span /><span /><span /><b>{brand.name}</b></div>
            <div className="mock-body">
              <div className="mock-side"><b>Video</b><span>Gallery</span><span>History</span><span>Settings</span></div>
              <div className="mock-main">
                <div className="mock-row"><i /> 1080p · en · mp4 <em>★</em></div>
                <div className="mock-bar"><span /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (variant === "overlay") {
    return (
      <figure className="overlay-hero">
        <img src="/screenshots/formats.svg" alt="" />
        <figcaption>
          <h1>Every format stays on its own row</h1>
          <Link className="button" to="/work/detail/formats">Open the screen</Link>
        </figcaption>
      </figure>
    );
  }
  return (
    <div className="showcase-hero">
      <p className="eyebrow">Hero</p>
      <h1>Video</h1>
      <h1>Playlist</h1>
      <h1>Gallery</h1>
    </div>
  );
}

function Article({ page }) {
  if (page.path === "/about/advance") {
    return (
      <section className="wrap section grid three">
        {pieces.map((item) => (
          <article key={item.slug} className="card">
            <img src={item.src} alt="" />
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </section>
    );
  }
  if (page.path === "/approach") {
    const steps = [
      ["1", "Copy the address", "A video, a playlist, a radio mix, or a gallery."],
      ["2", "Pick the rows", "Format id, language, chapters, or the playlist items that are not finished."],
      ["3", "Read the result", "The file lands in your folder, or the screen shows the engine’s own text."],
    ];
    return (
      <section className="wrap section grid three">
        {steps.map(([n, title, text]) => (
          <article key={n} className="card">
            <p className="kicker">{n}</p>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>
    );
  }
  if (page.path === "/mission") {
    return (
      <section className="wrap section grid two">
        <article className="card"><h2>On your machine</h2><p>A video, a playlist, or a gallery stays in a folder you chose. A failure keeps the engine’s own text.</p></article>
        <article className="card"><h2>What that means</h2><Points points={page.points} /></article>
      </section>
    );
  }
  if (page.path === "/history-page") {
    return (
      <section className="wrap section">
        <ol className="timeline">
          {page.points.map((point) => <li key={point}><b>{brand.version}</b><span>{point}</span></li>)}
        </ol>
      </section>
    );
  }
  return (
    <section className="wrap section article-split">
      <div>
        <Points points={page.points} />
        <Link className="button" to="/download">Download</Link>
      </div>
      <Shot src={pieces[0].src} title={pieces[0].title} text={pieces[0].text} />
    </section>
  );
}

function Principles() {
  const notes = [
    ["No invented numbers", "This site does not publish a download count, a star rating, or a review it cannot show."],
    ["No account", "The app does not ask you to sign in. History stays on the computer."],
    ["Real installers only", "The download page lists files that were built. The macOS tab is empty until a Mac build exists."],
    ["Engine text", "A failure shows the program’s output and, when a check fails, the exit code."],
  ];
  return (
    <section className="wrap section grid two">
      {notes.map(([title, text]) => (
        <article key={title} className="card">
          <h2>{title}</h2>
          <p>{text}</p>
        </article>
      ))}
    </section>
  );
}

function Team() {
  return (
    <section className="wrap section team-wrap">
      <article className="card team-card">
        <img src="/logo.png" alt="" width="72" height="72" />
        <h2>{brand.publisher}</h2>
        <p>Publishes {brand.name} {brand.version}. There is no staff list and no office photo.</p>
        <p><a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a></p>
        <p><a href={brand.publisherUrl}>{brand.publisherUrl}</a></p>
      </article>
    </section>
  );
}

function Careers() {
  return (
    <section className="wrap section">
      <p>There are no open roles on this page.</p>
      <article className="card">
        <h2>Desktop</h2>
        <p>A note about the installed app, for anyone who writes in. It is not a job listing.</p>
        <Link className="button" to="/careers/desktop">Read the note</Link>
      </article>
    </section>
  );
}

function Career() {
  return (
    <article className="page-narrow prose">
      <p>The installed program is Electron. This website is the Vite project that serves the installers. Video and audio go through yt-dlp. Galleries go through gallery-dl. ffmpeg merges and converts.</p>
      <p>A Mac build is made on a Mac. The Windows setup is a custom installer. Linux ships a deb package and an AppImage.</p>
      <p>This page is not a job offer. Write to <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a> if you have a question about the app.</p>
    </article>
  );
}

function Services() {
  return (
    <section className="wrap section">
      <div className="grid three">
        {pieces.map((item) => (
          <article key={item.slug} className="card">
            <p className="kicker">{item.tag}</p>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
      <p className="section-more"><Link className="button" to="/services/desktop">The desktop downloader</Link></p>
    </section>
  );
}

function ServiceDetail() {
  return (
    <article className="page-narrow prose">
      <p>{brand.name} is the program the installer puts on the computer. This website does not download videos for you.</p>
      <h2>What you do in the app</h2>
      <ol>
        <li>Paste a video, playlist, channel, radio, or gallery URL.</li>
        <li>Pick a format id, a language, chapters, or the playlist rows that still need a try.</li>
        <li>The file is written to the folder you chose. A failure keeps the engine’s text.</li>
      </ol>
      <p>Cookies stay on your machine. The tray switches start off. aria2c is optional, from 1 to 16 connections.</p>
      <p><Link className="button" to="/download">Download {brand.version}</Link></p>
    </article>
  );
}

function CaseStudy({ piece }) {
  const item = pieces.find((entry) => entry.slug === piece);
  return (
    <section className="wrap section article-split">
      <Shot src={item.src} title={item.title} text={item.text} />
      <div>
        <p className="kicker">{item.tag}</p>
        <h2>{item.title}</h2>
        <p>{item.text}</p>
        <Link className="button" to="/download">Get the app</Link>
      </div>
    </section>
  );
}

function Detail({ piece }) {
  const item = pieces.find((entry) => entry.slug === piece);
  return (
    <article className="page-narrow">
      <img className="detail-shot" src={item.src} alt={item.title} />
      <p>{item.text}</p>
      <p><Link to={`/work/case/${item.slug}`}>Case note</Link> · <Link to="/docs">Documentation</Link></p>
    </article>
  );
}

function Journal({ layout }) {
  return (
    <section className={`wrap section journal-grid ${layout}`}>
      {stories.map((story) => (
        <article key={story.slug} className="card">
          <p className="kicker">Guide</p>
          <h2><Link to={`/journal/${story.slug}`}>{story.title}</Link></h2>
          <p>{story.text}</p>
          <Link to={story.href}>Open the doc</Link>
        </article>
      ))}
    </section>
  );
}

function Story({ slug, minimal }) {
  const story = stories.find((entry) => entry.slug === slug);
  return (
    <article className={minimal ? "page-narrow prose story-minimal" : "page-narrow prose"}>
      <p>{story.text}</p>
      <p><Link className="button" to={story.href}>Read the documentation</Link></p>
    </article>
  );
}

function Contact({ variant }) {
  const facts = (
    <aside className="card contact-facts">
      <h2>Email</h2>
      <p><a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a></p>
      <p>No phone number and no street address are published.</p>
      <p><Link to="/faq">Questions we already answered</Link></p>
    </aside>
  );
  if (variant === "split") {
    return (
      <section className="wrap section contact-split">
        <MailForm id="contact-split" />
        {facts}
      </section>
    );
  }
  if (variant === "card") {
    return (
      <section className="wrap section contact-card-wrap">
        <div className="card contact-card">
          <MailForm id="contact-card" />
        </div>
      </section>
    );
  }
  return (
    <section className="wrap section contact-stack">
      {facts}
      <MailForm id="contact-stack" />
    </section>
  );
}

function Auth({ variant }) {
  const copy = {
    in: "There is no account to sign in to. Settings and history stay on your computer.",
    up: "There is no account to create. Download the app and run it.",
    reset: "There is no password to recover. This site does not store one.",
  };
  return (
    <section className="wrap section">
      <form className="auth-card card" onSubmit={(event) => event.preventDefault()}>
        <p>{copy[variant]}</p>
        <label>Email <input type="email" name="email" autoComplete="off" disabled placeholder="Not used" /></label>
        {variant === "reset" ? null : (
          <label>Password <input type="password" name="password" autoComplete="off" disabled placeholder="Not used" /></label>
        )}
        <button className="button" type="button" disabled>No account on this site</button>
        <Link to="/download">Get the app</Link>
      </form>
    </section>
  );
}

function Pricing() {
  return (
    <section className="wrap section price-grid">
      <article className="card price-card">
        <p className="kicker">The app</p>
        <h2>$0</h2>
        <p>Version {brand.version}. Formats, playlists, galleries, history, and settings are included.</p>
        <ul className="point-list">
          <li><Icon name="dot" size={16} /> Windows setup and portable exe</li>
          <li><Icon name="dot" size={16} /> Linux deb and AppImage</li>
          <li><Icon name="dot" size={16} /> macOS when a Mac build exists</li>
        </ul>
        <Link className="button" to="/download">Download</Link>
      </article>
      <article className="card price-card">
        <p className="kicker">Optional</p>
        <h2>Sponsor</h2>
        <p>The app stays the same if you do not. The donation page keeps a QR image ready for a code you add later.</p>
        <Link className="button ghost" to="/donate">Donation page</Link>
      </article>
    </section>
  );
}

function Faq() {
  return (
    <section className="wrap section faq-list">
      {faqs.map(([question, answer], index) => (
        <details key={question} className="faq-item" open={index === 0}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}

function Maintenance() {
  return (
    <section className="maint">
      <p className="eyebrow">Status</p>
      <h1>The download site is online</h1>
      <p>This is the maintenance layout. Use it if the site is taken down for an update. Right now the installers are available.</p>
      <div className="cta-row">
        <Link className="button" to="/">Home</Link>
        <Link className="button ghost" to="/download">Download</Link>
      </div>
    </section>
  );
}

function Index() {
  const fixed = [
    ["/", "Home"],
    ["/download", "Download"],
    ["/docs", "Documentation"],
    ["/donate", "Donate"],
    ["/privacy", "Privacy"],
    ["/terms", "Terms"],
  ];
  const groups = [...new Set(sitePages.map((page) => page.group))];
  return (
    <section className="wrap section page-index">
      <div>
        <h2>Product</h2>
        <ul>
          {fixed.map(([href, label]) => <li key={href}><Link to={href}>{label}</Link></li>)}
        </ul>
      </div>
      {groups.map((group) => (
        <div key={group}>
          <h2>{group}</h2>
          <ul>
            {sitePages.filter((page) => page.group === group).map((page) => (
              <li key={page.path}><Link to={page.path}>{page.title}</Link></li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function TabsDemo() {
  const [tab, setTab] = useState("Video");
  const copy = {
    Video: "yt-dlp returns the format list. Language tags and premium marks stay on the row.",
    Audio: "You can keep the sound as its own file.",
    Gallery: "gallery-dl writes the album. The log is the engine’s output.",
  };
  return (
    <div>
      <div className="filter-row" role="tablist" aria-label="Sample tabs">
        {Object.keys(copy).map((name) => (
          <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>{name}</button>
        ))}
      </div>
      <p role="tabpanel">{copy[tab]}</p>
    </div>
  );
}

function TypingLine() {
  const words = ["a video", "a playlist", "a radio mix", "a gallery"];
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setIndex((value) => (value + 1) % words.length), 1600);
    return () => clearInterval(id);
  }, []);
  return <h2 className="typing-line">Save {words[index]}</h2>;
}

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="button" type="button" onClick={() => setOpen(true)}>Open a note</button>
      {open ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Note" onClick={() => setOpen(false)}>
          <div onClick={(event) => event.stopPropagation()}>
            <h2>The site does not start a download</h2>
            <p>Install the desktop app. The file is saved on that computer.</p>
            <button className="button" type="button" onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function DrawerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="button" type="button" onClick={() => setOpen(true)}>Open the side panel</button>
      {open ? (
        <div className="drawer-layer" onClick={() => setOpen(false)}>
          <aside className="drawer" role="dialog" aria-modal="true" aria-label="Side panel" onClick={(event) => event.stopPropagation()}>
            <h2>Pages</h2>
            <Link to="/download" onClick={() => setOpen(false)}>Download</Link>
            <Link to="/docs" onClick={() => setOpen(false)}>Documentation</Link>
            <Link to="/contact" onClick={() => setOpen(false)}>Contact</Link>
            <button className="button ghost" type="button" onClick={() => setOpen(false)}>Close</button>
          </aside>
        </div>
      ) : null}
    </>
  );
}

function Element({ name }) {
  const body = {
    accordion: (
      <div className="faq-list">
        {faqs.slice(0, 3).map(([question, answer]) => (
          <details key={question} className="faq-item"><summary>{question}</summary><p>{answer}</p></details>
        ))}
      </div>
    ),
    "action-box": (
      <div className="action-box">
        <h2>Get the installer</h2>
        <p>Windows, Linux, and a Mac build when one exists.</p>
        <Link className="button" to="/download">Download</Link>
      </div>
    ),
    alerts: (
      <div className="alert-stack">
        <p className="notice">The macOS tab is empty until a real build is added.</p>
        <p className="banner error">A failed engine check shows the exit code, not a blank error.</p>
        <p className="alert-ok">History and settings stay on this computer.</p>
      </div>
    ),
    animation: (
      <div className="grid three rise-row">
        {pieces.slice(0, 3).map((item) => <article key={item.slug} className="card rise"><h2>{item.title}</h2><p>{item.text}</p></article>)}
      </div>
    ),
    avatar: (
      <div className="avatar-row">
        <img src="/logo.png" alt="" width="72" height="72" />
        <div><b>{brand.publisher}</b><span>Publisher of {brand.name}</span></div>
      </div>
    ),
    blockquote: (
      <blockquote>
        <p>The links you paste and the files you save stay on your computer.</p>
        <cite>{brand.name} {brand.version}</cite>
      </blockquote>
    ),
    breadcrumbs: (
      <nav className="crumbs ink" aria-label="Sample breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/docs">Documentation</Link><span aria-hidden="true">/</span><span>Installation</span>
      </nav>
    ),
    buttons: (
      <div className="cta-row">
        <Link className="button" to="/download">Primary</Link>
        <Link className="button ghost" to="/docs">Ghost</Link>
        <button className="button" type="button" disabled>Disabled</button>
      </div>
    ),
    cards: (
      <div className="grid three">
        {pieces.slice(0, 3).map((item) => <article key={item.slug} className="card"><h2>{item.title}</h2><p>{item.text}</p></article>)}
      </div>
    ),
    clients: (
      <ul className="tool-row">
        <li><b>yt-dlp</b><span>Video and audio</span></li>
        <li><b>gallery-dl</b><span>Images</span></li>
        <li><b>ffmpeg</b><span>Merge and convert</span></li>
        <li><b>aria2c</b><span>Optional</span></li>
      </ul>
    ),
    counter: (
      <ul className="counter-row">
        <li><b>{brand.version}</b><span>Current version</span></li>
        <li><b>3</b><span>Engines</span></li>
        <li><b>3</b><span>Systems. Mac builds are made on a Mac.</span></li>
        <li><b>0</b><span>Accounts</span></li>
      </ul>
    ),
    decorations: <div className="vector-shapes" aria-hidden="true"><i /><i /><i /></div>,
    divider: (
      <div className="divider-sample">
        <p>Above the line.</p>
        <hr />
        <p>Below the line.</p>
      </div>
    ),
    "feature-box": (
      <article className="card feature-box">
        <span className="icon-bubble"><Icon name="shield" /></span>
        <h2>On your computer</h2>
        <p>No account. The history stays in the app data folder.</p>
      </article>
    ),
    forms: <MailForm id="element-form" />,
    "forms-layout": (
      <div className="contact-split">
        <MailForm id="element-form-layout" />
        <p>Two columns on a wide screen. One column when the window is narrow.</p>
      </div>
    ),
    lightbox: <Shot src={pieces[0].src} title={pieces[0].title} text={pieces[0].text} />,
    map: (
      <div className="map-standin">
        <h2>No public address</h2>
        <p>Write to <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>. This block is not a map of an office.</p>
      </div>
    ),
    filter: <Work layout="filter" />,
    list: (
      <ul className="list-group">
        {pieces.map((item) => <li key={item.slug}><b>{item.title}</b><span>{item.tag}</span></li>)}
      </ul>
    ),
    modal: <ModalDemo />,
    offcanvas: <DrawerDemo />,
    pagination: (
      <nav className="pager" aria-label="Journal pages">
        {stories.map((story, index) => <Link key={story.slug} to={`/journal/${story.slug}`}>{index + 1}</Link>)}
      </nav>
    ),
    preloader: <div className="spinner" role="status" aria-label="Loading sample" />,
    process: (
      <ol className="process-row">
        <li><b>1</b><span>Copy the URL</span></li>
        <li><b>2</b><span>Pick a format</span></li>
        <li><b>3</b><span>Keep the file</span></li>
      </ol>
    ),
    progress: (
      <div>
        <p>A sample bar at 68%. It is not a live download.</p>
        <div className="mock-bar" aria-hidden="true"><span /></div>
      </div>
    ),
    social: (
      <div className="cta-row">
        <a className="button" href={`mailto:${brand.contactEmail}`}>Email</a>
        <a className="button ghost" href={brand.publisherUrl}>quanturatech.com</a>
      </div>
    ),
    table: (
      <table className="plain-table">
        <thead><tr><th>File</th><th>System</th></tr></thead>
        <tbody>
          <tr><td>Windows setup</td><td>Windows 10 and 11, 64-bit</td></tr>
          <tr><td>Portable exe</td><td>Windows, no installer</td></tr>
          <tr><td>deb</td><td>Debian and Ubuntu</td></tr>
          <tr><td>AppImage</td><td>Linux, 64-bit</td></tr>
          <tr><td>dmg and zip</td><td>macOS 11 and newer, after a Mac build exists</td></tr>
        </tbody>
      </table>
    ),
    tabs: <TabsDemo />,
    slider: <PieceSlider />,
    typing: <TypingLine />,
    typography: (
      <div className="type-scale">
        <h2>Heading</h2>
        <p>Body text uses Rubik. Headings use League Spartan.</p>
        <p className="meta">Secondary line in the faint color.</p>
      </div>
    ),
    "video-panel": (
      <div className="video-standin">
        <h2>No background video</h2>
        <p>This panel is a color field. The template’s stock clip is not used.</p>
      </div>
    ),
    player: (
      <div className="player-standin">
        <span className="play-badge static"><Icon name="play" size={28} /></span>
        <p>Playback is in your own player, after the file is on disk.</p>
      </div>
    ),
  };
  return <section className="wrap section element-demo">{body[name]}</section>;
}

function PageBody({ page }) {
  switch (page.kind) {
    case "demo": return <Demo variant={page.variant} />;
    case "article": return <Article page={page} />;
    case "principles": return <Principles />;
    case "team": return <Team />;
    case "careers": return <Careers />;
    case "career": return <Career />;
    case "hero": return <HeroSample variant={page.variant} />;
    case "services": return <Services />;
    case "service-detail": return <ServiceDetail />;
    case "work": return <Work layout={page.layout} />;
    case "case": return <CaseStudy piece={page.piece} />;
    case "detail": return <Detail piece={page.piece} />;
    case "journal": return <Journal layout={page.layout} />;
    case "story": return <Story slug={page.story} minimal={page.minimal} />;
    case "contact": return <Contact variant={page.variant} />;
    case "auth": return <Auth variant={page.variant} />;
    case "pricing": return <Pricing />;
    case "faq": return <Faq />;
    case "maintenance": return <Maintenance />;
    case "index": return <Index />;
    case "element": return <Element name={page.element} />;
    default: return null;
  }
}

export function Studio({ page }) {
  const bare = page.kind === "demo" || page.kind === "hero" || page.kind === "maintenance";
  return (
    <>
      {bare ? null : <Banner page={page} />}
      <PageBody page={page} />
    </>
  );
}

export function MissingPage() {
  return (
    <section className="maint">
      <p className="eyebrow">404</p>
      <h1>This page is not on the site</h1>
      <p>The address does not match a page. The download, the docs, and the full page list are still here.</p>
      <div className="cta-row">
        <Link className="button" to="/">Back home</Link>
        <Link className="button ghost" to="/pages">All pages</Link>
      </div>
    </section>
  );
}
