#!/usr/bin/env node
// 학습 글의 본문 문장을 뽑아 문체 규칙(SKILL.md)에 어긋날 가능성이 있는 문장을 알려준다.
// 결과는 확인할 후보일 뿐이다. 고칠지는 문장을 직접 읽고 판단한다.
//
// 사용법
//   node check-style.mjs [경로조각 ...] [--rule=<규칙,...>] [--strict] [--stats]
//   - 경로조각: 파일 경로에 이 글자가 들어간 파일만 검사한다. 없으면 src/app/topics, src/app/demo 전체.
//   - --rule: 이 규칙만 본다 (예: --rule=ending,long). 규칙 이름은 아래 RULES의 키.
//   - --strict: 후보가 있으면 종료 코드 1 (기본은 0)
//   - --stats: 파일별 후보 수만 출력한다
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 프로젝트 루트는 스크립트 위치(.claude/skills/post-style/scripts)에서 계산한다
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const ts = createRequire(path.join(ROOT, "package.json"))("typescript");
const { SyntaxKind: K } = ts;

// ---------- 어떤 글자를 본문으로 볼지 ----------
// 문장으로 읽히는 JSX 요소. 자식 글자를 이어 붙여 한 덩어리로 본다.
const PROSE_TAGS = new Set(["p", "li", "Callout", "DemoResult", "figcaption", "blockquote", "dd"]);
// 문장으로 읽히는 문자열 prop. (요소 이름, prop 이름). 요소 이름이 "*"면 모든 요소.
const PROSE_PROPS = [
  ["PostHeader", "summary"],
  ["LiveDemo", "task"],
  ["Term", "description"],
  ["*", "description"],
];
// 제목으로 읽히는 prop. 제목 규칙만 적용한다.
const HEADING_PROPS = [
  ["Section", "title"],
  ["SubSection", "title"],
  ["PostHeader", "title"],
];
// 문장으로 읽히는 객체 속성. 데모 안내(text)와 비교 표 칸(results). 표 칸은 명사로 끝나도 된다
// 데모 안의 좁은 상태 칸(note 등)은 명사형으로 두므로 보지 않는다
const PROSE_OBJECT_KEYS = new Set(["text", "results"]);
// 표 칸, 버튼, 라벨은 개조식이 허용되므로 검사하지 않는다 (td, th, button, DemoButton, label …)

// ---------- 규칙 ----------
// 연결어미·접속 표현. 한 문장에 셋 이상이면 나눌 후보다.
const CONNECTIVES = [
  /[가-힣](고|며|면서|지만|는데|은데|ㄴ데|는데도|거나|어서|아서|여서|니까|므로|도록|려고|다가|자마자)[,\s]/g,
  /\s대신[,\s]/g,
  /[가-힣]지\s?않고[,\s]/g,
];
const RULES = {
  // 본문은 합니다체로 통일한다. 한다체·해요체 종결을 찾는다.
  ending: {
    label: "어미",
    hint: "본문은 합니다체로 끝낸다 (독자에게 요청하는 '-세요', 독자에게 묻는 질문, 인용은 예외)",
  },
  // 명사로 끝나는 문장 (개조식). 표·목록 밖 본문에서는 완결된 문장으로 쓴다.
  noun: {
    label: "개조식",
    hint: "본문 문장을 명사(…확인, …비교, …함, …음)로 끝내지 않는다",
  },
  long: {
    label: "긴 문장",
    hint: "한 문장에 생각 하나. 연결어미가 셋 이상이거나 90자를 넘으면 나눈다",
  },
  translationese: {
    label: "번역투·한자어",
    hint: "동사로 풀고 능동으로 쓴다 (~를 통해 → ~로, 수행하다 → 하다)",
  },
  meta: {
    label: "메타 담화",
    hint: "흐름 안내·빈 강조를 지우고 내용으로 바로 들어간다",
  },
  vague: {
    label: "모호한 말",
    hint: "수치나 대상을 밝힌다",
  },
  heading: {
    label: "제목",
    hint: "제목은 마침표·물음표 없이, 한다체 평서문이나 명사구로 쓴다",
  },
  slang: {
    label: "은어",
    hint: "실제 동작을 쓴다 (찌르다 → 요청을 보내다)",
  },
};

const TRANSLATIONESE = [
  [/(을|를)\s?통(해|하여)/, "~를 통해 → ~로 / ~해서"],
  [/에\s?의(해|하여|한)/, "~에 의해 → 주어를 세운 능동문"],
  [/에\s?있어(서)?\s/, "~에 있어서 → ~에서 / ~할 때"],
  [/에\s?대(해|하여|한)\s/, "~에 대해 → 필요하면 ~를"],
  [/(수행|진행|실시|처리|완료|발생)(하|되|이|을|를|했|된|합|됩)/, "수행·진행·실시·처리·완료·발생 → 구체적인 동사"],
  [/되어지|보여지|여겨지|만들어지|쓰여지|그려지/, "이중 피동 → 되다 / 보이다 / 그리다"],
  [/하는 것이 가능/, "~하는 것이 가능하다 → ~할 수 있다"],
  [/(으로|로)\s?인(해|한)\s/, "~로 인해 → ~ 때문에 / ~해서"],
  [/하게\s?(됩니다|된다|되었습니다|됐습니다)/, "~하게 됩니다 → ~합니다"],
  [/(?<![가-힣])것(이다|입니다)\.?$/, "~것이다/것입니다 → 동사로 바로 끝낸다"],
  [/(?<!형제)(들)(을|이|은|는|의|과|와)\s/, "복수형 '-들' → 꼭 필요할 때만"],
];
const META = [
  /앞서\s?(설명|말|살펴|본)/, /아시다시피/, /알아보(겠|자|도록)/, /살펴보(겠|자|도록)/,
  /정리(하면|해 보면|해보면)\s?다음과/, /결론적으로/, /사실은?\s/, /이 글(은|에서는|에서)\s.{0,30}(다룬다|다룹니다|본다|봅니다|확인한다|확인합니다|정리한다|정리합니다)/,
  /^이제\s/, /다음과 같(다|습니다)\.?$/, /주목(하자|할 점|해 보자)/,
];
const VAGUE = [/가능성이 있/, /(할|될) 수도 있/, /경우에 따라/, /어느 정도/, /상당히/, /꽤\s/, /조금\s/, /다소\s/, /일부\s/];
const SLANG = [/찌르/, /던지(고|면|는|다|ㄴ)/, /태우(고|면|는)/, /박(아|는다|습니다)/, /땡기/, /쏘(고|면|는)/];

// ---------- JSX에서 글자 뽑기 ----------
function tagName(node) {
  const n = node.tagName;
  return n ? n.getText() : "";
}

const ENTITIES = { "&quot;": '"', "&apos;": "'", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&nbsp;": " " };
function decodeEntities(t) {
  return t.replace(/&(quot|apos|amp|lt|gt|nbsp);/g, (m) => ENTITIES[m]);
}

// JSX 자식을 사람이 읽는 글자로 이어 붙인다. 식은 문자열 리터럴만 살리고 나머지는 "…"로 둔다.
function flatten(node) {
  let out = "";
  const visit = (n) => {
    switch (n.kind) {
      case K.JsxText:
        out += decodeEntities(n.getText().replace(/\s*\n\s*/g, " "));
        break;
      case K.JsxExpression: {
        const e = n.expression;
        if (!e) break;
        if (e.kind === K.StringLiteral || e.kind === K.NoSubstitutionTemplateLiteral) out += e.text;
        else if (e.kind === K.TemplateExpression) out += e.getText().slice(1, -1);
        else out += "…";
        break;
      }
      case K.JsxElement:
        n.children.forEach(visit);
        break;
      case K.JsxSelfClosingElement:
        out += tagName(n) === "br" ? " " : "…";
        break;
      case K.JsxFragment:
        n.children.forEach(visit);
        break;
    }
  };
  if (node.kind === K.JsxElement) node.children.forEach(visit);
  return out.replace(/\s+/g, " ").trim();
}

function propText(attr) {
  const init = attr.initializer;
  if (!init) return null;
  if (init.kind === K.StringLiteral) return init.text;
  if (init.kind === K.JsxExpression && init.expression) {
    const e = init.expression;
    if (e.kind === K.StringLiteral || e.kind === K.NoSubstitutionTemplateLiteral) return e.text;
    if (e.kind === K.JsxElement || e.kind === K.JsxFragment) return flatten(e.kind === K.JsxElement ? e : { kind: K.JsxElement, children: e.children });
  }
  return null;
}

function matchProp(list, tag, prop) {
  return list.some(([t, p]) => (t === "*" || t === tag) && p === prop);
}

// 파일 하나에서 { kind: "prose" | "heading", text, line, where } 목록을 만든다
function extract(file) {
  const src = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const items = [];
  const lineOf = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;

  const walk = (n, insideProse) => {
    if (n.kind === K.JsxElement) {
      const tag = tagName(n.openingElement);
      checkAttrs(n.openingElement, tag);
      // 바깥 본문 요소 안의 본문 요소(li 안의 p 등)는 바깥에서 한 번만 센다
      if (PROSE_TAGS.has(tag) && !insideProse) {
        const text = flatten(n);
        if (text) items.push({ kind: "prose", text, line: lineOf(n), where: `<${tag}>` });
        n.children.forEach((c) => walk(c, true));
        return;
      }
    } else if (n.kind === K.JsxSelfClosingElement) {
      checkAttrs(n, tagName(n));
    }
    ts.forEachChild(n, (c) => walk(c, insideProse));
  };

  const checkAttrs = (opening, tag) => {
    for (const attr of opening.attributes.properties) {
      if (attr.kind !== K.JsxAttribute) continue;
      const name = attr.name.getText();
      const text = propText(attr);
      if (!text) continue;
      if (matchProp(HEADING_PROPS, tag, name)) items.push({ kind: "heading", text, line: lineOf(attr), where: `${tag}.${name}` });
      else if (matchProp(PROSE_PROPS, tag, name)) items.push({ kind: "prose", text, line: lineOf(attr), where: `${tag}.${name}`, tag });
    }
  };

  // 객체 리터럴에 담긴 문구 (OutcomeTable의 results, 데모 상수의 text·note). 문자열과 문자열 배열만 본다
  const visitObjects = (n) => {
    if (n.kind === K.PropertyAssignment) {
      const key = n.name.getText().replace(/["']/g, "");
      if (PROSE_OBJECT_KEYS.has(key)) {
        const init = n.initializer;
        const strings =
          init.kind === K.ArrayLiteralExpression ? init.elements : [init];
        for (const e of strings) {
          if (e.kind === K.StringLiteral || e.kind === K.NoSubstitutionTemplateLiteral)
            items.push({ kind: "prose", text: e.text, line: lineOf(e), where: `{ ${key} }`, cell: key !== "text" });
          else if (e.kind === K.TemplateExpression)
            items.push({ kind: "prose", text: e.getText().slice(1, -1).replace(/\$\{[^}]*\}/g, "…"), line: lineOf(e), where: `{ ${key} }`, cell: key !== "text" });
        }
      }
    }
    ts.forEachChild(n, visitObjects);
  };

  walk(sf, false);
  visitObjects(sf);
  return items;
}

// ---------- 문장 나누기와 검사 ----------
// 따옴표·괄호 안의 마침표에서는 나누지 않는다
function splitSentences(text) {
  const out = [];
  let buf = "";
  let depth = 0;
  let straight = false; // 곧은 따옴표(") 안인지
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    buf += ch;
    if ("(“‘「『[".includes(ch)) depth++;
    else if (")”’」』]".includes(ch)) depth = Math.max(0, depth - 1);
    else if (ch === '"') straight = !straight;
    if ((ch === "." || ch === "?" || ch === "!") && depth === 0 && !straight && (i + 1 >= text.length || text[i + 1] === " ")) {
      // 숫자 소수점·버전(v8.0)·줄임표는 문장 끝이 아니다
      if (ch === "." && /\d$/.test(buf.slice(0, -1)) && /\d/.test(text[i + 1] ?? "")) continue;
      out.push(buf.trim());
      buf = "";
    }
  }
  if (buf.trim()) out.push(buf.trim());
  return out.filter((s) => /[가-힣]/.test(s));
}

// 인용·코드처럼 문체 검사에서 빼야 할 부분을 지운다
function stripQuoted(s) {
  return s.replace(/“[^”]*”|"[^"]*"|‘[^’]*’|'[^']*'|「[^」]*」|`[^`]*`/g, "“”");
}

function checkSentence(raw, item) {
  const s = stripQuoted(raw);
  const found = [];
  const end = s.replace(/[\s…)\]]+$/, "");
  // 독자에게 조작·행동을 요청하는 "-세요"는 합니다체 글에서도 쓴다 ("-십시오"는 딱딱하다)
  const isQuestion = /\?$/.test(end);

  // 어미: 합니다체(-ㅂ니다, -습니다, -니까?, -ㅂ시다), 데모 머리줄의 -세요, 질문만 통과
  // "아니다"는 한다체다. "아닙니다"는 "닙니다"로 끝나므로 통과한다
  const formal = /((?<!아)니다|니까|시다)[.!?]?$/.test(end);
  const polite = /요[.!?]?$/.test(end);
  const plain = (/다[.!]?$/.test(end) && !formal) || /[가-힣]자[.!]$/.test(end);
  // 목록 항목 하나가 짧은 명사구 하나뿐이면 개조식을 허용한다
  const shortListItem = item.where === "<li>" && item.sentences === 1 && s.length <= 40;
  // 용어 설명의 첫 문장은 사전처럼 명사로 정의해도 된다 ("…를 나타낸 값.")
  const termDefinition = item.where.endsWith(".description") && item.index === 0;
  if (plain) found.push(["ending", "한다체 종결"]);
  else if (polite && !/세요[.!]?$/.test(end) && !isQuestion) found.push(["ending", "해요체 종결"]);
  else if (shortListItem || termDefinition || item.cell) {
    // 통과
  } else if (!formal && !polite && !isQuestion && /[가-힣]\.?$/.test(end) && /\.$/.test(end))
    found.push(["noun", "명사로 끝남"]);

  // 긴 문장
  let connectives = 0;
  for (const re of CONNECTIVES) connectives += (s.match(re) ?? []).length;
  const commas = (s.match(/,/g) ?? []).length;
  if (connectives >= 3 || s.length > 90 || (commas >= 3 && connectives >= 2))
    found.push(["long", `${s.length}자, 연결어미 ${connectives}개, 쉼표 ${commas}개`]);

  for (const [re, why] of TRANSLATIONESE) if (re.test(s)) found.push(["translationese", why]);
  for (const re of META) if (re.test(s)) found.push(["meta", re.source]);
  for (const re of VAGUE) if (re.test(s)) found.push(["vague", re.source]);
  for (const re of SLANG) if (re.test(s)) found.push(["slang", re.source]);
  return found;
}

function checkHeading(text) {
  const found = [];
  const t = text.trim();
  if (/[.?!]$/.test(t)) found.push(["heading", "끝에 문장부호"]);
  if (/((?<!아)니다|요)$/.test(t)) found.push(["heading", "높임 어미로 끝남"]);
  // 글 제목의 "주제목: 부제목"은 두 줄로 나뉘므로 부분마다 길이를 본다
  const longest = Math.max(...t.split(": ").map((part) => part.length));
  if (longest > 40) found.push(["heading", `${longest}자`]);
  return found;
}

// ---------- 실행 ----------
const args = process.argv.slice(2);
const strict = args.includes("--strict");
const statsOnly = args.includes("--stats");
const ruleArg = args.find((a) => a.startsWith("--rule="));
const onlyRules = ruleArg ? new Set(ruleArg.slice(7).split(",")) : null;
const filters = args.filter((a) => !a.startsWith("--"));

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return listFiles(p);
    return /\.tsx$/.test(d.name) ? [p] : [];
  });
}

let files = [];
for (const f of filters) if (fs.existsSync(f) && fs.statSync(f).isFile()) files.push(path.resolve(f));
if (files.length === 0) {
  files = [...listFiles(path.join(ROOT, "src/app/topics")), ...listFiles(path.join(ROOT, "src/app/demo"))];
  if (filters.length) files = files.filter((f) => filters.some((x) => f.includes(x)));
}
if (files.length === 0) {
  console.error("검사할 파일이 없습니다.");
  process.exit(2);
}

let total = 0;
const byRule = {};
for (const file of files.sort()) {
  const rel = path.relative(ROOT, file);
  const hits = [];
  for (const item of extract(file)) {
    if (item.kind === "heading") {
      for (const [rule, why] of checkHeading(item.text)) hits.push({ rule, why, line: item.line, text: item.text, where: item.where });
      continue;
    }
    const sentences = splitSentences(item.text);
    for (const [index, sentence] of sentences.entries()) {
      for (const [rule, why] of checkSentence(sentence, { ...item, sentences: sentences.length, index }))
        hits.push({ rule, why, line: item.line, text: sentence, where: item.where });
    }
  }
  const shown = hits.filter((h) => !onlyRules || onlyRules.has(h.rule));
  if (shown.length === 0) continue;
  total += shown.length;
  for (const h of shown) byRule[h.rule] = (byRule[h.rule] ?? 0) + 1;
  if (statsOnly) {
    console.log(`${String(shown.length).padStart(4)}  ${rel}`);
    continue;
  }
  console.log(`\n${rel}`);
  for (const h of shown) {
    console.log(`  ${rel}:${h.line} [${RULES[h.rule].label}] ${h.why}  (${h.where})`);
    console.log(`    ${h.text}`);
  }
}

console.log(`\n후보 ${total}개 (${files.length}개 파일)`);
for (const [rule, n] of Object.entries(byRule)) console.log(`  ${RULES[rule].label}: ${n} — ${RULES[rule].hint}`);
process.exit(strict && total > 0 ? 1 : 0);
