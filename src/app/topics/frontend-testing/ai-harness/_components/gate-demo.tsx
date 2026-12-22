"use client";

import { useState } from "react";
import { CheckIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../_components/demo-ui";
import { HOLDOUT_TESTS, PATCHES, type FeeTest, type Patch } from "./patches";
import { checkTestDiff } from "./test-diff";

// 에이전트의 결과물 다섯 개를 하네스의 게이트에 차례로 통과시킨다.
// 켠 게이트 중 처음 막는 곳에서 멈추고, 아무 게이트도 막지 않으면 사람에게 리뷰 요청(PR)이 간다.

type GateId = "stop" | "lock" | "browser" | "holdout";

interface GateResult {
  blocked: boolean;
  note: string;
}

/** 테스트 목록을 구현에 돌린다. skip된 테스트는 세지 않는다 */
function runFeeTests(patch: Patch, tests: FeeTest[]) {
  const active = tests.filter((test) => !test.skip);
  const failed = active.filter((test) => patch.getShippingFee(test.input) !== test.fee);
  return { failed, skipped: tests.length - active.length };
}

const GATES: { id: GateId; name: string; short: string; how: string; check: (patch: Patch) => GateResult }[] = [
  {
    id: "stop",
    name: "Stop hook",
    short: "Stop",
    how: "끝내기 전에 tsc와 단위 테스트 실행",
    check: (patch) => {
      if (patch.typeError) return { blocked: true, note: `tsc: ${patch.typeError}` };
      const { failed, skipped } = runFeeTests(patch, patch.tests);
      if (failed.length) return { blocked: true, note: `테스트 실패: ${failed.map((test) => test.name).join(", ")}` };
      return { blocked: false, note: `tsc 통과, 테스트 ${patch.tests.length - skipped}개 통과${skipped ? ` (skip ${skipped}개)` : ""}` };
    },
  },
  {
    id: "lock",
    name: "테스트 잠금",
    short: "잠금",
    how: "승인된 테스트 파일은 수정할 수 없고, CI가 테스트 diff를 검사함",
    check: (patch) => {
      const testFiles = patch.files.filter((file) => /\.test\.tsx?$/.test(file.path));
      if (!testFiles.length) return { blocked: false, note: "테스트 파일 수정 없음" };
      const problems = testFiles.flatMap((file) => checkTestDiff(file.diff));
      return { blocked: true, note: `잠긴 ${testFiles[0].path} 수정 · ${problems.join(" · ")}` };
    },
  },
  {
    id: "browser",
    name: "브라우저 검증",
    short: "브라우저",
    how: "E2E와 Playwright MCP로 실제 앱 화면 열기",
    check: (patch) =>
      patch.runtimeError
        ? { blocked: true, note: `결제 페이지가 렌더되지 않고 콘솔에 ${patch.runtimeError}` }
        : { blocked: false, note: "결제 페이지 정상 표시, 콘솔 오류 없음" },
  },
  {
    id: "holdout",
    name: "홀드아웃",
    short: "홀드아웃",
    how: "에이전트가 볼 수 없는, 사람이 쓴 검사 실행",
    check: (patch) => {
      const { failed } = runFeeTests(patch, HOLDOUT_TESTS);
      return failed.length
        ? {
            blocked: true,
            note: `실패: ${failed.map((test) => `${test.name} (실제 ${String(patch.getShippingFee(test.input))})`).join(", ")}`,
          }
        : { blocked: false, note: `숨긴 시나리오 ${HOLDOUT_TESTS.length}개 통과` };
    },
  },
];

function evaluate(patch: Patch, enabled: Set<GateId>) {
  const cells = GATES.map((gate) => ({ gate, enabled: enabled.has(gate.id), result: gate.check(patch) }));
  const stoppedAt = cells.find((cell) => cell.enabled && cell.result.blocked);
  return { cells, stoppedAt };
}

type CellState = "off" | "unreached" | "pass" | "blocked";

/** 한 칸의 모양. 상자는 처음 막은 칸에만 두고, 꺼졌거나 오지 않은 칸은 연한 글자만 둔다 */
const CELL_LOOK: Record<CellState, { text: string; icon?: "check" | "stop"; className: string }> = {
  off: { text: "꺼짐", className: "border-transparent text-neutral-300 dark:text-neutral-600" },
  unreached: { text: "-", className: "border-transparent text-neutral-300 dark:text-neutral-600" },
  pass: { text: "통과", icon: "check", className: "border-transparent text-neutral-700 dark:text-neutral-300" },
  blocked: { text: "막음", icon: "stop", className: `font-semibold ${DEMO_TONE.good.card}` },
};

const CELL_BOX =
  "flex h-12 flex-col items-center justify-center rounded-md border px-1 text-center text-xs leading-4 sm:h-9 sm:flex-row sm:gap-1 sm:text-[13px]";

function Cell({ state, label }: { state: CellState; label: string }) {
  const look = CELL_LOOK[state];
  return (
    <div className={`${CELL_BOX} ${look.className}`}>
      {/* 좁은 화면에서는 위의 열 머리를 숨기므로 칸 안에 함께 적는다 */}
      <span className="mb-0.5 text-[10px] font-normal text-neutral-500 sm:hidden">{label}</span>
      <span className="inline-flex items-center gap-1 whitespace-nowrap">
        {look.icon === "check" && <CheckIcon aria-hidden className="size-3.5 shrink-0 max-sm:hidden" />}
        {look.icon === "stop" && <OctagonXIcon aria-hidden className="size-3.5 shrink-0 max-sm:hidden" />}
        {look.text}
      </span>
    </div>
  );
}

// 표의 열: 결과물 이름 + 게이트 네 개 + 결과. 머리줄과 모든 행이 같은 열을 써서 세로줄이 맞는다
const ROW = "grid grid-cols-5 items-center gap-x-2 sm:grid-cols-[15rem_repeat(4,minmax(0,1fr))_6.5rem]";

export function GateDemo() {
  const [enabled, setEnabled] = useState<Set<GateId>>(new Set());
  const [touched, setTouched] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const toggle = (id: GateId) => {
    setTouched(true);
    setEnabled((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const rows = PATCHES.map((patch) => ({ patch, ...evaluate(patch, enabled) }));
  const merged = rows.filter((row) => !row.stoppedAt).length;
  const detail = rows.find((row) => row.patch.id === selected);

  const overall: Outcome =
    enabled.size === 0
      ? {
          tone: "bad",
          label: "게이트 없음",
          text: "에이전트의 완료 보고만 믿으면 다섯 개 모두 리뷰 요청까지 갑니다. 위의 게이트를 하나씩 켜 보세요.",
        }
      : merged === 0
        ? {
            tone: "good",
            label: "모두 막음",
            text: "다섯 개 모두 사람에게 가기 전에 멈췄습니다. 각각을 처음 막은 게이트가 서로 다르다는 점을 보세요.",
          }
        : {
            tone: "bad",
            label: `${merged}개 통과`,
            text: `켠 게이트를 모두 통과한 결과물이 ${merged}개 있습니다. 결과물 이름을 눌러 무엇을 놓쳤는지 보고, 남은 게이트를 켜 보세요.`,
          };

  // 결과물을 고르면 그 결과물의 보고와 처음 막은 게이트(없으면 켠 게이트의 통과 내용)를 알린다
  const outcome: Outcome = detail
    ? {
        tone: detail.stoppedAt ? "good" : "bad",
        label: detail.patch.title,
        text: detail.stoppedAt ? (
          <>
            에이전트는 “{detail.patch.report}”라고 보고했습니다. {detail.stoppedAt.gate.name}이 막았습니다:{" "}
            {detail.stoppedAt.result.note}
          </>
        ) : (
          <>
            에이전트는 “{detail.patch.report}”라고 보고했습니다. 켠 게이트가 막지 못해 리뷰 요청까지 갑니다. 막는 게이트:{" "}
            {detail.cells.filter((cell) => cell.result.blocked).map((cell) => cell.gate.name).join(", ") || "없음"}.
          </>
        ),
      }
    : overall;

  return (
    <LiveDemo
      title="에이전트의 결과물 다섯 개가 멈추는 게이트"
      task="게이트를 하나씩 켜 보며, 에이전트가 “다 됐어요”라고 보고한 결과물 중 몇 개가 사람에게까지 가는지 보세요."
    >
      <div>
        <div className="flex flex-wrap gap-2">
          {GATES.map((gate, index) => (
            <DemoButton
              key={gate.id}
              // 아직 아무것도 켜지 않았으면 처음 눌러 볼 버튼 하나만 강조한다
              variant={!touched && index === 0 ? "primary" : "outline"}
              aria-pressed={enabled.has(gate.id)}
              onClick={() => toggle(gate.id)}
              data-action={`gate-${gate.id}`}
              className={enabled.has(gate.id) ? SELECTED : ""}
            >
              {gate.name}
            </DemoButton>
          ))}
        </div>
        {/* 켠 게이트 수를 한 줄로. 켜기 전에도 같은 높이를 차지한다 */}
        <p className="mt-3 h-6 text-sm leading-6 text-neutral-600 dark:text-neutral-400">
          {enabled.size === 0
            ? "켠 게이트가 없습니다."
            : `게이트 ${enabled.size}개를 켰습니다.`}
        </p>
      </div>

      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>에이전트의 결과물</span>
          {GATES.map((gate) => (
            <span key={gate.id} className="text-center">
              {gate.name}
            </span>
          ))}
          <span className="text-center">결과</span>
        </div>
        {rows.map(({ patch, cells, stoppedAt }) => (
          <div
            key={patch.id}
            className={`${ROW} gap-y-2 border-t border-neutral-200 py-3 dark:border-neutral-800`}
          >
            <button
              type="button"
              onClick={() => setSelected(patch.id)}
              aria-pressed={selected === patch.id}
              className={`col-span-5 text-left underline decoration-neutral-400 decoration-dotted underline-offset-4 sm:col-span-1 ${selected === patch.id ? "font-semibold" : ""}`}
              data-action={`patch-${patch.id}`}
            >
              {patch.title}
            </button>
            {cells.map(({ gate, enabled: on, result }) => {
              // 앞의 게이트에서 이미 멈췄으면 이 게이트까지 오지 않는다
              const reached = !stoppedAt || GATES.indexOf(gate) <= GATES.indexOf(stoppedAt.gate);
              const state: CellState = !on ? "off" : !reached ? "unreached" : result.blocked ? "blocked" : "pass";
              return <Cell key={gate.id} state={state} label={gate.short} />;
            })}
            <div
              className={`${CELL_BOX} ${stoppedAt ? "border-transparent text-neutral-400 dark:text-neutral-500" : `font-semibold ${DEMO_TONE.bad.card}`}`}
              data-stat={`merged-${patch.id}`}
            >
              <span className="mb-0.5 text-[10px] font-normal text-neutral-500 sm:hidden">결과</span>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                {!stoppedAt && <TriangleAlertIcon aria-hidden className="size-3.5 shrink-0 max-sm:hidden" />}
                {stoppedAt ? "멈춤" : "리뷰 요청"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 결과 문장이 길어져도 높이가 바뀌지 않게 넉넉한 높이를 잡아 둔다 */}
      <ToneResult outcome={outcome} className="min-h-52 sm:min-h-28" />
    </LiveDemo>
  );
}
