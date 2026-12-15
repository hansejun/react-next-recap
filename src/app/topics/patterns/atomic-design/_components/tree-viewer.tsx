"use client";

import { useState } from "react";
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

const button =
  "rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

/** 컴포넌트 트리를 단계별로 보여 주고, SearchField를 관리자 페이지로 가져갈 때 따라오는 의존을 시뮬레이션한다 */
export function AtomicViewer({ structure }: { structure: Structure }) {
  const [reuseCount, setReuseCount] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  const followed = transitiveDomain(structure, REUSE_TARGET);
  const included = reuseCount > 0 ? subtree(structure, REUSE_TARGET) : new Set<string>();

  // 시뮬레이션: 실제 네트워크 없이 따라온 의존만큼 카운터를 올린다
  const reuse = () => {
    setReuseCount((count) => count + 1);
    setLog(
      followed.length === 0
        ? ["SearchField는 props(value, onSearch)만 받는다 → 따라오는 의존 없음"]
        : followed.map((domain) => `관리자 페이지에 ${domain}이(가) 함께 딸려 옴`),
    );
  };
  const reset = () => {
    setReuseCount(0);
    setLog([]);
  };

  const apiCalls = followed.includes("상품 검색 API") ? reuseCount : 0;
  const storeSubs = followed.includes("장바구니 store") ? reuseCount : 0;
  const unwanted = apiCalls + storeSubs;

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{TITLE[structure]}</p>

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
                      } ${picked ? "ring-2 ring-sky-400" : ""}`}
                    >
                      <p className="font-mono font-medium">{node.name}</p>
                      {node.uses.length > 0 && (
                        <p className="text-[10px] text-neutral-400">└ {node.uses.join(", ")}</p>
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
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-3 dark:border-neutral-800">
        <button type="button" data-action={`atomic-${structure}-reuse`} onClick={reuse} className={button}>
          검색 필드를 관리자 페이지에서 재사용
        </button>
        <button type="button" data-action={`atomic-${structure}-reset`} onClick={reset} className={button}>
          초기화
        </button>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        <div>
          <dt className="text-xs text-neutral-500">원치 않는 API 호출</dt>
          <dd data-stat={`atomic-${structure}-api`} className="font-mono tabular-nums">
            {apiCalls}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">원치 않는 store 구독</dt>
          <dd data-stat={`atomic-${structure}-store`} className="font-mono tabular-nums">
            {storeSubs}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.followedDeps.description}>따라온 의존 합계</Term>
          </dt>
          <dd
            data-stat={`atomic-${structure}-followed`}
            className={`font-mono tabular-nums ${unwanted > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {unwanted}
          </dd>
        </div>
      </dl>

      {log.length > 0 && (
        <ul className="space-y-0.5 text-xs text-neutral-500">
          {log.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      <p className="text-[11px] text-neutral-400">
        파란 테두리 = SearchField를 가져갈 때 함께 들어오는 컴포넌트 · 실제 네트워크 요청은 보내지 않고 카운터로 시뮬레이션한다
      </p>
    </div>
  );
}
