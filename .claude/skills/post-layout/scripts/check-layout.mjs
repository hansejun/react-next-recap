// 글 레이아웃 검사. 기준은 .claude/skills/post-layout/SKILL.md의 표다.
//
// 사용법: node .claude/skills/post-layout/scripts/check-layout.mjs <사이트 주소> <스크린샷을 남길 폴더>
// 홈(/)의 /topics/... 링크를 모두 열어 검사한다. 세 번째 인자(쉼표로 구분한 경로 조각)를 주면 그 글만 검사한다. 실패가 있으면 종료 코드 1, 경고는 종료 코드에 영향이 없다.
//
// 검사 항목
//  - 제목 크기·굵기, 제목·문단·목록·코드 블록 사이 간격 (1440px)
//  - 목차 항목이 제목과 같은지, 제목 id 중복, 목차 글자 크기 (1440px)
//  - 소제목을 본문에 이어 쓴 문단, 직접 쓴 h3
//  - 콘솔 오류 (/demo/** 요청을 막고 글 자체의 오류만. 하이드레이션 불일치도 실패)
//  - 가로 넘침 (390px). 숨은 Term 툴팁 때문에 넘치는 것은 경고로만 센다
//  - 대표 글 스크린샷, AI 대화 패널을 열면 목차가 숨는지, 목차 클릭 위치

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const [baseArg, outArg, onlyArg] = process.argv.slice(2);
if (!baseArg || !outArg) {
  console.error("사용법: node check-layout.mjs <사이트 주소> <스크린샷 폴더>");
  process.exit(2);
}
const base = baseArg.replace(/\/$/, "");
const outDir = path.resolve(outArg);
fs.mkdirSync(outDir, { recursive: true });

// 브라우저 실행은 waterfall 스킬의 것을 함께 쓴다
const here = path.dirname(fileURLToPath(import.meta.url));
const { launch } = await import(pathToFileURL(path.join(here, "../../waterfall/scripts/browser.mjs")).href);

// 요청을 막아서 생기는 로드 실패 로그만 제외한다 (/demo/** iframe을 abort하면 브라우저가 남긴다)
const BLOCKED_REQUEST = /^Failed to load resource: net::ERR_(FAILED|BLOCKED_BY_CLIENT)$/;

const failures = [];
const warnings = [];
const fail = (page, msg) => failures.push(`${page}: ${msg}`);
const warn = (page, msg) => warnings.push(`${page}: ${msg}`);

// 스크린샷을 남길 대표 글 (없는 경로는 건너뛴다)
const SHOT_PAGES = [
  "/",
  "/topics/suspense/resource-loading",
  "/topics/suspense/streaming-hydration",
  "/topics/render-cycle",
  "/topics/use-sync-external-store/transition-limit",
];

// 브라우저 안에서 실행: 제목·간격·목차를 재서 어긋난 것을 문자열로 돌려준다
function measureInPage() {
  const problems = [];
  const near = (a, b) => Math.abs(a - b) <= 0.6;
  const css = (el) => getComputedStyle(el);
  const rect = (el) => el.getBoundingClientRect();
  const label = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""} "${(el.textContent || "").trim().slice(0, 24)}"`;
  const expectStyle = (el, name, size, lh, weight) => {
    const s = css(el);
    if (parseFloat(s.fontSize) !== size || parseFloat(s.lineHeight) !== lh || Number(s.fontWeight) !== weight)
      problems.push(`${name} ${label(el)} 글자 ${s.fontSize}/${s.lineHeight}/${s.fontWeight} (기준 ${size}/${lh}/${weight})`);
  };
  const expectGap = (name, got, want, el) => {
    if (!near(got, want)) problems.push(`${name} 간격 ${got.toFixed(1)}px (기준 ${want}px) - ${label(el)}`);
  };

  const article = document.querySelector("article");
  if (!article) return { problems: ["article 없음"], items: [], ids: [] };

  const h1 = article.querySelector("h1");
  if (h1) {
    const wide = window.innerWidth >= 640;
    expectStyle(h1, "h1", wide ? 40 : 32, wide ? 48 : 40, 500);
  }

  // 코드 블록·도식은 figure, 소제목 묶음은 SubSection이다
  const isSub = (el) => el.firstElementChild?.matches?.("h3[data-toc]");
  const flowOf = (wrapper) => {
    // 본문 요소 사이 간격: 서로 흐름 안에 있는 요소끼리만 잰다
    const kids = [...wrapper.children].filter((el) => {
      const s = css(el);
      return s.display !== "none" && (s.position === "static" || s.position === "relative");
    });
    const mt = (el) => (el.tagName === "FIGURE" || isSub(el) ? 32 : 20);
    const mb = (el) => (el.tagName === "FIGURE" ? 32 : 20);
    for (let i = 1; i < kids.length; i++) {
      const a = kids[i - 1];
      const b = kids[i];
      const want = Math.max(mb(a), mt(b));
      const name = `${a.tagName.toLowerCase()}→${b.tagName.toLowerCase()}`;
      expectGap(name, rect(b).top - rect(a).bottom, want, b);
    }
    for (const el of kids) {
      if (el.tagName === "P" && parseFloat(css(el).fontSize) === 16) {
        if (parseFloat(css(el).lineHeight) !== 28) problems.push(`p 줄 높이 ${css(el).lineHeight} (기준 28px) - ${label(el)}`);
      }
      if (el.tagName === "UL" || el.tagName === "OL") {
        const lis = [...el.children].filter((li) => li.tagName === "LI");
        for (let i = 1; i < lis.length; i++) expectGap("li→li", rect(lis[i]).top - rect(lis[i - 1]).bottom, 8, lis[i]);
        for (const li of lis) {
          if (parseFloat(css(li).fontSize) === 16 && parseFloat(css(li).lineHeight) !== 28)
            problems.push(`li 줄 높이 ${css(li).lineHeight} (기준 28px) - ${label(li)}`);
        }
      }
      // 소제목을 본문에 이어 쓴 문단: <p><strong>1. 제목.</strong> 설명 ...</p>
      if (el.tagName === "P" && el.firstElementChild?.tagName === "STRONG") {
        const strong = el.firstElementChild.textContent.trim();
        const rest = el.textContent.trim().slice(strong.length).trim();
        if (/^\d+[.)]\s/.test(strong) && rest.length > 0) problems.push(`소제목 이어 쓰기 - ${label(el)}`);
      }
      // 직접 쓴 h3 (SubSection이 만든 것은 data-toc가 있다)
      if (el.tagName === "H3" && !el.hasAttribute("data-toc")) problems.push(`직접 쓴 h3 - ${label(el)}`);
    }
    return kids;
  };

  for (const section of article.querySelectorAll(":scope > section")) {
    const h2 = section.querySelector(":scope > h2");
    const wrapper = h2?.nextElementSibling;
    if (!h2 || !wrapper) continue;
    expectStyle(h2, "h2", 24, 32, 500);
    const prev = section.previousElementSibling;
    if (prev) expectGap("h2 위", rect(h2).top - rect(prev).bottom, 48, h2);
    const kids = flowOf(wrapper);
    if (kids[0]) expectGap("h2 아래", rect(kids[0]).top - rect(h2).bottom, isSub(kids[0]) ? 32 : 24, kids[0]);
    // 머리표와 제목의 세로 가운데 맞춤
    const tag = h2.querySelector(":scope > span:first-child");
    const title = h2.querySelector(":scope > span:last-child");
    if (tag && title && tag !== title) {
      const d = Math.abs(rect(tag).top + rect(tag).height / 2 - (rect(title).top + rect(title).height / 2));
      if (d > 1) problems.push(`머리표와 제목의 세로 중심이 ${d.toFixed(1)}px 어긋남 - ${label(h2)}`);
    }
    for (const sub of wrapper.querySelectorAll(":scope > div")) {
      const h3 = sub.firstElementChild;
      if (!h3?.matches("h3[data-toc]")) continue;
      expectStyle(h3, "h3", 20, 28, 500);
      const body = h3.nextElementSibling;
      const first = body?.firstElementChild;
      if (first) expectGap("h3 아래", rect(first).top - rect(h3).bottom, 12, first);
      if (body) flowOf(body);
    }
  }

  // 목차: 제목 id 중복, 목차 항목과 제목의 일치
  const heads = [...article.querySelectorAll("[data-toc]")];
  const ids = heads.map((h) => h.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) problems.push(`제목 id 중복: ${[...new Set(dup)].join(", ")}`);
  if (ids.some((id) => !id)) problems.push("id 없는 제목");
  const nav = document.querySelector('nav[aria-label="이 글의 목차"]');
  const items = nav ? [...nav.querySelectorAll("a")].map((a) => ({ href: a.getAttribute("href"), text: a.textContent.trim() })) : null;
  return {
    problems,
    ids,
    items,
    // 목차에는 문서 순서로 매긴 번호가 붙는다 (1. / 1.1)
    titles: (() => {
      let section = 0;
      let sub = 0;
      return heads.map((h) => {
        if (h.dataset.toc === "3") return `${section}.${++sub} ${h.dataset.tocTitle}`;
        sub = 0;
        return `${++section}. ${h.dataset.tocTitle}`;
      });
    })(),
    navVisible: nav ? nav.checkVisibility() : false,
    wide: window.innerWidth,
  };
}

const browser = await launch();
const origin = new URL(base).origin;

async function newPage(width, height, scheme = "dark", { blockDemo = false } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme });
  // 하이드레이션 데모(/demo/**, 글 안의 iframe)는 오류를 일부러 낸다. 글 자체의 오류만 보려고 막는다
  if (blockDemo) await context.route((url) => url.pathname.startsWith("/demo/"), (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && !BLOCKED_REQUEST.test(m.text()) && errors.push(m.text().slice(0, 160)));
  page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 160)));
  return { context, page, errors };
}

async function open(page, route) {
  await page.goto(base + route, { waitUntil: "load" });
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  // 목차는 하이드레이션 뒤에 채워진다
  await page.waitForFunction(() => !document.querySelector("[data-toc]") || document.querySelector('nav[aria-label="이 글의 목차"] a'), null, { timeout: 8000 }).catch(() => {});
}

// 글 목록
const list = await newPage(1440, 900);
await open(list.page, "/");
let routes = [...new Set(await list.page.$$eval('a[href^="/topics/"]', (as) => as.map((a) => a.getAttribute("href").split("#")[0])))];
await list.context.close();
if (onlyArg) routes = routes.filter((r) => onlyArg.split(",").some((o) => r.includes(o)));
console.log(`글 ${routes.length}개 검사 (${origin})`);

// 1440px: 제목·간격·목차
const wide = await newPage(1440, 900);
for (const route of routes) {
  await open(wide.page, route);
  const r = await wide.page.evaluate(measureInPage);
  for (const p of r.problems.slice(0, 6)) fail(route, p);
  if (r.problems.length > 6) fail(route, `... 외 ${r.problems.length - 6}건`);
  if (r.titles.length === 0) {
    warn(route, "목차에 들어갈 제목(Section)이 없음");
  } else if (!r.navVisible || !r.items) {
    fail(route, "1440px에서 목차가 보이지 않음");
  } else {
    const expected = r.titles.map((t, i) => `#${r.ids[i]}|${t}`).join("\n");
    const actual = r.items.map((i) => `${i.href}|${i.text}`).join("\n");
    if (expected !== actual) fail(route, "목차 항목이 글의 제목과 다름");
    const navStyle = await wide.page
      .$eval('nav[aria-label="이 글의 목차"] a', (a) => {
        const s = getComputedStyle(a);
        return `${s.fontSize}/${s.lineHeight}/${s.paddingTop}`;
      })
      .catch(() => "목차 항목 없음");
    if (navStyle !== "14px/20px/6px") fail(route, `목차 글자·여백 ${navStyle} (기준 14px/20px/6px)`);
  }
}
await wide.context.close();

// 콘솔 오류: 데모 iframe을 막고 글 자체의 오류만 모은다. 글의 하이드레이션 불일치도 여기서 실패가 된다
const quiet = await newPage(1440, 900, "dark", { blockDemo: true });
for (const route of routes) {
  quiet.errors.length = 0;
  await open(quiet.page, route);
  for (const e of new Set(quiet.errors)) fail(route, `콘솔 오류: ${e}`);
}
await quiet.context.close();

// 390px: 가로 넘침
const narrow = await newPage(390, 800);
for (const route of routes) {
  await open(narrow.page, route);
  const over = await narrow.page.evaluate(() => {
    const doc = document.documentElement;
    const before = doc.scrollWidth - window.innerWidth;
    if (before <= 0) return { before, after: 0 };
    // 숨은 툴팁을 치우고 다시 잰다
    document.querySelectorAll('[role="tooltip"]').forEach((t) => (t.style.display = "none"));
    return { before, after: doc.scrollWidth - window.innerWidth };
  });
  if (over.after > 0) fail(route, `390px에서 가로로 ${over.after}px 넘침`);
  else if (over.before > 0) warn(route, `390px에서 숨은 Term 툴팁 때문에 가로로 ${over.before}px 넘침`);
  if (await narrow.page.$('nav[aria-label="이 글의 목차"]').then((n) => n && n.isVisible())) fail(route, "390px에서 목차가 보임");
}
await narrow.context.close();

// 동작: 목차 클릭, 스크롤 표시, AI 대화 패널
{
  const route = routes.find((r) => r.includes("suspense/resource-loading")) ?? routes[0];
  // 1100px: 사이드바가 서랍이라 고정 헤더(56px)가 있고, 본문 영역은 목차가 보일 만큼 넓다
  const mid = await newPage(1100, 800);
  await open(mid.page, route);
  const links = mid.page.locator('nav[aria-label="이 글의 목차"] a');
  const count = await links.count();
  if (count < 3) fail(route, `1100px에서 목차 항목 ${count}개`);
  else {
    const index = Math.floor(count / 2);
    await links.nth(index).click();
    await mid.page.waitForTimeout(1200);
    const info = await mid.page.evaluate((i) => {
      const nav = document.querySelector('nav[aria-label="이 글의 목차"]');
      const el = document.getElementById(nav.querySelectorAll("a")[i].getAttribute("href").slice(1));
      return {
        top: el.getBoundingClientRect().top,
        hash: location.hash,
        current: [...nav.querySelectorAll('[aria-current]')].map((a) => a.getAttribute("href")),
        href: nav.querySelectorAll("a")[i].getAttribute("href"),
      };
    }, index);
    if (info.top < 56) fail(route, `목차를 눌러 이동하면 제목(top ${info.top.toFixed(0)}px)이 고정 헤더 뒤에 가림`);
    if (decodeURIComponent(info.hash) !== decodeURIComponent(info.href)) fail(route, `목차를 누른 뒤 주소 해시 ${info.hash}`);
    if (info.current.length !== 1 || info.current[0] !== info.href) fail(route, `현재 항목 표시가 ${JSON.stringify(info.current)}`);
  }
  await mid.context.close();

  // 1440px에서 AI 대화 패널을 열면 목차가 숨는다
  const ai = await newPage(1440, 900);
  await open(ai.page, route);
  const before = await ai.page.locator('nav[aria-label="이 글의 목차"]').isVisible();
  await ai.page.getByRole("button", { name: "AI 대화 열기" }).click();
  await ai.page.waitForTimeout(800);
  const after = await ai.page.locator('nav[aria-label="이 글의 목차"]').isVisible();
  if (!before) fail(route, "1440px에서 목차가 보이지 않음");
  if (after) fail(route, "AI 대화 패널을 열어도 목차가 남아 있음");
  await ai.context.close();
}

// 스크린샷
for (const [width, height, scheme, name] of [
  [1440, 900, "dark", "1440-dark"],
  [1440, 900, "light", "1440-light"],
  [1280, 800, "dark", "1280-dark"],
  [390, 800, "dark", "390-dark"],
]) {
  const { context, page } = await newPage(width, height, scheme);
  for (const route of SHOT_PAGES) {
    if (route !== "/" && !routes.includes(route)) continue;
    await open(page, route);
    const file = path.join(outDir, `${route === "/" ? "home" : route.slice(1).replaceAll("/", "_")}-${name}.png`);
    await page.screenshot({ path: file });
  }
  await context.close();
}

await browser.close();

console.log(`\n경고 ${warnings.length}건`);
for (const w of warnings) console.log(`  WARN ${w}`);
console.log(`실패 ${failures.length}건`);
for (const f of failures) console.log(`  FAIL ${f}`);
console.log(failures.length ? "\nFAIL" : "\nPASS");
console.log(`스크린샷: ${outDir}`);
process.exit(failures.length ? 1 : 0);
