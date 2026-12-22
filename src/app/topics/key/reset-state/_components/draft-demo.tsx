"use client";

import { memo, useEffect, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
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

// 대화 상대를 바꾸기 직전에 입력창에 있던 글자 수. 결과 문장이 "지워진 건지, 애초에 쓴 게 없었는지"를 구분하는 데 쓴다.
const typedBeforeSwitch: Record<Variant, number> = { none: 0, effect: 0, key: 0 };

function recordTyped(variant: Variant, length: number) {
  typedBeforeSwitch[variant] = length;
}

function resetCounters(variants: Variant[]) {
  for (const variant of variants) {
    counters[variant] = { renders: 0, staleRenders: 0 };
    typedBeforeSwitch[variant] = 0;
  }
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
          {CONTACTS.find((c) => c.id === draft.owner)?.name}에게 쓰던 글이 남아 있음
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

/** 방금 대화 상대를 바꾼 결과를 한 문장으로 만든다 */
function describeDraft(
  variant: Variant,
  previous: Contact | null,
  contact: Contact,
  values: { staleRenders: number; draftLength: number },
): { tone: DemoTone; badge: string; text: string } {
  if (previous === null) {
    return {
      tone: "neutral",
      badge: "조작 전",
      text: `${contact.name}에게 보낼 글을 입력한 뒤, 대화 상대를 바꿔 보세요. 입력창에 글이 남는지 여기에 알려 줍니다.`,
    };
  }
  if (typedBeforeSwitch[variant] === 0) {
    return {
      tone: "neutral",
      badge: "입력한 글 없음",
      text: `${previous.name}에게 쓴 글이 없어서 차이를 볼 수 없습니다. 상대를 ${previous.name}로 되돌려 글을 쓰고 다시 바꿔 보세요.`,
    };
  }
  if (values.draftLength > 0) {
    return {
      tone: "bad",
      badge: "초안이 남음",
      text: `${previous.name}에게 쓰던 글 ${values.draftLength}자가 입력창에 남아 있습니다. 지금 보내기를 누르면 ${contact.name}에게 전송됩니다.`,
    };
  }
  if (values.staleRenders > 0) {
    return {
      tone: "bad",
      badge: "늦게 지워짐",
      text: `글은 지워졌지만, ${contact.name} 화면에 ${previous.name}에게 쓰던 글이 든 상태가 먼저 ${values.staleRenders}번 그려진 뒤였습니다.`,
    };
  }
  return {
    tone: "good",
    badge: "처음부터 빈 입력창",
    text: `${contact.name}의 입력창이 비어 있는 상태로 시작했습니다. ${previous.name}에게 쓰던 글이 화면에 보인 적이 없습니다.`,
  };
}

function VariantPanel({
  variant,
  contact,
  previous,
  single,
}: {
  variant: Variant;
  contact: Contact;
  previous: Contact | null;
  /** 패널이 하나뿐이라 가로로 넓게 그려지는 경우 */
  single: boolean;
}) {
  const [values, setValues] = useState({ renders: 0, staleRenders: 0, draftLength: 0 });
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const textarea = panelRef.current?.querySelector<HTMLTextAreaElement>("textarea");
      setValues({ ...counters[variant], draftLength: textarea?.value.length ?? 0 });
    }, 250);
    return () => clearInterval(timer);
  }, [variant]);

  const result = describeDraft(variant, previous, contact, values);

  return (
    <div ref={panelRef} className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs font-semibold text-neutral-700 dark:text-neutral-300">{VARIANT_LABEL[variant]}</p>
      <div className="min-h-[10rem]">
        {variant === "key" ? (
          // key가 바뀌면 React는 다른 컴포넌트로 보고 새로 마운트한다 → state가 초깃값으로 시작한다
          <MessageBox key={contact.id} contact={contact} variant={variant} />
        ) : (
          <MessageBox contact={contact} variant={variant} />
        )}
      </div>
      <DemoResult className={single ? "min-h-[7.5rem] sm:min-h-[5rem]" : "min-h-[8.5rem] sm:min-h-[7.5rem]"}>
        <span
          className={`mr-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${DEMO_TONE[result.tone].pill}`}
        >
          {result.badge}
        </span>
        {result.text}
      </DemoResult>
      <dl className="grid grid-cols-2 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
            <Term description={METRIC.switchRenders.description}>전환 이후 렌더</Term>
          </dt>
          <dd data-renders={variant} className="font-mono tabular-nums">
            {values.renders}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-neutral-600 dark:text-neutral-400">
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
  // 직전 대화 상대. null이면 아직 한 번도 바꾸지 않았다.
  const [previous, setPrevious] = useState<Contact | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const select = (next: Contact) => {
    // 전환 직전 입력창의 글자 수를 적어 두고, 전환 이후의 렌더만 세도록 초기화한다
    const typed: Partial<Record<Variant, number>> = {};
    for (const variant of variants) {
      typed[variant] =
        rootRef.current?.querySelector<HTMLTextAreaElement>(`[data-draft="${variant}"]`)?.value.length ?? 0;
    }
    resetCounters(variants);
    for (const variant of variants) recordTyped(variant, typed[variant] ?? 0);
    if (next.id !== contact.id) setPrevious(contact);
    setContact(next);
  };

  const restart = () => {
    resetCounters(variants);
    setPrevious(null);
    setContact(CONTACTS[0]);
  };

  return (
    <LiveDemo
      title={variants.length > 1 ? "초기화하는 두 방법 비교" : "대화 상대를 바꿔도 입력창이 그대로인지 확인"}
      task={
        variants.length > 1
          ? "양쪽 입력창에 글을 적고 대화 상대를 서준으로 바꿔 보세요. 결과 화면은 같아 보이지만 이전 글이 보인 렌더가 다릅니다."
          : "민지에게 보낼 글을 입력한 뒤, 대화 상대를 서준으로 바꿔 보세요. 입력창에 글이 남아 있는지 보세요."
      }
      action={
        <DemoButton variant="quiet" onClick={restart}>
          처음부터
        </DemoButton>
      }
    >
      <div ref={rootRef} className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-neutral-600 dark:text-neutral-400">대화 상대</span>
          {CONTACTS.map((item) => (
            <DemoButton
              key={item.id}
              data-contact={item.id}
              aria-pressed={item.id === contact.id}
              // 처음 눌러 볼 버튼은 서준 하나만 강조한다
              variant={previous === null && item.id === "seojun" ? "primary" : "outline"}
              onClick={() => select(item)}
              className={item.id === contact.id ? "border-foreground bg-neutral-200 dark:bg-neutral-800" : ""}
            >
              {item.name}
            </DemoButton>
          ))}
        </div>
        <div className={`grid gap-3 ${variants.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {variants.map((variant) => (
            <VariantPanel
              key={variant}
              variant={variant}
              contact={contact}
              previous={previous}
              single={variants.length === 1}
            />
          ))}
        </div>
      </div>
    </LiveDemo>
  );
}
