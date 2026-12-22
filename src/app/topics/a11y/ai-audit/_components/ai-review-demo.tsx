"use client";

import { Share2 } from "lucide-react";
import { useRef, useState } from "react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { runAxe, type AxeFinding } from "../../_components/run-axe";
import { ToneResult, type Outcome } from "../../_components/tone-result";
import { CLAIMS, VERDICT_LABEL, type Claim, type Verdict } from "./review-claims";

// AI가 만든 컴포넌트와 AI 리뷰어의 지적을 나란히 둔다.
// mode="review": 지적만 보여 준다(문제 섹션). mode="verify": 지적마다 근거를 도구로 다시 확인한다(해결 섹션).

const PHOTO =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 72"><rect width="120" height="72" rx="6" fill="#e5e5e5"/><rect x="14" y="22" width="92" height="30" rx="4" fill="#262626"/><rect x="34" y="44" width="52" height="4" rx="1" fill="#737373"/></svg>`,
  );

/** AI가 만든 장바구니 카드. 눈으로 보면 멀쩡하다 */
function GeneratedCard() {
  const [qty, setQty] = useState(1);
  return (
    <div className="flex gap-3 rounded-md border border-neutral-300 bg-white p-3 text-neutral-900 dark:border-neutral-700">
      {/* eslint-disable-next-line @next/next/no-img-element -- data URI 데모 이미지 */}
      <img src={PHOTO} alt="image" width={80} height={48} className="shrink-0 rounded" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between">
          <div className="font-semibold">무선 키보드</div>
          <a href="#" onClick={(e) => e.preventDefault()} className="share text-neutral-500">
            <Share2 className="size-4" aria-hidden />
          </a>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded border border-neutral-300">
            <span role="button" data-part="dec" onClick={() => setQty((n) => Math.max(1, n - 1))} className="cursor-pointer px-2">
              −
            </span>
            <input
              name="qty"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value) || 1)}
              className="w-8 border-x border-neutral-300 text-center text-sm"
            />
            <span role="button" data-part="inc" onClick={() => setQty((n) => n + 1)} className="cursor-pointer px-2">
              +
            </span>
          </div>
          <button type="button" aria-label="버튼" className="add rounded px-3 py-1 text-sm font-medium" style={{ color: "#a3a3a3", background: "#f5f5f5" }}>
            담기
          </button>
        </div>
      </div>
    </div>
  );
}

interface Checked {
  verdict: Verdict;
  /** 판정 근거 한 줄 */
  note: string;
}

const VERDICT_TONE: Record<Verdict, keyof typeof DEMO_TONE> = { confirmed: "good", unfounded: "bad", manual: "neutral" };

function verify(claim: Claim, root: Element, violations: AxeFinding[]): Checked {
  const elements = Array.from(root.querySelectorAll(claim.selector));
  if (elements.length === 0) return { verdict: "unfounded", note: `가리킨 요소(${claim.selector})가 컴포넌트에 없음` };
  const { evidence } = claim;
  if (evidence.kind === "manual") return { verdict: "manual", note: evidence.reason };
  if (evidence.kind === "axe") {
    const hit = violations.some((v) => v.id === evidence.rule);
    return hit
      ? { verdict: "confirmed", note: `axe가 같은 위반(${evidence.rule})을 냄` }
      : { verdict: "unfounded", note: `axe의 ${evidence.rule} 규칙은 통과` };
  }
  return elements.some(evidence.check)
    ? { verdict: "confirmed", note: `접근성 트리 확인: ${evidence.describe} → 예` }
    : { verdict: "unfounded", note: `접근성 트리 확인: ${evidence.describe} → 아니오` };
}

const IDLE_REVIEW: Outcome = {
  tone: "neutral",
  label: "읽어 볼 것",
  text: "지적 여섯 개가 모두 그럴듯해 보입니다. 어느 것이 맞고, 무엇이 빠졌는지 이 목록만으로는 알 수 없습니다.",
};

const IDLE_VERIFY: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "“근거로 검증하기”를 누르면 지적마다 axe와 접근성 트리로 다시 확인하고, AI가 놓친 위반도 찾습니다.",
};

export function AiReviewDemo({ mode }: { mode: "review" | "verify" }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<Record<string, Checked> | null>(null);
  const [missed, setMissed] = useState<AxeFinding[]>([]);
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>(mode === "review" ? IDLE_REVIEW : IDLE_VERIFY);

  const run = async () => {
    const root = cardRef.current;
    if (!root) return;
    setRunning(true);
    const { violations } = await runAxe(root);
    const next = Object.fromEntries(CLAIMS.map((claim) => [claim.id, verify(claim, root, violations)]));
    // AI 리뷰에 없는 axe 위반 = AI가 놓친 것
    const claimedRules = new Set(CLAIMS.flatMap((c) => (c.evidence.kind === "axe" ? [c.evidence.rule] : [])));
    const notClaimed = violations.filter((v) => !claimedRules.has(v.id));
    setResults(next);
    setMissed(notClaimed);
    setRunning(false);
    const count = (verdict: Verdict) => Object.values(next).filter((r) => r.verdict === verdict).length;
    setOutcome({
      tone: "bad",
      label: "결과",
      text: `지적 ${CLAIMS.length}개 중 근거 확인 ${count("confirmed")}개, 근거 없음 ${count("unfounded")}개, 사람 확인 ${count("manual")}개입니다. AI가 놓친 위반은 ${notClaimed.length}개입니다.`,
    });
  };

  const reset = () => {
    setResults(null);
    setMissed([]);
    setOutcome(mode === "review" ? IDLE_REVIEW : IDLE_VERIFY);
  };

  return (
    <LiveDemo
      title={mode === "review" ? "AI가 만든 카드와 AI 리뷰" : "AI 리뷰를 도구로 다시 확인하기"}
      task={
        mode === "review"
          ? "왼쪽 카드를 Tab과 마우스로 써 보고, 오른쪽 AI 리뷰의 지적이 맞는지 짐작해 보세요."
          : "“근거로 검증하기”를 눌러 지적마다 근거가 있는지, 빠진 위반은 없는지 확인하세요."
      }
      action={
        mode === "verify" && (
          <DemoButton variant="quiet" onClick={reset}>
            초기화
          </DemoButton>
        )
      }
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="space-y-3">
          <p className="text-xs font-medium text-neutral-500">AI가 만든 컴포넌트</p>
          <div ref={cardRef}>
            <GeneratedCard />
          </div>
          {mode === "verify" && (
            <DemoButton variant="primary" onClick={run} disabled={running} data-action="verify-claims">
              {running ? "검사 중…" : "근거로 검증하기"}
            </DemoButton>
          )}
        </div>
        <div className="space-y-2">
          <p className="text-xs font-medium text-neutral-500">AI 리뷰어의 지적</p>
          <ol className="space-y-2">
            {CLAIMS.map((claim, index) => {
              const checked = results?.[claim.id];
              return (
                <li
                  key={claim.id}
                  data-stat={`claim-${claim.id}`}
                  data-verdict={checked?.verdict ?? "pending"}
                  className="rounded-md border border-neutral-200 px-3 py-2 text-sm leading-6 dark:border-neutral-800"
                >
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-neutral-500">
                    <span className="font-mono">
                      {index + 1}. {claim.selector}
                    </span>
                    <span>WCAG {claim.wcag}</span>
                    {mode === "verify" && (
                      <span
                        className={`ml-auto rounded px-1.5 py-0.5 font-semibold ${DEMO_TONE[checked ? VERDICT_TONE[checked.verdict] : "neutral"].pill}`}
                      >
                        {checked ? VERDICT_LABEL[checked.verdict] : "검증 전"}
                      </span>
                    )}
                  </div>
                  <p>{claim.text}</p>
                  {mode === "verify" && (
                    <p className="min-h-5 text-xs text-neutral-500">{checked ? checked.note : "\u00a0"}</p>
                  )}
                </li>
              );
            })}
          </ol>
          {mode === "verify" && (
            <div className="rounded-md border border-dashed border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700" data-stat="missed">
              <p className="text-xs font-medium text-neutral-500">AI가 놓친 위반 (axe가 찾았지만 리뷰에 없음)</p>
              {results === null ? (
                <p className="text-xs text-neutral-500">검증한 뒤에 나옵니다</p>
              ) : missed.length === 0 ? (
                <p className="text-xs text-neutral-500">없음</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {missed.map((finding) => (
                    <li key={finding.id} className="text-xs leading-5">
                      <span className="font-mono font-semibold">{finding.id}</span> {finding.help}
                      <span className="block font-mono text-neutral-500">{finding.nodes[0]?.slice(0, 80)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
