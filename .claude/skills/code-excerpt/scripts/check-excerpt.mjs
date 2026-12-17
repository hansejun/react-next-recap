#!/usr/bin/env node
// 학습 글의 CodeBlock 발췌 코드에서 "블록에도 글에도 정의·설명이 없는 이름"을 찾아 알려준다.
// 결과는 확인할 후보일 뿐이다. 설명이 충분한지는 직접 읽어 판단한다.
//
// 사용법
//   node check-excerpt.mjs [경로조각 ...] [--strict]
//   - 경로조각: 글 경로에 이 글자가 들어간 글만 검사한다. 실제 존재하는 파일 경로를 주면 그 파일을 직접 검사한다.
//   - --strict: 후보가 있으면 종료 코드 1 (기본은 0, 맞는 글이 없으면 2)
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 프로젝트 루트는 스크립트 위치(.claude/skills/code-excerpt/scripts)에서 계산한다
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const ts = createRequire(path.join(ROOT, "package.json"))("typescript");
const { SyntaxKind: K } = ts;

const CHECKED_LANGS = new Set(["tsx", "ts", "js", "jsx"]);
const LONG_BLOCK_LINES = 25;
// 문법 오류가 이만큼 많으면 발췌를 믿고 해석할 수 없다고 본다
const MAX_PARSE_ERRORS = 3;
const MAX_ERROR_RATIO = 0.15;
const BENIGN_PARSE_CODES = new Set([2657]);
// 값으로 쓰이지만 lib 선언에 없는 언어 내장 이름
const INTRINSICS = new Set(["undefined", "arguments", "globalThis", "require", "module", "exports"]);
// 패키지의 default export는 import하는 쪽이 이름을 정하므로, 관례 이름을 따로 적는다
const DEFAULT_EXPORT_NAMES = {
  "next/link": "Link",
  "next/image": "Image",
  "next/dynamic": "dynamic",
  "next/script": "Script",
  "next/form": "Form",
};
const PACKAGE_MODULES = [
  "react", "react/jsx-runtime", "react-dom", "react-dom/client", "react-dom/server",
  "next", "next/navigation", "next/headers", "next/cache", "next/server", "next/og",
  "next/font/google", "next/font/local", "next/web-vitals", ...Object.keys(DEFAULT_EXPORT_NAMES),
];

// ---------- 전역·패키지 이름 수집 (설치된 typescript의 lib와 타입 선언에서 읽는다) ----------
function collectKnownNames() {
  const virtualFile = path.join(ROOT, "__excerpt_virtual__.ts");
  const source = PACKAGE_MODULES.map((m, i) => `import * as __m${i} from "${m}";`).join("\n") + "\nexport {};\n";
  const options = {
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.Preserve,
    skipLibCheck: true,
    noEmit: true,
  };
  const host = ts.createCompilerHost(options);
  const readFile = host.readFile.bind(host);
  const fileExists = host.fileExists.bind(host);
  const getSourceFile = host.getSourceFile.bind(host);
  host.fileExists = (f) => f === virtualFile || fileExists(f);
  host.readFile = (f) => (f === virtualFile ? source : readFile(f));
  host.getSourceFile = (f, lang, ...rest) =>
    f === virtualFile ? ts.createSourceFile(f, source, lang, true) : getSourceFile(f, lang, ...rest);
  const program = ts.createProgram([virtualFile], options, host);
  const checker = program.getTypeChecker();
  const sf = program.getSourceFile(virtualFile);
  const names = new Set(INTRINSICS);

  // 전역 값·타입·네임스페이스 (JS 내장, DOM, @types/react의 JSX 등)
  const flags = ts.SymbolFlags.Value | ts.SymbolFlags.Type | ts.SymbolFlags.Namespace;
  for (const sym of checker.getSymbolsInScope(sf, flags)) {
    if (!sym.name.startsWith("__m")) names.add(sym.name);
  }
  // 패키지가 내보내는 이름 (React, Next.js)
  sf.statements.forEach((stmt, i) => {
    if (!ts.isImportDeclaration(stmt)) return;
    const moduleName = PACKAGE_MODULES[i];
    const modSym = checker.getSymbolAtLocation(stmt.moduleSpecifier);
    if (!modSym) return;
    for (const exp of checker.getExportsOfModule(modSym)) {
      if (exp.name === "default") {
        if (DEFAULT_EXPORT_NAMES[moduleName]) names.add(DEFAULT_EXPORT_NAMES[moduleName]);
      } else names.add(exp.name);
    }
  });
  return names;
}

// ---------- AST 도우미 ----------
const WORD_RE = /[A-Za-z_$][\w$]*/g;
const isLowerCase = (s) => s[0] === s[0].toLowerCase() && s[0] !== s[0].toUpperCase();

// 바인딩 이름(구조 분해 포함)에서 선언되는 이름을 모은다
function addBindingNames(nameNode, set) {
  if (!nameNode) return;
  if (ts.isIdentifier(nameNode)) set.add(nameNode.text);
  else if (ts.isObjectBindingPattern(nameNode) || ts.isArrayBindingPattern(nameNode)) {
    for (const el of nameNode.elements) if (ts.isBindingElement(el)) addBindingNames(el.name, set);
  }
}

// 블록 안에서 선언된 이름. 범위는 따지지 않고 이름 기준으로 모은다
function collectDeclared(sf) {
  const set = new Set();
  const visit = (n) => {
    switch (n.kind) {
      case K.ImportClause:
        if (n.name) set.add(n.name.text);
        break;
      case K.ImportSpecifier:
      case K.NamespaceImport:
      case K.NamespaceExport:
      case K.ImportEqualsDeclaration:
      case K.VariableDeclaration:
      case K.Parameter:
      case K.BindingElement:
      case K.FunctionDeclaration:
      case K.FunctionExpression:
      case K.ClassDeclaration:
      case K.ClassExpression:
      case K.InterfaceDeclaration:
      case K.TypeAliasDeclaration:
      case K.EnumDeclaration:
      case K.ModuleDeclaration:
      case K.TypeParameter:
      case K.NamedTupleMember:
        addBindingNames(n.name, set);
        break;
      default:
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return set;
}

// 이 식별자가 이름을 "참조"하는 자리인지(속성 이름·레이블·선언 이름 등은 아니다)
const NON_REFERENCE_NAME_PARENTS = new Set([
  K.PropertyAssignment, K.PropertySignature, K.MethodSignature, K.MethodDeclaration, K.PropertyDeclaration,
  K.GetAccessor, K.SetAccessor, K.EnumMember, K.JsxAttribute, K.VariableDeclaration, K.Parameter,
  K.BindingElement, K.FunctionDeclaration, K.FunctionExpression, K.ClassDeclaration, K.ClassExpression,
  K.InterfaceDeclaration, K.TypeAliasDeclaration, K.EnumDeclaration, K.ModuleDeclaration, K.TypeParameter,
  K.ImportClause, K.ImportSpecifier, K.NamespaceImport, K.NamespaceExport, K.ImportEqualsDeclaration,
  K.NamedTupleMember, K.ExportSpecifier, K.PropertyAccessExpression, K.MetaProperty,
]);
function isReference(id) {
  const p = id.parent;
  if (!p) return true;
  if (NON_REFERENCE_NAME_PARENTS.has(p.kind) && (p.name === id || p.propertyName === id)) return false;
  switch (p.kind) {
    case K.QualifiedName:
      return p.right !== id;
    case K.LabeledStatement:
    case K.BreakStatement:
    case K.ContinueStatement:
      return p.label !== id;
    case K.TypePredicate:
      return p.parameterName !== id;
    case K.ImportType:
      return false;
    case K.JsxOpeningElement:
    case K.JsxSelfClosingElement:
    case K.JsxClosingElement:
      return !(p.tagName === id && isLowerCase(id.text));
    case K.JsxNamespacedName:
      return false;
    default:
      return true;
  }
}

function collectFree(sf, declared, known, pageImported) {
  const free = new Map(); // 이름 -> 첫 등장 줄(블록 기준 0부터)
  const visit = (n) => {
    if (ts.isIdentifier(n) && isReference(n)) {
      const name = n.text;
      if (!declared.has(name) && !known.has(name) && !pageImported.has(name) && !free.has(name)) {
        free.set(name, sf.getLineAndCharacterOfPosition(n.getStart(sf)).line);
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return free;
}

// ---------- 글(page.tsx)에서 CodeBlock과 본문 뽑기 ----------
function templateText(node) {
  if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isStringLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) {
    return node.head.text + node.templateSpans.map((s) => "__EXPR__" + s.literal.text).join("");
  }
  return null;
}

function attrText(attrs, name) {
  const attr = attrs.properties.find((p) => ts.isJsxAttribute(p) && p.name.text === name);
  if (!attr || !attr.initializer) return undefined;
  const init = attr.initializer;
  if (ts.isStringLiteral(init)) return init.text;
  if (ts.isJsxExpression(init) && init.expression) return templateText(init.expression) ?? undefined;
  return undefined;
}

function analyzePage(file) {
  const text = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const blocks = [];
  const proseParts = [];
  const pageImported = new Set(); // 패키지(상대 경로·@/ 별칭이 아닌 것)에서 import한 이름

  const isCodeBlockTag = (tag) => ts.isIdentifier(tag) && tag.text === "CodeBlock";
  const visit = (n) => {
    if (ts.isImportDeclaration(n)) {
      const spec = n.moduleSpecifier.text;
      if (!spec.startsWith(".") && !spec.startsWith("@/")) {
        const clause = n.importClause;
        if (clause?.name) pageImported.add(clause.name.text);
        if (clause?.namedBindings) {
          if (ts.isNamespaceImport(clause.namedBindings)) pageImported.add(clause.namedBindings.name.text);
          else clause.namedBindings.elements.forEach((e) => pageImported.add(e.name.text));
        }
      }
      return;
    }
    const opening = ts.isJsxElement(n) ? n.openingElement : ts.isJsxSelfClosingElement(n) ? n : null;
    if (opening && isCodeBlockTag(opening.tagName)) {
      const info = {
        line: sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1,
        start: n.getStart(sf),
        end: n.end,
        title: attrText(opening.attributes, "title") ?? "",
        lang: attrText(opening.attributes, "lang") ?? "tsx",
        code: null,
      };
      if (ts.isJsxElement(n)) {
        for (const child of n.children) {
          if (ts.isJsxExpression(child) && child.expression) {
            const t = templateText(child.expression);
            if (t !== null) info.code = t;
          }
        }
      }
      blocks.push(info);
      return; // 블록 내용은 본문이 아니다
    }
    if (ts.isJsxText(n) || ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      proseParts.push({ pos: n.getStart(sf), text: n.text });
    } else if (ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
      proseParts.push({ pos: n.getStart(sf), text: n.text });
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);

  // 본문 단어와 그 위치. 단어는 위치 순서대로 쌓는다
  const prose = proseParts.map((p) => ({ pos: p.pos, words: new Set(p.text.match(WORD_RE) ?? []) }));
  return { blocks, prose, pageImported };
}

// ---------- 블록 검사 ----------
function analyzeBlock(block, known, pageImported) {
  const code = block.code.replace(/^\n/, "").replace(/\s+$/, "");
  const lineCount = code === "" ? 0 : code.split("\n").length;
  const sf = ts.createSourceFile("block.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  // 형제 JSX가 나란히 있는 발췌(2657)는 트리가 멀쩡하므로 오류로 세지 않는다
  const errors = (sf.parseDiagnostics ?? []).filter((d) => !BENIGN_PARSE_CODES.has(d.code)).length;
  const unreliable = errors > MAX_PARSE_ERRORS || (errors > 0 && errors / Math.max(lineCount, 1) > MAX_ERROR_RATIO);
  const declared = collectDeclared(sf);
  const free = unreliable ? new Map() : collectFree(sf, declared, known, pageImported);
  return { lineCount, unreliable, declared, free };
}

// ---------- 실행 ----------
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name === "page.tsx") out.push(full);
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const strict = args.includes("--strict");
  const filters = args.filter((a) => !a.startsWith("--"));
  const topicsDir = path.join(ROOT, "src/app/topics");
  let files;
  const directFiles = filters.filter((f) => fs.existsSync(f) && fs.statSync(f).isFile()).map((f) => path.resolve(f));
  if (directFiles.length > 0) files = directFiles;
  else {
    files = walk(topicsDir).sort();
    if (filters.length > 0) {
      files = files.filter((f) => filters.some((s) => path.relative(ROOT, f).includes(s)));
    }
  }
  if (files.length === 0) {
    console.log(`검사할 글이 없습니다. 경로에 "${filters.join(", ")}"이(가) 들어간 page.tsx를 찾지 못했습니다.`);
    process.exit(2);
  }

  const known = collectKnownNames();
  let postCount = 0, blockCount = 0, candidateBlocks = 0, unreadable = 0, longBlocks = 0;

  for (const file of files) {
    const { blocks, prose, pageImported } = analyzePage(file);
    postCount++;
    const analyzed = blocks.map((b) =>
      b.code !== null && CHECKED_LANGS.has(b.lang) ? analyzeBlock(b, known, pageImported) : null,
    );
    const lines = [];
    const relPath = path.relative(ROOT, file);
    const rel = relPath.startsWith("..") ? file : relPath;
    blocks.forEach((b, i) => {
      const a = analyzed[i];
      if (!a) return;
      blockCount++;
      const notes = [];
      if (a.unreliable) {
        unreadable++;
        notes.push("해석 못 함(문법 오류가 많은 발췌)");
      }
      const names = [];
      for (const name of a.free.keys()) {
        if (analyzed.slice(0, i).some((p) => p?.declared.has(name))) continue; // 앞 블록에서 선언함
        // 블록보다 앞선 본문, 또는 이 블록 바로 아래(다음 블록 전까지)의 본문에서 언급하면 설명한 것으로 본다
        const nextStart = i + 1 < blocks.length ? blocks[i + 1].start : Infinity;
        const near = prose.some((p) => p.words.has(name) && (p.pos < b.start || (p.pos >= b.end && p.pos < nextStart)));
        if (near) continue;
        const notes2 = [];
        if (analyzed.slice(i + 1).some((p) => p?.declared.has(name))) notes2.push("뒤에서 정의됨");
        if (prose.some((p) => p.words.has(name))) notes2.push("본문에는 다음 블록 뒤에서만 나옴");
        names.push(notes2.length ? `${name}(${notes2.join(", ")})` : name);
      }
      if (names.length > 0) candidateBlocks++;
      if (a.lineCount > LONG_BLOCK_LINES) {
        longBlocks++;
        notes.push(`참고: ${a.lineCount}줄 (${LONG_BLOCK_LINES}줄 초과)`);
      }
      if (names.length === 0 && notes.length === 0) return;
      const title = b.title || "(제목 없음)";
      lines.push(`  page.tsx:${b.line}  ${title}  ${[names.join(", "), ...notes].filter(Boolean).join("  |  ")}`);
    });
    if (lines.length > 0) {
      console.log(rel);
      console.log(lines.join("\n"));
      console.log("");
    }
  }

  console.log("요약");
  console.log(`  글 ${postCount}개, 검사한 블록 ${blockCount}개`);
  console.log(`  후보가 있는 블록 ${candidateBlocks}개, 해석 못 한 블록 ${unreadable}개, 25줄 초과 블록 ${longBlocks}개`);
  console.log("  후보는 확인할 대상이다. 글에 이름이 나오기만 하면 통과하므로 설명이 충분한지는 직접 읽어 판단한다.");
  process.exit(strict && candidateBlocks > 0 ? 1 : 0);
}

main();
