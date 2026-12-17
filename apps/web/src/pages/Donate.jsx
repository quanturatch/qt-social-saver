import { useState } from "react";
import { brand } from "@brand";
import { Icon } from "../icons.jsx";

const help = [
  ["star", "Star the repository", "Show your appreciation once the project is public."],
  ["bug", "Report a real failure", "Include the system, the URL, and the error text from the app."],
  ["code", "Send a patch", "Filename templates, settings, and engine quirks all live in this project."],
  ["share", "Share it", "Point people at this site rather than forwarding installer files."],
];

export function DonatePage() {
  const [tab, setTab] = useState("options");

  return (
    <>
    <div className="page-banner">
      <div className="wrap">
        <p className="eyebrow">Support</p>
        <h1>Support {brand.name}</h1>
        <p>Every contribution helps keep the app and this site available. Thank you.</p>
      </div>
    </div>
    <article className="page-narrow">
      <div className="os-tabs donate-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "options"} onClick={() => setTab("options")}>Donation options</button>
        <button type="button" role="tab" aria-selected={tab === "about"} onClick={() => setTab("about")}>About and impact</button>
      </div>
      {tab === "options" ? (
        <div className="grid two">
          <MoneyCard
            icon="coffee"
            title="Buy the team a coffee"
            eyebrow="Quick one-time support"
            badge="Popular"
            text="A one-time amount toward keeping the download site online."
            href={brand.donate.coffeeUrl}
            label="Buy a coffee"
          />
          <MoneyCard
            icon="heart"
            title="Sponsor on GitHub"
            eyebrow="Ongoing monthly support"
            badge="Recurring"
            text="A monthly sponsor link, once the GitHub Sponsors page exists."
            href={brand.donate.githubSponsorsUrl}
            label="Become a sponsor"
          />
        </div>
      ) : (
        <div>
          <figure className="card qr-card">
            <img src={brand.donate.qrImage} alt="Donation QR code placeholder" data-testid="donate-qr" />
            <figcaption>Your QR code replaces this image. The file is <code>apps/web/public/donate-qr.svg</code>, or change <code>donate.qrImage</code> in the brand file.</figcaption>
          </figure>
          <div className="grid three">
            <article className="card"><h3>The app stays free</h3><p>Downloads, formats, and playlists are not locked behind a plan.</p></article>
            <article className="card"><h3>The site hosts the installers</h3><p>A donation helps pay for the place people download the Windows and Linux files.</p></article>
            <article className="card"><h3>Engines keep changing</h3><p>Sites break extractors. Time goes into keeping yt-dlp and gallery-dl useful inside the app.</p></article>
          </div>
        </div>
      )}
      <section className="card help-box">
        <h2>Other ways to help</h2>
        <p>If you cannot donate, these still help the project.</p>
        <div className="grid four">
          {help.map(([icon, title, text]) => (
            <article key={title} className={`mini card tone-${icon}`}>
              <span className="icon-bubble"><Icon name={icon} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
    </article>
    </>
  );
}

function MoneyCard({ icon, title, eyebrow, badge, text, href, label }) {
  return (
    <article className="card money-card">
      <span className={badge === "Popular" ? "badge" : "badge quiet"}>{badge}</span>
      <h2 className={`money-title ${icon}`}><Icon name={icon} /> {title}</h2>
      <p className="eyebrow">{eyebrow}</p>
      <p>{text}</p>
      {href ? (
        <a className={icon === "heart" ? "button ghost block" : "button block"} href={href}>{label}</a>
      ) : (
        <button className="button block" type="button" disabled>{label}</button>
      )}
    </article>
  );
}
