"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { LEVELS, REUSE_TARGET, TREE, isLowLevel, subtree, transitiveDomain, type Domain, type Structure } from "./manifest";
import { METRIC } from "./metrics";

const TITLE: Record<Structure, string> = {
  bad: "하위 단계에 도메인이 섞인 구조",
  good: "도메인을 organisms 이상으로 올린 구조",
};

const DOMAIN_LABEL: Record<Domain, string> = {
  "상품 검색 API": "검색 API 호출",
  "장바구니 store": "장바구니 구독",
  "회원 할인 정책": "할인 정책 계산",
};

/** 컴포넌트 트리를 단계별로 보여 주고, SearchField를 관리자 페이지로 가져갈 때 따라오는 의존을 시뮬레이션한다 */
export function AtomicViewer({ structure }: { structure: Structure }) {
  const [reuseCount, setReuseCount] = useState(0);
  const [reused, setReused] = useState(false);

  const followed = transitiveDomain(structure, REUSE_TARGET);
  const included = reuseCount > 0 ? subtree(structure, REUSE_TARGET) : new Set<string>();

  // 시뮬레이션: 실제 네트워크 없이 따라온 의존만큼 카운터를 올린다
  const reuse = () => {
    setReuseCount((count) => count + 1);
    setReused(true);
  };
  const reset = () => {
    setReuseCount(0);
    setReused(false);
  };

  const apiCalls = followed.includes("상품 검색 API") ? reuseCount : 0;
  const storeSubs = followed.includes("장바구니 store") ? reuseCount : 0;
  const unwanted = apiCalls + storeSubs;

  return (
    <LiveDemo
      title={TITLE[structure]}
      task={
        <>
          <strong>검색 필드를 관리자 페이지에서 재사용</strong>을 눌러, 검색 입력창만 가져갔는데 무엇이 함께 따라오는지
          보세요.
        </>
      }
      action={
        <DemoButton variant="quiet" data-action={`atomic-${structure}-reset`} onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div className="space-y-2">
        {LEVELS.map(({ level, label }) => (
          <div key={level} className="flex gap-3">
            <p
              className={`w-20 shrink-0 pt-1.5 font-mono text-xs ${
                isLowLevel(level) ? "text-sky-700 dark:text-sky-300" : "text-amber-700 dark:text-amber-300"
              }`}
            >
              {label}
            </p>
            <div className="flex flex-1 flex-wrap gap-1.5">
              {TREE[structure]
                .filter((node) => node.level === level)
                .map((node) => {
                  const low = isLowLevel(node.level);
                  const polluted = low && node.domain.length > 0;
                  const picked = included.has(node.name);
                  return (
                    <div
                      key={node.name}
                      data-node={`${structure}-${node.name}`}
                      className={`rounded border px-2 py-1 text-xs ${
                        polluted
                          ? "border-rose-400 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40"
                          : "border-neutral-300 dark:border-neutral-700"
                      } ${picked ? "ring-2 ring-sky-500" : ""}`}
                    >
                      <p className="font-mono font-medium">{node.name}</p>
                      {node.uses.length > 0 && (
                        <p className="text-[10px] text-neutral-500">└ {node.uses.join(", ")}</p>
                      )}
                      {node.variantOf && (
                        <p className="text-[10px] text-rose-600 dark:text-rose-400">{node.variantOf} 복사본</p>
                      )}
                      {node.domain.map((domain) => (
                        <p
                          key={domain}
                          className={`text-[10px] ${
                            low ? "text-rose-600 dark:text-rose-400" : "text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          {low ? "✕" : "○"} {DOMAIN_LABEL[domain]}
                        </p>
                      ))}
                    </div>
                  );
                })}
            </div>
          </div>
        ))}
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          분홍색 박스는 도메인을 아는 atoms·molecules이고, 파란 테두리는 SearchField를 가져갈 때 함께 들어오는
          컴포넌트입니다. 네트워크 요청은 보내지 않고 카운터로 시뮬레이션합니다.
        </p>
      </div>

      <div className="space-y-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        <DemoButton variant="primary" data-action={`atomic-${structure}-reuse`} onClick={reuse}>
          검색 필드를 관리자 페이지에서 재사용
        </DemoButton>

        <DemoResult className="min-h-[5.5rem]">
          {!reused ? (
            <p>
              버튼을 누르면 관리자 페이지에 <code>SearchField</code>를 가져갔을 때 함께 딸려 오는 의존이 아래에 표시됩니다.
            </p>
          ) : followed.length === 0 ? (
            <p>
              <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.good.pill}`}>딸려 오는 의존 없음</span>
              <code>SearchField</code>는 props(<code>value</code>, <code>onSearch</code>)만 받아서, 관리자 페이지에는 입력창만 들어옵니다.
              {reuseCount > 1 && ` (${reuseCount}번 가져옴)`}
            </p>
          ) : (
            <p>
              <span className={`mr-2 rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE.bad.pill}`}>원치 않는 의존이 딸려 옴</span>
              관리자 페이지는 입력창만 원했는데 {followed.join(", ")}이(가) 함께 들어왔습니다.
              {reuseCount > 1 && ` (${reuseCount}번 가져옴)`}
            </p>
          )}
        </DemoResult>

        <dl className="grid grid-cols-3 gap-2 text-sm">
          <div>
            <dt className="text-xs text-neutral-600 dark:text-neutral-400">원치 않는 API 호출</dt>
            <dd data-stat={`atomic-${structure}-api`} className="font-mono text-base font-semibold tabular-nums">
              {apiCalls}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-600 dark:text-neutral-400">원치 않는 store 구독</dt>
            <dd data-stat={`atomic-${structure}-store`} className="font-mono text-base font-semibold tabular-nums">
              {storeSubs}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-600 dark:text-neutral-400">
              <Term description={METRIC.followedDeps.description}>따라온 의존 합계</Term>
            </dt>
            <dd
              data-stat={`atomic-${structure}-followed`}
              className={`font-mono text-base font-semibold tabular-nums ${unwanted > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
            >
              {unwanted}
            </dd>
          </div>
        </dl>
      </div>
    </LiveDemo>
  );
}
