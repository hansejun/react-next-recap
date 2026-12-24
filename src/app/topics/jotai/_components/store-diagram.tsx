// atom 객체에는 값이 없고, store마다 값을 따로 둔다는 것을 보이는 정적 도식
const STORES = [
  { name: "Provider A의 store", value: "3" },
  { name: "Provider B의 store", value: "1" },
  { name: "Provider가 없을 때의 기본 store", value: "2" },
];

export function StoreDiagram() {
  return (
    <figure className="text-sm">
      <div className="mx-auto w-fit rounded-lg border border-neutral-400 px-4 py-3 text-center dark:border-neutral-600">
        <p className="font-mono font-semibold">seatAtom = atom(1)</p>
        <p className="mt-1 text-neutral-600 dark:text-neutral-400">초깃값만 가진 객체</p>
      </div>
      <p aria-hidden className="py-2 text-center text-neutral-500">
        ↓ 같은 객체를 key로 씁니다 ↓
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {STORES.map((store) => (
          <div key={store.name} className="rounded-lg border border-neutral-300 p-3 text-center dark:border-neutral-700">
            <p className="font-medium">{store.name}</p>
            <p className="mt-2 rounded bg-neutral-100 px-2 py-1 font-mono text-xs dark:bg-neutral-800">
              seatAtom → {store.value}
            </p>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-center text-neutral-600 dark:text-neutral-400">
        atom 객체는 하나이고 값은 store마다 따로 있습니다
      </figcaption>
    </figure>
  );
}
