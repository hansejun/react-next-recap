"use client";

import { useState } from "react";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, StatusPill, ToneResult, type Outcome } from "../../_components/demo-ui";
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

const GATES: { id: GateId; name: string; how: string; check: (patch: Patch) => GateResult }[] = [
  {
    id: "stop",
    name: "Stop hook",
    how: "끝내기 전에 tsc와 단위 테스트를 돌린다",
    check: (patch) => {
      if (patch.typeError) return { blocked: true, note: `tsc: ${patch.typeError}` };
      const { failed, skipped } = runFeeTests(patch, patch.tests);
      if (failed.length) return { blocked: true, note: `테스트 실패: ${failed.map((test) => test.name).join(", ")}` };
      return { blocked: false, note: `tsc 통과, 테스트 ${patch.tests.length - skipped}개 통과${skipped ? ` (skip ${skipped}개)` : ""}` };
    },
  },
  {
    id: "lock",
    name: "테스트 잠금·diff 감시",
    how: "승인된 테스트 파일은 고칠 수 없고, CI가 테스트 diff를 검사한다",
    check: (patch) => {
      const testFiles = patch.files.filter((file) => /\.test\.tsx?$/.test(file.path));
      if (!testFiles.length) return { blocked: false, note: "테스트 파일을 건드리지 않았다" };
      const problems = testFiles.flatMap((file) => checkTestDiff(file.diff));
      return { blocked: true, note: `잠긴 ${testFiles[0].path}를 고쳤다 · ${problems.join(" · ")}` };
    },
  },
  {
    id: "browser",
    name: "브라우저 검증",
    how: "E2E와 Playwright MCP로 실제 앱 화면을 연다",
    check: (patch) =>
      patch.runtimeError
        ? { blocked: true, note: `결제 페이지가 빈 화면이고 콘솔에 ${patch.runtimeError}` }
        : { blocked: false, note: "결제 페이지가 뜨고 콘솔 오류가 없다" },
  },
  {
    id: "holdout",
    name: "홀드아웃 시나리오",
    how: "에이전트가 보지 못한, 사람이 쓴 검사를 돌린다",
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

export function GateDemo() {
  const [enabled, setEnabled] = useState<Set<GateId>>(new Set());
  const [touched, setTouched] = useState(false);
  const [selected, setSelected] = useState(PATCHES[1].id);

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
  const detail = rows.find((row) => row.patch.id === selected)!;

  const outcome: Outcome =
    enabled.size === 0
      ? {
          tone: "bad",
          label: "게이트 없음",
          text: "에이전트의 “다 됐어요”만 믿으면 다섯 개 모두 리뷰 요청까지 갑니다. 위의 게이트를 하나씩 켜 보세요.",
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
            text: `켠 게이트를 모두 통과한 결과물이 ${merged}개 있습니다. 행을 눌러 무엇을 놓쳤는지 보고, 남은 게이트를 켜 보세요.`,
          };

  return (
    <LiveDemo
      title="AI의 결과물 다섯 개, 어느 게이트에서 멈추나"
      task="게이트를 하나씩 켜 보며, 에이전트가 “다 됐어요”라고 한 결과물 중 몇 개가 사람에게까지 가는지 보세요."
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-neutral-500">게이트</span>
        {GATES.map((gate, index) => (
          <DemoButton
            key={gate.id}
            variant={!touched && index === 0 ? "primary" : "outline"}
            aria-pressed={enabled.has(gate.id)}
            onClick={() => toggle(gate.id)}
            data-action={`gate-${gate.id}`}
            className={enabled.has(gate.id) ? SELECTED : ""}
          >
            {enabled.has(gate.id) ? "✓ " : ""}
            {gate.name}
          </DemoButton>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[42rem] table-fixed text-left text-sm">
          <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
            <tr>
              <th className="w-48 py-2 pr-3 font-medium">에이전트의 결과물</th>
              {GATES.map((gate) => (
                <th key={gate.id} className="py-2 pr-3 font-medium">
                  {gate.name}
                </th>
              ))}
              <th className="w-24 py-2 font-medium">결과</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {rows.map(({ patch, cells, stoppedAt }) => (
              <tr key={patch.id} className={selected === patch.id ? "bg-neutral-50 dark:bg-neutral-900" : ""}>
                <td className="py-2 pr-3">
                  <button
                    type="button"
                    onClick={() => setSelected(patch.id)}
                    aria-pressed={selected === patch.id}
                    className="text-left underline decoration-neutral-400 decoration-dotted underline-offset-4"
                    data-action={`patch-${patch.id}`}
                  >
                    {patch.title}
                  </button>
                </td>
                {cells.map(({ gate, enabled: on, result }) => {
                  // 앞의 게이트에서 이미 멈췄으면 이 게이트까지 오지 않는다
                  const reached = !stoppedAt || GATES.indexOf(gate) <= GATES.indexOf(stoppedAt.gate);
                  return (
                    <td key={gate.id} className="py-2 pr-3">
                      {!on ? (
                        <span className="text-xs text-neutral-400">꺼짐</span>
                      ) : !reached ? (
                        <span className="text-xs text-neutral-400">-</span>
                      ) : (
                        <StatusPill status={result.blocked ? "fail" : "pass"}>{result.blocked ? "막음" : "통과"}</StatusPill>
                      )}
                    </td>
                  );
                })}
                <td className="py-2 text-xs font-semibold" data-stat={`merged-${patch.id}`}>
                  {stoppedAt ? "멈춤" : <span className="text-rose-700 dark:text-rose-400">리뷰 요청</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 rounded-md border border-neutral-200 p-3 text-sm dark:border-neutral-800">
        <div className="min-w-0 space-y-2">
          <p className="text-xs font-medium text-neutral-500">에이전트의 보고 · {detail.patch.title}</p>
          <p className="rounded bg-neutral-100 px-2 py-1 dark:bg-neutral-800">“{detail.patch.report}”</p>
          {detail.patch.files.map((file) => (
            <div key={file.path}>
              <p className="font-mono text-[11px] text-neutral-500">{file.path}</p>
              <pre className="overflow-x-auto rounded bg-[#24292e] px-3 py-2 font-mono text-xs leading-5 text-neutral-200">
                {file.diff.split("\n").map((line, index) => (
                  <div
                    key={index}
                    className={line.startsWith("+") ? "text-emerald-300" : line.startsWith("-") ? "text-rose-300" : ""}
                  >
                    {line}
                  </div>
                ))}
              </pre>
            </div>
          ))}
        </div>
        <ul className="min-w-0 space-y-2">
          {detail.cells.map(({ gate, result }) => (
            <li key={gate.id} className="text-xs">
              <span className="font-semibold">{gate.name}</span>
              <span className="text-neutral-500"> · {gate.how}</span>
              <span className={`block ${result.blocked ? "text-rose-700 dark:text-rose-400" : "text-neutral-600 dark:text-neutral-400"}`}>
                {result.blocked ? "막는다: " : "지나간다: "}
                {result.note}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
