// 같은 두 기능(배송 위치 구독, 문서 제목)이 클래스와 함수 컴포넌트에서 어디에 놓이는지 비교하는 정적 도식

const SUBSCRIBE = "border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/40";
const TITLE = "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40";

function Slot({ name, items }: { name: string; items: { label: string; tone: string }[] }) {
  return (
    <div className="space-y-1.5 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="font-mono text-xs font-semibold">{name}</p>
      {items.map((item) => (
        <p key={item.label} className={`rounded border px-2 py-1 text-xs ${item.tone}`}>
          {item.label}
        </p>
      ))}
    </div>
  );
}

export function CodeByFeatureDiagram() {
  return (
    <figure className="space-y-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-sm font-semibold">클래스: 실행 시점별 배치</p>
          <Slot
            name="componentDidMount"
            items={[
              { label: "배송 위치 구독 시작", tone: SUBSCRIBE },
              { label: "문서 제목 바꾸기", tone: TITLE },
            ]}
          />
          <Slot
            name="componentDidUpdate"
            items={[
              { label: "주문이 바뀌면 구독 다시 시작", tone: SUBSCRIBE },
              { label: "문서 제목 바꾸기", tone: TITLE },
            ]}
          />
          <Slot name="componentWillUnmount" items={[{ label: "배송 위치 구독 해제", tone: SUBSCRIBE }]} />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold">함수: 기능별 배치</p>
          <Slot
            name="useDeliveryLocation(orderId)"
            items={[
              { label: "배송 위치 구독 시작", tone: SUBSCRIBE },
              { label: "주문이 바뀌면 구독 다시 시작", tone: SUBSCRIBE },
              { label: "배송 위치 구독 해제", tone: SUBSCRIBE },
            ]}
          />
          <Slot name="useEffect" items={[{ label: "문서 제목 바꾸기", tone: TITLE }]} />
        </div>
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        파란색은 배송 위치 구독, 노란색은 문서 제목 코드입니다. 클래스에서는 한 기능의 코드가 메서드 세 곳에 나뉘고, 함수
        컴포넌트에서는 한 곳에 모입니다.
      </figcaption>
    </figure>
  );
}
