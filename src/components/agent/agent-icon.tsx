import { BotIcon } from "lucide-react";

/** AI 대화를 뜻하는 아이콘(lucide Bot). 패널을 여는 버튼과 패널 머리줄에 함께 쓴다 */
export function AgentIcon({ className = "size-5" }: { className?: string }) {
  return <BotIcon aria-hidden className={className} strokeWidth={1.75} />;
}
