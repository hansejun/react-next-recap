import type { ReactNode } from "react";

// 강의의 /review-code 구조를 한 장에 모은 정적 도식.
// 위에서 아래로 PR 하나가 지나가는 순서이고, 오른쪽 글 번호는 그 단계를 다루는 하위 글이다.

function Step({ title, page, children }: { title: string; page?: string; children?: ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_3rem] items-center gap-3">
      <div className="rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700">
        <p className="text-sm leading-5 font-semibold">{title}</p>
        {children && <div className="mt-1 text-xs leading-5 text-neutral-600 dark:text-neutral-400">{children}</div>}
      </div>
      <span className="font-mono text-xs text-neutral-500">{page}</span>
    </div>
  );
}

function Arrow({ label }: { label?: string }) {
  return (
    <div className="grid grid-cols-[1fr_3rem] gap-3">
      <p className="py-1 text-center text-xs leading-5 text-neutral-500">
        ↓{label && <span className="ml-2">{label}</span>}
      </p>
    </div>
  );
}

function Lane({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="rounded border border-dashed border-neutral-300 px-2 py-1.5 text-center dark:border-neutral-700">
      <p className="font-mono text-xs font-semibold">{name}</p>
      <p className="text-xs leading-4 text-neutral-500">{children}</p>
    </div>
  );
}

export function ReviewPipelineDiagram() {
  return (
    <figure className="rounded-lg border border-neutral-300 p-4 dark:border-neutral-700">
      <div className="space-y-0">
        <Step title="트리거" page="16.3">
          커밋 직전 pre-commit hook(가볍게) · PR이 열리거나 바뀌면 GitHub Actions(무겁게)
        </Step>
        <Arrow />
        <Step title="입력" page="16.4">
          PR diff + 리뷰 룰(처음에는 CLAUDE.md의 룰 몇 줄, PR이 쌓이면 과거 리뷰에서 뽑은 룰)
        </Step>
        <Arrow label="같은 diff를 동시에 나눠 줌" />
        <Step title="관점별 서브에이전트 (병렬)" page="16.2">
          <div className="mt-1 grid grid-cols-3 gap-2">
            <Lane name="correctness">로직 버그</Lane>
            <Lane name="security">인증·결제·키 노출</Lane>
            <Lane name="conventions">팀 룰 위반</Lane>
          </div>
        </Step>
        <Arrow />
        <Step title="취합과 검증" page="16.2">
          같은 줄의 지적을 합치고, 등급을 기준표로 다시 매긴 뒤, 지적마다 &quot;진짜 문제인가&quot;를 따로 반박하게 함
        </Step>
        <Arrow />
        <Step title="출력 2층" page="16.1">
          문제 줄의 인라인 코멘트(에이전트가 고칠 때 읽음) + PR 요약 하나(사람과 게이트가 읽음)
        </Step>
        <Arrow label="가장 높은 심각도" />
        <Step title="게이트" page="16.3">
          major 이상은 사람 리뷰 · minor 이하는 자동 승인 · nit만 있으면 자동 머지
        </Step>
      </div>
      <figcaption className="mt-4 text-xs leading-5 text-neutral-500">
        리뷰 로직은 하나이고, 실행하는 위치만 두 곳입니다. 게이트는 새로 판단하지 않고 요약에 적힌 등급만 읽습니다. 그래서
        16.1에서 정한 형식이 흔들리면 그 아래 단계가 모두 흔들립니다.
      </figcaption>
    </figure>
  );
}
