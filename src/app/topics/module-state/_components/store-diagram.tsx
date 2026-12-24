/** 모듈 상태 스토어의 구조: 컴포넌트는 구독하고, 값을 바꾸면 알림이 돌아온다 */
export function StoreDiagram() {
  const box = "rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700";
  return (
    <figure className="rounded-lg border border-neutral-200 p-4 text-sm leading-6 dark:border-neutral-800">
      <div className="rounded-lg border-2 border-dashed border-neutral-400 p-3 dark:border-neutral-600">
        <p className="mb-2 text-xs font-medium text-neutral-500">모듈 파일 (컴포넌트 바깥)</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className={box}>
            <p className="font-mono font-semibold">state</p>
            <p className="text-xs text-neutral-500">getState로 읽고 setState로 바꿉니다</p>
          </div>
          <div className={box}>
            <p className="font-mono font-semibold">listeners: Set</p>
            <p className="text-xs text-neutral-500">subscribe가 콜백을 넣고, 구독 해제 함수가 뺍니다</p>
          </div>
        </div>
      </div>
      <ol className="mt-3 grid gap-2 sm:grid-cols-4">
        {[
          ["1. 구독", "컴포넌트가 마운트되면 subscribe에 콜백을 넘깁니다"],
          ["2. 변경", "버튼 핸들러가 setState를 부릅니다"],
          ["3. 알림", "스토어가 listeners의 콜백을 모두 호출합니다"],
          ["4. 렌더", "콜백이 React에 새 값을 알려 컴포넌트가 다시 렌더됩니다"],
        ].map(([title, text]) => (
          <li key={title} className={box}>
            <p className="font-medium">{title}</p>
            <p className="text-xs text-neutral-500">{text}</p>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-xs text-neutral-500">
        값은 모듈 파일에 있고, React는 알림을 받았을 때만 컴포넌트를 다시 렌더합니다.
      </figcaption>
    </figure>
  );
}
