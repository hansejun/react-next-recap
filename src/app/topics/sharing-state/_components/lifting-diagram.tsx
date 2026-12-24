// 형제가 각자 state를 가진 구조와 공통 부모로 올린 구조를 비교하는 정적 도식

const node = "rounded border px-3 py-2 text-center text-xs font-mono";
const plain = "border-neutral-300 dark:border-neutral-700";
const owner = "border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40";

function Tree({ title, parent, left, right, lifted }: { title: string; parent: string; left: string; right: string; lifted?: boolean }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">{title}</p>
      <div className={`${node} ${lifted ? owner : plain}`}>
        RoomPage
        <br />
        {parent}
      </div>
      <p className="text-center text-xs text-neutral-500">{lifted ? "↓ selectedId, onSelect ↓" : "↓ 넘기는 값 없음 ↓"}</p>
      <div className="grid grid-cols-2 gap-2">
        <div className={`${node} ${lifted ? plain : owner}`}>
          RoomList
          <br />
          {left}
        </div>
        <div className={`${node} ${lifted ? plain : owner}`}>
          RoomDetails
          <br />
          {right}
        </div>
      </div>
    </div>
  );
}

export function LiftingDiagram() {
  return (
    <figure className="space-y-4 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <div className="grid gap-6 sm:grid-cols-2">
        <Tree title="형제가 각자 저장" parent="state 없음" left='state "한강"' right='state "남산"' />
        <Tree title="공통 부모가 저장" parent='state "한강"' left='props "한강"' right='props "한강"' lifted />
      </div>
      <figcaption className="text-xs leading-5 text-neutral-500">
        노란 칸이 state를 가진 컴포넌트입니다. 부모로 올리면 두 자식이 같은 값을 받습니다.
      </figcaption>
    </figure>
  );
}
