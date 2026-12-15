"use client";

import { createContext, use, useId, type ReactNode } from "react";

// 올바른 카드 두 가지: (1) 이름 있는 슬롯 props + children, (2) Context를 함께 쓰는 조합 슬롯

/** (1) 자리마다 이름을 붙인 props. 무엇이든 ReactNode를 꽂을 수 있다. */
interface SlotCardProps {
  children: ReactNode;
  header?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
}

export function SlotCard({ children, header, actions, footer }: SlotCardProps) {
  return (
    <div className="rounded-md border border-neutral-200 text-sm dark:border-neutral-800">
      {header && (
        <div
          data-slot="header"
          className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800"
        >
          <div className="flex-1">{header}</div>
          {actions}
        </div>
      )}
      {/* children은 이름 없는 기본 슬롯이다 */}
      <div className="px-3 py-3">{children}</div>
      {footer && (
        <div data-slot="footer" className="border-t border-neutral-200 px-3 py-2 dark:border-neutral-800">
          {footer}
        </div>
      )}
    </div>
  );
}

// (2) Card가 Context로 id를 제공하고, 하위 부품이 그 id를 사용한다 (Dialog의 Title과 aria-labelledby처럼)
const CardContext = createContext<{ titleId: string } | null>(null);

function useCardContext() {
  const context = use(CardContext);
  if (!context) throw new Error("Card.* 부품은 <Card> 안에서만 쓸 수 있다");
  return context;
}

function CardRoot({ children }: { children: ReactNode }) {
  const titleId = useId();
  return (
    <CardContext value={{ titleId }}>
      <section
        aria-labelledby={titleId}
        className="rounded-md border border-neutral-200 text-sm dark:border-neutral-800"
      >
        {children}
      </section>
    </CardContext>
  );
}

function CardHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2 border-b border-neutral-200 px-3 py-2 dark:border-neutral-800">
      {children}
    </div>
  );
}

function CardTitle({ children }: { children: ReactNode }) {
  // 어디에 놓여도 Card가 준 id를 받아 aria-labelledby와 연결된다
  const { titleId } = useCardContext();
  return (
    <strong id={titleId} className="flex-1">
      {children}
    </strong>
  );
}

function CardBody({ children }: { children: ReactNode }) {
  return <div className="px-3 py-3">{children}</div>;
}

function CardFooter({ children }: { children: ReactNode }) {
  return <div className="border-t border-neutral-200 px-3 py-2 dark:border-neutral-800">{children}</div>;
}

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Body: CardBody,
  Footer: CardFooter,
});
