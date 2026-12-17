# Qt Social Saver

Desktop app and website for saving video, audio, playlists, and image galleries. Qt Social Saver is an independent project. It is a front end for [yt-dlp](https://github.com/yt-dlp/yt-dlp), [gallery-dl](https://github.com/mikf/gallery-dl), and ffmpeg.

The public site at social-saver.vishax.com and the GitHub project `vishalkaleria/social-saver` describe a similar product. That repository has no open-source license. This tree does not contain their source, copy, or screenshots.

## Branding and the donation QR

Name, links, and donation targets live in `packages/brand/index.js`.

The donation page is live and shows a placeholder image. When your QR code is ready, replace `apps/web/public/donate-qr.svg` (or point `donate.qrImage` at a new file). Fill in `donate.coffeeUrl` and `donate.githubSponsorsUrl` to turn those buttons on. Set `githubRepo` to `owner/name` when you want the download page to list GitHub release files.

## Run

The website is the download page. The program people run is the desktop app. `npm run release` builds a Windows portable `.exe`, a Windows setup `.exe`, a Linux AppImage, and a `.deb`, then copies them to the download page. The setup file is an NSIS installer. An `.rpm` is not built here because `rpmbuild` is not installed. A Mac disk image is not built on Linux.

```bash
npm install
npm test
npm run release       # builds Windows .exe and Linux packages, then publishes them on the download page
npm run dev:web       # site at http://127.0.0.1:5173
```

To open the Electron window against the desktop dev server:

```bash
SAVERY_DEV=1 npx electron .
```

If that says Electron failed to install, run `node node_modules/electron/install.js` and try again. The Linux binary for this checkout is already extracted.

Build the static site with `npm run build:web` and the packaged renderer with `npm run build:desktop`. `electron-builder.yml` requests a universal Mac build with a minimum of macOS 11, which is what Intel and Apple silicon (including Sequoia) need. Unsigned Mac builds are quarantined; after you trust the file, run:

```bash
xattr -dr com.apple.quarantine "/Applications/Qt Social Saver.app"
```

Notarizing a Mac build needs your own Apple Developer certificate.

## What the app covers

The behavior below matches the open reports on the upstream tracker, implemented here rather than patched in that repository.

| Report | What this app does |
| --- | --- |
| #29, #11 | Lists every format id, with language tags, and marks premium notes. You can pick a language or a format id. |
| #28 | Progress is read from both newline and carriage-return updates, so the bar moves during the download. |
| #26, #25, #22, #23 | Playlists and channel lists are normalized safely. Failures show yt-dlp’s own message. The download button counts selected items that are not finished or in flight, so a 40/30 split leaves 30 to retry. |
| #24 | Chapters can be split, or individual chapters downloaded. |
| #21 | Site pictures open in a viewer and as normal images, without a download attribute. |
| #19, #1 | Mac packaging targets a universal binary from macOS 11 up. The download page documents the quarantine flag. |
| #17 | Radio and mix URLs are passed through as playlists. |
| #16 | Engine checks report the exit code and command output. |
| #12 | Settings has an ffmpeg path, sent as `--ffmpeg-location`. |
| #8 | Playlist rows, Active, and History sort by status, progress, or title. |
| #7 | SponsorBlock categories are a setting. |
| #4 | Close-to-tray and minimize-to-tray are settings. The tray can show or quit the app. |
| #2 | aria2c can be enabled, with a path and a connection count. |

You are responsible for only downloading media you have the right to save.
