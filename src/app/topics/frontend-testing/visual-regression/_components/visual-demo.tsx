"use client";

import { computeAccessibleName, getRole } from "dom-accessibility-api";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CheckIcon, OctagonXIcon } from "lucide-react";
import { DEMO_TONE, DemoButton, LiveDemo } from "@/components/live-demo";
import { SELECTED, ToneResult, type Outcome } from "../../_components/demo-ui";
import { renderDetached } from "../../_components/render-detached";

// 상품 카드에 변경 하나를 넣고 세 검사를 돌린다.
// - 픽셀 비교: 브라우저 안에서는 실제 스크린샷을 찍을 수 없으므로, 같은 설정으로 캔버스에 그린 그림을 기준 이미지와 비교한다
// - ARIA 스냅샷: 실제로 렌더한 카드의 역할과 이름을 dom-accessibility-api로 읽어 기준과 비교한다
// - 동작 단언: 실제로 렌더한 카드에서 "담기" 버튼을 역할로 찾아 누르고 수량이 늘었는지 본다

interface CardStyle {
  padding: number;
  color: string;
  asDiv: boolean;
  noHandler: boolean;
  /** 다른 OS의 글꼴 렌더링을 흉내 낸 글자 위치 어긋남(px) */
  jitter: number;
}

const BASE: CardStyle = { padding: 12, color: "#171717", asDiv: false, noHandler: false, jitter: 0 };

type ChangeId = "none" | "padding" | "color" | "div" | "handler" | "font";

const CHANGES: Record<ChangeId, { label: string; style: CardStyle }> = {
  none: { label: "바뀐 것 없음", style: BASE },
  padding: { label: "여백 4px 늘림", style: { ...BASE, padding: 16 } },
  color: { label: "버튼 색 바꿈", style: { ...BASE, color: "#2563eb" } },
  div: { label: "button을 div로", style: { ...BASE, asDiv: true } },
  handler: { label: "클릭 처리 빠짐", style: { ...BASE, noHandler: true } },
  font: { label: "다른 OS 캡처", style: { ...BASE, jitter: 0.4 } },
};

const WIDTH = 300;
const HEIGHT = 80;

/** 카드를 캔버스에 그린다. 아래 DOM 카드와 같은 모양이다 */
function drawCard(canvas: HTMLCanvasElement, style: CardStyle) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = "#d4d4d4";
  ctx.strokeRect(0.5, 0.5, WIDTH - 1, HEIGHT - 1);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#171717";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.fillText("무선 키보드", 16 + style.jitter, 34);
  ctx.fillStyle = "#525252";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText("39,000원", 16 + style.jitter, 56);

  ctx.font = "500 13px system-ui, sans-serif";
  const textWidth = ctx.measureText("담기").width;
  const buttonWidth = textWidth + style.padding * 2;
  const buttonHeight = 16 + style.padding;
  const x = WIDTH - 16 - buttonWidth;
  const y = (HEIGHT - buttonHeight) / 2;
  ctx.fillStyle = style.color;
  ctx.beginPath();
  ctx.roundRect(x, y, buttonWidth, buttonHeight, 6);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("담기", x + buttonWidth / 2 + style.jitter, y + buttonHeight / 2 + 0.5);
  return ctx.getImageData(0, 0, WIDTH, HEIGHT);
}

/** 두 이미지에서 색 차이가 threshold(0~1)를 넘는 픽셀을 센다. 다른 픽셀은 diff 캔버스에 빨갛게 칠한다 */
function comparePixels(expected: ImageData, actual: ImageData, diffCanvas: HTMLCanvasElement, threshold: number) {
  diffCanvas.width = WIDTH;
  diffCanvas.height = HEIGHT;
  const ctx = diffCanvas.getContext("2d")!;
  const diff = ctx.createImageData(WIDTH, HEIGHT);
  let different = 0;
  for (let i = 0; i < expected.data.length; i += 4) {
    const delta = Math.max(
      Math.abs(expected.data[i] - actual.data[i]),
      Math.abs(expected.data[i + 1] - actual.data[i + 1]),
      Math.abs(expected.data[i + 2] - actual.data[i + 2]),
    );
    const isDifferent = delta / 255 > threshold;
    if (isDifferent) different += 1;
    // 기준 이미지를 흐린 회색으로 깔고, 다른 픽셀만 빨갛게 표시한다
    const gray = 255 - (255 - (expected.data[i] + expected.data[i + 1] + expected.data[i + 2]) / 3) * 0.25;
    diff.data[i] = isDifferent ? 225 : gray;
    diff.data[i + 1] = isDifferent ? 29 : gray;
    diff.data[i + 2] = isDifferent ? 72 : gray;
    diff.data[i + 3] = 255;
  }
  ctx.putImageData(diff, 0, 0);
  return { different, ratio: different / (WIDTH * HEIGHT) };
}

/** 실제 DOM으로 그리는 같은 카드 */
function ProductCard({ style }: { style: CardStyle }) {
  const [count, setCount] = useState(0);
  const onClick = style.noHandler ? undefined : () => setCount((value) => value + 1);
  const look = {
    padding: `${style.padding / 2}px ${style.padding}px`,
    background: style.color,
    lineHeight: "16px",
  };
  const className = "shrink-0 cursor-pointer rounded-md text-[13px] font-medium text-white";
  return (
    <div className="flex items-center justify-between rounded-sm border border-neutral-300 bg-white px-4 text-neutral-900" style={{ width: WIDTH, height: HEIGHT }}>
      <div>
        <h3 className="text-[15px] font-semibold">무선 키보드</h3>
        <p className="text-[13px] text-neutral-600">39,000원</p>
        <p role="status" className="sr-only">
          담은 수량 {count}
        </p>
      </div>
      {style.asDiv ? (
        <div onClick={onClick} className={className} style={look}>
          담기
        </div>
      ) : (
        <button type="button" onClick={onClick} className={className} style={look}>
          담기
        </button>
      )}
    </div>
  );
}

/** Playwright ARIA 스냅샷처럼 역할과 이름을 줄로 적는다 */
function ariaLines(root: Element) {
  return Array.from(root.querySelectorAll("*")).flatMap((el) => {
    const role = getRole(el);
    if (role === "heading") return [`- heading "${computeAccessibleName(el)}" [level=${el.tagName.slice(1)}]`];
    if (role === "button") return [`- button "${computeAccessibleName(el)}"`];
    return [];
  });
}

/** getByRole("button", { name: "담기" }).click() 뒤에 수량이 1이 되는지 본다 */
function clickAddButton(root: Element) {
  const button = Array.from(root.querySelectorAll("*")).find(
    (el) => getRole(el) === "button" && computeAccessibleName(el) === "담기",
  ) as HTMLElement | undefined;
  if (!button) return { pass: false, note: "역할이 button인 “담기”를 찾지 못했습니다" };
  // 클릭으로 생긴 상태 변경을 바로 반영해야 수량을 읽을 수 있다
  flushSync(() => button.click());
  const status = root.querySelector('[role="status"]')?.textContent ?? "";
  return status.includes("1") ? { pass: true, note: "눌렀더니 수량이 1이 됐습니다" } : { pass: false, note: "눌러도 수량이 그대로입니다" };
}

interface Report {
  pixels: { different: number; ratio: number };
  aria: { pass: boolean; lines: string[] };
  behavior: { pass: boolean; note: string };
}

type Tolerance = "strict" | "ratio";

// 픽셀 하나의 색 차이 허용치(threshold)와 다른 픽셀 비율의 허용치(maxDiffPixelRatio)
const TOLERANCE: Record<Tolerance, { label: string; threshold: number; maxRatio: number }> = {
  strict: { label: "허용 오차 없음", threshold: 0, maxRatio: 0 },
  ratio: { label: "threshold 0.2 + 다른 픽셀 2%까지", threshold: 0.2, maxRatio: 0.02 },
};

const CHANGE_NOTE: Record<ChangeId, string> = {
  none: "바뀐 것이 없습니다. 기준과 같은 카드입니다.",
  padding: "“담기” 버튼의 안쪽 여백이 4px 늘었습니다.",
  color: "“담기” 버튼의 배경색이 파란색으로 바뀌었습니다.",
  div: "“담기” 버튼이 button 대신 div로 바뀌었습니다. 모양은 같습니다.",
  handler: "“담기” 버튼의 클릭 처리가 빠졌습니다. 모양은 같습니다.",
  font: "코드는 그대로이고, 다른 OS에서 캡처해 글자 위치가 0.4px 어긋납니다.",
};

// 표의 열: 검사 이름 + 결과 + 자세히. 머리줄과 모든 행이 같은 열을 쓴다
const ROW = "grid grid-cols-1 items-center gap-x-4 sm:grid-cols-[11rem_5.5rem_minmax(0,1fr)]";
const ROW_BOX = `${ROW} gap-y-2 border-t border-neutral-200 py-3 sm:min-h-[5.25rem] dark:border-neutral-800`;

/** 검사 결과 칸. 상자는 실패한 칸에만 두고, 통과는 체크와 진한 글자, 대기는 연한 글자만 둔다 */
function Verdict({ status }: { status: "idle" | "pass" | "fail" }) {
  if (status === "fail") {
    return (
      <span className={`inline-flex h-9 w-fit items-center gap-1 rounded-md border px-3 text-[13px] font-semibold ${DEMO_TONE.bad.card}`}>
        <OctagonXIcon aria-hidden className="size-3.5" />
        실패
      </span>
    );
  }
  if (status === "pass") {
    return (
      <span className="inline-flex h-9 items-center gap-1 px-3 text-[13px] text-neutral-700 dark:text-neutral-300">
        <CheckIcon aria-hidden className="size-3.5" />
        통과
      </span>
    );
  }
  return <span className="inline-flex h-9 items-center px-3 text-[13px] text-neutral-400 dark:text-neutral-500">대기</span>;
}

export function VisualDemo() {
  const [change, setChange] = useState<ChangeId>("none");
  const [tolerance, setTolerance] = useState<Tolerance>("strict");
  const [report, setReport] = useState<Report | null>(null);
  // 기준 이미지와 지금 이미지는 화면에 보이지 않는 캔버스에 그린다
  const baselineRef = useRef<HTMLCanvasElement | null>(null);
  const actualRef = useRef<HTMLCanvasElement | null>(null);
  const diffRef = useRef<HTMLCanvasElement>(null);

  const run = (nextChange: ChangeId, nextTolerance: Tolerance) => {
    const style = CHANGES[nextChange].style;
    const expected = drawCard((baselineRef.current ??= document.createElement("canvas")), BASE);
    const actual = drawCard((actualRef.current ??= document.createElement("canvas")), style);
    const pixels = comparePixels(expected, actual, diffRef.current!, TOLERANCE[nextTolerance].threshold);

    const baseView = renderDetached(<ProductCard style={BASE} />);
    const expectedLines = ariaLines(baseView.container);
    baseView.unmount();
    const view = renderDetached(<ProductCard style={style} />);
    const lines = ariaLines(view.container);
    const behavior = clickAddButton(view.container);
    view.unmount();

    setReport({ pixels, aria: { pass: lines.join("\n") === expectedLines.join("\n"), lines }, behavior });
  };

  // 기준 이미지와 현재 이미지는 캔버스에 그려야 하므로 마운트 뒤에 한 번 돌린다
  useEffect(() => {
    const expected = drawCard((baselineRef.current ??= document.createElement("canvas")), BASE);
    const actual = drawCard((actualRef.current ??= document.createElement("canvas")), BASE);
    comparePixels(expected, actual, diffRef.current!, 0);
  }, []);

  const choose = (next: ChangeId) => {
    setChange(next);
    run(next, tolerance);
  };
  const chooseTolerance = (next: Tolerance) => {
    setTolerance(next);
    if (report) run(change, next);
  };

  const pixelPass = report ? report.pixels.ratio <= TOLERANCE[tolerance].maxRatio : null;

  const outcome: Outcome = !report
    ? { tone: "neutral", label: "해 볼 일", text: "변경을 하나 고르세요. 세 검사 중 어느 것이 실패하는지 바로 보입니다." }
    : change === "none"
      ? { tone: "good", label: "통과", text: "기준과 같습니다. 세 검사 모두 통과합니다." }
      : change === "font"
        ? pixelPass
          ? { tone: "good", label: "통과", text: "사람 눈에는 같은 카드입니다. 허용 오차를 두자 픽셀 비교도 통과했습니다. 다만 이 허용치 안에 들어가는 작은 변경도 함께 통과한다는 뜻입니다." }
          : { tone: "bad", label: "오탐", text: "아무것도 바꾸지 않았는데 픽셀 비교가 실패했습니다. 글자 가장자리의 안티앨리어싱만 달라졌습니다. 기준 이미지를 캡처한 환경과 같은 환경(Docker)에서 비교하거나 허용 오차를 둡니다." }
        : {
            tone: "bad",
            label: "결과",
            text: `${[
              pixelPass === false && "픽셀 비교",
              !report.aria.pass && "ARIA 스냅샷",
              !report.behavior.pass && "동작 단언",
            ]
              .filter(Boolean)
              .join(", ")} 검사만 실패했습니다. 나머지 검사는 이 변경을 잡지 못해 통과합니다.`,
          };

  const pixelStatus = pixelPass === null ? "idle" : pixelPass ? "pass" : "fail";
  const ariaStatus = !report ? "idle" : report.aria.pass ? "pass" : "fail";
  const behaviorStatus = !report ? "idle" : report.behavior.pass ? "pass" : "fail";

  return (
    <LiveDemo
      title="세 검사가 각각 잡는 변경"
      task="카드에 변경을 하나씩 넣어 보고, 픽셀 비교·ARIA 스냅샷·동작 단언 중 무엇이 실패하는지 보세요."
    >
      <div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CHANGES) as ChangeId[]).map((id) => (
            <DemoButton
              key={id}
              variant={!report && id === "padding" ? "primary" : "outline"}
              aria-pressed={change === id}
              onClick={() => choose(id)}
              data-action={`change-${id}`}
              className={report && change === id ? SELECTED : ""}
            >
              {CHANGES[id].label}
            </DemoButton>
          ))}
        </div>
        {/* 무엇이 바뀌었는지 한 줄로. 고르기 전에도 같은 높이를 차지한다 */}
        <p className="mt-3 h-12 text-sm leading-6 text-neutral-600 sm:h-6 dark:text-neutral-400">{report ? CHANGE_NOTE[change] : "아직 바뀐 것이 없습니다."}</p>
      </div>

      <div className="overflow-x-auto">
        <ProductCard key={change} style={CHANGES[change].style} />
      </div>

      <div className="text-sm">
        <div className={`${ROW} pb-2 text-xs text-neutral-500 max-sm:hidden`}>
          <span>검사</span>
          <span>결과</span>
          <span>자세히</span>
        </div>
        <div className={ROW_BOX}>
          <code className="w-fit text-xs">toHaveScreenshot()</code>
          <Verdict status={pixelStatus} />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <canvas ref={diffRef} className="h-[60px] w-[225px] rounded-sm border border-neutral-200 dark:border-neutral-800" aria-label="다른 픽셀을 빨갛게 표시한 차이 이미지" />
            <div className="space-y-2">
              <p className="h-5 text-xs tabular-nums text-neutral-600 dark:text-neutral-400" data-stat="diff-pixels">
                {report ? `다른 픽셀 ${report.pixels.different}개 (${(report.pixels.ratio * 100).toFixed(2)}%)` : "다른 픽셀 -"}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                {(Object.keys(TOLERANCE) as Tolerance[]).map((id) => (
                  <DemoButton
                    key={id}
                    aria-pressed={tolerance === id}
                    onClick={() => chooseTolerance(id)}
                    data-action={`tolerance-${id}`}
                    className={`h-7 px-2 text-xs ${tolerance === id ? SELECTED : ""}`}
                  >
                    {TOLERANCE[id].label}
                  </DemoButton>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className={ROW_BOX}>
          <code className="w-fit text-xs">toMatchAriaSnapshot()</code>
          <Verdict status={ariaStatus} />
          <pre className="font-mono text-xs leading-5 text-neutral-600 max-sm:min-h-15 dark:text-neutral-400">
            {report ? report.aria.lines.join("\n") || "(역할이 있는 요소 없음)" : "-"}
          </pre>
        </div>
        <div className={ROW_BOX}>
          <code className="w-fit text-xs">담기 클릭 → 수량 1</code>
          <Verdict status={behaviorStatus} />
          <p className="text-xs text-neutral-600 dark:text-neutral-400">{report?.behavior.note ?? "-"}</p>
        </div>
      </div>

      <ToneResult outcome={outcome} className="min-h-40 sm:min-h-20" />
    </LiveDemo>
  );
}
