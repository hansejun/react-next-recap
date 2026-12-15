import type { LogType } from "./with-impression-log";

export interface LogEntry {
  id: number;
  type: LogType;
  text: string;
  meta?: string;
}

const COLOR: Record<LogType, string> = {
  impression: "text-emerald-600 dark:text-emerald-400",
  click: "text-sky-600 dark:text-sky-400",
  exposure: "text-amber-600 dark:text-amber-400",
};

/** 기록된 이벤트가 쌓이는 로그 패널 */
export function LogPanel({ entries, onClear }: { entries: LogEntry[]; onClear: () => void }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-neutral-500">
        <span>이벤트 로그 ({entries.length})</span>
        <button
          type="button"
          onClick={onClear}
          className="rounded border border-neutral-300 px-2 py-0.5 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          비우기
        </button>
      </div>
      <ul className="h-28 overflow-auto rounded border border-neutral-200 p-2 font-mono text-xs dark:border-neutral-800">
        {entries.length === 0 && <li className="text-neutral-400">아직 기록된 이벤트가 없다</li>}
        {entries.map((entry) => (
          <li key={entry.id} className={COLOR[entry.type]}>
            {entry.id}. {entry.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
