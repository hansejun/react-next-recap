// 컴포넌트 안의 state·effect가 custom hook으로 옮겨진 뒤 컴포넌트에 남는 것을 보여 주는 정적 도식

const MOVED = "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40";
const KEPT = "border-neutral-300 dark:border-neutral-700";

function Line({ children, moved }: { children: string; moved?: boolean }) {
  return <p className={`rounded border px-2 py-1 font-mono text-xs ${moved ? MOVED : KEPT}`}>{children}</p>;
}

export function ExtractDiagram() {
  return (
    <figure className="space-y-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-semibold">꺼내기 전: SaleBanner</p>
          <Line moved>useState(남은 시간)</Line>
          <Line moved>useEffect(타이머 시작)</Line>
          <Line moved>cleanup(타이머 정지)</Line>
          <Line>return 배너 JSX</Line>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold">꺼낸 뒤: useCountdown</p>
          <Line moved>useState(남은 시간)</Line>
          <Line moved>useEffect(타이머 시작)</Line>
          <Line moved>cleanup(타이머 정지)</Line>
          <p className="pt-2 text-sm font-semibold">SaleBanner</p>
          <Line>const seconds = useCountdown(60)</Line>
          <Line>return 배너 JSX</Line>
        </div>
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        파란 줄이 훅으로 옮긴 코드입니다. 컴포넌트에는 훅을 부르는 한 줄과 화면을 그리는 코드만 남습니다.
      </figcaption>
    </figure>
  );
}
