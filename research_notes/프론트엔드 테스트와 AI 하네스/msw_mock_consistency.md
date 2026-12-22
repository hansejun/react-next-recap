# MSW 활용 패턴과 목(mock)–실서버 정합성 관리

> 조사일: 2026-12-21. 국내 출처를 먼저 찾고 해외 출처로 보강했다. 토스, 당근, 쏘카, 컬리, 뱅크샐러드, 라인의 MSW·목 정합성 사례는 검색으로 찾지 못했다(Gaps 참고). 직접 본문을 확인한 국내 기업 사례는 우아한형제들(2025), 노머스(2025), 화해(2022)다.

## 1. MSW는 어떤 맥락에서 어떻게 쓰이는가 (로컬 개발, Node 테스트, Storybook, E2E, MSW 2.x)

### Takeaway
MSW는 네트워크 계층에서 요청을 가로채므로, 핸들러 하나를 로컬 개발(브라우저 Service Worker), 테스트(Node `setupServer`), Storybook에서 함께 쓸 수 있다. 공식 권장 구조는 "happy path 기본 핸들러 + 테스트마다 `server.use()`로 덮어쓰기 + `afterEach`에서 `resetHandlers()`"다. 국내 실무 글에서는 이 구조에 더해 React Query 캐시 초기화와 Node 버전 같은 환경 문제가 반복해서 나온다.

### Cited Findings
- **공식 구조 권장**: `handlers.js`에는 성공 상태(happy path)만 둔다("describe the successful states (happy paths) of your network"). 에러 UI처럼 다른 결과가 필요한 테스트는 `handlers.js`를 고치지 않고 `server.use()`로 런타임에 덮어쓰며, `afterEach`에서 `server.resetHandlers()`를 불러 덮어쓴 핸들러가 다음 테스트로 새지 않게 한다. 규모가 커지면 `user.js`, `checkout.js`처럼 도메인별로 파일을 나누고 `index.js`에서 합친다("grouping them by domain"). 반복 로직은 `withAuth(...)` 같은 고차 리졸버로 뺀다 — [MSW Docs: Structuring handlers](https://mswjs.io/docs/best-practices/structuring-handlers)
- MSW 공식 best practices에는 Structuring handlers, Network behavior overrides, Avoid request assertions, Custom request predicate, Dynamic mock scenarios, Managing the worker, Using with TypeScript 페이지가 있다 — [MSW Docs: TypeScript](https://mswjs.io/docs/best-practices/typescript)
- **타입 지정**: `http.get<Params, RequestBodyType, ResponseBodyType>` 제네릭으로 path params, `request.json()`의 반환 타입, `HttpResponse.json()` 응답 본문 타입을 좁힐 수 있다. GraphQL 핸들러는 `<Query, Variables>`를 받고, 공식 문서는 GraphQL Code Generator로 만든 타입을 쓰라고 권한다. 같은 페이지에 OpenAPI 연동 이야기는 없다 — [MSW Docs: TypeScript](https://mswjs.io/docs/best-practices/typescript)
- **MSW 2.0 변경**: `res(ctx...)` 대신 Fetch API 표준 `HttpResponse`를 쓰고, `rest` 대신 `http`를 쓴다. 마이그레이션 가이드가 따로 있다 — [Introducing MSW 2.0](https://mswjs.io/blog/introducing-msw-2.0), [Migration 1.x→2.x](https://mswjs.io/docs/migrations/1.x-to-2.x)
- **공통 설정 패턴**(커뮤니티 자료): `beforeAll`에서 `server.listen({ onUnhandledRequest: 'error' })`를 불러 핸들러가 없는 요청을 테스트 실패로 만들고, `afterEach`에서 `resetHandlers`, `afterAll`에서 `close`를 부른다. 401/500/빈 상태는 개별 테스트에서 `server.use`로 덮어쓰고, 네트워크 자체의 실패는 500과 구분해 `HttpResponse.error()`로 흉내 낸다. `{ once: true }`로 한 번만 쓰고 소진되는 핸들러도 만들 수 있다 — [qaskills MSW SKILL.md](https://raw.githubusercontent.com/PramodDutta/qaskills/main/seed-skills/msw-mocking/SKILL.md), [GitHub discussion #1589](https://github.com/mswjs/msw/discussions/1589) (2차 자료이므로 공식 문서와 대조할 것)
- **노머스(구 원더월) 프론트엔드 팀, 2025-03-24**: 권한에 따라 UI와 API 호출이 달라지는 제품에서 멈춰 있던(skip된) 테스트를 MSW로 되살렸다. 구현이 아니라 컴포넌트 동작을 테스트하고("컴포넌트 자체를 테스트하는 것은 컴포넌트의 구현 방식이 바뀌어도 테스트가 동일하게 작동하도록 보장해 줍니다"), 응답은 테스트마다 `server.use()`로 덮어쓴다. 목 데이터는 중앙 폴더가 아니라 컴포넌트 옆에 두고, `mocks` 폴더에는 node·browser 설정 파일만 둔다. 겪은 문제는 다음과 같다. ① CI의 Node 16에서 `BroadcastChannel is not defined`가 나서 Node 18로 올렸다(대안은 `jest-fixed-jsdom`). ② `server.use()`로 덮어써도 React Query에 남은 이전 데이터가 쓰여, 테스트 설정에서 쿼리 캐시를 비웠다. ③ `mockServiceWorker.js`는 프로덕션 빌드에서 빼야 한다 — [Knowmerce Tech: MSW를 활용한 API 모킹과 테스트코드](https://tech.knowmerce.com/articles/msw/)
- **화해, 2022-09-14**: 스프린트 안에서 FE와 API를 동시에 개발하므로 API가 나오기 전에 FE 작업이 시작된다. 목을 두는 위치로 세 가지를 비교했다. 비즈니스 로직에 하드코딩하면 나중에 지워야 하고 실제 흐름과 모양이 다르다. 별도 목 서버는 로컬 서버를 운영하는 비용이 든다. 결국 MSW를 택했고 도입에 약 30분이 걸렸다. "실제 API 개발이 완료되면, MSW에서 핸들러만 제거하면 교체가 끝납니다." 정합성 관리는 다루지 않는다 — [화해 블로그: Mocking으로 프론트엔드 DX를 높여보자](https://blog.hwahae.co.kr/all/tech/10195)
- 개인 블로그들은 모킹을 독립된 레이어로 두면 같은 로직을 개발, 통합 테스트, E2E, Storybook에서 재사용할 수 있다고 정리한다. 명세를 기준으로 목을 만들어 두면 백엔드가 완성된 뒤 base URL만 바꾸면 된다고도 한다 — [velog @gygy](https://velog.io/@gygy/msw), [velog @ctdlog](https://velog.io/@ctdlog/API-Mocking-with-MSW)
- 국내 기업 블로그 중 MSW 글이 있는 곳: 카카오 기술블로그 "Mocking으로 생산성까지 챙기는 FE 개발"(2021-09-29, 본문은 가져오지 못함), 식스샵(GraphQL + Next.js 스택, Medium 403으로 본문 확인 불가), 올리브영 — [tech.kakao.com/2021/09/29/mocking-fe](https://tech.kakao.com/2021/09/29/mocking-fe/), [식스샵 Medium](https://medium.com/sixshop/%EB%AA%A8%ED%82%B9-%EC%96%B4%EB%96%BB%EA%B2%8C-%ED%95%98%EC%8B%9C%EB%82%98%EC%9A%94-feat-msw-77f530684fda)

### Inferences
- 국내 글에서 실제로 막히는 지점은 MSW API보다 테스트 격리 쪽이다(React Query 캐시 공유, jsdom 환경의 fetch·BroadcastChannel). 강연 자료에서는 "핸들러 리셋 + QueryClient를 테스트마다 새로 만들기"를 한 묶음으로 설명하는 것이 좋다.
- `onUnhandledRequest: 'error'`는 AI 하네스 관점에서도 의미가 있다. AI가 쓴 코드가 목에 없는 엔드포인트를 부르면 바로 실패하므로, 테스트가 "우연히 통과"하는 경로를 막는다.
- MSW 공식 문서의 "Avoid request assertions"는 "요청이 이렇게 갔는지" 대신 "화면 결과"를 검증하라는 뜻으로 읽힌다. 다만 이번에 본문을 확인하지 못했으므로 인용할 때는 원문을 확인해야 한다.

### Gaps
- MSW 공식 "Network behavior overrides", "Avoid request assertions", "Dynamic mock scenarios"의 본문은 직접 확인하지 못했다.
- Playwright E2E에서 MSW를 쓰는 국내 사례(`@msw/playwright` 등)와 Next.js App Router 서버 컴포넌트 fetch를 MSW로 모킹하는 최신 방법(서버 쪽 `setupServer`·instrumentation)의 1차 자료는 확보하지 못했다. 참고로 "[Next.js 13] MSW 도입 실패기"([velog](https://velog.io/@shinhw371/Nextjs-13-MSW-Failure-Record))라는 글이 있지만 본문은 확인하지 못했다.

## 2. 목 데이터와 실제 서버 스키마의 정합성은 어떻게 관리하는가

### Takeaway
방식은 수준에 따라 대략 4단계로 나뉜다. ① 손으로 쓴 TypeScript 응답 타입을 목에 거는 방식(우아한형제들) ② OpenAPI에서 타입·클라이언트·MSW 핸들러까지 생성하는 방식(orval, openapi-msw, msw-auto-mock, @mswjs/source) ③ 런타임 스키마 검증(zod)과 CI 스펙 diff(oasdiff) ④ 계약 테스트(PactFlow bi-directional, MSW mock을 Pact 계약으로 변환). 국내 공개 사례는 대부분 ①과 ② 사이에 있고, ③과 ④를 쓴 국내 기업 사례는 찾지 못했다.

### Cited Findings
- **우아한형제들 주문웹프론트개발팀, 2025-05-16 (가장 직접적인 국내 사례)**: MSW와 사내 도구 MSG(Mock Service GUI. MSW 내부 클래스를 덮어써 시나리오별 목을 브라우저 UI에서 바꿔 끼운다)로 시나리오마다 JSON 응답을 관리했다. 문제는 "API 스펙 변경에 대응하기 어렵다는 점"이었다. 목 갱신을 빠뜨리면 렌더링 오류가 늦게 발견되어 디버깅이 어려웠고, 비회원·멤버십·만나서 결제·주류 포함 같은 시나리오 JSON이 10개를 넘어 스키마가 바뀔 때마다 전부 손으로 고쳐야 했다. 해결은 다음과 같다. ① JSON을 `.ts`로 바꾸고 `as ServerResponse<FetchOrdersheetResponse>`로 앱의 응답 모델 타입에 묶었다. ② base 파일 하나에 공통 응답을 두고, 시나리오 파일은 immer `produce`로 차이만 덮어쓰게 했다. 예를 들어 `orderNumber`가 `orderNo`로 바뀌면 base 파일 하나만 고치면 된다. ③ MSG의 `.presets()`로 "200 - 주문서 조회 성공" 같은 이름 붙은 시나리오를 만든다. 성과로 API 변경이 타입 에러로 드러나 "흰 화면 디버깅 시간"이 줄었다. 한계도 밝혔다. `as`는 필드가 있는지만 보고 enum·union 값까지는 검사하지 않는다. OpenAPI나 코드 생성은 쓰지 않아 앱 모델 타입을 손으로 맞춰야 하고, 큰 스펙 변경은 여전히 손으로 고친다 — [우아한형제들 기술블로그: 타입 안전한 API 모킹으로 프론트엔드 생산성 높이기](https://techblog.woowahan.com/22127/)
- **Orval (OpenAPI → React Query 훅 + MSW 핸들러 + faker 목)**: `orval.config.js`에 `mock: true`를 켜면 `getGetTodosResponseMock`(faker로 무작위 데이터 생성), `getGetTodosMockHandler`(`"*/todos"`를 가로챔, 고정값이나 함수로 덮어쓰기 가능), `getTodoAPIMock`(전체 핸들러 배열)가 생성된다. Vitest 설정에서 `setupServer(...getTodoAPIMock())`로 등록하고, 테스트마다 `server.use(getGetTodosMockHandler([...]))`로 값을 고정한다. Orval v8.0.3, 2026-02-11 글이다. 기본값이 무작위이므로 특정 값을 검증하려면 반드시 덮어써야 하고, 생성된 필드가 optional이라 `undefined`가 섞일 수 있다 — [Junhyunny: Orval MSW 핸들러 생성과 React Query 테스트](https://junhyunny.github.io/react/react-query/msw/orval/using-mock-service-worker-with-orval)
- 국내 Orval 도입기: "FE 중심에다가 React Query 훅, MSW까지 자동으로 만들어주는 도구"라서 선택했고, "스펙 변경에도 generate 한 번으로 대응"할 수 있었다. 전제 조건으로 "백엔드에서 정확한 OpenAPI 스펙을 제공해야 합니다"를 들었다 — [velog @salmonco: Swagger로 React Query 훅 자동 생성하기](https://velog.io/@salmonco/swagger2interface). 다른 도입기는 장점으로 프로덕션 사용 사례와 기존 OAS 방식을 유지할 수 있다는 점을, 단점으로 학습 비용, 의존성, 커스터마이징 제약을 들었다 — [velog @eunung: OpenAPI 기반 API Client Generator 도입기](https://velog.io/@eunung/OpenAPI-기반-API-Client-Generator-도입기). OpenAPI 명세와 프론트엔드 구조의 경계를 다룬 글도 있다 — [velog @rachel28](https://velog.io/@rachel28/openapi-codegen)
- **openapi-msw**: openapi-typescript가 만든 `paths` 타입을 `createOpenApiHttp<paths>()`에 넘기면 타입이 붙은 `http`가 나온다. 스펙에 없는 경로는 TS 에러가 되고(의도적인 예외는 `http.untyped`), 응답 helper는 status code와 content type별로 본문 타입을 좁힌다. 결과는 일반 MSW `HttpHandler`다 — [npm: openapi-msw](https://npmjs.com/package/openapi-msw)
- **@mswjs/source (MSW 공식 생태계)**: "Generate MSW request handlers from HAR files, OpenAPI documents, and other sources." HAR 파일, 즉 실제 트래픽을 녹화한 것에서도 핸들러를 만들 수 있다. 저장소 기준 별 222개, 릴리스는 표시되지 않았다 — [GitHub mswjs/source](https://github.com/mswjs/source)
- 이 밖에 OpenAPI 기반 도구로 msw-auto-mock, openapi-to-msw, workleap의 experimental openapiMSWPlugin이 있다 — [npm msw-auto-mock](https://www.npmjs.com/package/msw-auto-mock), [workleap openapi-typescript MSW](https://workleap.github.io/wl-openapi-typescript/msw)
- **토스**: 서비스별 Swagger 주소를 모으는 중앙 Swagger 관리 서버(SwaggerCenter)를 운영하고, 이를 사내 MCP 서버로 AI가 API 명세를 조회해 연동 코드를 만드는 데 쓴다. 모킹 글은 아니지만, Swagger를 단일 출처로 삼는 조직 사례이자 AI 하네스와 이어지는 사례다 — [toss.tech: API 연동 자동화를 위한 여정, 토스는 왜 사내 MCP 서버를 개발하였는가?](https://toss.tech/article/internal-mcp-server)
- **계약 테스트(PactFlow Bi-Directional + MSW)**: 소비자(FE) 테스트는 MSW 목을 상대로 돌고, `@pactflow/pact-msw-adapter`가 그 목을 Pact 소비자 계약 파일로 바꿔 PactFlow에 올린다. 공급자(BE)는 OpenAPI 명세와 그 명세를 검증한 테스트 결과를 공급자 계약으로 낸다. PactFlow는 두 계약을 정적으로 비교하고, 배포 전 `can-i-deploy`가 통과할 때만 배포한다. 전통적인 CDC와 달리 공급자 코드베이스에서 재검증할 필요가 없다 — [GitHub pactflow/example-consumer-msw](https://github.com/pactflow/example-consumer-msw). 역방향으로 Pact 파일에서 MSW 목을 생성하는 커뮤니티 패키지(msw-pact)도 있다 — [npm @ijuani/msw-pact](https://www.npmjs.org/package/@ijuani/msw-pact)
- **런타임 검증과 CI 게이트**: 응답을 받은 직후 zod 스키마로 검증하고 그 스키마에서 TS 타입을 추론하는 패턴, openapi-zod-client로 zod 스키마 자체를 생성하는 패턴, oasdiff·openapi-diff로 스펙 버전을 비교해 breaking change가 있으면 PR을 막는 패턴이 소개된다(벤더·2차 자료) — [Apidog: CI에서 OpenAPI 스펙 비교](https://apidog.com/kr/blog/openapi-diff), [Leapcell: API부터 UI까지 스키마 검증](https://kr.leapcell.io/blog/api-buteo-ui-kaji-seukima-geomjeung-euro-taib-anjeonseong-bojanghagi), [Evil Martians: OpenAPI-driven React](https://evilmartians.com/chronicles/lifes-too-short-to-hand-write-api-types-openapi-driven-react)
- zod와 시각 회귀 도구 Argos로 API 안정성을 강제하는 예도 있다 — [DEV: Enforce API stability with Zod and Argos](https://dev.to/jsfez/enforce-api-stability-with-zod-and-argos-5de6)

### Inferences
- 정합성 관리는 다음 순서로 성숙도를 설명하면 이해하기 쉽다.
  - Lv0: 하드코딩 JSON
  - Lv1: 손으로 쓴 타입을 목에 거는 방식(우아한형제들의 `as` + base·scenario 구조)
  - Lv2: OpenAPI에서 타입과 핸들러를 생성하는 방식(orval·openapi-msw)
  - Lv3: 런타임 zod 검증과 CI 스펙 diff
  - Lv4: 계약 테스트(Pact/PactFlow)
- 어느 단계든 "스펙과 실제 서버 구현이 일치한다"는 전제가 남는다. Lv2까지는 목과 스펙만 맞출 뿐 스펙과 서버가 어긋나는 것은 잡지 못한다. 이 틈을 메우는 것이 공급자 측 검증(Pact의 provider contract, 또는 실서버를 상대로 하는 소수의 E2E·스모크 테스트)이다.
- 생성된 faker 목은 무작위이므로, 테스트에서는 의미 있는 값을 고정하는 팩토리나 빌더(덮어쓰기 인자)가 필요하다. 우아한형제들의 "base + immer 덮어쓰기"는 사실상 test data builder 패턴이다.
- AI 하네스로 이어 보면, 스펙(OpenAPI)이 단일 출처일 때 AI가 만든 목과 테스트가 "실제와 다른 가짜 세계"를 만드는 위험이 줄어든다. 토스의 SwaggerCenter + MCP 사례처럼 AI에게 명세 조회 도구를 주면 목과 연동 코드가 같은 출처에서 나온다.

### Gaps
- 토스, 당근, 카카오(본문 확인 불가), 라인, 컬리, 쏘카, 뱅크샐러드가 MSW 목과 실서버 정합성을 어떻게 관리하는지 다룬 1차 자료를 찾지 못했다. 이 회사들을 "이렇게 한다"고 쓰면 안 된다.
- 국내에서 Pact 같은 계약 테스트를 실무에 도입한 공개 사례를 찾지 못했다.
- @mswjs/source의 `fromOpenApi`·`fromTraffic` API 세부와 안정성 수준은 공식 문서 페이지(404)를 확인하지 못했다.
- Kubb, GraphQL codegen 기반 목 생성을 국내에서 쓴 사례는 조사하지 못했다.

## 3. 목이 실제와 어긋나 생긴 문제와 FE–BE 협업 프로세스

### Takeaway
목과 실서버가 어긋나는 현상(contract/mock drift)의 핵심은 "테스트는 통과하는데 실제로는 깨진다"는 것이다. 공개된 국내 사례 중 가장 구체적인 것은 우아한형제들의 "목 갱신 누락 → 늦게 발견된 렌더링 오류(흰 화면)"다. 협업 쪽에서는 "예상 명세(스펙)를 먼저 합의하고 그 명세로 목을 만든 뒤 실제 API가 나오면 교체하는" API spec-first 흐름이 공통적으로 나온다.

### Cited Findings
- 우아한형제들: 목 갱신을 빠뜨리면 렌더링 오류가 늦게 발견되어 디버깅하기 어려웠다. 타입으로 묶은 뒤 "흰 화면 디버깅 시간"이 줄었다 — [techblog.woowahan.com/22127](https://techblog.woowahan.com/22127/)
- contract drift의 정의: 실제 API의 동작이나 구조가 바뀌었는데 목, 테스트, 소비 앱이 옛 계약을 계속 전제하는 현상이다. 필드 삭제와 타입 변경이 대표적이다 — [Peerlist: The hidden problem with API mocks: contract drift](https://peerlist.io/sanjayselvaraj/articles/the-hidden-problem-with-api-mocks-contract-drift)
- 예시: 스텁은 `{"id": 7}`, 실제 응답은 `{"id": "7"}`. 이런 타입 차이는 테스트 통과 여부로는 드러나지 않고, 녹화한 실제 응답과 비교하는 drift detection으로 잡는다 — [MockServer: Mock Drift Detection](https://mock-server.com/mock_server/drift_detection.html)
- 목을 쓰면 실제 HTTP 계층이 아니라 목과의 상호작용을 테스트하게 되어 클라이언트 변경을 놓칠 수 있다 — [DEV: Your API tests are lying to you: the schema drift problem](https://dev.to/qa-leaders/your-api-tests-are-lying-to-you-the-schema-drift-problem-nobody-talks-about-4h86), [DEV: When your mocks lie, contract testing with TWD](https://dev.to/kevinccbsg/when-your-mocks-lie-contract-testing-with-twd-2e58)
- 주의: "Stripe $2M 버그", "버그의 37%" 같은 수치를 내세운 글(open-interview.github.io 등)은 출처를 확인할 수 없어 인용하지 않았다 — [open-interview 게시물(신뢰 불가)](https://open-interview.github.io/posts/q-236/the-2m-bug-how-stripes-frontend-teams-broke-production-and-fixed-it-forever/)
- 협업 흐름: "백엔드 개발이 완료되지 않아도 미리 작성된 예상 명세를 토대로 mock API를 만들어두면 나중에 base url만 바꿔주면 된다." 목 API는 실제 API와 request method, url, request parameter, response data가 같아야 한다 — [velog @ctdlog](https://velog.io/@ctdlog/API-Mocking-with-MSW), [aeeazip.tistory.com/55](https://aeeazip.tistory.com/55)
- 화해: 스프린트 안에서 FE·API를 병행하는 3단계(명세 이전, 명세 수령, API 완성)마다 목을 바꾸고 지우는 비용이 들었고, 목 코드가 main에 남는 일도 있었다 — [blog.hwahae.co.kr/all/tech/10195](https://blog.hwahae.co.kr/all/tech/10195)
- 토스: 중앙 Swagger 관리 서버(SwaggerCenter)로 서비스별 명세를 한곳에서 조회한다 — [toss.tech/article/internal-mcp-server](https://toss.tech/article/internal-mcp-server)

### Inferences
- 실무 문답에서 "MSW의 정합성은 어떻게 관리했나요?"에 대한 현실적인 모범 답안은 다음과 같다.
  - (a) 백엔드 OpenAPI를 단일 출처로 정한다.
  - (b) 타입과 핸들러를 생성해 스펙 변경이 컴파일 에러로 드러나게 한다.
  - (c) 테스트용 값은 팩토리나 덮어쓰기로 고정한다.
  - (d) CI에서 스펙 diff를 돌리고 생성물을 다시 만들어 diff를 확인한다.
  - (e) 그래도 남는 "스펙 ≠ 실서버" 차이는 스테이징 실서버를 상대로 하는 소수의 E2E·스모크 테스트, 또는 계약 테스트로 메운다.
- 목 갱신 누락을 막는 장치는 사람의 성실함이 아니라 컴파일러와 CI여야 한다는 점이 우아한형제들 사례의 교훈이다.

### Gaps
- 국내 기업이 공개한 "목과 실서버 불일치로 인한 장애" 회고(포스트모템)는 찾지 못했다.
- FEConf, SLASH, 우아콘, if(kakao)에서 MSW 정합성을 주제로 한 발표는 검색으로 확인하지 못했다.

## 4. 대안·보완 수단 (Playwright route, 목 서버, Storybook addon, 테스트 데이터 빌더)

### Takeaway
MSW 말고도 E2E에서는 Playwright `page.route` 모킹, 별도 목 서버(Prism, json-server, MockServer), Storybook MSW addon, 사내 GUI 도구(우아한형제들 MSG)가 쓰인다. 어느 쪽이든 "목을 어디서 만들고 스펙과 어떻게 묶는가"라는 같은 문제를 안고 있다.

### Cited Findings
- 화해는 별도 목 API 서버를 쓰면 앱 코드는 깨끗하지만 로컬 서버를 만들고 운영하는 비용이 크다고 판단해 MSW를 택했다 — [blog.hwahae.co.kr/all/tech/10195](https://blog.hwahae.co.kr/all/tech/10195)
- 우아한형제들 MSG: MSW를 확장해 브라우저 UI에서 시나리오 프리셋을 바로 바꿔 끼운다. QA나 기획 확인에도 쓸 수 있는 GUI형 목 관리 도구다 — [techblog.woowahan.com/22127](https://techblog.woowahan.com/22127/)
- MockServer는 녹화한 실제 응답과 스텁을 비교해 drift를 감지하는 기능을 제공한다 — [mock-server.com drift detection](https://mock-server.com/mock_server/drift_detection.html)
- MSW 목과 호스팅형 목 API의 선택 기준을 비교한 글이 있다 — [DEV: MSW vs Hosted Mock APIs](https://dev.to/sanjayselvaraj/msw-vs-hosted-mock-apis-when-to-use-each-3d7)

### Inferences
- E2E는 둘로 나눠 설계하는 것이 일반적이다. ① 목을 쓰는 E2E(Playwright route 또는 MSW)는 FE 시나리오를 결정적으로 검증한다. ② 실서버(스테이징)를 쓰는 소수의 스모크 E2E는 계약을 실제로 확인한다. "E2E를 하려면 서버 수정이 필요하다"는 문제는 보통 ①로 우회하고, ②는 테스트 계정, 시드 데이터, 리셋 API를 BE와 합의해 최소한으로 둔다(국내 1차 출처는 확보하지 못한 추론).

### Gaps
- Playwright `route`·HAR 재생(`routeFromHAR`)이나 Prism을 쓴 국내 기업 사례는 이번 조사 범위에서 찾지 못했다(호출 횟수 제한).
- Storybook MSW addon(msw-storybook-addon)을 쓴 국내 사례의 1차 자료를 확보하지 못했다.
