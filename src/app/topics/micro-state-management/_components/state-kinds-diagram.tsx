// 상태를 원본이 있는 곳과 목적에 따라 나눈 정적 도식

const KINDS = [
  { title: "폼 상태", source: "입력 중인 화면", example: "입력값, 검증 오류, 제출 중 여부", tool: "useState, 폼 라이브러리" },
  { title: "서버 캐시 상태", source: "서버", example: "상품 목록, 사용자 정보", tool: "데이터 라이브러리, 서버 컴포넌트" },
  { title: "URL 상태", source: "브라우저 주소", example: "검색어, 정렬, 페이지 번호", tool: "라우터, searchParams" },
  { title: "클라이언트 상태", source: "브라우저 메모리", example: "장바구니, 패널 열림, 편집 중인 문서", tool: "useState, Context, 상태 라이브러리" },
];

export function StateKindsDiagram() {
  return (
    <figure className="space-y-3 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="rounded border border-neutral-300 bg-neutral-100 px-3 py-2 text-center text-sm font-semibold dark:border-neutral-700 dark:bg-neutral-800">
        상태: 화면을 그리는 데 쓰는 데이터
      </p>
      <p aria-hidden className="text-center text-xs text-neutral-500">
        ↓ 목적에 따라 나눠 담습니다
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {KINDS.map((kind) => (
          <li key={kind.title} className="rounded border border-neutral-300 p-3 dark:border-neutral-700">
            <p className="text-sm font-semibold">{kind.title}</p>
            <dl className="mt-1 grid grid-cols-[4rem_1fr] gap-x-2 text-xs leading-5 text-neutral-600 dark:text-neutral-400">
              <dt>원본</dt>
              <dd className="font-medium text-foreground">{kind.source}</dd>
              <dt>예</dt>
              <dd>{kind.example}</dd>
              <dt>도구 예</dt>
              <dd>{kind.tool}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <figcaption className="text-xs leading-5 text-neutral-500">
        앞의 세 가지는 전용 도구에 맡길 수 있습니다. 남는 클라이언트 상태를 여러 컴포넌트가 함께 써야 할 때 전역 상태 관리가
        필요합니다.
      </figcaption>
    </figure>
  );
}
