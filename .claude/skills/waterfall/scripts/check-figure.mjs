// 사용법: node check-figure.mjs <페이지 URL> <스크린샷 폴더>
import { mkdirSync } from "node:fs";
import { launch } from "./browser.mjs";

const [url, outDir] = process.argv.slice(2);
if (!url || !outDir) {
  console.error("사용법: node check-figure.mjs <페이지 URL> <스크린샷 폴더>");
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const browser = await launch();
let failed = false;
let count = 0;
try {
  const combos = [];
  for (const w of [390, 768, 1280]) for (const scheme of ["light", "dark"]) combos.push([w, scheme]);
  const results = await Promise.all(combos.map(async ([w, scheme]) => {
    const p = await (await browser.newContext({ viewport: { width: w, height: 1400 }, colorScheme: scheme })).newPage();
    const logs = [];
    p.on("console", (m) => ["error", "warning"].includes(m.type()) && logs.push(m.text().slice(0, 200)));
    p.on("pageerror", (e) => logs.push(String(e)));
    await p.goto(url, { waitUntil: "load" });
    await p.addStyleTag({ content: "header.sticky,.sticky,nextjs-portal{visibility:hidden}" });
    const figs = p.locator('figure[data-figure="waterfall"]');
    const n = await figs.count();
    const out = [];
    for (let k = 0; k < n; k++) {
      const f = figs.nth(k);
      const r = await f.evaluate((fig) => {
        const box = fig.getBoundingClientRect(), vis = (e) => e.getClientRects().length;
        const spans = [...fig.querySelectorAll("span")].filter(vis);
        const clipped = spans.filter((e) => getComputedStyle(e).overflow === "hidden" && e.scrollWidth > e.clientWidth).map((e) => `${e.textContent} ${e.scrollWidth}>${e.clientWidth}`);
        const outside = spans.filter((e) => { const x = e.getBoundingClientRect(); return x.right > box.right || x.left < box.left; }).map((e) => e.textContent);
        // 같은 줄에서 글자끼리 겹치는지
        const rects = [];
        const walk = document.createTreeWalker(fig, NodeFilter.SHOW_TEXT);
        while (walk.nextNode()) {
          const g = document.createRange();
          g.selectNodeContents(walk.currentNode);
          for (const x of g.getClientRects()) rects.push([walk.currentNode.data, x]);
        }
        const hit = [];
        rects.forEach(([t, x], i) => rects.slice(i + 1).forEach(([u, y]) => {
          if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 3) hit.push(t + " × " + u);
        }));
        return { scroll: fig.scrollWidth > fig.clientWidth, clipped, outside, hit };
      });
      await f.screenshot({ path: `${outDir}/waterfall-${k + 1}-${w}-${scheme}.png` });
      const why = [];
      if (r.clipped.length) why.push(`잘린 글자: ${r.clipped.join(", ")}`);
      if (r.outside.length) why.push(`도식 밖 요소: ${r.outside.join(", ")}`);
      if (r.hit.length) why.push(`겹친 글자: ${r.hit.join(", ")}`);
      if (r.scroll) why.push("도식 가로 스크롤");
      if (logs.length) why.push(`콘솔: ${logs.join(" | ")}`);
      out.push({ line: `${why.length ? "FAIL" : "PASS"} 도식 ${k + 1} ${w}px ${scheme}${why.length ? " - " + why.join("; ") : ""}`, ok: !why.length });
    }
    return { n, out };
  }));
  count = Math.max(...results.map((r) => r.n));
  for (const r of results) for (const o of r.out) { console.log(o.line); if (!o.ok) failed = true; }
  if (!count) { console.log('FAIL figure[data-figure="waterfall"] 도식을 찾지 못했습니다.'); failed = true; }
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
