"use client";

import { useState } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { VARIANT, type VariantKey } from "./metric-definitions";

interface Chunk {
  time: number;
  size: number;
  notes: string[];
  excerpt: string | null;
}

// 조각 안에서 찾아볼 표식과 그 의미
const SIGNS: { pattern: RegExp; note: string }[] = [
  {
    pattern: /<template id="B:\d+"><\/template>/,
    note: "자리 표시(template B:n)와 fallback",
  },
  {
    pattern: /<div hidden id="S:\d+">/,
    note: "숨겨진 실제 콘텐츠(div hidden S:n)",
  },
  { pattern: /\$RC\("B:\d+","S:\d+"\)/, note: "교체 스크립트 $RC" },
  { pattern: /data-mark="header"/, note: "헤더" },
  { pattern: /data-mark="price"/, note: "가격" },
  { pattern: /data-mark="reviews"/, note: "리뷰" },
  { pattern: /__next_f/, note: "컴포넌트 페이로드" },
];

const EXCERPTS = [
  /<!--\$\?--><template id="B:\d+"><\/template>.{0,60}/,
  /<div hidden id="S:\d+">.{0,70}/,
  /<script>\$RC\([^<]*<\/script>/,
];

/**
 * 페이지를 fetch로 받아 HTML이 몇 조각으로, 언제, 무엇을 담아 도착하는지 보여 준다.
 * 브라우저가 스트리밍 응답을 받을 때 보는 것과 같은 바이트다.
 */
export function StreamViewer({ variant }: { variant: VariantKey }) {
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [loading, setLoading] = useState(false);
  const url = `/demo/rendering/${VARIANT[variant].path}`;

  const run = async () => {
    setLoading(true);
    setChunks([]);
    const start = performance.now();
    const response = await fetch(url, { cache: "no-store" });
    const reader = response.body!.getReader();
    const decoder = new TextDecoder();

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      const text = decoder.decode(value, { stream: true });
      const excerpts = EXCERPTS.map((pattern) => text.match(pattern)?.[0]).filter(Boolean);
      const chunk: Chunk = {
        time: Math.round(performance.now() - start),
        size: value.byteLength,
        notes: SIGNS.filter((sign) => sign.pattern.test(text)).map((sign) => sign.note),
        excerpt: excerpts.length > 0 ? excerpts.join(" … ") : null,
      };
      setChunks((prev) => [...prev, chunk]);
    }
    setLoading(false);
  };

  const first = chunks[0];
  const last = chunks[chunks.length - 1];
  const num = "mx-0.5 font-mono text-base font-semibold tabular-nums";

  return (
    <LiveDemo
      title={`${VARIANT[variant].label}의 응답 조각`}
      task="응답 받아 보기를 누르면 HTML이 몇 조각으로, 언제 도착하는지 한 줄씩 나타납니다. 조각이 몇 개인지, 마지막 조각이 언제 오는지 보세요."
    >
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton variant="primary" data-action="stream" onClick={run} disabled={loading}>
          {loading ? "받는 중..." : "응답 받아 보기"}
        </DemoButton>
        <span className="font-mono text-xs text-neutral-600 dark:text-neutral-400">{url}</span>
      </div>
      <DemoResult className="min-h-[5rem]">
        {!first ? (
          <span className="text-neutral-600 dark:text-neutral-400">
            {loading ? "응답을 받는 중입니다." : "버튼을 누르면 받은 조각의 수와 도착 시각이 여기에 한 줄로 나옵니다."}
          </span>
        ) : (
          <>
            HTML이 <span className={num}>{chunks.length}</span>조각으로 도착했습니다. 첫 조각은{" "}
            <span className={num}>{first.time}</span>ms, {loading ? "지금까지의 마지막 조각은" : "마지막 조각은"}{" "}
            <span className={num}>{last.time}</span>ms입니다.
          </>
        )}
      </DemoResult>
      {/* 조각이 쌓여도 아래 글이 밀리지 않게 4조각 높이를 미리 잡아 둔다 */}
      <div className="min-h-[11.5rem]">
        {chunks.length === 0 ? (
          <p className="flex h-[11.5rem] items-center justify-center rounded-md border border-dashed border-neutral-300 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
            도착한 조각이 여기에 한 줄씩 쌓입니다.
          </p>
        ) : (
          <ol className="divide-y divide-neutral-200 rounded-md border border-neutral-200 px-3 text-xs dark:divide-neutral-800 dark:border-neutral-800">
            {chunks.map((chunk, index) => (
              <li key={index} data-chunk className="grid grid-cols-[4.5rem_4rem_1fr] gap-2 py-2">
                <span className="font-mono tabular-nums">{chunk.time}ms</span>
                <span className="font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
                  {chunk.size.toLocaleString()}B
                </span>
                <span className="min-w-0">
                  {chunk.notes.length > 0 ? (
                    chunk.notes.join(" · ")
                  ) : (
                    <span className="text-neutral-600 dark:text-neutral-400">스크립트·마무리</span>
                  )}
                  {chunk.excerpt && (
                    <code className="mt-1 block truncate border-0 bg-transparent p-0 font-mono text-[11px] text-neutral-600 dark:text-neutral-400">
                      {chunk.excerpt}
                    </code>
                  )}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </LiveDemo>
  );
}
