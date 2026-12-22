// Slot의 네 가지 형태를 나란히 보여 준다 (정적 도식)
import type { ReactNode } from "react";

function Box({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "slot" | "fill" }) {
  const style = {
    plain: "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400",
    slot: "border-dashed border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200",
    fill: "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200",
  }[tone];
  return <div className={`rounded border px-2 py-1 text-center font-mono text-[11px] ${style}`}>{children}</div>;
}

function Card({
  title,
  code,
  note,
  children,
}: {
  title: string;
  code: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">{title}</p>
      <div className="space-y-1.5 rounded border border-neutral-200 p-2 dark:border-neutral-800">{children}</div>
      <pre className="overflow-x-auto rounded bg-neutral-50 p-2 font-mono text-[10px] leading-4 dark:bg-neutral-900">{code}</pre>
      <p className="text-xs text-neutral-500">{note}</p>
    </div>
  );
}

export function SlotDiagram() {
  return (
    <figure className="space-y-5 rounded-lg border border-neutral-200 p-5 dark:border-neutral-800">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card
          title="1. children"
          code={"<Card>\n  본문\n</Card>"}
          note="이름 없는 기본 슬롯입니다. 자리가 하나면 이것으로 충분합니다."
        >
          <Box>틀 (고정)</Box>
          <Box tone="fill">children</Box>
          <Box>틀 (고정)</Box>
        </Card>
        <Card
          title="2. 이름 있는 슬롯"
          code={"<Card\n  header={<H/>}\n  footer={<F/>}\n>본문</Card>"}
          note="Vue·Web Components의 <slot name>에 해당합니다. 자리마다 prop 이름을 붙입니다."
        >
          <Box tone="fill">header</Box>
          <Box tone="fill">children</Box>
          <Box tone="fill">footer</Box>
        </Card>
        <Card
          title="3. Context 조합"
          code={"<Card>\n  <Card.Title/>\n  <Card.Body/>\n</Card>"}
          note="Card가 Context로 id 등을 공유합니다. 자식이 스스로 자리를 맡습니다."
        >
          <Box tone="slot">Card (Provider)</Box>
          <div className="ml-3 space-y-1.5 border-l border-dashed border-sky-400 pl-2">
            <Box tone="fill">Card.Title</Box>
            <Box tone="fill">Card.Body</Box>
          </div>
        </Card>
        <Card
          title="4. asChild"
          code={'<Button asChild>\n  <a href="/"/>\n</Button>'}
          note="Button이 자기 요소를 그리지 않고 자식 a에 props를 합쳐 그 a를 렌더합니다."
        >
          <Box tone="slot">{"Button (props만 제공)"}</Box>
          <div className="text-center text-[10px] text-neutral-400">className · onClick 병합</div>
          <Box tone="fill">{"<a> 하나만 DOM에"}</Box>
        </Card>
      </div>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 border-t border-neutral-200 pt-4 text-xs text-neutral-500 dark:border-neutral-800">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-neutral-300 dark:border-neutral-700" />
          고정된 틀
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-dashed border-amber-400 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/50" />
          틀이 제공하는 것(상태·props)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm border border-emerald-400 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/50" />
          사용하는 쪽이 넘기는 내용
        </span>
      </figcaption>
    </figure>
  );
}
