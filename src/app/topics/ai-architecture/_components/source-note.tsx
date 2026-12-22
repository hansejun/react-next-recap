import { Callout } from "@/components/post";

/** 하위 글마다 같은 출처와, 발표 내용과 직접 만든 예제를 구분하는 기준을 적는다 */
export function SourceNote({ children }: { children: React.ReactNode }) {
  return (
    <Callout title="출처와 예제의 구분">
      올리브영 프론트엔드 개발자 김효진의 발표 「설명하지 않아도 알아요: AI 시대의 프론트엔드 아키텍처, 만들어두는 게 아니라
      지켜지게 만들기」를 정리했습니다. {children}
    </Callout>
  );
}
