"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { getJson } from "./api";
import { useFetch } from "./use-fetch";

const items = (data: string[]) => (
  <ul className="list-disc pl-5">
    {data.map((each) => (
      <li key={each}>{each}</li>
    ))}
  </ul>
);

// 처음 만든 위젯: 실패를 처리한다
function CopiedRooms({ url }: { url: string }) {
  const [data, setData] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    getJson(url, controller.signal).then(setData, () => setFailed(true));
    return () => controller.abort();
  }, [url]);
  if (failed) return <p>요청이 실패했습니다</p>;
  return data ? items(data) : <p>불러오는 중</p>;
}

// 복사하면서 실패 처리를 빠뜨린 위젯
function CopiedNotices({ url }: { url: string }) {
  const [data, setData] = useState<string[] | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getJson(url, controller.signal).then(setData, () => {});
    return () => controller.abort();
  }, [url]);
  return data ? items(data) : <p>불러오는 중</p>;
}

function FetchList({ url }: { url: string }) {
  const request = useFetch(url);
  if (request.status === "loading") return <p>불러오는 중</p>;
  if (request.status === "error") return <p>{request.message}</p>;
  return items(request.data);
}

function Card({ title, bad, stat, children }: { title: string; bad?: boolean; stat: string; children: ReactNode }) {
  return (
    <div className={`min-h-28 rounded-md border p-3 text-sm ${DEMO_TONE[bad ? "bad" : "neutral"].card}`}>
      <p className="mb-2 font-semibold">{title}</p>
      <div data-stat={stat}>{children}</div>
    </div>
  );
}

function Frame({
  name,
  title,
  note,
  render,
}: {
  name: string;
  title: string;
  note: string;
  render: (suffix: string, attempt: number, fail: boolean) => ReactNode;
}) {
  const [{ fail, attempt }, setRequest] = useState({ fail: false, attempt: 0 });
  const start = (nextFail: boolean) => setRequest((prev) => ({ fail: nextFail, attempt: prev.attempt + 1 }));
  return (
    <LiveDemo title={title} task="'서버 오류로 요청'을 누르고 1초 뒤 두 위젯을 보세요.">
      <div className="flex flex-wrap gap-2">
        <DemoButton variant="primary" data-action={`${name}-fail`} onClick={() => start(true)}>
          서버 오류로 요청
        </DemoButton>
        <DemoButton data-action={`${name}-ok`} onClick={() => start(false)}>
          정상 요청
        </DemoButton>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{render(fail ? "?fail" : "", attempt, fail)}</div>
      <DemoResult>{fail ? note : "두 위젯이 목록을 보여 줍니다."}</DemoResult>
    </LiveDemo>
  );
}

export function CopiedDemo() {
  return (
    <Frame
      name="copied"
      title="요청 코드를 복사한 경우"
      note="회의실은 실패를 알리고, 공지는 '불러오는 중'에 머뭅니다."
      render={(suffix, attempt, fail) => (
        <>
          <Card title="회의실" stat="copied-rooms">
            <CopiedRooms key={attempt} url={`/api/rooms${suffix}`} />
          </Card>
          <Card title="공지" stat="copied-notices" bad={fail}>
            <CopiedNotices key={attempt} url={`/api/notices${suffix}`} />
          </Card>
        </>
      )}
    />
  );
}

export function HookDemo() {
  return (
    <Frame
      name="hook"
      title="두 위젯이 useFetch를 쓰는 경우"
      note="두 위젯이 똑같이 실패를 알립니다."
      render={(suffix, attempt) => (
        <>
          <Card title="회의실" stat="hook-rooms">
            <FetchList key={attempt} url={`/api/rooms${suffix}`} />
          </Card>
          <Card title="공지" stat="hook-notices">
            <FetchList key={attempt} url={`/api/notices${suffix}`} />
          </Card>
        </>
      )}
    />
  );
}
