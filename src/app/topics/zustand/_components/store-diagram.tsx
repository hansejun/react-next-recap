/** setState 한 번이 컴포넌트 렌더까지 이어지는 순서 */
export function ZustandDiagram() {
  const box = "rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700";
  const steps = [
    ["1. setState", "바꿀 값(객체 또는 함수)을 받습니다. 결과가 지금 상태와 같은 객체면 여기서 끝납니다"],
    ["2. 병합", "지금 상태와 새 값을 합쳐 새 상태 객체를 만듭니다. 합치는 것은 첫 단계 속성뿐입니다"],
    ["3. 알림", "구독한 콜백을 모두 호출합니다"],
    ["4. selector", "컴포넌트마다 자기 selector를 새 상태에 적용합니다"],
    ["5. 비교", "이전 결과와 Object.is로 비교해 다를 때만 그 컴포넌트를 렌더합니다"],
  ];
  return (
    <figure className="rounded-lg border border-neutral-200 p-4 text-sm leading-6 dark:border-neutral-800">
      <ol className="space-y-2">
        {steps.map(([title, text]) => (
          <li key={title} className={`${box} sm:flex sm:gap-3`}>
            <p className="w-28 shrink-0 font-mono font-semibold">{title}</p>
            <p className="text-neutral-600 dark:text-neutral-400">{text}</p>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 text-xs text-neutral-500">
        1~3은 스토어가 하고 4~5는 컴포넌트를 구독시킨 훅이 합니다.
      </figcaption>
    </figure>
  );
}
