// 사용법: node measure.mjs <URL>... [--runs 5] [--until "<JS 식>"] [--limit 240]
import { launch } from "./browser.mjs";

const args = process.argv.slice(2);
const urls = [];
const opt = { runs: 5, until: "", limit: 240 };
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--runs") opt.runs = +args[++i];
  else if (args[i] === "--until") opt.until = args[++i];
  else if (args[i] === "--limit") opt.limit = +args[++i];
  else urls.push(args[i]);
}
if (!urls.length) {
  console.error('사용법: node measure.mjs <URL>... [--runs 5] [--until "<JS 식>"] [--limit 240]');
  process.exit(2);
}
setTimeout(() => { console.error(`시간 초과: ${opt.limit}초 안에 끝나지 않았습니다.`); process.exit(3); }, opt.limit * 1000).unref();

const round = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x));
const median = (a) => { const v = a.filter((x) => x != null).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : null; };
const show = (x) => (x == null ? "-" : String(x));

async function measureOnce(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: 700, height: 800 } });
  const p = await ctx.newPage();
  const c = await ctx.newCDPSession(p);
  await p.addInitScript(() => {
    window.__lt = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__lt.push(e.duration))).observe({ type: "longtask", buffered: true });
    // React가 document에 click 리스너를 처음 다는 시각
    const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (t, ...a) {
      if (t === "click" && this === document) window.__listen ??= performance.now();
      return add.call(this, t, ...a);
    };
  });
  await c.send("Network.enable");
  await c.send("Network.setCacheDisabled", { cacheDisabled: true });
  await c.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let doc, sent;
  const chunks = [];
  c.on("Network.requestWillBeSent", (e) => { if (e.type === "Document" && !doc) { doc = e.requestId; sent = e.timestamp; } });
  c.on("Network.dataReceived", (e) => { if (e.requestId === doc) chunks.push((e.timestamp - sent) * 1000); });
  await p.goto(url, { waitUntil: "commit" });
  if (opt.until) await p.waitForFunction(opt.until);
  else await p.waitForLoadState("load");
  // timeout이 없으면 무한히 멈출 수 있어 반드시 넣는다
  await p.evaluate(() => new Promise((res) => requestIdleCallback(() => setTimeout(res), { timeout: 500 })));
  const i = await p.evaluate(() => {
    const res = performance.getEntriesByType("resource");
    const span = (list) => (list.length ? { start: Math.min(...list.map((x) => x.startTime)), end: Math.max(...list.map((x) => x.responseEnd)), n: list.length } : null);
    return {
      marks: window.__marks ?? {},
      listen: window.__listen,
      lt: window.__lt.length ? Math.max(...window.__lt) : 0,
      fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
      css: span(res.filter((x) => /\.css(\?|$)/.test(x.name))),
      js: span(res.filter((x) => /\.js(\?|$)/.test(x.name))),
    };
  });
  await ctx.close();
  // 100ms 넘게 떨어진 조각은 다른 묶음
  const groups = [];
  for (const t of chunks) {
    const g = groups.at(-1);
    if (g && t - g.end <= 100) g.end = t;
    else groups.push({ start: t, end: t });
  }
  const r = {
    FCP: round(i.fcp),
    "CSS 시작": round(i.css?.start), "CSS 끝": round(i.css?.end),
    "JS 시작": round(i.js?.start), "JS 끝": round(i.js?.end), "JS 개수": i.js?.n ?? null,
    "click 리스너": round(i.listen),
    "최장 Long Task": round(i.lt),
  };
  groups.forEach((g, k) => { r[`HTML 묶음${k + 1} 시작`] = round(g.start); r[`HTML 묶음${k + 1} 끝`] = round(g.end); });
  for (const [k, v] of Object.entries(i.marks)) r[`marks.${k}`] = round(v);
  return r;
}

const browser = await launch();
try {
  await (await browser.newPage()).goto(urls[0]); // 서버 예열
  for (const url of urls) {
    const runs = [];
    for (let n = 0; n < opt.runs; n++) runs.push(await measureOnce(browser, url));
    const keys = [...new Set(runs.flatMap((r) => Object.keys(r)))];
    console.log(`\n# ${url} (${opt.runs}회)`);
    for (const k of keys) {
      const vals = runs.map((r) => r[k] ?? null);
      console.log(`${k.padEnd(18)} 중앙값 ${show(median(vals)).padStart(5)}   ${vals.map(show).join(" ")}`);
    }
  }
} finally {
  await browser.close();
}
