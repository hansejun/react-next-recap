"use client";

import { useState } from "react";
import { BadSettingsCard } from "./card-bad";
import { Card, SlotCard } from "./card-good";
import { Button } from "./button";

const SMALL =
  "rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

function Label({ children }: { children: string }) {
  return <p className="mb-2 font-mono text-xs text-neutral-500">{children}</p>;
}

/** 같은 카드 레이아웃을 설정 props, 이름 있는 슬롯, Context 조합 슬롯으로 그린다 */
export function CardVariantsDemo() {
  const [count, setCount] = useState(0);
  const action = (
    <button type="button" onClick={() => setCount((value) => value + 1)} className={SMALL}>
      새로고침 {count}
    </button>
  );

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div>
        <Label>설정 props</Label>
        <BadSettingsCard
          showHeader
          headerTitle="알림"
          headerIcon="🔔"
          headerAction={action}
          showFooter
          footerAlign="right"
          footerText="방금 전"
          footerAction={<button type="button" className={SMALL}>모두 읽음</button>}
        >
          새 댓글 2개
        </BadSettingsCard>
      </div>
      <div>
        <Label>이름 있는 슬롯 props</Label>
        <SlotCard
          header={<strong>🔔 알림</strong>}
          actions={action}
          footer={
            <div className="flex items-center justify-end gap-2">
              <span className="text-xs text-neutral-500">방금 전</span>
              <button type="button" className={SMALL}>모두 읽음</button>
            </div>
          }
        >
          새 댓글 2개
        </SlotCard>
      </div>
      <div>
        <Label>Context 조합 슬롯</Label>
        <Card>
          <Card.Header>
            <span aria-hidden>🔔</span>
            <Card.Title>알림</Card.Title>
            {action}
          </Card.Header>
          <Card.Body>새 댓글 2개</Card.Body>
          <Card.Footer>
            <div className="flex items-center justify-end gap-2">
              <span className="text-xs text-neutral-500">방금 전</span>
              <Button>모두 읽음</Button>
            </div>
          </Card.Footer>
        </Card>
      </div>
    </div>
  );
}
