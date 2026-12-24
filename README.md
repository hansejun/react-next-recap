# react-next-recap

React·Next.js를 비롯한 웹 개발 지식을 학습하고 정리하는 프로젝트다. 각 주제를 **학습 블로그 글**처럼 구성하고, 글 안에서 개념을 직접 조작·관찰할 수 있는 예제와 실제로 측정한 지표를 함께 제공한다.

- Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript · Tailwind CSS v4
- 주제마다 **개요 글**(개념·도식)과 **하위 글**(문제 → 해결 → 성과)로 나뉜다.
- 성과의 수치는 프로덕션 빌드에서 Playwright로 여러 번 측정한 중앙값이다.

## AI 대화 패널

오른쪽 위의 반짝임 아이콘을 누르면 보고 있는 글에 대해 질문하고 이어서 대화할 수 있다. 퀴즈를 요청하면 고르기·서술형·코드·순서 맞추기 문제를 패널에서 바로 풀고 채점받는다. 모델은 입력창 아래에서 고른다. [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview)로 **자기 컴퓨터에 로그인된 Claude 구독**을 쓰므로, 로컬에서 실행할 때만 동작한다. 먼저 터미널에서 `claude`를 실행해 `/login` 해 둔다.

## 목차

목차의 단일 출처는 [`src/lib/topics.ts`](src/lib/topics.ts)다. 경로는 개발 서버 기준 `http://localhost:3000` 뒤에 붙는다.

### React · Next.js

그룹 목차: [`/notes/react-next`](src/app/notes/react-next/page.tsx)

#### 01. 동시성 기능

검색 예제로 동기 렌더링과 우선순위를 낮춘 렌더링 비교 — [`/topics/concurrent`](src/app/topics/concurrent/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 01.1 | 미사용 | 검색어 입력마다 HeavyList를 동기 렌더링해 입력이 느려지는 상황 확인 | `/topics/concurrent/blocking` |
| 01.2 | useDeferredValue 사용 | 검색어 변경에 따른 목록 렌더링의 우선순위를 낮춰 입력 반응성 유지 | `/topics/concurrent/deferred` |

#### 02. 무한 스크롤

일반적인 구현과 가상화·UX를 고려한 구현을 지표로 비교 — [`/topics/infinite-scroll`](src/app/topics/infinite-scroll/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 02.1 | 일반적인 구현 | scroll 이벤트와 offset으로 만든 무한 스크롤에서 DOM 누적, 중복 항목, 위치 소실 확인 | `/topics/infinite-scroll/naive` |
| 02.2 | 가상화와 UX를 고려한 구현 | IntersectionObserver, cursor, 가상화, 스크롤 복원으로 같은 목록을 다시 구현 | `/topics/infinite-scroll/optimized` |

#### 03. 에러 바운더리

에러 하나가 화면 전체를 지우지 않게 격리하고, 잡지 못하는 에러와 후속 조치까지 정리 — [`/topics/error-boundary`](src/app/topics/error-boundary/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 03.1 | 미사용 | 위젯 하나의 렌더링 에러가 앱 전체를 언마운트시키는 상황 확인 | `/topics/error-boundary/without` |
| 03.2 | react-error-boundary 사용 | 위젯 단위로 에러를 격리하고 폴백, 재시도, 자동 초기화, 로깅까지 적용 | `/topics/error-boundary/with-boundary` |
| 03.3 | 에러 바운더리가 잡지 못하는 에러 | 이벤트 핸들러와 비동기 에러를 showBoundary와 트랜지션으로 바운더리에 연결 | `/topics/error-boundary/uncaught` |

#### 04. key

key를 잘못 정했을 때 state가 어긋나고 사라지는 문제와 올바른 key, key로 state를 초기화하는 방법 — [`/topics/key`](src/app/topics/key/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 04.1 | 잘못된 key: index와 Math.random() | 맨 앞에 항목을 추가하면 체크가 다른 항목에 붙고, 무작위 key는 매번 전부 다시 마운트되는 상황 확인 | `/topics/key/index-key` |
| 04.2 | 고유 id를 key로 쓰기 | 항목의 id를 key로 써서 state가 항목을 따라가고 바뀐 항목만 처리되게 수정 | `/topics/key/stable-key` |
| 04.3 | key로 state 초기화하기 | 대화 상대를 바꿔도 남는 입력 초안을 useEffect 대신 key로 초기화 | `/topics/key/reset-state` |

#### 05. CSR · SSR · SSG · ISR

네 가지 렌더링 방식의 성능 차이와 약점을 메우는 프리렌더 셸, 스트리밍, 재검증, 부분 프리렌더링 — [`/topics/rendering`](src/app/topics/rendering/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 05.1 | CSR: 빈 화면을 프리렌더한 셸로 채우기 | JS가 실행될 때까지 비어 있는 화면을 프리렌더한 스켈레톤 셸로 보완 | `/topics/rendering/csr` |
| 05.2 | SSR: 한 번에 보내기에서 스트리밍으로 | 느린 데이터가 페이지 전체를 붙잡는 문제와 Suspense 스트리밍이 브라우저에서 동작하는 방식 | `/topics/rendering/ssr` |
| 05.3 | SSG와 ISR: 고정된 페이지를 다시 만들기 | 빌드 시점에 멈춘 데이터를 시간 기반·온디맨드 재검증으로 갱신 | `/topics/rendering/ssg-isr` |
| 05.4 | 부분 프리렌더링: 정적 셸에 요청 시 데이터 끼우기 | 캐시할 부분은 정적 셸에 담고 항상 최신이어야 하는 부분만 스트리밍 | `/topics/rendering/ppr` |

#### 06. Suspense

데이터 패칭 밖에서 쓰는 Suspense: 코드, 서버 HTML과 하이드레이션, 이미지·스타일시트, 전환, 서드파티 SDK를 기다리는 경계 — [`/topics/suspense`](src/app/topics/suspense/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 06.1 | 코드 스플리팅: 차트 코드를 필요할 때 받기 | 거의 열지 않는 차트를 lazy로 분리하고, 클릭 후 대기를 미리 받기와 트랜지션으로 줄이기 | `/topics/suspense/code-splitting` |
| 06.2 | 스트리밍 SSR과 선택적 하이드레이션 | 무거운 댓글 목록을 경계로 감싸 버튼을 먼저 하이드레이션하고, 클릭이 무시되는 구간 줄이기 | `/topics/suspense/streaming-hydration` |
| 06.3 | 리소스 로딩: 이미지 미리 받기와 스타일시트 | 이미지를 Promise로 감싸 캡션과 함께 보여 주고 다음 사진을 미리 받기, precedence로 FOUC 없애기 | `/topics/suspense/resource-loading` |
| 06.4 | 트랜지션으로 이전 화면 유지하기 | 탭을 바꿀 때 내용이 fallback으로 사라지는 문제를 startTransition으로 이전 화면을 유지해 해결 | `/topics/suspense/transition` |
| 06.5 | 서드파티 SDK의 비동기 초기화 | 컴포넌트마다 useEffect로 하던 SDK 초기화를 하나의 Promise와 use()로 바꾸고 렌더보다 먼저 시작하기 | `/topics/suspense/third-party-init` |

#### 08. React 디자인 패턴

컴포넌트 구조·로직 재사용·성능 패턴 12가지의 구조, 쓰임, 트레이드오프와 나쁜 예·좋은 예 — [`/topics/patterns`](src/app/topics/patterns/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 08.1 | 아토믹 디자인 | 화면을 atoms~pages 단계로 나누고, 하위 단계에 도메인 로직을 섞지 않기 | `/topics/patterns/atomic-design` |
| 08.2 | Presentational & Container | 데이터와 화면을 나눠 props만으로 모든 상태를 미리 보기, 훅과 서버 컴포넌트로의 재해석 | `/topics/patterns/presentational-container` |
| 08.3 | Feature-Sliced Design | 타입별 폴더 대신 레이어·슬라이스로 나누고 위에서 아래로만 import하기 | `/topics/patterns/fsd` |
| 08.4 | Custom Hooks | 복붙된 검색 로직을 디바운스·요청 취소가 들어간 훅으로 묶어 경쟁 상태 없애기 | `/topics/patterns/custom-hooks` |
| 08.5 | Compound Components | Context로 상태를 공유하는 부품 API, 동적 자식, 테스트 방법과 네임스페이스 전략 | `/topics/patterns/compound-components` |
| 08.6 | Render Props | 무엇을 그릴지 함수로 넘기기, 중첩과 인라인 함수 문제를 훅과 안정된 참조로 풀기 | `/topics/patterns/render-props` |
| 08.7 | 고차 컴포넌트(HOC) | 노출 로깅·A/B 테스트·테스트 래퍼 사례와 렌더 중 HOC 생성으로 인한 리마운트 | `/topics/patterns/hoc` |
| 08.8 | 메모이제이션 | memo·useMemo·useCallback이 효과 없는 경우와 state 내리기, React Compiler | `/topics/patterns/memoization` |
| 08.9 | 가상화 | 보이는 행만 그리는 원리를 직접 구현하고 TanStack Virtual과 비교하기 | `/topics/patterns/virtualization` |
| 08.10 | Props Collections & Getters | 훅이 접근성 속성과 핸들러를 합쳐 건네 사용자 props와 충돌하지 않게 하기 | `/topics/patterns/prop-getters` |
| 08.11 | Slot | 이름 있는 슬롯, Context와 조합한 슬롯, asChild로 레이아웃의 빈자리에 내용 꽂기 | `/topics/patterns/slot` |
| 08.12 | Reducer & Lifted State | 상태 끌어올리기, 판별 유니온 reducer, state reducer 패턴으로 불가능한 상태 없애기 | `/topics/patterns/reducer-lifted-state` |

#### 09. Hydration

서버 HTML에 이벤트를 연결하는 하이드레이션이 언제 일어나는지, 서버와 브라우저의 결과가 달라지는 원인과 그 비용 — [`/topics/hydration`](src/app/topics/hydration/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 09.1 | 시간·난수·로케일 | 서버와 브라우저가 다른 시간대·로케일로 포맷한 값, 렌더 중 난수를 서버 값 전달·명시적 포맷·인라인 스크립트로 맞추기 | `/topics/hydration/time-random` |
| 09.2 | 브라우저에만 있는 값 | typeof window·localStorage로 분기한 렌더를 useEffect 깜빡임 없이 인라인 스크립트와 useSyncExternalStore로 맞추기 | `/topics/hydration/browser-only` |
| 09.3 | 잘못된 HTML 중첩 | p 안의 div, 링크 안의 링크처럼 브라우저 파서가 고쳐 버리는 마크업을 올바른 구조로 바꾸기 | `/topics/hydration/invalid-nesting` |
| 09.4 | 하이드레이션 전에 DOM을 바꾸는 외부 코드 | 브라우저 확장·서드파티 스크립트·CDN이 바꾼 HTML과 충돌하지 않도록 마운트 지점과 실행 시점 나누기 | `/topics/hydration/external-dom` |
| 09.5 | 렌더마다 달라지는 ID | 모듈 카운터와 난수로 만든 ID가 라벨·aria 연결을 끊는 문제를 useId로 해결하기 | `/topics/hydration/unstable-id` |
| 09.6 | 불일치의 비용과 범위 | 작은 불일치 하나가 페이지 전체를 다시 그려 입력을 지우는 문제와 Suspense 경계로 영향 범위 좁히기 | `/topics/hydration/blast-radius` |

#### 10. useSyncExternalStore

React 밖에서 바뀌는 값을 안전하게 구독하는 훅: 동작 원리, 쓰는 상황, 함정과 한계 — [`/topics/use-sync-external-store`](src/app/topics/use-sync-external-store/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 10.1 | 구현과 업데이트 흐름 | 30줄짜리 스토어 구현체와, setState 한 번이 리스너 → getSnapshot 비교 → 동기 렌더 → 커밋으로 이어지는 단계를 실제 호출 기록으로 따라가기 | `/topics/use-sync-external-store/workflow` |
| 10.2 | 브라우저 API 구독 | 온라인 상태·미디어 쿼리를 useEffect + useState 대신 구독해 잘못된 첫 값, 추가 렌더, 놓친 변경 없애기 | `/topics/use-sync-external-store/browser-api` |
| 10.3 | 동시성 렌더와 tearing | 트랜지션 렌더 도중 바뀐 외부 값 때문에 한 화면에 서로 다른 값이 커밋되는 문제와 일관성 보장 | `/topics/use-sync-external-store/tearing` |
| 10.4 | 직접 만드는 전역 스토어 | 모든 소비자를 다시 그리는 Context 대신 구독과 selector로 바뀐 값을 쓰는 컴포넌트만 렌더하기 | `/topics/use-sync-external-store/global-store` |
| 10.5 | localStorage 동기화 | 같은 키를 쓰는 컴포넌트·다른 탭·서버 렌더 사이에서 localStorage 값을 하나로 맞추기 | `/topics/use-sync-external-store/storage-sync` |
| 10.6 | getSnapshot과 subscribe의 함정 | 매번 새 객체를 돌려주는 getSnapshot, 렌더마다 바뀌는 subscribe, 직접 변경한 스토어가 만드는 버그 | `/topics/use-sync-external-store/snapshot-pitfalls` |
| 10.7 | 트랜지션과 함께 쓸 때의 한계 | 외부 스토어 업데이트는 startTransition으로 감싸도 긴급 렌더가 되는 이유와 React state를 써야 하는 경우 | `/topics/use-sync-external-store/transition-limit` |

#### 11. 렌더링 사이클

클릭에서 페인트까지, 이벤트 루프·React·브라우저 렌더링을 하나의 흐름으로 이어 보는 다섯 가지 실무 상황 — [`/topics/render-cycle`](src/app/topics/render-cycle/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 11.1 | 상태 변경이 DOM과 화면에 반영되는 순서 | 메시지를 보내고 바로 스크롤하면 덜 내려가는 문제로, 클릭에서 마이크로태스크·렌더·커밋·페인트까지 이어지는 순서 확인하기 | `/topics/render-cycle/state-update` |
| 11.2 | 보이지 않는 로딩 표시 | 무거운 작업 앞의 setLoading(true)가 그려지지 않는 이유와 페인트가 끝날 때까지 양보하는 방법 | `/topics/render-cycle/loading-paint` |
| 11.3 | startTransition의 흐름 | 무거운 표 렌더를 약 5ms 조각으로 나눠 태스크 사이에 입력과 프레임이 끼어들게 하기 | `/topics/render-cycle/transition` |
| 11.4 | useLayoutEffect의 흐름 | 크기를 재고 다시 배치하는 팝오버에서 두 렌더 사이의 페인트를 없애 깜빡임 막기 | `/topics/render-cycle/layout-effect` |
| 11.5 | 무한 렌더링: setState 위치별 증상과 해결 | 렌더 중·useLayoutEffect·useEffect에서 setState를 부를 때 무한 루프의 증상이 왜 다른지 비교 | `/topics/render-cycle/infinite-loop` |

#### 28. React 훅

클래스 컴포넌트에서 생명 주기마다 흩어지던 코드를 훅으로 기능별로 모으는 방법과 React 18·19에서 달라진 점 — [`/topics/react-hooks`](src/app/topics/react-hooks/page.tsx)

#### 29. useState

state를 나누는 기준, 처음 값 계산, 파생 값과 객체 state에서 생기는 실수 — [`/topics/use-state`](src/app/topics/use-state/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 29.1 | 파생 값: 계산할 수 있는 값은 state로 두지 않기 | 분류를 바꾸면 선택한 항목의 정보가 이전 분류의 것으로 남는 문제를 렌더 중에 계산해 해결 | `/topics/use-state/derived-value` |
| 29.2 | 객체 state: 바꾸지 않은 필드 유지하기 | 요청 사항만 고쳤는데 날짜와 인원이 사라지는 문제를 전개 구문과 state 나누기로 해결 | `/topics/use-state/object-state` |

#### 30. useReducer

함께 바뀌는 state를 reducer 하나로 모으고, 초기화 함수로 처음 값을 계산하기 — [`/topics/use-reducer`](src/app/topics/use-reducer/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 30.1 | 함께 바뀌는 state를 reducer로 모으기 | 버튼마다 setter를 따로 부르다 하나를 빠뜨려 빈 화면이 나오는 문제를 action으로 해결 | `/topics/use-reducer/related-state` |

#### 31. useEffect

effect가 실행되는 시점, 의존성 배열과 cleanup, 데이터를 불러올 때 구분할 상태 — [`/topics/use-effect`](src/app/topics/use-effect/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 31.1 | 의존성 배열과 cleanup의 실행 순서 | 방을 옮겨도 이전 방의 알림이 계속 오는 문제를 의존성과 cleanup으로 해결 | `/topics/use-effect/dependencies` |
| 31.2 | 요청의 로딩·성공·실패 구분하기 | 요청이 실패해도 빈 목록이나 로딩 표시만 보이는 화면을 status 하나로 구분 | `/topics/use-effect/request-status` |

#### 32. useRef

다시 렌더하지 않고 값을 보관하고, DOM 요소에 포커스를 옮기는 방법 — [`/topics/use-ref`](src/app/topics/use-ref/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 32.1 | 타이머 ID 보관하기 | 정지 버튼을 눌러도 슬라이드가 계속 넘어가는 문제를 ref에 담은 타이머 ID로 해결 | `/topics/use-ref/interval-id` |
| 32.2 | 포커스 옮기기와 비제어 입력 | 날짜를 고른 뒤 키보드 포커스가 사라지는 문제와, 입력값을 DOM에서 읽는 방법 | `/topics/use-ref/dom-focus` |

#### 33. 컴포넌트 사이의 state 공유

가장 가까운 공통 부모로 state를 올리고, 자식에게 setter와 dispatch를 넘기는 방법 — [`/topics/sharing-state`](src/app/topics/sharing-state/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 33.1 | 형제 컴포넌트의 선택 맞추기 | 목록에서 고른 회의실과 상세 정보가 서로 다른 문제를 공통 부모의 state 하나로 해결 | `/topics/sharing-state/lift-selection` |
| 33.2 | effect가 의존하는 함수를 useCallback으로 유지하기 | 부모가 렌더될 때마다 자식이 목록을 다시 요청하는 문제를 함수 참조를 유지해 해결 | `/topics/sharing-state/stable-callback` |

#### 34. useMemo

비용이 큰 계산을 다시 쓰는 방법과 효과가 있는 조건, 늦게 도착한 응답 다루기 — [`/topics/use-memo`](src/app/topics/use-memo/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 34.1 | 비용이 큰 계산 결과 재사용하기 | 테마만 바꿨는데 배송 경로 계산이 다시 실행돼 늦어지는 클릭을 useMemo로 해결 | `/topics/use-memo/expensive-calculation` |
| 34.2 | 늦게 도착한 응답 버리기 | 다음 주로 넘겼는데 이전 주 예약이 나타나는 응답 경합을 cleanup의 ignore 변수로 해결 | `/topics/use-memo/response-race` |

#### 35. Context Provider

로그인 사용자처럼 여러 화면이 읽는 값을 Provider 컴포넌트 하나에서 관리하기 — [`/topics/context-provider`](src/app/topics/context-provider/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 35.1 | state를 Provider 컴포넌트로 옮기기 | 사용자를 바꾸면 값을 읽지 않는 화면까지 렌더되는 문제를 children을 받는 Provider로 해결 | `/topics/context-provider/provider-component` |

#### 36. custom hook 만들기

컴포넌트에서 상태와 effect를 꺼내 함수로 만드는 과정과 훅의 규칙 — [`/topics/custom-hooks`](src/app/topics/custom-hooks/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 36.1 | 훅의 규칙: 조건문 안에서 부르면 생기는 오류 | 할인 쿠폰 칸을 켜면 화면이 오류로 바뀌는 이유와, 조건을 옮길 자리 | `/topics/custom-hooks/rules-of-hooks` |
| 36.2 | useFetch로 요청 상태 모으기 | 컴포넌트마다 다르게 복사된 요청 코드를 훅 하나로 모으고 실패 처리를 맞추기 | `/topics/custom-hooks/use-fetch` |

#### 37. 서드파티 훅

URL과 서버 데이터를 라이브러리의 훅으로 다루고, 책의 React Router·React Query 코드를 지금 버전으로 옮기기 — [`/topics/third-party-hooks`](src/app/topics/third-party-hooks/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 37.1 | 쿼리 문자열에 화면 상태 두기 | 새로고침하면 고른 날짜와 회의실이 사라지는 문제를 주소의 쿼리 문자열로 해결 | `/topics/third-party-hooks/url-state` |
| 37.2 | TanStack Query로 서버 데이터 함께 쓰기 | 같은 목록을 화면마다 다시 요청하고, 추가한 항목이 한쪽에만 보이는 문제를 쿼리 키로 해결 | `/topics/third-party-hooks/query-cache` |

#### 38. lazy와 에러 바운더리

동적 import로 나눈 코드를 Suspense와 에러 바운더리로 감싸고, 불러오기 실패까지 다루기 — [`/topics/lazy-and-error-boundary`](src/app/topics/lazy-and-error-boundary/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 38.1 | 불러오기에 실패한 lazy 컴포넌트 다시 시도하기 | 다시 시도 버튼을 눌러도 같은 오류가 반복되는 이유와, 새 lazy 컴포넌트로 다시 요청하는 방법 | `/topics/lazy-and-error-boundary/retry-lazy` |

#### 39. Suspense로 데이터 읽기

책이 직접 만든 Promise를 던지는 함수를 use()와 useSuspenseQuery로 바꾸기 — [`/topics/suspense-data-fetching`](src/app/topics/suspense-data-fetching/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 39.1 | Promise를 던지는 함수에서 use()로 | 렌더할 때마다 Promise를 만들어 로딩이 끝나지 않는 문제와, 같은 Promise를 다시 읽는 방법 | `/topics/suspense-data-fetching/use-promise` |
| 39.2 | 요청 워터폴 줄이기 | 사용자 정보가 끝나야 활동 기록 요청이 시작되는 구조를 클릭할 때 함께 시작하도록 바꾸기 | `/topics/suspense-data-fetching/request-waterfall` |

#### 40. 전환과 로딩 화면의 순서

useTransition, useDeferredValue로 이전 화면을 유지하고, SuspenseList 없이 로딩 화면의 순서를 정하기 — [`/topics/transition-and-reveal`](src/app/topics/transition-and-reveal/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 40.1 | 전환 상태를 스스로 보여 주는 버튼 | 눌러도 반응이 없는 버튼을 useTransition이 든 공용 버튼으로 바꾸기 | `/topics/transition-and-reveal/pending-button` |
| 40.2 | 로딩 화면이 바뀌는 순서 정하기 | 아래쪽 영역이 먼저 나타나 내용이 밀리는 문제를 Suspense 경계의 위치로 해결 | `/topics/transition-and-reveal/reveal-order` |

### 상태 관리

그룹 목차: [`/notes/state`](src/app/notes/state/page.tsx)

#### 17. 마이크로 상태 관리

상태를 목적별로 나눠 가볍게 관리하는 방법과 그 바탕이 되는 useState·useReducer의 동작 — [`/topics/micro-state-management`](src/app/topics/micro-state-management/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 17.1 | bailout과 업데이트 함수 | 객체를 직접 바꾸면 화면이 그대로인 이유와, 연속 클릭을 빠짐없이 세는 업데이트 함수 | `/topics/micro-state-management/bailout` |
| 17.2 | useReducer와 useState의 차이 | 한 클릭에서 props와 state가 함께 바뀔 때 업데이트 함수는 이전 값을, reducer는 새 값을 읽는 차이 | `/topics/micro-state-management/inline-reducer` |

#### 18. 지역 상태와 전역 상태

상태를 어디에 둘지 정하는 기준: 지역 상태로 시작하고, 끌어올리고, 필요할 때만 전역으로 옮기기 — [`/topics/local-and-global-state`](src/app/topics/local-and-global-state/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 18.1 | 내용 끌어올리기: JSX를 children으로 넘기기 | 상태를 부모로 올린 뒤 함께 렌더되는 무관한 컴포넌트를 memo 없이 렌더 대상에서 빼기 | `/topics/local-and-global-state/lifting-content` |

#### 19. Context로 상태 공유하기

Context가 값을 전파하는 방식과 상태를 나눠 담는 방법, Provider와 훅을 묶는 패턴 — [`/topics/context-state`](src/app/topics/context-state/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 19.1 | Context 나누기: 값과 dispatch 따로 내려 주기 | memo로도 막지 못하는 Context 렌더를 상태 조각별 Context와 dispatch Context로 줄이기 | `/topics/context-state/splitting-context` |
| 19.2 | Provider와 훅을 만드는 팩토리 함수 | Provider를 빠뜨려도 조용히 기본값이 보이는 문제와 반복되는 Context 코드를 createStateContext로 정리하기 | `/topics/context-state/state-context-factory` |

#### 20. 모듈 상태와 구독

컴포넌트 밖의 변수를 여러 컴포넌트가 함께 쓰게 만드는 스토어와 구독의 구조 — [`/topics/module-state`](src/app/topics/module-state/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 20.1 | 모듈 변수를 구독으로 화면과 연결하기 | 변수는 바뀌는데 화면이 그대로인 문제를 createStore와 구독으로 풀고, effect 전에 바뀐 값 놓치지 않기 | `/topics/module-state/subscription` |
| 20.2 | selector가 바뀔 때 이전 값이 보이는 문제 | useEffect로 만든 useStoreSelector가 한 번 이전 값을 그리는 순간과 useSyncExternalStore로 바꾼 결과 | `/topics/module-state/changing-selector` |

#### 21. Context와 구독 함께 쓰기

하위 트리마다 다른 값을 주는 Context와 필요한 값만 렌더하는 구독을 합치는 패턴 — [`/topics/context-with-subscription`](src/app/topics/context-with-subscription/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 21.1 | 하위 트리마다 다른 스토어 쓰기 | 스토어마다 복제하던 컴포넌트를 StoreProvider 하나로 재사용하기 | `/topics/context-with-subscription/scoped-store` |

#### 22. 전역 상태 라이브러리를 고르는 기준

상태를 두는 위치와 렌더를 줄이는 세 방식(selector, 속성 접근 추적, atom) 비교 — [`/topics/global-state-libraries`](src/app/topics/global-state-libraries/page.tsx)

#### 23. Zustand

모듈 상태와 불변 업데이트, selector로 이루어진 스토어의 구조와 v5에서 달라진 점 — [`/topics/zustand`](src/app/topics/zustand/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 23.1 | selector와 useShallow: 필요한 값만 구독하기 | 새 객체를 반환하는 selector가 v5에서 무한 렌더 오류를 내는 이유와 고치는 방법 | `/topics/zustand/selector` |
| 23.2 | 배열 상태를 불변으로 업데이트하기 | 할 일을 직접 바꾸면 화면에 반영되지 않는 문제를 새 배열과 memo로 고치기 | `/topics/zustand/immutable-list` |

#### 24. Jotai

atom 단위로 상태를 나누고 조합하는 방식, Provider별 값과 v2 이후 달라진 API — [`/topics/jotai`](src/app/topics/jotai/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 24.1 | 파생 atom으로 필요한 값만 읽기 | 객체 하나에 담은 상태가 무관한 컴포넌트까지 렌더하는 문제를 작은 atom과 파생 atom으로 풀기 | `/topics/jotai/derived-atom` |
| 24.2 | 배열 항목마다 atom 두기 | 항목 하나를 바꿀 때 목록 전체가 렌더되는 문제를 atom을 담은 atom으로 풀기 | `/topics/jotai/atoms-in-atom` |

#### 25. Valtio

객체를 직접 바꾸는 업데이트를 Proxy로 감지하고 스냅샷으로 React와 잇는 방식 — [`/topics/valtio`](src/app/topics/valtio/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 25.1 | useSnapshot: 읽은 속성이 바뀔 때만 렌더하기 | proxy를 렌더에서 직접 읽으면 화면이 멈추는 문제와 스냅샷이 읽은 속성을 추적하는 방법 | `/topics/valtio/snapshot` |
| 25.2 | memo 컴포넌트에 스냅샷 넘기기 | 스냅샷 객체를 통째로 넘길 때와 값·id를 넘길 때 목록에서 렌더되는 범위 비교 | `/topics/valtio/snapshot-with-memo` |

#### 26. React Tracked

상태는 다른 도구에 맡기고 렌더만 줄이는 라이브러리의 구조와 쓰임 — [`/topics/react-tracked`](src/app/topics/react-tracked/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 26.1 | Context를 나누지 않고 렌더 줄이기 | useContext를 useTracked로 바꿔 읽은 속성이 바뀔 때만 렌더하기 | `/topics/react-tracked/create-container` |
| 26.2 | 조건에 따라 읽는 값이 달라질 때 | selector로는 늘어나는 조건 분기를 createTrackedSelector로 줄이기 | `/topics/react-tracked/tracked-selector` |

#### 27. Zustand · Jotai · Valtio 비교

상태의 위치와 업데이트 방식으로 세 라이브러리를 고르고, Redux·Recoil·MobX와의 차이 정리 — [`/topics/comparing-state-libraries`](src/app/topics/comparing-state-libraries/page.tsx)

### JavaScript

그룹 목차: [`/notes/js`](src/app/notes/js/page.tsx)

#### 07. 제너레이터

멈췄다가 이어서 실행되는 함수로 지연 계산, 무한 스트림, 파이프라인, 워커 스트리밍, 트램펄린, 백프레셔, 시간 분할 구현하기 — [`/topics/generator`](src/app/topics/generator/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 07.1 | 메모이제이션과 캐싱 전략 | 페이지마다 처음부터 계산하던 소수 목록을 멈춘 자리에서 이어 가는 제너레이터와 접두사 캐시로 바꾸기 | `/topics/generator/memoization` |
| 07.2 | 무한 데이터 스트림 처리 | 1년치 날짜 배열 대신 끝없는 날짜 제너레이터에서 필요한 수업만 꺼내기 | `/topics/generator/infinite-stream` |
| 07.3 | 함수 합성과 파이프라인 | 배열 체이닝 대신 지연 단계를 pipe로 이어 로그 10만 줄에서 첫 에러 10개만 처리하기 | `/topics/generator/pipeline` |
| 07.4 | 웹 워커 연동 | 워커 계산을 yield마다 보내고 메인 스레드에서 비동기 제너레이터로 받아 진행률과 취소 붙이기 | `/topics/generator/web-worker` |
| 07.5 | 트램펄린: 콜 스택 없이 재귀하기 | 재귀 호출을 yield로 바꾸고 반복문이 대신 실행해 스택 오버플로 없이 깊은 트리 세기 | `/topics/generator/trampoline` |
| 07.6 | 백프레셔 관리 | 생산자가 밀어 넣던 이벤트를 비동기 제너레이터로 소비자가 당길 때만 만들게 하기 | `/topics/generator/backpressure` |
| 07.7 | 시간 분할 (Time Slicing) | 인덱스 작업을 yield로 쪼개 5ms씩 실행하고 브라우저에 양보해 입력 반응 지키기 | `/topics/generator/timeslicing` |

### 웹 플랫폼

그룹 목차: [`/notes/web`](src/app/notes/web/page.tsx)

#### 12. 웹 접근성

키보드와 스크린 리더로 겪는 문제를 접근성 트리로 확인하고 고치며, AI로 검증하고 그 결과를 평가하는 기준까지 정리 — [`/topics/a11y`](src/app/topics/a11y/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 12.1 | 시맨틱 마크업과 접근성 트리 | div와 onClick으로 만든 카드가 키보드와 스크린 리더에서 사라지는 문제를 HTML 요소와 이름으로 고치기 | `/topics/a11y/semantic` |
| 12.2 | 키보드 탐색과 포커스 표시 | 지워진 포커스 테두리와 화면과 다른 Tab 순서를 :focus-visible, DOM 순서, 건너뛰기 링크로 바로잡기 | `/topics/a11y/keyboard-focus` |
| 12.3 | 모달의 포커스 관리 | 열어도 포커스가 뒤에 남는 div 모달을 dialog와 showModal로 바꿔 포커스 이동·가두기·복귀 맞추기 | `/topics/a11y/modal-dialog` |
| 12.4 | ARIA 위젯과 roving tabindex | HTML에 없는 탭 UI를 role·aria-selected·aria-controls와 방향키 이동으로 만들기 | `/topics/a11y/aria-widget` |
| 12.5 | 폼 오류와 동적 알림 | 빨간 테두리로만 알리던 입력 오류를 label·aria-invalid·aria-describedby·aria-live로 스크린 리더가 읽게 하기 | `/topics/a11y/form-feedback` |
| 12.6 | 색 대비와 색에 기대지 않는 표시 | 연한 회색 글자와 색으로만 구분한 상태를 명암비 4.5:1과 글자·모양으로 보완하기 | `/topics/a11y/color` |
| 12.7 | 접근성 테스트 자동화 | getByRole, ARIA 스냅샷, axe-core로 접근성을 테스트에 넣고 자동 검사가 잡지 못하는 것 확인하기 | `/topics/a11y/testing` |
| 12.8 | AI로 접근성 검증하기 | AI 에이전트에 접근성 검사를 맡기는 흐름과, AI가 만든 코드·대체 텍스트·검사 결과를 평가하는 기준 | `/topics/a11y/ai-audit` |
| 12.9 | 네이티브 요소의 한계와 직접 구현할 때 | dialog·select·details·날짜 입력처럼 네이티브 요소가 맡지 않는 일을 채우고, 언제 직접 만들어야 하는지 구분하기 | `/topics/a11y/dialog-limits` |

### 프론트엔드 엔지니어링

그룹 목차: [`/notes/engineering`](src/app/notes/engineering/page.tsx)

#### 13. 프론트엔드 테스트

단위·통합·E2E·시각적 회귀 테스트의 범위를 정하고, 테스트를 AI 에이전트의 하네스로 쓰는 법과 AI가 짠 테스트를 검증하는 법까지 정리 — [`/topics/frontend-testing`](src/app/topics/frontend-testing/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 13.1 | 단위 테스트와 리팩터링 내성 | 구현 세부를 검사하는 테스트가 리팩터링에는 깨지고 버그는 통과시키는 문제를 동작 기준 테스트로 바꾸기 | `/topics/frontend-testing/unit` |
| 13.2 | 통합 테스트와 MSW | 훅을 통째로 모킹한 테스트가 놓치는 데이터 처리 버그를 서버 응답만 Mock으로 바꾸는 테스트로 잡고, 테스트 사이의 캐시를 격리하기 | `/topics/frontend-testing/integration-msw` |
| 13.3 | Mock 데이터와 실서버 응답의 정합성 | 서버 응답이 바뀌어도 테스트가 통과하는 문제를 응답 타입 지정, OpenAPI 생성, 실서버 응답 검증으로 단계별로 잡기 | `/topics/frontend-testing/mock-contract` |
| 13.4 | E2E 테스트: 핵심 사용자 흐름과 flaky 테스트 | 고정 대기 때문에 가끔 실패하는 E2E를 web-first 단언으로 고치고, 시나리오 범위와 서버 쪽 준비(데이터·로그인·외부 장벽) 정하기 | `/topics/frontend-testing/e2e` |
| 13.5 | 시각적 회귀 테스트와 ARIA 스냅샷 | 픽셀 비교, ARIA 스냅샷, 동작 단언이 각각 어떤 변경을 잡는지 비교하고 렌더링 차이로 생기는 가짜 실패 다루기 | `/topics/frontend-testing/visual-regression` |
| 13.6 | AI 하네스: 에이전트의 결과물을 테스트와 CI로 검사하기 | 프롬프트 규칙만으로는 막지 못하는 AI의 결과물을 hook, 테스트 잠금, CI, 브라우저 검증으로 걸러 내는 하네스 설계 | `/topics/frontend-testing/ai-harness` |
| 13.7 | AI가 작성한 테스트 검증하기 | 커버리지 100%인 AI 테스트가 버그를 놓치는 것을 뮤테이션 테스트로 확인하고, 테스트의 유효성을 검증하는 다섯 가지 장치 정리 | `/topics/frontend-testing/ai-test-verification` |
| 13.8 | AI와 TDD: 누가 테스트를 먼저 쓰는가 | 에이전트에게 TDD 절차를 시키는 관점과 사람이 쓴 테스트를 목표로 주는 관점을 국내외 글과 실험으로 비교하고, 프론트엔드에서 테스트를 먼저 쓸 대상 정하기 | `/topics/frontend-testing/ai-tdd` |

#### 14. AI 시대의 프론트엔드 아키텍처

올리브영 발표를 바탕으로, AI에게 반복해서 설명하던 설계 기준을 문서·코드·검사에 남기고 그 검사까지 평가하는 방법 정리 — [`/topics/ai-architecture`](src/app/topics/ai-architecture/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 14.1 | AI가 설계 기준을 찾게 하기: 문서, 생성 코드, 정책 훅 | 생성된 훅과 정책을 담은 훅의 재시도 차이를 확인하고, 문서·생성기·감싼 훅에 나눠 담을 내용 정하기 | `/topics/ai-architecture/discoverable` |
| 14.2 | 설계 기준을 검사로 지키기: 린트 메시지, 테스트, 필수 CI | AI가 예전에 정한 동작을 지우는 문제를 테스트로 잡고, 린트 메시지에 고치는 방법을 담아 PR에서 반드시 실행하기 | `/topics/ai-architecture/guardrails` |
| 14.3 | 검사와 리뷰를 평가하기: 누락과 과차단 함께 보기 | 본문을 비워도 통과하는 테스트와 관계없는 편집을 막는 훅을 찾고, 판정만 기록해 비교한 뒤 강제하기 | `/topics/ai-architecture/evaluation` |

#### 15. 서비스와 역할이 넓어질 때의 프론트엔드

올리브영·네이버·토스 개발자의 패널 토론을 바탕으로, 공통 컴포넌트가 부채가 되는 상황과 낯선 도메인을 익히는 방법, AI 이후 개발자의 역할 정리 — [`/topics/expanding-scope`](src/app/topics/expanding-scope/page.tsx)

#### 16. PR 리뷰 에이전트 아키텍처

강의를 바탕으로, 심각도와 출력 형식, 관점별 병렬 리뷰, 자동 트리거와 머지 게이트, 오탐 관리까지 PR 리뷰 에이전트를 직접 만드는 구조 정리 — [`/topics/pr-review-agent`](src/app/topics/pr-review-agent/page.tsx)

| 번호 | 글 | 내용 | 경로 |
| --- | --- | --- | --- |
| 16.1 | 리뷰 결과의 형식 정하기: 심각도 4단계와 인라인·요약 코멘트 | 같은 지적이 실행마다 다른 등급을 받아 게이트가 흔들리는 문제를 등급별 예시와 고정된 코멘트 형식으로 잡기 | `/topics/pr-review-agent/severity-format` |
| 16.2 | 관점별 서브에이전트 병렬 리뷰: 취합과 검증 단계 | 한 에이전트가 모든 관점을 보던 리뷰를 관점별 서브에이전트로 나누고, 중복 제거·등급 재조정·검증 단계로 PR 요약 만들기 | `/topics/pr-review-agent/parallel-review` |
| 16.3 | 자동 트리거와 머지 게이트: pre-commit, GitHub Actions, auto-merge | 손으로 실행하던 리뷰를 커밋과 PR 시점에 자동으로 돌리고, 가장 높은 심각도로 사람 리뷰·자동 승인·자동 머지 나누기 | `/topics/pr-review-agent/trigger-gate` |
| 16.4 | 오탐 줄이기: 의도한 설계를 룰 한 줄로 알려 주기 | 의도한 멱등성 처리를 버그로 지적하는 리뷰를 룰 한 줄로 고치고, 반복되는 오탐만 남겨 룰셋을 작게 유지하기 | `/topics/pr-review-agent/false-positive` |

## 실행

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

렌더링 방식(05) 주제처럼 프리렌더·캐시 동작을 확인해야 하는 글은 프로덕션 서버에서 본다. 개발 모드는 모든 페이지를 요청마다 새로 렌더링한다.

```bash
pnpm build && pnpm start
```

## 구조

```
src/
├── app/
│   ├── page.tsx        # 목차
│   ├── topics/<slug>/  # 주제별 글 (개요 + 하위 글)
│   └── demo/<slug>/    # 라우트 자체가 예제인 데모 (글에서 iframe으로 띄운다)
├── components/         # 사이드바 (sidebar/), 글 구성 요소 (post.tsx), 용어 툴팁 (term.tsx)
└── lib/topics.ts       # 학습 주제 레지스트리
```

글 구성 방식과 주제 추가 순서는 [`CLAUDE.md`](CLAUDE.md)에 정리되어 있다.
