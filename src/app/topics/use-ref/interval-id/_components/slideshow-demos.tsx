"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";

const SLIDES = ["3층 남산 회의실", "5층 한강 회의실", "지하 1층 스튜디오", "7층 라운지"];

interface Slides {
  index: number;
  playing: boolean;
  start: () => void;
  stop: () => void;
}

// 지역 변수에 담은 경우. 데모가 끝나면 멈출 수 있게, 만든 타이머를 따로 모아 둔다.
const createdTimers = new Set<number>();
function clearCreatedTimers() {
  createdTimers.forEach((id) => window.clearInterval(id));
  createdTimers.clear();
}

function useVariableTimer(): Slides {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  let timerId: number | undefined;

  useEffect(() => clearCreatedTimers, []);

  return {
    index,
    playing,
    start() {
      // 다음 렌더의 stop은 이 변수를 볼 수 없다
      // eslint-disable-next-line react-hooks/immutability
      timerId = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 900);
      createdTimers.add(timerId);
      setPlaying(true);
    },
    stop() {
      window.clearInterval(timerId);
      setPlaying(false);
    },
  };
}

function useRefTimer(): Slides {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  // 화면에서 사라질 때도 멈춘다
  useEffect(() => () => window.clearInterval(timerRef.current), []);

  return {
    index,
    playing,
    start() {
      window.clearInterval(timerRef.current); // 두 번 눌러도 타이머는 하나만 남긴다
      timerRef.current = window.setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 900);
      setPlaying(true);
    },
    stop() {
      window.clearInterval(timerRef.current);
      setPlaying(false);
    },
  };
}

function SlideView({ name, title, slides, leaking }: { name: string; title: string; slides: Slides; leaking?: boolean }) {
  const { index, playing, start, stop } = slides;
  // 정지를 누른 순간의 장면. 그 뒤로 장면이 바뀌면 타이머가 멈추지 않은 것이다
  const [stoppedAt, setStoppedAt] = useState<number | null>(null);
  const movedAfterStop = stoppedAt !== null && stoppedAt !== index;
  const bad = Boolean(leaking) && movedAfterStop;

  return (
    <LiveDemo title={title} task="'재생'을 누르고 장면이 바뀌면 '정지'를 누르세요.">
      <div className={`rounded-md border p-4 ${DEMO_TONE[bad ? "bad" : "neutral"].card}`}>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {index + 1} / {SLIDES.length}
        </p>
        <p className="mt-1 text-lg font-semibold" data-stat={`${name}-slide`}>
          {SLIDES[index]}
        </p>
      </div>
      <div className="flex gap-2">
        <DemoButton
          variant="primary"
          data-action={`${name}-start`}
          disabled={playing}
          onClick={() => {
            setStoppedAt(null);
            start();
          }}
        >
          재생
        </DemoButton>
        <DemoButton
          data-action={`${name}-stop`}
          disabled={!playing}
          onClick={() => {
            setStoppedAt(index);
            stop();
          }}
        >
          정지
        </DemoButton>
      </div>
      <DemoResult>
        <span data-stat={`${name}-result`}>
          {playing
            ? "0.9초마다 다음 장면으로 넘어갑니다."
            : stoppedAt === null
              ? "재생을 누르면 결과가 여기에 나옵니다."
              : bad
                ? "정지를 눌렀는데 장면이 계속 넘어갑니다."
                : "정지를 누른 장면에 멈춰 있습니다."}
        </span>
      </DemoResult>
    </LiveDemo>
  );
}

export function VariableTimerDemo() {
  return <SlideView name="variable" title="지역 변수에 담은 타이머 ID" slides={useVariableTimer()} leaking />;
}

export function RefTimerDemo() {
  return <SlideView name="ref" title="ref에 담은 타이머 ID" slides={useRefTimer()} />;
}
