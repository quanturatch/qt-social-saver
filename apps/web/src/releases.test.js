import assert from "node:assert/strict";
import test from "node:test";
import { classifyReleaseAssets, detectOS } from "./releases.js";

test("release assets become Windows exe, Mac, and Linux downloads", () => {
  const grouped = classifyReleaseAssets([
    { name: "latest.yml", size: 10, browser_download_url: "/downloads/latest.yml" },
    { name: "QuanturaSaver-Windows-1.0.0-x64-Setup.exe.blockmap", size: 10, browser_download_url: "/x" },
    { name: "QuanturaSaver-Windows-1.0.0-x64-Setup.exe", size: 174000000, browser_download_url: "/downloads/setup.exe" },
    { name: "QuanturaSaver-Windows-1.0.0-x64-Portable.exe", size: 174000000, browser_download_url: "/downloads/portable.exe" },
    { name: "QuanturaSaver-Mac-1.0.0.dmg", size: 180000000, browser_download_url: "/downloads/app.dmg" },
    { name: "QuanturaSaver-Mac-1.0.0.zip", size: 180000000, browser_download_url: "/downloads/app.zip" },
    { name: "QuanturaSaver-Linux-1.0.0-x64.AppImage", size: 200000000, browser_download_url: "/downloads/app.AppImage" },
    { name: "QuanturaSaver-Linux-1.0.0-amd64.deb", size: 190000000, browser_download_url: "/downloads/app.deb" },
    { name: "QuanturaSaver-Linux-1.0.0-x64.rpm", size: 190000000, browser_download_url: "/downloads/app.rpm" },
  ]);
  assert.deepEqual(grouped.windows.map((file) => file.type), ["exe", "exe"]);
  assert.equal(grouped.windows.find((file) => file.description.startsWith("Recommended")).downloadUrl, "/downloads/setup.exe");
  assert.equal(grouped.windows.find((file) => file.name.includes("Portable")).description, "No installation needed (.exe)");
  assert.equal(grouped.mac.length, 2);
  assert.equal(grouped.linux.length, 3);
  assert.match(grouped.windows[0].size, /MB/);
});

test("the visitor's system picks the download tab", () => {
  assert.equal(detectOS("Mozilla/5.0 (Windows NT 10.0; Win64; x64)"), "windows");
  assert.equal(detectOS("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"), "mac");
  assert.equal(detectOS("Mozilla/5.0 (X11; Linux x86_64)"), "linux");
});
