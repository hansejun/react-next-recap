import { Waterfall, type WaterfallPanel } from "@/components/waterfall";
import { REQUEST_TRACE } from "./metric-definitions";

// 사용자를 누른 뒤 두 요청이 언제 시작되고 끝났는지를 측정값으로 그린 도식

const MAX_MS = 1500;
const { sequential, parallel } = REQUEST_TRACE;
const span = ({ from, to }: { from: number; to: number }) => `${to - from}ms`;

const panels: WaterfallPanel[] = [
  {
    title: "렌더할 때 요청",
    goal: { at: sequential.shown, label: "활동 기록이 나온 시각" },
    phases: [
      { from: 0, to: sequential.userShown, label: "로딩 화면", tone: "blank" },
      { from: sequential.userShown, to: sequential.shown, label: "사용자 정보만 보임", tone: "blocked" },
      { from: sequential.shown, to: MAX_MS, label: "모두", tone: "ready" },
    ],
    rows: [
      { label: "요청 · 사용자", bars: [{ ...sequential.user, label: span(sequential.user), tone: "network" }] },
      {
        label: "요청 · 활동 기록",
        bars: [
          { from: 0, to: sequential.activity.from, label: "컴포넌트가 렌더되지 않아 대기", tone: "wait", note: 1 },
          { ...sequential.activity, label: span(sequential.activity), tone: "network" },
        ],
      },
    ],
    notes: ["활동 기록 컴포넌트는 사용자 정보를 받아야 렌더됩니다. 그때까지 요청도 시작되지 않습니다."],
  },
  {
    title: "클릭할 때 함께 요청",
    goal: { at: parallel.shown, label: "활동 기록이 나온 시각" },
    phases: [
      { from: 0, to: parallel.shown, label: "로딩 화면", tone: "blank" },
      { from: parallel.shown, to: MAX_MS, label: "모두 보임", tone: "ready" },
    ],
    rows: [
      { label: "요청 · 사용자", bars: [{ ...parallel.user, label: span(parallel.user), tone: "network" }] },
      { label: "요청 · 활동 기록", bars: [{ ...parallel.activity, label: span(parallel.activity), tone: "network", note: 1 }] },
    ],
    notes: ["두 요청이 겹쳐서 진행됩니다. 활동 기록이 먼저 도착해 사용자 정보와 함께 화면에 나옵니다."],
  },
];

export function RequestWaterfall() {
  return (
    <Waterfall
      panels={panels}
      max={MAX_MS}
      tickEvery={500}
      phaseLabel="화면"
      axisLabel="클릭 후 시간"
      caption="파란 막대는 요청이 진행된 시간, 점선 막대는 시작하지 못하고 기다린 시간, 초록 세로선은 활동 기록이 나온 시각입니다. 프로덕션 빌드에서 5회 측정한 중앙값입니다."
    />
  );
}
