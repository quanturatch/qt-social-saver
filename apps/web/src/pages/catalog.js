import { brand } from "@brand";

export const pieces = [
  { slug: "formats", src: "/screenshots/formats.svg", title: "Format list", tag: "Video", text: "Every format id stays on its own row, with the language tag and a premium mark when the site sends one." },
  { slug: "playlists", src: "/screenshots/playlist.svg", title: "Playlist queue", tag: "Video", text: "A playlist, channel, or radio mix stays a list. You tick the rows, and a retry counts only the ones that are not finished or already running." },
  { slug: "gallery", src: "/screenshots/gallery.svg", title: "Gallery log", tag: "Images", text: "gallery-dl saves albums and profiles. The log on screen is the engine’s own output." },
  { slug: "history", src: "/screenshots/history.svg", title: "Download history", tag: "Library", text: "Finished, failed, and cancelled jobs stay on this computer. Sort them by status, progress, or title." },
  { slug: "settings", src: "/screenshots/settings.svg", title: "Settings", tag: "App", text: "Folders, a filename template, cookies, SponsorBlock, aria2c, an ffmpeg path, and the tray switches live here. Tray switches start off." },
  { slug: "engines", src: "/screenshots/engines.svg", title: "Engines", tag: "App", text: "A check shows the version or the exit code and the command output. It does not say “unknown error” when the command returned nothing." },
];

export const stories = [
  { slug: "install", href: "/docs/getting-started", title: "Install the desktop app", text: "Windows setup, the portable exe, a deb package, or an AppImage. macOS builds are made on a Mac." },
  { slug: "first-file", href: "/docs/downloading-media", title: "Save the first file", text: "Paste a link, pick a format id, and the file lands in the folder you chose." },
  { slug: "playlists", href: "/docs/playlists", title: "Playlists, channels, and radio", text: "YouTube radio and mix URLs stay intact, including list=RD links." },
  { slug: "options", href: "/docs/download-options", title: "Quality, language, and chapters", text: "Pick a language tag, a premium format, every chapter, or a section range." },
  { slug: "cookies", href: "/docs/advanced/cookies", title: "Signed-in pages", text: "Point the app at a cookies file or a browser profile when a page asks you to sign in." },
  { slug: "engines", href: "/docs/updating", title: "When an engine fails", text: "The row keeps the engine text. A missing program shows the exit code." },
];

export const faqs = [
  ["Does the app need an account?", "No. There is no sign-in. Settings and history stay in the app data folder on your computer."],
  ["Where do the installers come from?", "This website. The download page lists the Windows setup, the portable exe, the deb package, and the AppImage that were built for this version."],
  ["Why is macOS empty?", "A universal Mac build has to be made on a Mac. Until that file exists, the macOS tab says so instead of offering a fake installer."],
  ["What if Windows SmartScreen warns me?", "This build is not signed with a paid certificate. Choose More info, then Run anyway."],
  ["Can I download a members-only page?", "Only when you have the right to, and when you give the app a cookies file or browser profile. The app does not store that file on our server."],
  ["What does a failed download show?", "The text the engine printed, including the exit code when a check command failed."],
];

const aboutLead = `${brand.name} is the desktop program. This website is only where you download it. yt-dlp handles video and audio. gallery-dl handles image galleries. ffmpeg merges and converts.`;

export const elementPages = [
  ["accordion", "Accordion"],
  ["action-box", "Action box"],
  ["alerts", "Alerts"],
  ["animation", "Animation"],
  ["avatar", "Avatar"],
  ["blockquote", "Blockquote"],
  ["breadcrumbs", "Breadcrumbs"],
  ["buttons", "Buttons"],
  ["cards", "Cards"],
  ["clients", "Tools we ship with"],
  ["counter", "Counters"],
  ["decorations", "Decorations"],
  ["divider", "Divider"],
  ["feature-box", "Feature box"],
  ["forms", "Form"],
  ["forms-layout", "Form layout"],
  ["lightbox", "Lightbox"],
  ["map", "Location"],
  ["filter", "Filter"],
  ["list", "List group"],
  ["modal", "Modal"],
  ["offcanvas", "Offcanvas"],
  ["pagination", "Pagination"],
  ["preloader", "Preloader"],
  ["process", "Process"],
  ["progress", "Progress"],
  ["social", "Contact links"],
  ["table", "Table"],
  ["tabs", "Tabs"],
  ["slider", "Slider"],
  ["typing", "Cycling headline"],
  ["typography", "Typography"],
  ["video-panel", "Video panel"],
  ["player", "Player"],
];

export const sitePages = [
  { path: "/demo/agency-classic", kind: "demo", variant: "agency-classic", group: "Demos", title: "Agency classic", kicker: "Demos" },
  { path: "/demo/agency-trendy", kind: "demo", variant: "trendy", group: "Demos", title: "Agency trendy", kicker: "Demos" },
  { path: "/demo/agency-modern", kind: "demo", variant: "modern", group: "Demos", title: "Agency modern", kicker: "Demos" },
  { path: "/demo/studio", kind: "demo", variant: "studio", group: "Demos", title: "Studio showcase", kicker: "Demos" },
  { path: "/demo/creative", kind: "demo", variant: "creative", group: "Demos", title: "Creative agency", kicker: "Demos" },
  { path: "/demo/digital", kind: "demo", variant: "digital", group: "Demos", title: "Digital studio", kicker: "Demos" },
  { path: "/demo/portfolio", kind: "demo", variant: "portfolio", group: "Demos", title: "Portfolio showcase", kicker: "Demos" },
  { path: "/demo/corporate", kind: "demo", variant: "corporate", group: "Demos", title: "Corporate", kicker: "Demos" },
  { path: "/demo/personal", kind: "demo", variant: "personal", group: "Demos", title: "Personal portfolio", kicker: "Demos" },

  { path: "/about", kind: "article", group: "Pages", title: `About ${brand.publisher}`, kicker: "About", lede: aboutLead, points: ["The app runs on the computer.", "The site only serves the installers.", "Engines do the downloading."] },
  { path: "/about/advance", kind: "article", group: "Pages", title: "The pieces inside the app", kicker: "About", lede: "Six screens cover the work: formats, the queue, galleries, history, settings, and engines.", points: pieces.map((item) => item.title) },
  { path: "/about/agency", kind: "article", group: "Pages", title: `${brand.publisher} publishes the app`, kicker: "About", lede: `${brand.publisher} publishes ${brand.name} and this download site. Questions go to ${brand.contactEmail}.`, points: ["No account on the website.", "No analytics cookies.", "Donation links stay off until a real URL is set."] },
  { path: "/approach", kind: "article", group: "Pages", title: "How a download is handled", kicker: "Approach", lede: "Paste a URL. The app asks the engine what is there. You pick rows. The file is written to a folder you chose.", points: ["Playlist and radio URLs are passed through.", "A retry skips rows that already finished or are running.", "Chapter splits use the engine’s own section flags."] },
  { path: "/mission", kind: "article", group: "Pages", title: "Mission and vision", kicker: "About", lede: "Keep a copy of a video, a playlist, or a gallery on your own machine, and show the engine’s real result when that fails.", points: ["Local files.", "Visible errors.", "Free of accounts."] },
  { path: "/history-page", kind: "article", group: "Pages", title: "What version 1.0.0 includes", kicker: "History", lede: `Version ${brand.version} ships the desktop app, the Windows setup and portable exe, a deb package, and an AppImage.`, points: ["Languages and premium format marks.", "SponsorBlock categories.", "Optional aria2c, 1 to 16 connections.", "Close-to-tray and minimize-to-tray, both off until you turn them on."] },
  { path: "/testimonials", kind: "principles", group: "Pages", title: "What stays true", kicker: "Notes" },
  { path: "/why-choose-us", kind: "article", group: "Pages", title: "Why this is a desktop app", kicker: "About", lede: "The program is installed or run from a portable file. This website is not the downloader.", points: ["Windows setup and portable exe.", "Linux deb and AppImage.", "Mac builds appear here only after they exist."] },
  { path: "/team", kind: "team", group: "Pages", title: "About the publisher", kicker: "Team" },
  { path: "/careers", kind: "careers", group: "Pages", title: "Careers", kicker: "Team" },
  { path: "/careers/desktop", kind: "career", group: "Pages", title: "Desktop work", kicker: "Careers" },

  ...["form", "title-video", "split", "company", "vector", "type", "overlap", "device", "overlay", "showcase"].map((variant, index) => ({
    path: `/heroes/${variant}`,
    kind: "hero",
    variant,
    group: "Heroes",
    title: `Hero ${index + 1}: ${variant}`,
    kicker: "Heroes",
  })),

  { path: "/services", kind: "services", group: "Services", title: "What the app saves", kicker: "Services" },
  { path: "/services/desktop", kind: "service-detail", group: "Services", title: "The desktop downloader", kicker: "Services" },

  ...[
    ["grid-3", "cols-3", "Classic grid, 3 columns"],
    ["grid-4", "cols-4", "Classic grid, 4 columns"],
    ["grid-6", "cols-6", "Full-width 6 columns"],
    ["masonry-3", "masonry cols-3", "Masonry, 3 columns"],
    ["masonry-4", "masonry cols-4", "Masonry, 4 columns"],
    ["masonry-6", "masonry cols-6", "Masonry, full width"],
    ["metro-3", "metro cols-3", "Metro grid, 3 columns"],
    ["metro-4", "metro cols-4", "Metro grid, 4 columns"],
    ["metro-filter", "filter", "Metro grid with a filter"],
    ["overlay", "overlay cols-3", "Color overlay"],
    ["grayscale", "gray cols-3", "Grayscale until hover"],
    ["uneven", "uneven", "Uneven grid"],
    ["hover", "hover cols-3", "Title inside the tile"],
    ["broken", "broken", "Broken grid"],
    ["appear", "appear cols-3", "Tiles in a row"],
    ["overlap", "overlap", "Overlap"],
    ["overlap-reveal", "overlap reveal", "Overlap reveal"],
    ["overlap-tilt", "overlap tilt", "Overlap tilt"],
    ["slider", "slider", "Slider"],
    ["text", "text-only", "Text reveal"],
    ["dark", "dark-board cols-3", "Full-width dark"],
  ].map(([slug, layout, title]) => ({
    path: `/work/${slug}`,
    kind: "work",
    layout,
    group: "Work",
    title,
    kicker: "Work",
  })),
  { path: "/work/case/formats", kind: "case", piece: "formats", group: "Work", title: "Case: format list", kicker: "Work" },
  { path: "/work/case/playlists", kind: "case", piece: "playlists", group: "Work", title: "Case: playlists", kicker: "Work" },
  { path: "/work/case/gallery", kind: "case", piece: "gallery", group: "Work", title: "Case: galleries", kicker: "Work" },
  { path: "/work/case/engines", kind: "case", piece: "engines", group: "Work", title: "Case: engines", kicker: "Work" },
  { path: "/work/detail/formats", kind: "detail", piece: "formats", group: "Work", title: "Format list", kicker: "Work" },
  { path: "/work/detail/playlists", kind: "detail", piece: "playlists", group: "Work", title: "Playlist queue", kicker: "Work" },

  { path: "/journal/classic", kind: "journal", layout: "cols-3", group: "Journal", title: "Journal", kicker: "Journal" },
  { path: "/journal/metro", kind: "journal", layout: "metro cols-3", group: "Journal", title: "Journal, metro", kicker: "Journal" },
  { path: "/journal/minimal", kind: "journal", layout: "minimal", group: "Journal", title: "Journal, minimal", kicker: "Journal" },
  { path: "/journal/text", kind: "journal", layout: "text-only", group: "Journal", title: "Journal, text", kicker: "Journal" },
  ...stories.map((story) => ({
    path: `/journal/${story.slug}`,
    kind: "story",
    story: story.slug,
    group: "Journal",
    title: story.title,
    kicker: "Journal",
  })),
  { path: "/journal/formats-note", kind: "story", story: "options", group: "Journal", title: "Quality and format options", kicker: "Journal", minimal: true },

  { path: "/contact", kind: "contact", variant: "stack", group: "Contact", title: "Contact", kicker: "Contact" },
  { path: "/contact/split", kind: "contact", variant: "split", group: "Contact", title: "Contact", kicker: "Contact" },
  { path: "/contact/card", kind: "contact", variant: "card", group: "Contact", title: "Contact", kicker: "Contact" },

  { path: "/sign-in", kind: "auth", variant: "in", group: "Account", title: "Sign in", kicker: "Account" },
  { path: "/sign-up", kind: "auth", variant: "up", group: "Account", title: "Sign up", kicker: "Account" },
  { path: "/password", kind: "auth", variant: "reset", group: "Account", title: "Password recovery", kicker: "Account" },

  { path: "/pricing", kind: "pricing", group: "Pages", title: "Pricing", kicker: "Pricing" },
  { path: "/faq", kind: "faq", group: "Pages", title: "Frequently asked questions", kicker: "FAQ" },
  { path: "/maintenance", kind: "maintenance", group: "Pages", title: "Maintenance", kicker: "Status" },
  { path: "/pages", kind: "index", group: "Pages", title: "All pages", kicker: "Index" },

  ...elementPages.map(([slug, title]) => ({
    path: `/elements/${slug}`,
    kind: "element",
    element: slug,
    group: "Elements",
    title,
    kicker: "Elements",
  })),
];

function menuItems(group) {
  return sitePages.filter((page) => page.group === group).map((page) => ({ href: page.path, label: page.title }));
}

export const navMenus = [
  { label: "Demos", items: [{ href: "/", label: "Classic default" }, ...menuItems("Demos")] },
  {
    label: "Pages",
    columns: [
      { title: "Company", items: [...menuItems("Pages").filter((item) => item.href !== "/pages"), { href: "/pages", label: "All pages" }] },
      { title: "Services", items: menuItems("Services") },
      { title: "Heroes", items: menuItems("Heroes") },
      { title: "Elements", items: menuItems("Elements") },
    ],
  },
  { label: "Work", wide: true, items: menuItems("Work") },
  { label: "Journal", items: menuItems("Journal") },
  { label: "Contact", items: [{ href: "/contact", label: "Contact" }, { href: "/contact/split", label: "Split contact" }, { href: "/contact/card", label: "Card contact" }, { href: "/sign-in", label: "Sign in" }, { href: "/sign-up", label: "Sign up" }, { href: "/password", label: "Password recovery" }] },
];
