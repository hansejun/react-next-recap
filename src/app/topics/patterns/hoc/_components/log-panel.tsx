import { DemoButton } from "@/components/live-demo";
import type { LogType } from "./with-impression-log";

export interface LogEntry {
  id: number;
  type: LogType;
  text: string;
  meta?: string;
}

const COLOR: Record<LogType, string> = {
  impression: "text-emerald-700 dark:text-emerald-400",
  click: "text-sky-700 dark:text-sky-400",
  exposure: "text-amber-700 dark:text-amber-400",
};

/** 기록된 이벤트가 쌓이는 로그 패널 */
export function LogPanel({ entries, onClear }: { entries: LogEntry[]; onClear: () => void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">이벤트 로그 ({entries.length})</span>
        <DemoButton variant="quiet" className="h-7 px-2 text-xs" onClick={onClear}>
          비우기
        </DemoButton>
      </div>
      <ul className="h-32 overflow-auto rounded border border-neutral-300 p-2 font-mono text-xs dark:border-neutral-700">
        {entries.length === 0 && <li className="text-neutral-600 dark:text-neutral-400">아직 기록된 이벤트가 없습니다</li>}
        {entries.map((entry) => (
          <li key={entry.id} className={COLOR[entry.type]}>
            {entry.id}. {entry.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
