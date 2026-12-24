"use client";

import { Suspense, use, useEffect, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { createNoticeApi, MAX_REQUESTS, type NoticeApi } from "./notice-api";

/**
 * 요청 횟수를 React state가 아니라 DOM에 직접 쓴다.
 * 표시하려고 다시 렌더하면 React가 멈춰 둔 렌더도 다시 시도해, 관찰하려는 요청이 늘어난다.
 */
function RequestText({ api, stat, format }: { api: NoticeApi; stat?: string; format: (requests: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const write = () => {
      if (ref.current) ref.current.textContent = format(api.getRequests());
    };
    write();
    return api.subscribe(write);
  }, [api, format]);
  return <span ref={ref} data-stat={stat} />;
}

const toCount = (requests: number) => `${requests}`;

function RequestCount({ name, api }: { name: string; api: NoticeApi }) {
  return (
    <p className="text-sm">
      공지 요청{" "}
      <strong>
        <RequestText api={api} stat={`${name}-requests`} format={toCount} />
      </strong>
      번
    </p>
  );
}

const Loading = ({ name }: { name: string }) => <p data-stat={`${name}-notice`}>공지를 불러오는 중</p>;

const renderApi = createNoticeApi();

function NoticeInRender() {
  const notice = use(renderApi.fetchNotice(0)); // 렌더할 때마다 새 Promise
  return <p data-stat="render-notice">{notice}</p>;
}

const describeRender = (requests: number) =>
  requests >= MAX_REQUESTS
    ? `${requests}번 요청해도 공지가 나오지 않아 데모가 요청을 멈췄습니다.`
    : requests > 1
      ? `${requests}번 요청했지만 공지는 한 번도 나오지 않았습니다.`
      : "공지를 열면 결과가 여기에 나옵니다.";

export function PromiseInRenderDemo() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <LiveDemo title="렌더하면서 Promise를 만든 경우" task="'공지 열기'를 누르고 요청 횟수를 보세요. '닫기'를 누르면 멈춥니다.">
      <DemoButton variant="primary" data-action="render-toggle" onClick={() => {
          if (!isOpen) renderApi.reset();
          setIsOpen(!isOpen);
        }}
      >
        {isOpen ? "닫기" : "공지 열기"}
      </DemoButton>
      <div className={`min-h-12 rounded-md border p-3 text-sm ${DEMO_TONE[isOpen ? "bad" : "neutral"].card}`}>
        {isOpen ? (
          <Suspense fallback={<Loading name="render" />}>
            <NoticeInRender />
          </Suspense>
        ) : (
          "닫혀 있습니다"
        )}
      </div>
      <RequestCount name="render" api={renderApi} />
      <DemoResult>
        <RequestText api={renderApi} format={describeRender} />
      </DemoResult>
    </LiveDemo>
  );
}

const eventApi = createNoticeApi();

function Notice({ promise }: { promise: Promise<string> | null }) {
  if (!promise) return <p>아직 열지 않았습니다</p>;
  const notice = use(promise); // use는 조건문 뒤에서도 부를 수 있다
  return <p data-stat="event-notice">{notice}</p>;
}

const describeEvent = (requests: number) =>
  requests > 0 ? `공지를 연 횟수만큼 ${requests}번 요청했습니다.` : "공지를 열면 결과가 여기에 나옵니다.";

export function PromiseInEventDemo() {
  const [index, setIndex] = useState(0);
  const [promise, setPromise] = useState<Promise<string> | null>(null);
  const [isLarge, setIsLarge] = useState(false);
  return (
    <LiveDemo title="클릭할 때 Promise를 만든 경우" task="'공지 열기'를 누르세요. 글자 크기를 바꿔도 요청 횟수는 그대로입니다.">
      <div className="flex flex-wrap items-center gap-3">
        <DemoButton
          variant="primary"
          data-action="event-open"
          onClick={() => {
            setPromise(eventApi.fetchNotice(index));
            setIndex(index + 1);
          }}
        >
          {promise ? "다음 공지" : "공지 열기"}
        </DemoButton>
        <DemoButton data-action="event-size" aria-pressed={isLarge} onClick={() => setIsLarge(!isLarge)}>
          글자 크게
        </DemoButton>
      </div>
      <div className={`flex min-h-14 items-center rounded-md border p-3 ${isLarge ? "text-lg" : "text-sm"} ${DEMO_TONE.neutral.card}`}>
        <Suspense fallback={<Loading name="event" />}>
          <Notice promise={promise} />
        </Suspense>
      </div>
      <RequestCount name="event" api={eventApi} />
      <DemoResult>
        <RequestText api={eventApi} format={describeEvent} />
      </DemoResult>
    </LiveDemo>
  );
}
