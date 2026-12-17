"use client";

import { useState } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { BadSettingsCard } from "./card-bad";
import { Card, SlotCard } from "./card-good";
import { Button } from "./button";

const SMALL =
  "rounded border border-neutral-300 px-2 py-0.5 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900";

function Label({ children }: { children: string }) {
  return <p className="mb-2 text-sm font-semibold">{children}</p>;
}

/** 같은 카드 레이아웃을 설정 props, 이름 있는 슬롯, Context 조합 슬롯으로 그린다 */
export function CardVariantsDemo() {
  const [count, setCount] = useState(0);
  // 세 카드가 같은 카운터를 쓴다. 첫 카드의 버튼만 강조한다.
  const action = (primary: boolean) => (
    <DemoButton
      variant={primary ? "primary" : "outline"}
      className="h-7 px-2 text-xs"
      onClick={() => setCount((value) => value + 1)}
    >
      새로고침 {count}
    </DemoButton>
  );

  return (
    <LiveDemo
      title="같은 카드를 세 가지 API로"
      task="아무 카드의 새로고침 버튼을 눌러 보세요. 보이는 결과와 동작은 같고, 달라지는 것은 카드를 쓰는 코드(API)뿐입니다."
    >
    <div className="grid gap-4 sm:grid-cols-3">
      <div>
        <Label>설정 props</Label>
        <BadSettingsCard
          showHeader
          headerTitle="알림"
          headerIcon="🔔"
          headerAction={action(true)}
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
          actions={action(false)}
          footer={
            <div className="flex items-center justify-end gap-2">
              <span className="text-xs text-neutral-600 dark:text-neutral-400">방금 전</span>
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
            {action(false)}
          </Card.Header>
          <Card.Body>새 댓글 2개</Card.Body>
          <Card.Footer>
            <div className="flex items-center justify-end gap-2">
              <span className="text-xs text-neutral-600 dark:text-neutral-400">방금 전</span>
              <Button>모두 읽음</Button>
            </div>
          </Card.Footer>
        </Card>
      </div>
    </div>
    <DemoResult className="min-h-[6rem]">
      {count === 0 ? (
        <p>새로고침을 누르면 세 카드가 같은 동작을 하는지 여기에 알려 줍니다.</p>
      ) : (
        <p>
          새로고침을 {count}번 눌렀고, 세 카드의 카운터가 모두 {count}으로 같습니다. 설정 props는 props가 늘어나고, 슬롯 props와 조합 슬롯은
          자리를 직접 채웁니다.
        </p>
      )}
    </DemoResult>
    </LiveDemo>
  );
}
