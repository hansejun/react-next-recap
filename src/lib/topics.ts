// 학습 주제 레지스트리 (목차의 단일 출처)
// - 단일 페이지 주제: pages 없이 등록 → /topics/<slug>
// - 여러 페이지로 나뉜 주제: /topics/<slug>(개요) + pages의 하위 페이지 /topics/<slug>/<page.slug>

export type TopicCategory = "react" | "next";

export interface TopicPage {
  /** 하위 경로 식별자 (kebab-case) */
  slug: string;
  /** 목차에 표시될 하위 페이지 제목 */
  title: string;
  /** 한 줄 설명 */
  description: string;
}

export interface Topic {
  /** URL 경로(/topics/<slug>)와 폴더명으로 사용되는 식별자 (kebab-case) */
  slug: string;
  /** 목차에 표시될 제목 */
  title: string;
  /** 한 줄 설명 */
  description: string;
  /** 분류 */
  category: TopicCategory;
  /** 하위 페이지 목록. 있으면 /topics/<slug>는 개요 글, 하위 페이지는 문제·해결·성과 글이 된다. */
  pages?: TopicPage[];
}

export const categoryLabel: Record<TopicCategory, string> = {
  react: "React",
  next: "Next.js",
};

export const topics: Topic[] = [
  {
    slug: "concurrent",
    title: "동시성 기능",
    description: "검색 예제로 동기 렌더링과 우선순위를 낮춘 렌더링 비교",
    category: "react",
    pages: [
      {
        slug: "blocking",
        title: "미사용",
        description: "검색어 입력마다 HeavyList를 동기 렌더링해 입력이 버벅이는 상황 확인",
      },
      {
        slug: "deferred",
        title: "useDeferredValue 사용",
        description: "검색어 변경에 따른 목록 렌더링의 우선순위를 낮춰 입력 반응성 유지",
      },
    ],
  },
  {
    slug: "infinite-scroll",
    title: "무한 스크롤",
    description: "일반적인 구현과 가상화·UX를 고려한 구현을 지표로 비교",
    category: "react",
    pages: [
      {
        slug: "naive",
        title: "일반적인 구현",
        description: "scroll 이벤트와 offset으로 만든 무한 스크롤에서 DOM 누적, 중복 항목, 위치 소실 확인",
      },
      {
        slug: "optimized",
        title: "가상화와 UX를 고려한 구현",
        description: "IntersectionObserver, cursor, 가상화, 스크롤 복원으로 같은 목록을 다시 구현",
      },
    ],
  },
  {
    slug: "error-boundary",
    title: "에러 바운더리",
    description: "에러 하나가 화면 전체를 지우지 않게 격리하고, 잡지 못하는 에러와 후속 조치까지 정리",
    category: "react",
    pages: [
      {
        slug: "without",
        title: "미사용",
        description: "위젯 하나의 렌더링 에러가 앱 전체를 언마운트시키는 상황 확인",
      },
      {
        slug: "with-boundary",
        title: "react-error-boundary 사용",
        description: "위젯 단위로 에러를 격리하고 폴백, 재시도, 자동 초기화, 로깅까지 적용",
      },
      {
        slug: "uncaught",
        title: "에러 바운더리가 잡지 못하는 에러",
        description: "이벤트 핸들러와 비동기 에러를 showBoundary와 트랜지션으로 바운더리에 연결",
      },
    ],
  },
  {
    slug: "key",
    title: "key",
    description: "key를 잘못 정했을 때 state가 어긋나고 사라지는 문제와 올바른 key, key로 state를 초기화하는 방법",
    category: "react",
    pages: [
      {
        slug: "index-key",
        title: "잘못된 key: index와 Math.random()",
        description: "맨 앞에 항목을 추가하면 체크가 엉뚱한 항목에 붙고, 무작위 key는 매번 전부 다시 마운트되는 상황 확인",
      },
      {
        slug: "stable-key",
        title: "고유 id를 key로 쓰기",
        description: "항목의 id를 key로 써서 state가 항목을 따라가고 바뀐 항목만 처리되게 수정",
      },
      {
        slug: "reset-state",
        title: "key로 state 초기화하기",
        description: "대화 상대를 바꿔도 남는 입력 초안을 useEffect 대신 key로 초기화",
      },
    ],
  },
  {
    slug: "rendering",
    title: "CSR · SSR · SSG · ISR",
    description: "네 가지 렌더링 방식의 성능 차이와 약점을 메우는 프리렌더 셸, 스트리밍, 재검증, 부분 프리렌더링",
    category: "next",
    pages: [
      {
        slug: "csr",
        title: "CSR: 빈 화면을 프리렌더한 셸로 채우기",
        description: "JS가 실행될 때까지 비어 있는 화면을 프리렌더한 스켈레톤 셸로 보완",
      },
      {
        slug: "ssr",
        title: "SSR: 한 번에 보내기에서 스트리밍으로",
        description: "느린 데이터가 페이지 전체를 붙잡는 문제와 Suspense 스트리밍이 브라우저에서 동작하는 방식",
      },
      {
        slug: "ssg-isr",
        title: "SSG와 ISR: 고정된 페이지를 다시 만들기",
        description: "빌드 시점에 멈춘 데이터를 시간 기반·온디맨드 재검증으로 갱신",
      },
      {
        slug: "ppr",
        title: "부분 프리렌더링: 정적 셸에 요청 시 데이터 끼우기",
        description: "캐시할 부분은 정적 셸에 담고 항상 최신이어야 하는 부분만 스트리밍",
      },
    ],
  },
];
