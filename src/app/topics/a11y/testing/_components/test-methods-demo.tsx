"use client";

import { computeAccessibleName, getRole, isInaccessible } from "dom-accessibility-api";
import { Heart } from "lucide-react";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { readAccessibilityTree, type AxNode } from "../../_components/accessibility-tree";
import { runAxe, type AxeSummary } from "../../_components/run-axe";
import { ToneResult, type Outcome } from "../../_components/tone-result";

// 같은 상품 카드 세 버전에 네 가지 테스트를 돌려, 각 테스트가 무엇을 잡고 무엇을 놓치는지 나란히 보여 준다.
// broken: div와 onClick, alt 없음, label 없음
// named: 요소와 이름은 있지만 이름이 뜻이 없다(alt="이미지", aria-label="버튼"). axe는 통과한다
// fixed: 뜻이 있는 이름까지 갖춘 버전. ARIA 스냅샷의 기준선은 이 버전에서 만든다

type Version = "broken" | "named" | "fixed";

const VERSIONS: { id: Version; label: string }[] = [
  { id: "broken", label: "div로 만든 카드" },
  { id: "named", label: "이름만 채운 카드" },
  { id: "fixed", label: "고친 카드" },
];

const PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72"><rect width="120" height="72" rx="6" fill="#e5e5e5"/><rect x="14" y="22" width="92" height="30" rx="4" fill="#262626"/></svg>`,
  );

const btn = "inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium";

function Card({ version }: { version: Version }) {
  const qtyId = useId();
  const box = "flex flex-wrap items-center gap-3 rounded-md border border-neutral-300 bg-white p-3 dark:border-neutral-700 dark:bg-neutral-950";

  if (version === "broken") {
    return (
      <div className={box}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- 문제 재현: alt 없음 */}
        <img src={PHOTO} width={80} height={48} className="rounded" />
        <div className="min-w-0 flex-1">
          <div className="font-semibold" data-testid="title">
            무선 키보드
          </div>
          <input data-testid="qty" defaultValue={1} className="mt-1 w-16 rounded border border-neutral-300 px-2 text-sm dark:border-neutral-700" />
        </div>
        <div data-testid="like" onClick={() => {}} className={`${btn} w-8 cursor-pointer border border-neutral-300 px-0 dark:border-neutral-700`}>
          <Heart className="size-4" aria-hidden />
        </div>
        <div data-testid="add" onClick={() => {}} className={`${btn} cursor-pointer bg-foreground text-background`}>
          담기
        </div>
      </div>
    );
  }

  const named = version === "named";
  return (
    <div className={box}>
      {/* eslint-disable-next-line @next/next/no-img-element -- data URI 데모 이미지 */}
      <img src={PHOTO} width={80} height={48} alt={named ? "이미지" : "검은색 무선 키보드 정면 사진"} className="rounded" />
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold" data-testid="title">
          무선 키보드
        </h3>
        <label htmlFor={qtyId} className="sr-only">
          {named ? "입력" : "수량"}
        </label>
        <input
          id={qtyId}
          type="number"
          min={1}
          data-testid="qty"
          defaultValue={1}
          className="mt-1 w-16 rounded border border-neutral-300 px-2 text-sm dark:border-neutral-700"
        />
      </div>
      <button
        type="button"
        data-testid="like"
        aria-label={named ? "버튼" : "찜하기"}
        aria-pressed={named ? undefined : false}
        className={`${btn} w-8 border border-neutral-300 px-0 dark:border-neutral-700`}
      >
        <Heart className="size-4" aria-hidden />
      </button>
      <button type="button" data-testid="add" className={`${btn} bg-foreground text-background`}>
        담기
      </button>
    </div>
  );
}

/** 접근성 트리를 Playwright ARIA 스냅샷과 비슷한 YAML 줄로 바꾼다 */
function toAriaYaml(nodes: AxNode[]) {
  return nodes.map((node) => {
    const indent = "  ".repeat(node.depth);
    if (node.role === "text") return `${indent}- text: ${node.name}`;
    const name = node.name ? ` "${node.name}"` : "";
    const states = node.states.length ? ` [${node.states.join(", ")}]` : "";
    return `${indent}- ${node.role}${name}${states}`;
  });
}

/** getByRole("button", { name: "담기" })와 같은 규칙으로 찾는다 */
function queryByRole(root: Element, role: string, name: string) {
  return Array.from(root.querySelectorAll("*")).find(
    (el) => !isInaccessible(el) && getRole(el) === role && computeAccessibleName(el) === name,
  );
}

interface Report {
  testId: boolean;
  byRole: boolean;
  snapshot: { lines: string[]; expected: string[]; same: boolean };
  axe: AxeSummary;
}

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“테스트 실행”을 누른 뒤 위의 카드 버전을 바꿔 가며, 네 테스트 중 어느 것이 실패하는지 보세요.",
};

export function TestMethodsDemo() {
  const [version, setVersion] = useState<Version>("broken");
  const [report, setReport] = useState<Report | null>(null);
  const [running, setRunning] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // 스냅샷 기준선: 고친 카드를 화면 밖에 잠깐 그려 접근성 트리를 읽고 곧바로 지운다.
  // flushSync로 그리기·읽기·지우기를 한 동기 작업 안에서 끝내므로 화면에 칠해지지 않는다.
  const [capturing, setCapturing] = useState(false);
  const baselineRef = useRef<HTMLDivElement>(null);
  const baseline = useRef<string[] | null>(null);
  const readBaseline = () => {
    if (baseline.current) return baseline.current;
    flushSync(() => setCapturing(true));
    baseline.current = baselineRef.current ? toAriaYaml(readAccessibilityTree(baselineRef.current)) : [];
    flushSync(() => setCapturing(false));
    return baseline.current;
  };

  const run = async () => {
    const root = cardRef.current;
    if (!root) return;
    setRunning(true);
    const expected = readBaseline();
    const lines = toAriaYaml(readAccessibilityTree(root));
    const axe = await runAxe(root);
    setReport({
      testId: root.querySelector('[data-testid="add"]') !== null,
      byRole: queryByRole(root, "button", "담기") !== undefined,
      snapshot: { lines, expected, same: lines.join("\n") === expected.join("\n") },
      axe,
    });
    setRunning(false);
  };

  // 한 번 실행한 뒤에는 버전을 바꿀 때마다 다시 돌린다. 바뀐 카드가 DOM에 들어간 뒤 검사하도록 flushSync로 먼저 그린다
  const changeVersion = (next: Version) => {
    flushSync(() => setVersion(next));
    if (report) void run();
  };

  const outcome: Outcome = !report
    ? IDLE
    : version === "broken"
      ? {
          tone: "bad",
          label: "문제",
          text: "data-testid 테스트만 통과합니다. 키보드로 누를 수 없는 카드인데도 기존 테스트는 아무 문제를 알리지 않습니다.",
        }
      : version === "named"
        ? {
            tone: "bad",
            label: "놓침",
            text: "getByRole과 axe가 모두 통과했습니다. “이미지”, “버튼”처럼 뜻 없는 이름은 기준선과 다른 ARIA 스냅샷만 잡았습니다.",
          }
        : { tone: "good", label: "통과", text: "네 테스트를 모두 통과했습니다. 이 결과가 기준선이 되고, 이후 바뀌면 스냅샷이 알려 줍니다." };

  const checks = report
    ? [
        { name: 'getByTestId("add")', pass: report.testId, detail: report.testId ? "data-testid가 있다" : "요소가 없다" },
        {
          name: 'getByRole("button", { name: "담기" })',
          pass: report.byRole,
          detail: report.byRole ? "역할이 button이고 이름이 “담기”인 요소가 있다" : "버튼 역할을 가진 “담기”가 없다",
        },
        {
          name: "toMatchAriaSnapshot(기준선)",
          pass: report.snapshot.same,
          detail: report.snapshot.same ? "접근성 트리가 기준선과 같다" : "기준선과 다른 줄이 있다 (아래 빨간 줄)",
        },
        {
          name: "axe-core 검사",
          pass: report.axe.violations.length === 0,
          detail:
            report.axe.violations.length === 0
              ? `위반 0개 · 판단 보류 ${report.axe.incomplete.length}개`
              : `위반 ${report.axe.violations.length}개: ${report.axe.violations.map((v) => v.id).join(", ")}`,
        },
      ]
    : [];

  return (
    <LiveDemo
      title="네 가지 테스트를 같은 카드에 돌리기"
      task="테스트를 실행하고 카드 버전을 바꿔 가며, 어떤 테스트가 어떤 문제를 잡는지 비교하세요."
    >
      <div className="flex flex-wrap items-center gap-2">
        <DemoButton variant="primary" onClick={run} disabled={running} data-action="run-tests">
          {running ? "실행 중…" : "테스트 실행"}
        </DemoButton>
        <span className="text-xs text-neutral-500">카드 버전</span>
        {VERSIONS.map((item) => (
          <DemoButton
            key={item.id}
            aria-pressed={version === item.id}
            onClick={() => changeVersion(item.id)}
            data-action={`version-${item.id}`}
            className={version === item.id ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
          >
            {item.label}
          </DemoButton>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <div ref={cardRef}>
            <Card version={version} />
          </div>
          <div className="rounded-md border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
            <p className="border-b border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-500 dark:border-neutral-800">
              ARIA 스냅샷 (빨간 줄은 기준선과 다르다)
            </p>
            <pre className="min-h-32 overflow-x-auto px-3 py-2 font-mono text-xs leading-5">
              {report
                ? report.snapshot.lines.map((line, index) => (
                    <div key={index} className={report.snapshot.expected[index] === line ? "" : "text-rose-700 dark:text-rose-400"}>
                      {line}
                    </div>
                  ))
                : "테스트를 실행하면 여기에 나온다"}
            </pre>
          </div>
        </div>

        <div className="space-y-3">
          <ul className="divide-y divide-neutral-200 rounded-md border border-neutral-200 text-sm dark:divide-neutral-800 dark:border-neutral-800">
            {(report ? checks : PLACEHOLDER).map((check) => (
              <li key={check.name} className="flex gap-3 px-3 py-2">
                <span
                  className={`mt-0.5 h-5 shrink-0 rounded px-1.5 text-xs leading-5 font-semibold ${
                    !report
                      ? "bg-neutral-100 text-neutral-500 dark:bg-neutral-800"
                      : check.pass
                        ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-100"
                        : "bg-rose-100 text-rose-900 dark:bg-rose-900/60 dark:text-rose-100"
                  }`}
                >
                  {!report ? "대기" : check.pass ? "통과" : "실패"}
                </span>
                <span className="min-w-0">
                  <code className="text-xs">{check.name}</code>
                  <span className="block text-xs text-neutral-600 dark:text-neutral-400">{check.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          {report && report.axe.violations.length > 0 && (
            <ul className="space-y-1 text-xs text-neutral-600 dark:text-neutral-400" aria-label="axe 위반 목록">
              {report.axe.violations.map((v) => (
                <li key={v.id}>
                  <code>{v.id}</code> {v.help}
                  {v.wcag.length > 0 && <span className="text-neutral-500"> ({v.wcag.join(", ")})</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <ToneResult outcome={outcome} />

      {capturing && (
        // 기준선을 읽기 위한 고친 카드. 화면 밖에 있고 같은 커밋 안에서 사라진다
        <div ref={baselineRef} className="fixed -left-[9999px] top-0 w-96" data-ax-ignore>
          <Card version="fixed" />
        </div>
      )}
    </LiveDemo>
  );
}

const PLACEHOLDER = [
  { name: 'getByTestId("add")', pass: false, detail: "data-testid로 찾는다" },
  { name: 'getByRole("button", { name: "담기" })', pass: false, detail: "접근성 트리의 역할과 이름으로 찾는다" },
  { name: "toMatchAriaSnapshot(기준선)", pass: false, detail: "접근성 트리 전체를 기준선과 비교한다" },
  { name: "axe-core 검사", pass: false, detail: "규칙 100여 개로 위반을 찾는다" },
];
