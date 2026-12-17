import fs from "node:fs";
import path from "node:path";

const source = path.resolve("release");
const directory = path.resolve("apps/web/public/downloads");
fs.mkdirSync(directory, { recursive: true });
const version = JSON.parse(fs.readFileSync("package.json", "utf8")).version;
const pattern = /\.(exe|dmg|zip|AppImage|deb|rpm)$/i;
for (const name of fs.readdirSync(directory)) {
  if (pattern.test(name) || name === "latest.json") fs.rmSync(path.join(directory, name), { force: true });
}
const names = fs.existsSync(source) ? fs.readdirSync(source).filter((name) => pattern.test(name)) : [];
const assets = names.map((name) => {
  fs.copyFileSync(path.join(source, name), path.join(directory, name));
  return {
    name,
    size: fs.statSync(path.join(directory, name)).size,
    browser_download_url: `/downloads/${encodeURIComponent(name)}`,
  };
});
const release = {
  tag_name: `v${version}`,
  name: version,
  html_url: "",
  assets,
};
fs.writeFileSync(path.join(directory, "latest.json"), `${JSON.stringify(release, null, 2)}\n`);
console.log(`Wrote ${assets.length} installer${assets.length === 1 ? "" : "s"} to apps/web/public/downloads/latest.json`);
for (const asset of assets) console.log(`  ${asset.name}  ${asset.size}`);
