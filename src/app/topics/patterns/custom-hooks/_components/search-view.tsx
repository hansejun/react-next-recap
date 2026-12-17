/** Presentational: 입력창과 결과 목록. 검색 로직은 모른다. */
export function SearchView({
  label,
  name,
  variant,
  query,
  onChange,
  items,
  resultQuery,
}: {
  label: string;
  name: string;
  variant: string;
  query: string;
  onChange: (value: string) => void;
  items: string[];
  /** 지금 보이는 결과가 어떤 검색어의 것인지 */
  resultQuery: string;
}) {
  const mismatch = resultQuery !== "" && resultQuery !== query;
  return (
    <div className="space-y-2 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
      <p className="text-sm font-semibold">{label}</p>
      <input
        data-search={name}
        data-variant={variant}
        value={query}
        onChange={(e) => onChange(e.target.value)}
        placeholder="상품 검색"
        className="w-full rounded border border-neutral-300 bg-transparent px-2 py-1 text-sm outline-none focus:border-neutral-500 dark:border-neutral-700"
      />
      <p
        className={`min-h-4 text-xs ${mismatch ? "font-semibold text-rose-700 dark:text-rose-300" : "text-neutral-600 dark:text-neutral-400"}`}
        data-result-query={name}
      >
        {resultQuery !== "" && (
          <>
            &quot;{resultQuery}&quot; 결과 {items.length}개{mismatch && " (입력과 다르다)"}
          </>
        )}
      </p>
      <ul className="min-h-[4.5rem] space-y-0.5 text-sm">
        {items.slice(0, 3).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
