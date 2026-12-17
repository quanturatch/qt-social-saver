import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const version = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version;
const unpacked = path.join(root, "release", "win-unpacked");
const output = path.join(root, "release", `QuanturaSaver-Windows-${version}-x64-Setup.exe`);
const cache = path.join(os.homedir(), ".cache", "electron-builder");

function findFile(dir, name) {
  if (!fs.existsSync(dir)) return "";
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findFile(full, name);
      if (found) return found;
    } else if (entry.name === name) {
      return full;
    }
  }
  return "";
}

const makensis = findFile(path.join(cache, "nsis-3.0.4.1"), "makensis");
if (!makensis || !makensis.includes(`${path.sep}linux${path.sep}`)) {
  console.error("Linux makensis was not found. Run the portable Windows build once so electron-builder downloads NSIS.");
  process.exit(1);
}
if (!fs.existsSync(path.join(unpacked, "QuanturaSaver.exe"))) {
  console.error("release/win-unpacked/QuanturaSaver.exe is missing. Build the Windows app first.");
  process.exit(1);
}

const nsisdir = path.resolve(makensis, "..", "..");
const icon = path.join(os.tmpdir(), "quantura-saver-icon.ico");
const scriptPath = path.join(os.tmpdir(), "quantura-saver-setup.nsi");
const iconResult = spawnSync("magick", [
  path.join(root, "apps/web/public/logo.png"),
  "-resize", "256x256",
  "-define", "icon:auto-resize=256,128,64,48,32,16",
  icon,
], { stdio: "inherit" });
if (iconResult.status !== 0) process.exit(iconResult.status ?? 1);

const nsi = `Unicode true
!include "MUI2.nsh"

!define APP_NAME "Qt Social Saver"
!define APP_EXE "QuanturaSaver.exe"
!define APP_VERSION "${version}"
!define APP_PUBLISHER "Quantura"

Name "\${APP_NAME}"
OutFile "${output}"
InstallDir "$LOCALAPPDATA\\Qt Social Saver"
InstallDirRegKey HKCU "Software\\Qt Social Saver" "InstallDir"
RequestExecutionLevel user
SetCompressor lzma
ShowInstDetails show

!define MUI_ICON "${icon}"
!define MUI_UNICON "${icon}"
!define MUI_ABORTWARNING

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\\\${APP_EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Launch Qt Social Saver"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Install"
  SetOutPath "$INSTDIR"
  File /r "${unpacked}/*.*"
  WriteUninstaller "$INSTDIR\\Uninstall \${APP_NAME}.exe"
  CreateDirectory "$SMPROGRAMS\\\${APP_NAME}"
  CreateShortcut "$SMPROGRAMS\\\${APP_NAME}\\\${APP_NAME}.lnk" "$INSTDIR\\\${APP_EXE}"
  CreateShortcut "$DESKTOP\\\${APP_NAME}.lnk" "$INSTDIR\\\${APP_EXE}"
  WriteRegStr HKCU "Software\\Qt Social Saver" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\QuanturaSaver" "DisplayName" "\${APP_NAME}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\QuanturaSaver" "DisplayVersion" "\${APP_VERSION}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\QuanturaSaver" "Publisher" "\${APP_PUBLISHER}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\QuanturaSaver" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\QuanturaSaver" "UninstallString" '"$INSTDIR\\Uninstall \${APP_NAME}.exe"'
  WriteRegDWORD HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\QuanturaSaver" "NoModify" 1
  WriteRegDWORD HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\QuanturaSaver" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$INSTDIR\\Uninstall \${APP_NAME}.exe"
  RMDir /r "$INSTDIR"
  Delete "$SMPROGRAMS\\\${APP_NAME}\\\${APP_NAME}.lnk"
  RMDir "$SMPROGRAMS\\\${APP_NAME}"
  Delete "$DESKTOP\\\${APP_NAME}.lnk"
  DeleteRegKey HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\QuanturaSaver"
  DeleteRegKey HKCU "Software\\Qt Social Saver"
SectionEnd
`;

fs.writeFileSync(scriptPath, nsi);
fs.rmSync(output, { force: true });
const result = spawnSync(makensis, [scriptPath], {
  stdio: "inherit",
  env: { ...process.env, NSISDIR: nsisdir },
});
if (result.status !== 0) process.exit(result.status ?? 1);
const size = fs.statSync(output).size;
console.log(`Wrote ${output} (${size} bytes)`);
