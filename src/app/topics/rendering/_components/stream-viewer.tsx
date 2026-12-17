"use client";

import { useState } from "react";
import { VARIANT, type VariantKey } from "./metric-definitions";

interface Chunk {
  time: number;
  size: number;
  notes: string[];
  excerpt: string | null;
}

// 조각 안에서 찾아볼 표식과 그 의미
const SIGNS: { pattern: RegExp; note: string }[] = [
  { pattern: /<template id="B:\d+"><\/template>/, note: "자리 표시(template B:n)와 fallback" },
  { pattern: /<div hidden id="S:\d+">/, note: "숨겨진 실제 콘텐츠(div hidden S:n)" },
  { pattern: /\$RC\("B:\d+","S:\d+"\)/, note: "교체 스크립트 $RC" },
  { pattern: /data-mark="header"/, note: "헤더" },
  { pattern: /data-mark="price"/, note: "가격" },
  { pattern: /data-mark="reviews"/, note: "리뷰" },
  { pattern: /__next_f/, note: "컴포넌트 페이로드" },
];

const EXCERPTS = [/<!--\$\?--><template id="B:\d+"><\/template>.{0,60}/, /<div hidden id="S:\d+">.{0,70}/, /<script>\$RC\([^<]*<\/script>/];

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

  return (
    <div className="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">
          {VARIANT[variant].label}의 응답 조각 <span className="font-mono text-xs font-normal text-neutral-500">{url}</span>
        </p>
        <button
          type="button"
          data-action="stream"
          onClick={run}
          disabled={loading}
          className="shrink-0 rounded border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          {loading ? "받는 중..." : "응답 받아 보기"}
        </button>
      </div>
      {chunks.length === 0 ? (
        <p className="text-xs text-neutral-500">버튼을 누르면 HTML이 도착하는 순서대로 한 줄씩 추가된다.</p>
      ) : (
        <ol className="divide-y divide-neutral-200 text-xs dark:divide-neutral-800">
          {chunks.map((chunk, index) => (
            <li key={index} data-chunk className="grid grid-cols-[4.5rem_4rem_1fr] gap-2 py-1.5">
              <span className="font-mono tabular-nums">{chunk.time}ms</span>
              <span className="font-mono tabular-nums text-neutral-500">{chunk.size.toLocaleString()}B</span>
              <span className="min-w-0">
                {chunk.notes.length > 0 ? chunk.notes.join(" · ") : <span className="text-neutral-400">스크립트·마무리</span>}
                {chunk.excerpt && (
                  <code className="mt-1 block truncate border-0 bg-transparent p-0 font-mono text-[11px] text-neutral-500">{chunk.excerpt}</code>
                )}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
