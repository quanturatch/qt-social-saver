import { brand } from "@brand";

export function PrivacyPage() {
  return (
    <>
    <div className="page-banner">
      <div className="wrap">
        <p className="eyebrow">Privacy</p>
        <h1>Privacy policy</h1>
      </div>
    </div>
    <article className="page-narrow prose">
      <p>Effective 17 December 2026. This policy covers the {brand.name} desktop app and this website, both published by {brand.publisher}.</p>
      <h2>The desktop app</h2>
      <p>The app runs on your computer. It does not have an account system. URLs you paste, files you save, and the download history stay in the app data folder on that computer unless you turn history off or clear it.</p>
      <p>Settings such as folders, filename templates, cookie file paths, and engine paths are stored in the same local folder. Cookie files you choose are read only to pass them to yt-dlp or gallery-dl. They are not uploaded to {brand.publisher}.</p>
      <h2>Update checks</h2>
      <p>Checking or updating yt-dlp contacts GitHub’s release API and downloads a binary from the yt-dlp project. Updating gallery-dl may run your local package installer. Those requests do not include your download history. The app itself does not phone home to {brand.publisher}.</p>
      <h2>This website</h2>
      <p>The site does not use advertising or analytics cookies. The host may keep ordinary server logs (IP address, browser, and the page requested) to operate the site. The theme choice is stored in your browser’s local storage.</p>
      <h2>Contact</h2>
      <p>Questions about this policy: <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>.</p>
    </article>
    </>
  );
}

export function TermsPage() {
  return (
    <>
    <div className="page-banner">
      <div className="wrap">
        <p className="eyebrow">Terms</p>
        <h1>Terms of use</h1>
      </div>
    </div>
    <article className="page-narrow prose">
      <p>Effective 17 December 2026. These terms cover the {brand.name} app and website from {brand.publisher}.</p>
      <h2>The tool</h2>
      <p>{brand.name} is a desktop interface for yt-dlp, gallery-dl, and ffmpeg. Those projects have their own licenses. {brand.publisher} does not host the media you download.</p>
      <h2>Your responsibility</h2>
      <p>You may only download content when you have the right to do so. That includes your own files, public-domain work, Creative Commons material, and anything the site or its owner has allowed. You are responsible for following the terms of the sites you use and the copyright law that applies to you.</p>
      <p>The app is not a way to defeat DRM. If a file is protected, the engines will fail, and that failure is shown as the engine reported it.</p>
      <h2>No warranty</h2>
      <p>The app and website are provided as-is. Sites change their players, and a download that works today can fail tomorrow until yt-dlp or gallery-dl is updated. {brand.publisher} is not liable for lost files, failed downloads, or how you use the saved media.</p>
      <h2>Contact</h2>
      <p>Questions: <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>.</p>
    </article>
    </>
  );
}
