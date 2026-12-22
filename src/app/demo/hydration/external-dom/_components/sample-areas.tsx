// 외부 코드가 건드리는 영역과 건드리지 않는 영역. 모두 서버에서 그린 정적 내용이다.
const YEARS = 5;

export function ProfileCard({ translateNo = false }: { translateNo?: boolean }) {
  return (
    <section
      data-probe="profile"
      // 번역기에게 "이 영역은 번역하지 말라"고 알린다
      translate={translateNo ? "no" : undefined}
      className="rounded-md border border-neutral-200 p-3"
    >
      <h2 className="font-semibold">김코딩</h2>
      <p className="text-neutral-600">프론트엔드 개발자 · 서울</p>
      {/* 텍스트와 표현식이 섞여 한 요소에 텍스트 노드가 여러 개 생긴다 */}
      <p className="text-neutral-600">경력 {YEARS}년</p>
    </section>
  );
}

export function ArticleBlurb({ translateNo = false }: { translateNo?: boolean }) {
  return (
    <section data-probe="article" translate={translateNo ? "no" : undefined} className="mt-3 rounded-md border border-neutral-200 p-3">
      <p className="text-neutral-600">이 영역은 외부 코드와 상관없는 정적 글입니다.</p>
    </section>
  );
}
