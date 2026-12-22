import { Callout } from "@/components/post";

/** 하위 글마다 같은 출처와, 강의 내용과 직접 만든 예제를 구분하는 기준을 적는다 */
export function SourceNote({ children }: { children: React.ReactNode }) {
  return (
    <Callout title="출처와 예제의 구분">
      에이전틱 엔지니어링 강의 Part 2 · Ch02 「Autonomous PR Reviewer」의 강의 노트와 녹음(약 78분)을 정리했습니다. 강의는 앞
      챕터에서 만든 예제 서비스 FinSight(Supabase와 Polar 결제를 쓰는 구독 서비스) 위에 리뷰 에이전트를 올립니다. {children}
    </Callout>
  );
}
