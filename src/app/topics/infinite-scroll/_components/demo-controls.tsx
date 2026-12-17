"use client";

import { useEffect, useState, type ReactNode } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo, type DemoTone } from "@/components/live-demo";
import { FeedMetrics } from "./feed-metrics";
import { feedStats, lastAction, simulation } from "./feed-stats";

export type FeedVariant = "naive" | "optimized";

const TITLE: Record<FeedVariant, string> = {
  naive: "scroll 이벤트 + offset + 전부 DOM에 붙이는 피드",
  optimized: "IntersectionObserver + cursor + 가상화 피드",
};

const TONE_LABEL: Record<DemoTone, string> = { good: "좋음", bad: "문제", neutral: "조작 전" };

/** 서버 상황을 재현하는 조작 버튼: 맨 아래로 스크롤, 스크롤 도중 새 글 등록, 요청 실패 */
function Controls() {
  const [newPosts, setNewPosts] = useState(0);
  const [fail, setFail] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <DemoButton
        variant="primary"
        data-action="scroll-bottom"
        onClick={() => {
          const el = document.querySelector<HTMLElement>("[data-feed-scroll]");
          if (!el) return;
          lastAction.current = "scroll";
          el.scrollTo({ top: el.scrollHeight });
        }}
      >
        맨 아래로 스크롤
      </DemoButton>
      <DemoButton
        data-action="add-posts"
        onClick={() => {
          simulation.newPosts += 3;
          lastAction.current = "add";
          setNewPosts(simulation.newPosts);
        }}
      >
        새 글 3개 등록 (누적 {newPosts}개)
      </DemoButton>
      <label className="flex h-9 items-center gap-1.5 text-sm">
        <input
          type="checkbox"
          data-action="fail"
          checked={fail}
          onChange={(e) => {
            simulation.fail = e.target.checked;
            lastAction.current = e.target.checked ? "failOn" : "failOff";
            setFail(e.target.checked);
          }}
        />
        요청 실패 재현
      </label>
    </div>
  );
}

/** 방금 한 조작의 결과를 한 문장으로 알린다. 지표는 별도 타이머로 읽어 측정 대상을 다시 렌더하지 않는다. */
function FeedResult({ variant }: { variant: FeedVariant }) {
  const [snap, setSnap] = useState({ action: lastAction.current, loaded: 0, dom: 0, renders: 0, calls: 0, dup: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const area = document.querySelector("[data-feed-scroll]");
      setSnap({
        action: lastAction.current,
        loaded: feedStats.loaded,
        dom: area ? area.querySelectorAll("*").length : 0,
        renders: feedStats.cardRenders,
        calls: feedStats.triggerCalls,
        dup: feedStats.duplicates,
      });
    }, 250);
    // 버튼 말고 직접 스크롤해도 '스크롤'을 조작으로 본다 (scroll은 버블링하지 않아 캡처 단계에서 듣는다)
    const onScroll = (e: Event) => {
      if (e.target instanceof Element && e.target.hasAttribute("data-feed-scroll") && lastAction.current === "none") {
        lastAction.current = "scroll";
      }
    };
    document.addEventListener("scroll", onScroll, true);
    return () => {
      clearInterval(timer);
      document.removeEventListener("scroll", onScroll, true);
    };
  }, []);

  const naive = variant === "naive";
  let tone: DemoTone = "neutral";
  let text: ReactNode = "'맨 아래로 스크롤'을 눌러 보세요. 불러온 게시물 수에 비해 DOM 노드와 카드 렌더가 얼마나 느는지 아래 지표에 나옵니다.";

  if (snap.action === "scroll") {
    if (naive) {
      tone = snap.dom > 1000 ? "bad" : "neutral";
      text = `게시물 ${snap.loaded}개를 불러왔고 DOM 노드는 ${snap.dom.toLocaleString()}개, 카드 렌더는 ${snap.renders.toLocaleString()}번입니다. 스크롤 핸들러는 ${snap.calls.toLocaleString()}번 실행됐습니다.`;
    } else {
      tone = snap.loaded > 0 ? "good" : "neutral";
      text = `게시물 ${snap.loaded}개를 불러왔지만 DOM 노드는 ${snap.dom.toLocaleString()}개, 카드 렌더는 ${snap.renders.toLocaleString()}번입니다. 화면 근처 카드만 그리기 때문입니다.`;
    }
  } else if (snap.action === "add") {
    if (snap.dup > 0) {
      tone = naive ? "bad" : "neutral";
      text = `새 글이 등록된 뒤 받은 페이지에 이미 본 글이 ${snap.dup}개 다시 들어왔습니다. 붉게 표시된 카드입니다.`;
    } else {
      tone = naive ? "neutral" : "good";
      text = naive
        ? "새 글이 등록됐습니다. 다음 페이지를 받을 때 이미 본 글이 다시 오는지 더 스크롤해서 확인하세요."
        : "새 글이 등록됐습니다. cursor는 마지막으로 본 글을 기준으로 이어 받으므로 더 스크롤해도 중복은 0개입니다.";
    }
  } else if (snap.action === "failOn") {
    text = naive
      ? "요청 실패를 켰습니다. 이제 스크롤해서 다음 페이지를 요청하면 아무 안내 없이 목록이 멈춥니다."
      : "요청 실패를 켰습니다. 이제 스크롤해서 다음 페이지를 요청하면 목록 아래에 '다시 시도' 버튼이 나옵니다.";
  } else if (snap.action === "failOff") {
    text = naive
      ? "요청 실패를 껐습니다. 한 번 멈춘 목록은 바닥 근처에서 다시 스크롤해야 이어서 받습니다."
      : "요청 실패를 껐습니다. '다시 시도'가 보이면 눌러 이어서 받으세요.";
  }

  return (
    <DemoResult className="min-h-[7.5rem] sm:min-h-[5rem]">
      <span className={`mr-2 inline-block rounded px-1.5 text-xs leading-5 font-semibold ${DEMO_TONE[tone].pill}`}>
        {snap.action === "none" ? TONE_LABEL.neutral : tone === "neutral" ? "확인 중" : TONE_LABEL[tone]}
      </span>
      {text}
    </DemoResult>
  );
}

/** 개선 전/후 피드가 함께 쓰는 틀. 조작 → 결과 → 지표 → 피드 순서로 같은 자리에 놓는다. */
export function FeedDemoFrame({ variant, children }: { variant: FeedVariant; children: ReactNode }) {
  return (
    <LiveDemo
      title={TITLE[variant]}
      task="'맨 아래로 스크롤'을 누르고, 불러온 게시물 수에 비해 DOM 노드와 카드 렌더가 얼마나 늘었는지 보세요. 새 글 등록과 요청 실패도 눌러 볼 수 있습니다."
    >
      <Controls />
      <FeedResult variant={variant} />
      <FeedMetrics />
      <div className="h-[480px] overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-800">{children}</div>
    </LiveDemo>
  );
}
