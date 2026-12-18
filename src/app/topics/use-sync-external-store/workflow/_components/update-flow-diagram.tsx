// setState 한 번이 화면에 닿기까지의 단계를 스토어 / React / 화면 세 레인으로 나눈 정적 도식

const cell = "rounded border border-neutral-300 bg-white p-2 dark:border-neutral-700 dark:bg-neutral-900";
const compare = "rounded border border-amber-300 bg-amber-50 p-2 dark:border-amber-800 dark:bg-amber-950/40";
const stop = "rounded border border-dashed border-neutral-400 p-2 dark:border-neutral-600";
const fn = "font-mono text-[11px] break-words";
const note = "mt-1 text-[11px] leading-4 text-neutral-600 dark:text-neutral-400";

function Step({ n }: { n: string }) {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-medium text-background">
      {n}
    </span>
  );
}

function Row({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1.5rem_repeat(3,minmax(0,1fr))] items-start gap-3">
      <Step n={n} />
      {children}
    </div>
  );
}

const empty = <div aria-hidden />;

export function UpdateFlowDiagram() {
  return (
    <figure className="space-y-3 overflow-x-auto rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="min-w-[38rem] space-y-3">
        <div className="grid grid-cols-[1.5rem_repeat(3,minmax(0,1fr))] gap-3 text-xs font-semibold">
          <span aria-hidden />
          <p className="rounded bg-sky-50 px-2 py-1 text-sky-900 dark:bg-sky-950/40 dark:text-sky-200">스토어 (React 밖)</p>
          <p className="rounded bg-neutral-100 px-2 py-1 dark:bg-neutral-800">React</p>
          <p className="rounded bg-neutral-100 px-2 py-1 dark:bg-neutral-800">화면</p>
        </div>

        <Row n="1">
          {empty}
          <div className={cell}>
            <p className={fn}>mountSyncExternalStore</p>
            <p className={note}>첫 렌더. getSnapshot()을 불러 값을 읽고 hook에 저장한다</p>
          </div>
          <div className={cell}>
            <p className="text-[11px] leading-4">저장한 값으로 그린다</p>
          </div>
        </Row>
        <Row n="2">
          <div className={cell}>
            <p className={fn}>listeners.add(listener)</p>
            <p className={note}>구독이 이때 처음 생긴다</p>
          </div>
          <div className={cell}>
            <p className={fn}>subscribeToStore</p>
            <p className={note}>커밋 뒤 passive effect에서 subscribe(handleStoreChange) 호출</p>
          </div>
          {empty}
        </Row>

        <hr className="border-dashed border-neutral-300 dark:border-neutral-700" />
        <p className="text-xs text-neutral-500">이제 store.setState()가 호출된다</p>

        <Row n="3">
          <div className={cell}>
            <p className={fn}>setState(patch)</p>
            <p className={note}>새 객체로 바꾸고 listeners.forEach로 리스너를 동기 호출한다</p>
          </div>
          {empty}
          {empty}
        </Row>
        <Row n="4">
          {empty}
          <div className={compare}>
            <p className={fn}>checkIfSnapshotChanged</p>
            <p className={note}>리스너 안에서 getSnapshot()을 다시 불러 저장된 값과 Object.is로 비교한다</p>
          </div>
          {empty}
        </Row>
        <div className="grid grid-cols-[1.5rem_repeat(3,minmax(0,1fr))] items-start gap-3">
          <span aria-hidden />
          {empty}
          <div className="grid grid-cols-2 gap-2">
            <div className={stop}>
              <p className="text-[11px] font-semibold">같음</p>
              <p className={note}>아무 일도 없다. 여기서 멈춘다</p>
            </div>
            <div className={cell}>
              <p className="text-[11px] font-semibold">다름</p>
              <p className={note}>5번으로 간다</p>
            </div>
          </div>
          {empty}
        </div>
        <Row n="5">
          {empty}
          <div className={cell}>
            <p className={fn}>forceStoreRerender</p>
            <p className={note}>SyncLane(lane 2)으로 업데이트를 예약한다. 같은 이벤트의 setState는 한 번의 렌더로 묶인다</p>
          </div>
          {empty}
        </Row>
        <Row n="6">
          {empty}
          <div className={cell}>
            <p className={fn}>updateSyncExternalStore</p>
            <p className={note}>다시 렌더. getSnapshot()을 읽어 새 값으로 컴포넌트를 실행한다</p>
          </div>
          {empty}
        </Row>
        <Row n="7">
          {empty}
          <div className={cell}>
            <p className={fn}>updateStoreInstance</p>
            <p className={note}>커밋 뒤 passive effect. 최신 값을 기록하고, 그 사이 또 바뀌었으면 4번부터 다시</p>
          </div>
          <div className={cell}>
            <p className="text-[11px] leading-4">새 값이 DOM에 반영된다</p>
          </div>
        </Row>
      </div>
      <figcaption className="text-xs text-neutral-500">
        4번의 비교는 렌더 전에 리스너 안에서 일어난다. 값이 같으면 렌더 단계(5번 이후)는 시작되지 않는다. subscribe
        함수가 바뀌면 effect의 의존성 [subscribe] 때문에 구독을 끊고 다시 맺는다.
      </figcaption>
    </figure>
  );
}
