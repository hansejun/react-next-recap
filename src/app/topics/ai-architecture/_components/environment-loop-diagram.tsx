import type { ReactNode } from "react";

// 발표의 세 챕터가 개발 과정의 어디를 바꾸는지 한 장에 모은 정적 도식.
// 가운데 줄은 기능 하나를 개발하는 순서이고, 왼쪽과 오른쪽은 하위 글 세 편이 더한 연결이다.

function Box({ tone = "plain", title, children }: { tone?: "plain" | "agent" | "added"; title: string; children?: ReactNode }) {
  const look = {
    plain: "border-neutral-300 dark:border-neutral-700",
    agent: "border-foreground bg-foreground text-background",
    added: "border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100",
  }[tone];
  return (
    <div className={`flex min-h-16 flex-col justify-center rounded-md border px-3 py-2 text-center ${look}`}>
      <span className="text-sm leading-5 font-semibold">{title}</span>
      {children && <span className="mt-0.5 text-xs leading-4 opacity-80">{children}</span>}
    </div>
  );
}

const arrow = "flex items-center justify-center text-sm text-neutral-500";

export function EnvironmentLoopDiagram() {
  return (
    <figure className="overflow-x-auto rounded-lg border border-neutral-300 p-4 dark:border-neutral-700">
      <div className="grid min-w-[40rem] grid-cols-[1fr_2.5rem_1fr_2.5rem_1fr] items-stretch gap-y-1">
        <div className="col-start-3">
          <Box title="기능 개발 요청" />
        </div>

        <span className={`${arrow} col-start-3`}>↓</span>

        <div className="col-start-1">
          <Box tone="added" title="14.1 개발 환경">
            문서, 공통 코드, 생성기, 스킬
          </Box>
        </div>
        <span className={arrow}>→</span>
        <Box tone="agent" title="AI가 구현" />
        <span className={arrow}>←</span>
        <Box tone="added" title="14.2 지금 코드에 피드백">
          오류 메시지를 읽고 다시 수정
        </Box>

        <span className={`${arrow} col-start-1`}>↑ 다음 작업에 반영</span>
        <span className={`${arrow} col-start-3`}>↓</span>
        <span className={`${arrow} col-start-5`}>↑ 실패하면</span>

        <div className="col-start-1">
          <Box tone="added" title="14.3 환경 개선">
            사례로 평가하고 팀이 승인
          </Box>
        </div>
        <div className="col-start-3">
          <Box title="검사·리뷰">린트, 테스트, AI 리뷰</Box>
        </div>
        <span className={arrow}>→</span>
        <Box title="검사 결과" />

        <span className={`${arrow} col-start-1`}>↑ 반복되는 문제</span>
        <span className={`${arrow} col-start-3`}>↓</span>

        <div className="col-start-1">
          <Box title="문제 사례 기록" />
        </div>
        <span className={arrow}>←</span>
        <Box title="사람의 검토·QA" />
      </div>
      <figcaption className="mt-4 text-xs leading-5 text-neutral-500">
        가운데 줄은 기능 하나를 개발하는 순서입니다. 초록 칸이 없으면 사람이 검토에서 문제를 찾을 때마다 AI에게 다시 설명해야
        합니다. 14.2는 지금 작성한 코드를 고치고, 14.3은 다음 작업이 시작되는 환경을 고칩니다.
      </figcaption>
    </figure>
  );
}
