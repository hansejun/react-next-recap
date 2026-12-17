/** AI를 뜻하는 반짝임(sparkles) 아이콘 */
export function AgentIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <path d="M8.25 4.25 9.8 8.7l4.45 1.55L9.8 11.8l-1.55 4.45L6.7 11.8l-4.45-1.55L6.7 8.7z" />
      <path d="m15 2.25.75 2 2 .75-2 .75-.75 2-.75-2-2-.75 2-.75zM15.5 13.5l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z" />
    </svg>
  );
}
