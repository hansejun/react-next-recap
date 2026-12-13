"use client";

import { memo, useEffect, useState } from "react";
import { Term } from "@/components/term";
import { METRIC } from "../../_components/metric-definitions";

export type Variant = "none" | "effect" | "key";

interface Contact {
  id: string;
  name: string;
}

const CONTACTS: Contact[] = [
  { id: "minji", name: "민지" },
  { id: "seojun", name: "서준" },
  { id: "hayun", name: "하윤" },
];

const VARIANT_LABEL: Record<Variant, string> = {
  none: "아무 처리 없음",
  effect: "useEffect로 초기화",
  key: "key={contact.id}",
};

// 변형별 카운터 (effect·이벤트 핸들러에서만 변경)
const counters: Record<Variant, { renders: number; staleRenders: number }> = {
  none: { renders: 0, staleRenders: 0 },
  effect: { renders: 0, staleRenders: 0 },
  key: { renders: 0, staleRenders: 0 },
};

function resetCounters(variants: Variant[]) {
  for (const variant of variants) counters[variant] = { renders: 0, staleRenders: 0 };
}

/** 메시지 입력창. 초안(draft)을 자기 state로 들고 있다. (지표 패널의 갱신에 휩쓸려 렌더되지 않도록 memo로 감싼다) */
const MessageBox = memo(function MessageBox({ contact, variant }: { contact: Contact; variant: Variant }) {
  // owner: 이 초안을 쓰기 시작했을 때의 상대
  const [draft, setDraft] = useState({ text: "", owner: contact.id });
  const [sent, setSent] = useState<string | null>(null);

  // 잘못된 해결: 상대가 바뀐 "뒤에" effect로 지운다. 이전 초안이 든 화면이 한 번 그려진 다음에야 실행된다.
  useEffect(() => {
    if (variant === "effect") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 잘못된 예: props 변화에 맞춰 effect로 state를 초기화한다
      setDraft({ text: "", owner: contact.id });
      setSent(null);
    }
  }, [contact.id, variant]);

  const stale = draft.text !== "" && draft.owner !== contact.id;

  // 화면에 반영된 렌더를 센다
  useEffect(() => {
    counters[variant].renders += 1;
    if (stale) counters[variant].staleRenders += 1;
  });

  return (
    <div className="space-y-2">
      <p className="text-sm">
        <strong>{contact.name}</strong>에게 보내는 메시지
      </p>
      <textarea
        data-draft={variant}
        value={draft.text}
        onChange={(e) => setDraft({ text: e.target.value, owner: contact.id })}
        rows={2}
        placeholder="메시지를 입력하세요"
        className={`w-full resize-none rounded border bg-transparent p-2 text-sm outline-none ${
          stale ? "border-rose-400" : "border-neutral-300 focus:border-neutral-500 dark:border-neutral-700"
        }`}
      />
      {stale && (
        <p className="text-xs text-rose-600 dark:text-rose-400">
          {CONTACTS.find((c) => c.id === draft.owner)?.name}에게 쓰던 글이 남아 있다
        </p>
      )}
      <button
        type="button"
        onClick={() => setSent(`${contact.name}에게 전송됨: "${draft.text}"`)}
        className="rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
      >
        보내기
      </button>
      {sent && <p className="text-xs text-neutral-500">{sent}</p>}
    </div>
  );
});

function VariantPanel({ variant, contact }: { variant: Variant; contact: Contact }) {
  const [values, setValues] = useState({ renders: 0, staleRenders: 0 });

  useEffect(() => {
    const timer = setInterval(() => setValues({ ...counters[variant] }), 250);
    return () => clearInterval(timer);
  }, [variant]);

  return (
    <div className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs text-neutral-500">{VARIANT_LABEL[variant]}</p>
      {variant === "key" ? (
        // key가 바뀌면 React는 다른 컴포넌트로 보고 새로 마운트한다 → state가 초깃값으로 시작한다
        <MessageBox key={contact.id} contact={contact} variant={variant} />
      ) : (
        <MessageBox contact={contact} variant={variant} />
      )}
      <dl className="grid grid-cols-2 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.switchRenders.description}>전환 이후 렌더</Term>
          </dt>
          <dd data-renders={variant} className="font-mono tabular-nums">
            {values.renders}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-500">
            <Term description={METRIC.staleRenders.description}>{METRIC.staleRenders.name}</Term>
          </dt>
          <dd
            data-stale={variant}
            className={`font-mono tabular-nums ${values.staleRenders > 0 ? "text-rose-600 dark:text-rose-400" : ""}`}
          >
            {values.staleRenders}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** 대화 상대를 바꿨을 때 입력창의 초안이 어떻게 되는지 변형별로 비교한다 */
export function DraftDemo({ variants }: { variants: Variant[] }) {
  const [contact, setContact] = useState(CONTACTS[0]);

  const select = (next: Contact) => {
    // 전환 이후의 렌더만 세도록 초기화한다
    resetCounters(variants);
    setContact(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-neutral-500">대화 상대:</span>
        {CONTACTS.map((item) => (
          <button
            key={item.id}
            type="button"
            data-contact={item.id}
            onClick={() => select(item)}
            className={`rounded border px-2 py-1 ${
              item.id === contact.id
                ? "border-foreground bg-foreground text-background"
                : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {variants.map((variant) => (
          <VariantPanel key={variant} variant={variant} contact={contact} />
        ))}
      </div>
    </div>
  );
}
