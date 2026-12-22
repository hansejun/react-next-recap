import { Waterfall, type WaterfallPanel } from "@/components/waterfall";
import { HYDRATION_TRACE } from "../../_components/metric-definitions";

// 두 페이지를 여는 동안 일어난 일을 측정값 그대로 그린다 (아무것도 누르지 않았을 때)

const MAX_MS = 2600;
const { blocking, streaming } = HYDRATION_TRACE;
const span = (from: number, to: number) => `${(to - from).toLocaleString("ko-KR")}ms`;

const panels: WaterfallPanel[] = [
  {
    title: "Suspense 없음",
    goal: { at: blocking.interactive, label: "좋아요 버튼 동작" },
    phases: [
      { from: 0, to: blocking.firstPaint, label: "빈 화면", tone: "blank" },
      { from: blocking.firstPaint, to: blocking.interactive, label: "보이지만 눌러도 반응 없음", tone: "blocked" },
      { from: blocking.interactive, to: MAX_MS, label: "동작", tone: "ready" },
    ],
    rows: [
      {
        label: "HTML · 글 머리",
        bars: [
          { from: 0, to: blocking.commentsHtml.from, label: "댓글이 준비될 때까지 같이 대기", tone: "wait", note: 1 },
          { ...blocking.commentsHtml, label: "도착", tone: "network" },
        ],
      },
      {
        label: "HTML · 댓글",
        bars: [
          { from: 0, to: blocking.commentsHtml.from, label: "서버가 댓글 조회 (800ms)", tone: "wait" },
          { ...blocking.commentsHtml, label: "도착", tone: "network" },
        ],
      },
      {
        label: "JS 내려받기",
        bars: [{ ...blocking.js, label: span(blocking.js.from, blocking.js.to), tone: "network", note: 2 }],
      },
      {
        label: "하이드레이션 · 버튼",
        bars: [{ from: blocking.hydrateStart, to: blocking.interactive, label: "댓글과 한 덩어리", tone: "cpu", note: 3 }],
      },
      {
        label: "하이드레이션 · 댓글",
        bars: [
          {
            from: blocking.hydrateStart,
            to: blocking.commentsHydrated,
            label: span(blocking.hydrateStart, blocking.commentsHydrated),
            tone: "cpu",
          },
        ],
      },
    ],
    notes: [
      "글 머리는 바로 보낼 수 있는데도, 댓글 조회가 끝날 때까지 서버가 HTML을 보내지 않습니다.",
      "브라우저는 HTML을 받아야 어떤 JS가 필요한지 압니다. HTML이 늦으면 JS도 그만큼 늦게 받기 시작합니다.",
      "버튼과 댓글 200개를 한 번에 하이드레이션하므로, 버튼은 댓글까지 모두 끝나야 동작합니다.",
    ],
  },
  {
    title: "Suspense 경계",
    goal: { at: streaming.interactive, label: "좋아요 버튼 동작" },
    phases: [
      { from: 0, to: streaming.firstPaint, label: "빈 화면", tone: "blank" },
      { from: streaming.firstPaint, to: streaming.interactive, label: "눌러도 반응 없음", tone: "blocked" },
      { from: streaming.interactive, to: MAX_MS, label: "동작", tone: "ready" },
    ],
    rows: [
      {
        label: "HTML · 글 머리",
        bars: [{ ...streaming.headHtml, label: "바로 도착", tone: "network", note: 1 }],
      },
      {
        label: "HTML · 댓글",
        bars: [
          { from: 0, to: streaming.commentsHtml.from, label: "서버가 댓글 조회 (800ms)", tone: "wait" },
          { ...streaming.commentsHtml, label: "도착", tone: "network" },
        ],
      },
      {
        label: "JS 내려받기",
        bars: [{ ...streaming.js, label: span(streaming.js.from, streaming.js.to), tone: "network", note: 2 }],
      },
      {
        label: "하이드레이션 · 버튼",
        bars: [
          {
            from: streaming.hydrateStart,
            to: streaming.interactive,
            label: span(streaming.hydrateStart, streaming.interactive),
            tone: "cpu",
            note: 3,
          },
        ],
      },
      {
        label: "하이드레이션 · 댓글",
        bars: [
          {
            from: streaming.interactive,
            to: streaming.commentsHydrated,
            label: span(streaming.interactive, streaming.commentsHydrated),
            tone: "cpu",
          },
        ],
      },
    ],
    notes: [
      "경계 바깥 HTML은 댓글을 기다리지 않고 먼저 도착합니다.",
      "댓글을 조회하는 동안 JS를 미리 받습니다. 위에서 차례로 하던 두 일이 겹치면서 시간이 줄어듭니다.",
      "버튼을 먼저 하이드레이션하고, 댓글은 그다음에 따로 하이드레이션합니다.",
    ],
  },
];

export function HydrationWaterfall() {
  return (
    <Waterfall
      panels={panels}
      max={MAX_MS}
      tickEvery={500}
      phaseLabel="좋아요 버튼"
      caption="점선은 기다림, 파랑은 내려받기, 노랑은 브라우저의 계산입니다. 초록 세로선은 버튼이 동작하기 시작한 시각입니다. 글 머리가 일찍 도착해도 CSS를 받아야 그릴 수 있어서 빈 화면은 조금 더 이어집니다. 5회 측정한 중앙값이며 측정 환경은 아래 성과에 적었습니다."
    />
  );
}
