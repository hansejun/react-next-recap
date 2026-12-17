import type { ButtonHTMLAttributes, ReactNode } from "react";

// 학습 글의 "직접 해보기" 데모를 감싸는 공용 틀.
// 할 일 한 문장(머리줄) → 조작 영역 → 결과 한 줄의 순서로 읽히게 한다.
// 의미 색은 여기서만 정의해 글마다 같은 뜻으로 쓴다.

/**
 * 결과의 의미 색. 좋음(good) / 문제(bad) / 변화 없음·조작 전(neutral).
 * 색만으로 구분하지 않도록 쓰는 쪽에서 항상 글을 함께 적는다. 글은 데모마다 다르므로 여기에 두지 않는다.
 */
export type DemoTone = "good" | "bad" | "neutral";

export const DEMO_TONE: Record<DemoTone, { card: string; pill: string }> = {
  neutral: {
    card: "border-neutral-300 dark:border-neutral-700",
    pill: "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400",
  },
  good: {
    card: "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600 dark:border-emerald-500 dark:bg-emerald-950/40 dark:ring-emerald-500",
    pill: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/60 dark:text-emerald-100",
  },
  bad: {
    card: "border-rose-600 bg-rose-50 ring-1 ring-rose-600 dark:border-rose-500 dark:bg-rose-950/40 dark:ring-rose-500",
    pill: "bg-rose-100 text-rose-900 dark:bg-rose-900/60 dark:text-rose-100",
  },
};

/**
 * 테두리 상자 하나에 머리줄과 본문을 담는다.
 * - title: 무엇을 보여주는 데모인지 (예: "Context로 내려 주는 경우")
 * - task: 해야 할 일 한 문장
 * - action: 머리줄 오른쪽의 조용한 버튼 (예: 초기화)
 */
export function LiveDemo({
  title,
  task,
  action,
  children,
}: {
  title?: string;
  task: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  // overflow를 숨기면 안 쪽 Term 툴팁이 잘리므로 숨기지 않는다. Term 툴팁은 fixed라 틀과 무관하게 화면 안에 놓인다.
  return (
    <figure className="relative rounded-lg border border-neutral-300 bg-background dark:border-neutral-700">
      <figcaption className="flex flex-wrap items-center rounded-t-[7px] gap-x-3 gap-y-2 border-b border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900">
        <span className="order-1 shrink-0 rounded bg-foreground px-2 py-0.5 text-xs leading-5 font-medium text-background">
          직접 해보기
        </span>
        <div className="order-3 w-full min-w-0 text-sm leading-6 sm:order-2 sm:w-auto sm:flex-1">
          {title && <p className="font-semibold text-foreground">{title}</p>}
          <p className="text-neutral-700 dark:text-neutral-300">{task}</p>
        </div>
        {action && <div className="order-2 ml-auto sm:order-3 sm:ml-0">{action}</div>}
      </figcaption>
      <div className="space-y-4 p-4">{children}</div>
    </figure>
  );
}

/** 조작 결과를 한 줄로 알린다. 스크린 리더는 내용이 바뀔 때 읽는다. */
export function DemoResult({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-live="polite"
      className={`${className} flex items-center rounded-md border-l-4 border-foreground bg-neutral-100 px-4 py-3 text-sm leading-7 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200`}
    >
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** 데모 안의 버튼. primary는 처음 눌러 볼 버튼 하나에만 쓴다. quiet는 머리줄의 초기화처럼 조용한 버튼이다. */
export function DemoButton({
  variant = "outline",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "quiet" }) {
  const look = {
    // 비활성이면 채움을 회색으로 바꿔, 눌러 볼 수 없다는 것이 강조 버튼에서도 드러나게 한다
    primary:
      "border border-foreground bg-foreground text-background hover:opacity-85 disabled:border-neutral-300 disabled:bg-neutral-200 disabled:text-neutral-500 disabled:hover:opacity-100 dark:disabled:border-neutral-700 dark:disabled:bg-neutral-800",
    outline:
      "border border-neutral-400 hover:bg-neutral-100 disabled:border-dashed disabled:text-neutral-500 disabled:hover:bg-transparent dark:border-neutral-600 dark:hover:bg-neutral-800",
    quiet:
      "border border-transparent text-neutral-600 hover:bg-neutral-200 dark:text-neutral-400 dark:hover:bg-neutral-800",
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex h-9 items-center rounded-md px-3 text-sm font-medium motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed ${look} ${className}`}
    />
  );
}
