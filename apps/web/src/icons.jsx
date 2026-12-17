export function Icon({ name, size = 22 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  return (
    <svg {...props}>
      {paths[name] || paths.dot}
    </svg>
  );
}

const paths = {
  download: <><path d="M12 4v10" /><path d="m8 10 4 4 4-4" /><path d="M5 19h14" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z" />,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  apple: <path d="M16 7c.8-1 2-1.6 3-1.6-.2 1.2-.8 2.2-1.6 2.9-.8.7-1.7 1.2-2.6 1.2-.2-1 .2-1.8.6-2.5zM12 8.2c.6 0 1.8-.8 3-1.2-1.6-1.8-4.2-1.5-5.2-.2-1.2 1.5-.6 3.8.4 5-1 .2-1.8 1-2.2 2-.8 2 .4 4.6 1.6 6 .8.9 1.6 1.4 2.6 1.4 1 0 1.4-.6 2.8-.6s1.7.6 2.8.6c1 0 1.9-.6 2.6-1.4 1-1.2 1.4-2.4 1.6-3-1.8-.7-2.6-2.6-2.4-4.4.2-1.4 1-2.6 2.2-3.2-1.2-1.4-3-1.8-4-1.8-1.6 0-2.8.8-3.8.8z" />,
  linux: <><path d="M12 3c2 2 2 4 1 6" /><circle cx="9" cy="10" r="1" /><circle cx="15" cy="10" r="1" /><path d="M8 14c1 3 7 3 8 0" /><path d="M7 18c2 2 8 2 10 0" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3z" /></>,
  list: <><path d="M9 7h11M9 12h11M9 17h11" /><path d="M4 7h.01M4 12h.01M4 17h.01" /></>,
  audio: <><path d="M9 18V6l10-2v12" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="16" r="2" /></>,
  image: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="8.5" cy="10" r="1.5" /><path d="m21 16-5-5-9 8" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  sliders: <><path d="M4 7h16M4 12h16M4 17h16" /><circle cx="8" cy="7" r="2" /><circle cx="15" cy="12" r="2" /><circle cx="10" cy="17" r="2" /></>,
  shield: <path d="M12 3 5 6v6c0 4 3 6.5 7 8 4-1.5 7-4 7-8V6z" />,
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  refresh: <><path d="M20 12a8 8 0 1 1-2.3-5.7" /><path d="M20 4v6h-6" /></>,
  offline: <><path d="M4 8h16v10H4z" /><path d="M8 8V6a4 4 0 0 1 8 0v2" /></>,
  spark: <path d="M12 3v4M12 17v4M4.9 6.5l2.8 2.8M16.3 14.7l2.8 2.8M3 12h4M17 12h4M4.9 17.5l2.8-2.8M16.3 9.3l2.8-2.8" />,
  star: <path d="m12 3 2.4 5.2L20 9.2l-4 3.8.9 5.5L12 16.8 7.1 18.5 8 13 4 9.2l5.6-1z" />,
  bug: <><path d="M8 9h8v5a4 4 0 0 1-8 0z" /><path d="M9 9V7a3 3 0 0 1 6 0v2M5 11h3M16 11h3M6 16l2-1M18 16l-2-1M6 8l2 1M18 8l-2 1" /></>,
  code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4" /></>,
  share: <><circle cx="6" cy="12" r="2" /><circle cx="17" cy="7" r="2" /><circle cx="17" cy="17" r="2" /><path d="m8 11 7-3M8 13l7 3" /></>,
  coffee: <><path d="M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" /><path d="M16 9h2a3 3 0 0 1 0 6h-2" /><path d="M8 3v2M12 3v2" /></>,
  heart: <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />,
  warning: <><path d="M12 4 3 19h18z" /><path d="M12 10v4M12 17h.01" /></>,
  book: <><path d="M5 5h10a4 4 0 0 1 4 4v11H8a3 3 0 0 0-3 3z" /><path d="M5 5v15" /></>,
  play: <path d="m9 7 8 5-8 5z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="m20 20-3.5-3.5" /></>,
  external: <><path d="M14 5h5v5" /><path d="M10 14 19 5" /><path d="M19 13v6H5V5h6" /></>,
  dot: <circle cx="12" cy="12" r="3" />,
};
