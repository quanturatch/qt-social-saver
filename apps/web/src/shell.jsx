import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { brand } from "@brand";
import { Icon } from "./icons.jsx";

const links = [
  ["/", "Home", true],
  ["/download", "Download", true],
  ["/docs", "Documentation", false],
  ["/donate", "Donate", true],
];

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("quantura-theme", theme);
}

export function Shell({ children }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("quantura-theme") || "light");
  const location = useLocation();

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header className="site-header">
        <div className="bar">
          <Link to="/" className="brand">
            <img src="/logo.png" alt="" width="32" height="32" />
            <span>{brand.name}</span>
          </Link>
          <button className="menu-button" type="button" aria-expanded={open} aria-controls="site-nav" aria-label="Menu" onClick={() => setOpen((value) => !value)}>
            <Icon name="menu" />
          </button>
          <nav id="site-nav" className={open ? "open" : ""}>
            {links.map(([href, label, end]) => (
              <NavLink key={href} to={href} end={end}>{label}</NavLink>
            ))}
            {brand.githubUrl ? (
              <a className="external" href={brand.githubUrl}>GitHub <Icon name="external" size={14} /></a>
            ) : null}
            <Link className="button nav-download" to="/download">Download</Link>
          </nav>
          <button
            type="button"
            className="theme-button"
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            onClick={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-brand">
            <img src="/logo.png" alt="" width="28" height="28" />
            <strong>{brand.name}</strong>
            <span>© {new Date().getFullYear()} {brand.publisher}. All rights reserved.</span>
          </div>
          <div className="footer-links">
            <Link to="/download">Download</Link>
            <Link to="/docs">Docs</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>
          </div>
        </div>
      </footer>
    </>
  );
}

export function Shot({ src, title, text }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <figure className="shot card">
      <button type="button" onClick={() => setOpen(true)} aria-label={`View ${title} full size`}>
        <img src={src} alt={title} />
      </button>
      <figcaption>
        <h3>{title}</h3>
        <p>{text}</p>
      </figcaption>
      {open ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={title} data-testid="lightbox" onClick={() => setOpen(false)}>
          <div onClick={(event) => event.stopPropagation()}>
            <img src={src} alt={title} />
            <div className="lightbox-actions">
              <a href={src} target="_blank" rel="noreferrer">Open original</a>
              <button type="button" onClick={() => setOpen(false)}>Close</button>
            </div>
          </div>
        </div>
      ) : null}
    </figure>
  );
}
