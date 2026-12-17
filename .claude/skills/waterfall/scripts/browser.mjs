// 전역 설치된 @playwright/cli 안의 playwright-core로 headless chromium을 띄운다.
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, readdirSync } from "node:fs";
import { homedir, platform } from "node:os";
import path from "node:path";

function loadPlaywright() {
  const root = execSync("npm root -g", { encoding: "utf8" }).trim();
  const candidates = [
    path.join(root, "@playwright/cli/node_modules/playwright-core"),
    path.join(root, "playwright-core"),
  ];
  for (const dir of candidates) {
    if (existsSync(dir)) return createRequire(import.meta.url)(dir);
  }
  fail("playwright-core를 찾지 못했습니다. `npm i -g @playwright/cli`로 전역 설치하세요.");
}

// 설치된 chromium_headless_shell 중 가장 최신 버전의 실행 파일 경로
function latestHeadlessShell() {
  const cache = platform() === "darwin"
    ? path.join(homedir(), "Library/Caches/ms-playwright")
    : path.join(homedir(), ".cache/ms-playwright");
  if (!existsSync(cache)) return null;
  const dirs = readdirSync(cache)
    .filter((d) => d.startsWith("chromium_headless_shell-"))
    .sort((a, b) => parseInt(b.split("-")[1]) - parseInt(a.split("-")[1]));
  for (const d of dirs) {
    const base = path.join(cache, d);
    for (const sub of readdirSync(base)) {
      for (const name of ["chrome-headless-shell", "headless_shell"]) {
        const exe = path.join(base, sub, name);
        if (existsSync(exe)) return exe;
      }
    }
  }
  return null;
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

export async function launch() {
  const { chromium } = loadPlaywright();
  if (existsSync(chromium.executablePath())) return chromium.launch();
  const exe = latestHeadlessShell();
  if (!exe) {
    fail("설치된 chromium을 찾지 못했습니다. `npx playwright install chromium`(또는 `playwright-cli install-browser`)으로 설치하세요.");
  }
  return chromium.launch({ executablePath: exe });
}
