# 프론트엔드 단위 테스트·통합 테스트의 범위와 실무 (2023–2026, 국내 사례 중심)

조사일: 2026-12-21. 웹 검색과 원문 확인을 거친 내용만 적었다. 원문을 열지 못한 글은 Gaps에 따로 적었다.

## Q1. 단위 테스트는 어디까지 쓰나? 무엇을 검증할 수 있고 무엇은 못 하나?

### Takeaway
국내 팀들은 대체로 **입력과 출력이 분명한 순수 함수와 도메인 계산 로직**, 그리고 **명세에 조건이 정해져 있는 분기**를 단위 테스트 대상으로 삼는다. 복잡한 로직은 컴포넌트에서 함수로 떼어 내 단위 테스트한다. 구현 세부사항(내부 상태, 파일 경로, className)을 검증하는 테스트는 리팩터링할 때 "거짓 실패"를 만든다는 이유로 피한다. 런타임 에러, 실제 서버 연동, 브라우저 고유 동작, async 서버 컴포넌트는 단위 테스트로 잡기 어렵다는 점이 반복해서 언급된다.

### Cited Findings
- **카카오스타일(2023-08-04, Martin 유덕남)**: 유닛 테스트 대상은 "우편번호·전화번호 검증, 배송지 지역 판별처럼 입력과 출력이 명확한 순수 함수"다. 복잡한 로직은 컴포넌트에서 분리하라고 권한다. "프론트엔드의 테스트는 대부분 통합 테스트로 간주될 수 있습니다." "구현 세부사항에 대한 테스트 ... 은 요구사항 검증에 중요한 내용이 아닙니다." — [카카오스타일 기술블로그: 프론트엔드 테스트 자동화 전략 3. 구현하기](https://devblog.kakaostyle.com/ko/2023-08-04-3-frontend-testing-3-implement/)
- **우아한형제들(2024-05-29, 코어웹프론트개발팀 배민근) 단위 테스트 실전 편**의 선정 기준은 세 가지다.
  - 명세 기반: "조건이 명확한 명세가 존재한다는 것은 모두 테스트 케이스화해야 하는 정책이라는 이야기입니다."
  - 조건에 따라 UI가 보이거나 로직이 실행되는 코드
  - 가성비: 효용(개발 편의, 장애 위험도, 안정성, 유지보수성)이 작성 비용보다 커야 한다. 자주 바뀌는 메인 비즈니스 로직이면 테스트가 길고 복잡해도 쓴다.
  — [우아한형제들: 코드와 함께 살펴보는 프론트엔드 단위 테스트 Part 2](https://techblog.woowahan.com/17721/)
- 같은 글에서 단위 테스트로 검증한 예시는 다음과 같다. 초기 렌더 문구와 클릭 후 상태 변화, MSW 응답에 따른 성공·실패 분기, 실패 시 `location.replace` 호출 여부, 입력 길이 제한(8자), 조건부 노출, 콜백 호출 여부와 인자, `vi.useFakeTimers()`를 쓴 타이머 동작. 이 글은 컴포넌트와 훅 수준 테스트도 "단위"로 부른다. 회사마다 "단위"의 경계가 다르다는 근거가 된다. — [우아한형제들 17721](https://techblog.woowahan.com/17721/)
- 같은 글의 원칙과 주의점은 다음과 같다.
  - 구현과 무관해야 한다: "어떤 식으로 구현하든 테스트 코드를 통과하는 컴포넌트를 구현해야 합니다." `useQuery`의 `isFetching`을 `Suspense`로 바꿔도 테스트는 통과해야 한다고 예를 든다.
  - expect가 없는 테스트는 항상 통과한다: "expect가 있어야만 테스트 코드에서 기대하는 동작에 대한 검증이 발생합니다."
  - 기획서나 정책 없이 코드만 보고 쓰면 테스트 설명이 빈약해진다. AI가 생성한 테스트를 판단할 때도 연결되는 지점이다.
  — [우아한형제들 17721](https://techblog.woowahan.com/17721/)
- **우아한형제들 통합 테스트 글(2024-10-15, 이호빈)**: 세부 케이스와 계산 로직(예: `getAvailablePoint`)은 단위 테스트로 분리하고, 핵심 사용자 동선은 통합 테스트로 검증한다. "중복되는 고수준 테스트는 과감히 제거"하라고 권한다. — [우아한형제들: 프론트엔드 통합 테스트로 더 안전한 웹 서비스 개발하기](https://techblog.woowahan.com/19509/)
- **토스페이먼츠(2024-02-23, 한재엽) "리팩토링 내성"**: 좋은 테스트의 기준을 이렇게 정의한다. "제품 코드를 리팩토링 할 때, 테스트 코드를 변경하지 않고도 가능하며 테스트 코드 실행 결과가 달라지지 않는다." 내성을 떨어뜨리는 원인으로 세 가지를 든다.
  - 테스트 실행 순서에 의존(mock과 session storage 공유로 간헐적 실패)
  - 내부 구현에 의존(`useUserResource` 훅의 **파일 경로를 mock**하면 경로만 바뀌어도 테스트가 깨진다)
  - 외부 의존성에 의존(API 클라이언트를 Context 기반으로 주입해 해결)
  남은 과제로 "**런타임 에러**는 단위·통합 테스트로 잡기 어려워 E2E 도입을 고려"한다고 적었다. — [toss.tech: 달리는 기차의 바퀴 교체하기 2. Restructuring](https://toss.tech/article/restructuring)
- **FEConf 2018 "Front-End 프로젝트의 Test code 작성경험기"(2018-11-03)**: 추상화 수준이 다른 메서드 사이를 테스트하면 "깨지기 쉬운 테스트가 된다"는 문제를 정리했다. 테스트를 쓰면서 함수 이름과 책임 분리가 좋아졌다는 경험도 함께 소개한다. 오래된 자료지만 같은 문제의식이 지금까지 이어진다. — [SlideShare: FEConf 2018](https://www.slideshare.net/ahreumkim393/feconf-2018-frontend-test-code)
- **Next.js 공식 문서(lastUpdated 2026-11-17)**: "Since `async` Server Components are new to the React ecosystem, Vitest currently does not support them. While you can still run unit tests for synchronous Server and Client Components, we recommend using E2E tests for `async` components." 또 "Vitest's jsdom setup does not run the App Router navigation runtime"이라고 적었다. 따라서 `onNavigate`나 `useLinkStatus`는 mock으로 테스트하고, 실제 내비게이션과 pending 상태는 Playwright E2E로 검증하라고 한다. — [Next.js Docs: Vitest](https://nextjs.org/docs/app/guides/testing/vitest)
- **Kent C. Dodds(2021-06-03)**: unit은 "의존성이 없거나 의존성을 mock한 단일 함수·클래스·객체" 테스트다. 지침은 "The more your tests resemble the way your software is used, the more confidence they can give you"이다. — [Kent C. Dodds: The Testing Trophy and Testing Classifications](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications)

### Inferences
- 실무 기준을 정리하면 이렇다.
  - 단위 테스트 1순위: 순수 함수, 도메인 계산, 포매터·검증기, 상태 전이 로직
  - 2순위: 명세상 분기가 있는 커스텀 훅과 컴포넌트
  - 제외: 분기가 없는 표현 컴포넌트, 구현 세부(내부 state, 호출 순서, 파일 경로 mock)
- 단위 테스트가 증명하는 것은 "주어진 입력에 대해 명세대로 계산하거나 분기한다"까지다. 실제 API 스키마와 맞는지, 브라우저 렌더링, 라우팅 런타임, async RSC, 런타임 에러는 증명하지 못한다. 이 부분은 통합·E2E·시각 테스트로 넘긴다.
- "단위"의 경계는 회사마다 다르다. 우아한형제들은 컴포넌트 테스트도 단위로 부르고, 카카오스타일은 대부분을 통합으로 본다. 그래서 글에서는 용어보다 **무엇을 mock하는지**로 설명하는 편이 정확하다. Q2의 Fowler 논의가 근거다.

### Gaps
- 국내 기업이 "표현 컴포넌트는 테스트하지 않는다"고 명시한 1차 자료는 찾지 못했다. 카카오스타일과 우아한형제들 모두 제외 목록을 따로 두지 않았다.
- 토스 모닥불 EP.3(2024-07-10, 박서진·최경철) "프론트엔드 개발에서 테스트 자동화, 꼭 해야 할까?"에 "토스가 쓰는 테스트 vs. 안 쓰는 테스트" 챕터가 있다. 하지만 페이지에 영상 소개와 타임스탬프만 있어 실제 기준은 확인하지 못했다(YouTube ID Y7hQqBS2wK4). — [toss.tech 모닥불 EP.3](https://toss.tech/article/firesidechat_frontend_3)

## Q2. 통합 테스트의 범위는 어떻게 정하나? 무엇을 mock하고 무엇을 실제로 두나?

### Takeaway
국내 사례에서 프론트엔드 통합 테스트는 **페이지·기능 단위로 렌더링하고, 사용자 행동(RTL과 user-event)으로 조작하고, 결과 화면을 검증하는** 형태로 수렴한다. 경계는 대체로 같다. **네트워크(서버 API)만 MSW로 가짜로 두고**, 컴포넌트·훅·Context·React Query 같은 내부 코드는 실제 것을 쓴다. 우편번호 위젯이나 window, router처럼 제어할 수 없는 외부 객체만 별도로 stub한다. 통합 테스트의 목적은 "서버 검증이 아니라 받은 데이터를 처리하는 앱 동작 검증"이다.

### Cited Findings
- **우아한형제들(2024-10-15)**
  - 통합 테스트의 목적은 함수·컴포넌트·훅의 연동, 서버 연동, 유저 인터랙션이다.
  - 실제로 쓰는 것: 대상 컴포넌트, 훅, 전역 Context(`MyContextProviders`), React Query `QueryClient`. 이를 감싼 `customRender` 래퍼를 둔다.
  - 가짜로 두는 것: 서버 응답(MSW). 예시에서는 일부 함수를 `jest.mock`으로 대체하기도 했다.
  - 쿼리는 role·label을 우선하고, 이벤트는 `fireEvent` 대신 `userEvent`를 쓴다.
  - 핵심 문장: "통합 테스트의 주요 목적은 웹 API 서버를 검증하는 것이 아니라, API를 통해 전달된 데이터를 처리하는 애플리케이션의 동작을 검증하는 것입니다."
  - 단점: 범위가 커질수록 mock과 실행 시간이 늘고, 함수 하나의 결함이 많은 테스트를 동시에 깨뜨려 원인 찾기가 어렵다. 전역 상태나 mock 값이 테스트 사이에 남으면 간헐적 실패(flaky)가 생긴다.
  - 결론: "특정 방법론이나 분류에 매몰되기보다는 상황과 목적에 맞는 적절한 수준의 테스트를 작성해보세요."
  — [우아한형제들 19509](https://techblog.woowahan.com/19509/)
- **카카오스타일(2023)**
  - 통합 테스트는 사용자 여정을 "행동, 확인"의 반복으로 쓴다.
  - 서버는 MSW로 대체한다. 파트너센터는 **공통 MSW 목을 한 곳에 모아 공유**하되, 목 로직이 복잡해져 "목 자체를 테스트"하게 되는 상황은 경계한다.
  - MSW에는 호출 검증 기능이 없어 `initMSWSpy`를 직접 만들었다.
  - Context는 Storybook decorator로 넣는다(예: MemoryRouter).
  - 다음 우편번호처럼 제어할 수 없는 외부 UI는 테스트 대상에서 빼고 `jest.fn`이나 `spyOn`으로 대체한다.
  - 통합 테스트를 **Storybook Interaction tests**로 작성했다(`msw-storybook-addon`).
  — [카카오스타일 3편](https://devblog.kakaostyle.com/ko/2023-08-04-3-frontend-testing-3-implement/)
- **토스페이먼츠(2024)**: 파일 경로 mock 대신, 서버 호출 계층을 `APIClient` 인터페이스로 두고 Provider로 **주입한 stub**으로 바꿨다.
  ```tsx
  render(
    <BrandpayClientProvider client={{ addAccount: () => Promise.resolve(응답_스키마_fixture) }}>
      <ARSVerificationPage />
    </BrandpayClientProvider>
  )
  ```
  이어서 버튼을 누른 뒤 완료 페이지로 이동했는지 검증한다. `window`와 Router는 "비용 대비 실익이 작다"고 보고 그냥 mock했다. 남은 문제로 테스트마다 Provider를 겹겹이 감싸야 하는 "Provider Hell"을 든다. MSW(네트워크 계층 가로채기)와 DI(앱 계층 주입)라는 **두 가지 경계 전략**의 대비 사례로 쓸 수 있다. — [toss.tech restructuring](https://toss.tech/article/restructuring)
- **카카오테크캠퍼스 실제 프로젝트 PR #641(GitHub)**: Vitest, RTL, MSW로 단위·통합 테스트 환경을 도입했다. "외부 API만 MSW로 모킹하고 FE 내부 로직과 화면 동작만 검증"하며 E2E는 분리했다. 화면별 **드라이버(페이지 오브젝트 유사)**를 두어 UI가 바뀌어도 테스트 본문은 덜 영향받게 했다. 규모는 단위 218개, 통합 141개다. 검색 결과 요약 기준이며 PR 원문은 확인하지 않았다. — [GitHub PR #641](https://github.com/kakaotechcampus-4/ktc4-kangwon-3/pull/641)
- **카카오엔터테인먼트 FE(2022-08-25, 송기연)** "MSW를 활용하는 Front-End 통합테스트": 국내에서 MSW 통합 테스트를 다룬 초기 글로 자주 인용된다. 본문은 가져오지 못했다. — [tech.kakaoent.com](https://tech.kakaoent.com/front-end/2022/220825-msw-integration-testing/)
- **노머스(Wonderwall)**: 권한별로 다른 API가 호출되는 프로젝트였다. skip 처리된 채 방치된 테스트를 다시 쓰려고 MSW를 도입했다. 검색 요약 기준이다. — [Wonderwall Tech: MSW를 활용한 API 모킹과 테스트코드](https://tech.wonderwall.kr/articles/msw/)
- **Testing Trophy(Kent C. Dodds, 2021)**: 층은 위에서부터 E2E, Integration, Unit, Static이다. "Write tests. Not too many. Mostly integration."은 Guillermo Rauch가 2016년 12월에 처음 한 말이다. 테스트는 ROI 문제이고, 수익은 confidence, 투자는 time이다. 비율 논쟁은 Justin Searls의 말을 빌려 "a distraction"이라고 했다. — [kentcdodds.com](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications)
- **Martin Fowler(2021-06-02)**: 피라미드와 허니콤·트로피 논쟁은 "unit"과 "integration"의 정의가 달라서 생긴 것이라고 본다.
  - **Sociable**(실제 협력 객체를 씀)과 **Solitary**(test double을 씀)로 구분한다.
  - 허니콤과 트로피 진영의 "integration"은 사실상 sociable unit에 가깝다.
  - "dig deeper on what they mean by their words." Searls의 말도 인용한다. "Nearly zero teams write expressive tests that establish clear boundaries, run quickly & reliably."
  — [martinfowler.com: On the Diverse And Fantastical Shapes of Testing](https://martinfowler.com/articles/2021-test-shapes.html)
- **web.dev(한국어판)**: "피라미드 vs. 게? 적절한 테스트 전략 찾기"에서 피라미드, 트로피, 허니콤 같은 형태를 비교한다. 검색 결과로만 확인했다. — [web.dev ta-strategies](https://web.dev/articles/ta-strategies?hl=ko)

### Inferences
- 국내 표준형 통합 테스트는 "페이지·기능 컴포넌트, 실제 Provider와 QueryClient, MSW 네트워크 목, RTL과 user-event, role 쿼리" 조합이다. Kent의 Trophy와 Fowler가 말한 sociable 테스트에 해당한다.
- 경계를 정하는 원칙은 **"우리가 소유한 코드는 실제로, 소유하지 않은 경계(네트워크, 서드파티 위젯, 브라우저 API, 라우터 런타임)는 가짜로"**다.
- MSW 목이 커지면 "목을 테스트하는" 함정이 생긴다(카카오스타일). 목 데이터와 실제 서버 스키마의 정합성 문제(fixture 이름이 "응답_스키마_fixture"인 점)는 MSW 파트로 이어지는 핵심 쟁점이다.

### Gaps
- 무신사 테크 블로그 "리팩토링을 위한 통합 테스트"(medium.com/musinsa-tech)는 403으로 본문을 확인하지 못했다. 검색 결과로는 레거시 리팩터링을 하려고 단위 대신 사용자 관점 통합 테스트를 택한 사례로 보인다. — [Musinsa Tech](https://medium.com/musinsa-tech/%EB%A6%AC%ED%8C%A9%ED%86%A0%EB%A7%81%EC%9D%84-%EC%9C%84%ED%95%9C-%ED%86%B5%ED%95%A9-%ED%85%8C%EC%8A%A4%ED%8A%B8-cd23498918a7)
- 당근, LINE(LY), 컬리, 쏘카, 올리브영, 29CM, 뱅크샐러드의 2024~2026년 프론트엔드 단위·통합 테스트 범위를 다룬 글은 이번 검색에서 찾지 못했다.
- FEConf 2024·2025에서 단위·통합 테스트를 주제로 한 발표 제목은 확인하지 못했다. 테스트 관련으로는 FEConf 2026 토스 발표 "조합이 폭발하는 디자인 시스템, 이걸 눈으로도 테스트하라고요?"(시각 회귀)만 확인했다. — [Speaker Deck](https://speakerdeck.com/giljongyu/johabipogbalhaneundijainsiseutemigeolnuneurodoteseuteuharagoyo)

## Q3. 커버리지 목표: 100%를 노리나? AI로 커버리지를 쫓나?

### Takeaway
이번에 확인한 국내 프론트엔드 기업 글(우아한형제들, 카카오스타일, 토스페이먼츠) 어디에도 **커버리지 목표치가 없다.** 공통 논지는 "커버리지는 테스트되지 않은 곳을 알려 주는 지표일 뿐 목표가 아니다"이다. 100%를 유지한 국내 사례는 토스 **서버** 발표(SLASH 21)다. AI로 테스트를 생성한 국내 사례(우아한형제들, 2025-12, Kotlin 서버)는 메서드 커버리지를 지표로 쓰면서도 "사람의 검증이 반드시 필요하다"고 결론 냈다.

### Cited Findings
- **요즘IT(2024-02-27, 유영모) "개발자여, 테스트 커버리지에 집착 말자"**
  - "커버리지 지표가 목표가 되어버린다면 이미 중요한 것을 놓치고 있는 것이다."
  - 사례: 커버리지가 80%를 조금 넘는 모듈의 담당자가 90%를 공언했다. 중요하지 않은 코드를 테스트해 숫자를 채우려 했지만 목표도 이루지 못했고 프로젝트에도 도움이 되지 않았다.
  - 간단한 코드는 테스트하지 않고 도메인 모델, 알고리즘, 복잡한 코드에 집중하라고 한다. 커버리지는 "리트머스 시험지"로만 쓴다.
  - Fowler 인용: "만약 당신이 코드를 자신 있게 변경할 수 없다면, 당신의 테스트는 충분하지 못하다."
  — [요즘IT 2471](https://yozm.wishket.com/magazine/detail/2471/)
- **Atlassian(한국어 문서)**: istanbul 계열 커버리지 도구는 문장, 분기, 함수, 줄 커버리지를 알려 주지만 **조건(condition) 커버리지는 계산하지 않는다.** 100%로 표시되어도 조건 검증은 빠져 있을 수 있다. 검색 결과 요약 기준이다. — [Atlassian: 코드 커버리지란?](https://www.atlassian.com/ko/continuous-delivery/software-testing/code-coverage)
- **토스 SLASH 21 "테스트 커버리지 100%"**: 스프링과 코틀린 **서버** 애플리케이션에서 커버리지 100%를 1년 6개월 동안 유지한 경험이다. 프론트엔드 사례가 아니다. — [toss.im SLASH 21 세션](https://toss.im/slash-21/sessions/1-6)
- **토스 서버 "가치있는 테스트를 위한 전략과 구현"**: 모든 코드에 테스트를 쓰기보다 존재 가치가 높은 테스트를 골라 부분적으로 쓰는 방향을 택했다. 서버(Kotlin) 글이며 검색 요약 기준이다. 같은 회사 안에서도 팀마다 정책이 다르다는 근거다. — [toss.tech test-strategy-server](https://toss.tech/article/test-strategy-server)
- **우아한형제들(2025-12-04, 강규한) "AI와 함께하는 테스트 자동화: 플러그인 개발기"**: 프론트엔드가 아니라 Kotlin 서버 단위 테스트 사례다.
  - 단위 테스트 100개를 30분 만에 생성했고, 그중 3개는 통합 테스트가 필요해 skip했다.
  - 메서드 커버리지는 67%에서 95%로, 컴파일 성공률은 85%에서 95%로 올랐다.
  - 문제: 추가 생성 때 기존 테스트를 덮어써 **163줄이 30줄로 줄었다.** import 오타, 존재하지 않는 클래스, 잘못된 mock 데이터도 나왔다. 외부 API로 자동 수정을 3번 반복해도 성공률은 65%에 그쳤다.
  - 해결: 컴파일이 보장되는 템플릿을 먼저 만들고 구현만 AI에게 맡기는 2단계 방식으로 바꿨다.
  - 결론: "AI는 '보조 도구'이지 '대체 도구'가 아닙니다. 사람의 검증과 판단이 반드시 필요합니다." 교훈은 "완벽한 자동화는 환상"이다.
  — [우아한형제들 24568](https://techblog.woowahan.com/24568/)
- **Kent C. Dodds**: 목표 커버리지 비율은 제시하지 않는다. 테스트를 ROI(confidence 대비 time)로 본다. — [kentcdodds.com](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications)
- **Storybook Vitest addon**: 스토리에서 커버리지를 리포트할 수 있다. 스토리를 렌더 스모크 테스트로 쓰면 커버리지가 "렌더만 됨" 수준으로 부풀 수 있다는 점은 추론이다(아래 Inferences). — [Storybook Docs: Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
- AI 생성 테스트와 커버리지의 함정을 다룬 2차 자료(개인·벤더 블로그)는 공통으로 지적한다. "AI 생성 테스트는 규칙을 검증하지 않고 함수만 실행해 커버리지 임계값을 달성할 수 있다." 코드와 테스트를 같이 생성하면 테스트가 구현을 그대로 따라가는 순환이 생긴다. 1차 자료가 아니므로 보조 근거로만 쓴다. — [sauce.im: AI가 쓴 테스트를 어떻게 신뢰할 수 있을까](https://sauce.im/blog/ai-tests); [me-in-journey: AI가 짠 테스트는 다 통과한다](https://me-in-journey.com/entry/AI%EA%B0%80-%EC%A7%A0-%ED%85%8C%EC%8A%A4%ED%8A%B8%EB%8A%94-%EB%8B%A4-%ED%86%B5%EA%B3%BC%ED%95%9C%EB%8B%A4-%E2%80%94-%EA%B7%B8%EA%B2%8C-%ED%95%A8%EC%A0%95%EC%9D%B4%EB%8B%A4); [DEV: More Tests, Less Confidence](https://dev.to/gramli/more-tests-less-confidence-unit-testing-in-the-ai-age-40gp)

### Inferences
- "AI로 통합 테스트 커버리지 100%를 노리나?"라는 질문에 국내 1차 자료가 주는 답은 **"아니오, 커버리지는 빈 곳을 찾는 지표"**다. AI를 쓰면 커버리지 숫자를 올리는 비용은 거의 0이 된다. 그래서 숫자의 신호 가치는 오히려 떨어진다. 검증 기준은 커버리지에서 **assertion의 질, 명세 대비 누락, mutation 생존율** 쪽으로 옮겨 가야 한다. mutation testing은 이번 조사의 1차 근거가 없는 추론이며 AI 파트 리서처가 확인할 부분이다.
- 우아한형제들 사례의 "기존 테스트 덮어쓰기(163줄이 30줄로)"는 AI 하네스에서 **기존 테스트 파일은 수정 금지나 추가만 허용** 같은 가드레일이 필요하다는 실증 사례로 쓸 수 있다.

### Gaps
- 국내 프론트엔드 팀이 CI에 커버리지 임계값(예: 80%)을 강제한다고 밝힌 1차 자료는 찾지 못했다.
- 국내 프론트엔드에서 AI로 단위·통합 테스트를 생성한 사례(커버리지 변화 포함)도 찾지 못했다. 위 우아한형제들 사례는 서버다.

## Q4. 도구 동향: Vitest vs Jest, Vitest Browser Mode, RTL, Storybook 테스트, Next.js App Router·RSC 테스트

### Takeaway
2024년 이후 국내 글의 예제 스택은 **Vitest, RTL, user-event, MSW 2.x**로 옮겨 가는 중이다(우아한형제들 2024-05). 2024-10 우아한형제들 통합 테스트 글은 아직 Jest를 썼다. Vitest 4.0(2025-10-22)에서 **Browser Mode가 stable**이 되었고 `toMatchScreenshot`(시각 회귀)이 들어왔다. Storybook은 스토리를 Vitest 테스트로 돌리는 Vitest addon을 기본 테스트 방식으로 삼는다. Next.js는 **async Server Component를 Vitest로 테스트할 수 없으니 E2E로** 하라고 공식 문서에 적고 있다.

### Cited Findings
- **우아한형제들(2024-05)** 예제 스택: React 18, TS 5, **Vitest**("Jest와 문법 대부분 호환"), RTL(`renderHook`, `act`, `waitFor`), user-event, **MSW 2.x**, TanStack Query 5, zustand 4. — [우아한형제들 17721](https://techblog.woowahan.com/17721/)
- **우아한형제들(2024-10)** 통합 테스트 글은 **Jest**, RTL, userEvent, MSW를 쓰고 Vitest는 언급하지 않는다. 같은 회사·같은 팀 안에서도 두 도구가 섞여 있다. — [우아한형제들 19509](https://techblog.woowahan.com/19509/)
- **카카오스타일(2023)**: 단위 테스트는 jest, mocha, chai, vitest, 통합 테스트는 Storybook Interaction tests(`@storybook/jest`, `@storybook/testing-library`), API는 MSW와 msw-storybook-addon을 쓴다. E2E는 Cypress와 Playwright를 언급만 하고 도입은 보류했다(느리고 실패 원인을 찾기 어렵다는 이유). — [카카오스타일 3편](https://devblog.kakaostyle.com/ko/2023-08-04-3-frontend-testing-3-implement/)
- **Vitest 4.0(2025-10-22)**: Browser Mode가 stable이 되었다. 프로바이더는 `@vitest/browser-playwright`, `-webdriverio`, `-preview`로 나뉜다. `toMatchScreenshot` 시각 회귀와 Playwright Traces를 지원한다. jsdom 대신 실제 브라우저에서 돌리므로 가상 DOM이 놓치는 브라우저 고유 동작을 잡는다. E2E 도구를 대체하지는 않는다. — [Vitest 블로그: Vitest 4](https://main.vitest.dev/blog/vitest-4); [InfoQ (2025-12)](https://www.infoq.com/news/2025/12/vitest-4-browser-mode); [VoidZero: Announcing Vitest 4](https://voidzero.dev/posts/announcing-vitest-4)
- **Storybook Vitest addon(문서 버전 Storybook 11)**
  - 스토리를 Vitest 컴포넌트 테스트로 바꾼다. 각 스토리는 렌더 스모크 테스트가 되고, play 함수의 assertion도 실행된다.
  - 기본은 Vitest Browser Mode와 Playwright Chromium이다. "Browser mode ensures your components are tested in a real browser environment."
  - 요구 사항: Vitest 3.0 이상, MSW 2.0.0 이상(선택). Next.js는 14.1 이상이면서 `@storybook/nextjs-vite` 프레임워크가 필요하다.
  - 접근성(a11y) 테스트는 컴포넌트 테스트와 함께 돌고, 시각 테스트는 따로 돈다.
  — [Storybook Docs: Vitest addon](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon)
- **Storybook nextjs-vite 문서**: React Server Component 지원을 "experimental"로 표기한다. Storybook 블로그는 "When you install Storybook Test into a Next.js project, it automatically adds the plugin so you can test your client and server application components in Vitest"라고 적었다. async RSC까지 되는지는 확인하지 못했다. — [Storybook Docs: nextjs-vite](https://storybook.js.org/docs/get-started/frameworks/nextjs-vite); [Storybook blog: Component testing RSCs](https://storybook.js.org/blog/component-testing-rscs/)
- **Next.js Docs(2026-11-17)**: async Server Component는 Vitest를 지원하지 않으므로 E2E를 권한다. jsdom에서는 App Router 내비게이션 런타임이 돌지 않으므로 내비게이션과 pending 상태는 Playwright로 검증한다. 예시 환경은 Vitest 5와 jsdom 31(Node 24.15 이상)이다. — [Next.js Docs: Vitest](https://nextjs.org/docs/app/guides/testing/vitest)
- **RTL 쿼리 우선순위와 접근성**: 토스 A11y Fundamentals는 testing-library에서 `ByRole` 쿼리를 권하며, 접근성을 잘 지키면 UI 테스트에서 요소를 찾기가 쉬워진다고 설명한다. 카카오스타일은 className이나 id 대신 접근성 요소나 `data-testid`를 권한다. 우아한형제들도 role과 label을 우선한다. — [toss.tech A11y Fundamentals](https://toss.tech/article/A11y_Fundamentals); [카카오스타일](https://devblog.kakaostyle.com/ko/2023-08-04-3-frontend-testing-3-implement/); [우아한형제들 19509](https://techblog.woowahan.com/19509/)
- **Jest에서 Vitest로 옮긴 국내 개인 사례(보조 근거)**
  - 218개 테스트의 콜드 스타트가 8.5초에서 2.3초로 줄었다(단일 블로그 측정값). — [uppinote](https://uppinote.dev/blog/vitest-msw-react-hook-testing/)
  - Next.js 이커머스 프로젝트에서 Vitest와 MSW로 주문 플로우를 검증했다. 127개 테스트가 2.3초에 돌았고, 계층은 단위, 스토어, API 레이어, MSW 통합으로 나눴다. — [velog leejpsd](https://velog.io/@leejpsd/%EC%9D%B4%EC%BB%A4%EB%A8%B8%EC%8A%A4-%ED%94%84%EB%A1%9C%EC%A0%9D%ED%8A%B8%EC%97%90-%ED%85%8C%EC%8A%A4%ED%8A%B8%EB%A5%BC-%EB%8F%84%EC%9E%85%ED%95%9C-%EC%9D%B4%EC%95%BC%EA%B8%B0-Vitest-MSW%EB%A1%9C-%EC%A3%BC%EB%AC%B8-%ED%94%8C%EB%A1%9C%EC%9A%B0-%EA%B2%80%EC%A6%9D%ED%95%98%EA%B8%B0)
  - 마이그레이션은 `npx codemod jest/vitest`로 `jest.*`를 `vi.*`로 바꾸는 방식이다. Vitest는 타입 검사를 하지 않으므로 CI에 `tsc`를 따로 넣어야 한다는 지적이 있다. — [LogRocket: Vitest 4 adoption guide](https://blog.logrocket.com/vitest-adoption-guide/); [zenn s-sasaki](https://github.com/s-sasaki-0529/zenn/blob/master/articles/migrating_vitest_from_jest.md)

### Inferences
- 2026년 기준으로 한 스토리가 세 가지를 동시에 맡는 흐름이다. Storybook 스토리 하나가 Vitest Browser Mode에서 **렌더 스모크, 인터랙션(play), a11y 검사**가 되고, `toMatchScreenshot`이나 Chromatic으로 **시각 회귀**까지 붙는다. 카카오스타일이 2023년에 "스토리를 테스트로" 쓰던 방식이 공식 도구 체인으로 정착한 셈이다.
- Next.js App Router 프로젝트의 테스트 분담은 이렇게 정리된다.
  - 순수 로직과 훅은 Vitest(node·jsdom)
  - 클라이언트 컴포넌트는 Vitest와 RTL, 또는 Browser Mode
  - 동기 서버 컴포넌트는 Vitest로 렌더 가능
  - async 서버 컴포넌트, 라우팅, 캐시·스트리밍은 Playwright E2E
  이 프로젝트(Next 16, Cache Components)에 그대로 적용할 수 있다.

### Gaps
- 국내 기업이 Jest에서 Vitest로 옮긴 1차 사례 글(규모나 시간 측정 포함)은 찾지 못했다.
- 국내 기업이 Vitest Browser Mode나 Storybook Vitest addon을 도입한 1차 사례도 찾지 못했다.

## Q5. 실무 사례: 레거시 도입, 유지 비용, 리팩터링 때 깨지는 테스트, 팀 문화, 피라미드·트로피·허니콤 논쟁

### Takeaway
국내 사례에서 반복되는 실무 문제는 네 가지다.
1. 구현에 묶인 테스트가 리팩터링 때 거짓 실패를 낸다(토스페이먼츠 "리팩토링 내성").
2. mock과 상태를 공유해 간헐적 실패가 난다(토스페이먼츠, 우아한형제들).
3. 고수준 테스트 하나의 실패가 연쇄로 번져 원인을 찾기 어렵다(우아한형제들).
4. 방치되어 skip된 테스트를 되살려야 한다(노머스).

모양 논쟁(피라미드, 트로피, 허니콤)은 Fowler와 Kent 모두 "용어 정의 문제이고 비율보다 빠르고 믿을 수 있으며 유용한 이유로만 실패하는 테스트가 중요하다"는 쪽으로 정리한다.

### Cited Findings
- **토스페이먼츠(2024)**
  - 레거시를 단계적으로 재구성하며 테스트의 리팩터링 내성을 높였다. 원칙은 mock 범위를 제한하고 공유 상태를 없애며 Builder 함수로 fixture를 만드는 것이다.
  - 결과로 "테스트가 실패하면 테스트 코드 내부만 보고 원인을 찾을 수 있게" 되었다. 테스트가 제품 동작을 설명하는 문서 역할도 하게 되었다("믿을 건 테스트 코드 뿐").
  - 한계: 런타임 에러를 잡으려면 E2E가 필요하고, Provider Hell이 남아 있다.
  — [toss.tech restructuring](https://toss.tech/article/restructuring)
- **우아한형제들(2024-10)**
  - 고수준 테스트 하나에 여러 모듈이 묶여 있으면 함수 하나의 결함이 많은 테스트를 동시에 깨뜨린다.
  - 전역 상태나 mock 값이 남아 간헐적 실패가 나면 `only`로 범위를 좁히거나 상태를 초기화한다.
  — [우아한형제들 19509](https://techblog.woowahan.com/19509/)
- **우아한형제들 "단위 테스트로 복잡한 도메인의 프론트 프로젝트 정복하기(feat. Jest)"**: 복잡한 도메인의 프론트 프로젝트에 단위 테스트를 적용한 사례 글이다(번호 8942, 2022년 무렵으로 추정). 본문은 확인하지 못했다. — [우아한형제들 8942](https://techblog.woowahan.com/8942/)
- **인포그랩(2024-12-04)** "개발 속도와 품질 높이는 테스트 코드 도입 후기": 프론트엔드 테스트 도입 후기이며 카카오엔터 MSW 글을 참고 자료로 인용한다. 본문은 확인하지 못했다. — [InfoGrab](https://insight.infograb.net/blog/2024/12/04/frontend-testcode/)
- **노머스**: skip 처리된 코드가 많았던 방치 테스트를 MSW를 도입해 다시 작성했다. — [Wonderwall Tech](https://tech.wonderwall.kr/articles/msw/)
- **무스마(2023-07-24)** "프론트엔드 테스트 코드를 도입하며 느낀점": 도입 회고다. 검색 결과로만 확인했다. — [musma.github.io](https://musma.github.io/2023/07/24/front-end-test-code.html)
- **원티드** "프론트엔드 테스트의 모든 것": 검색 결과로만 확인했다. — [Wanted Medium](https://medium.com/wantedjobs/%ED%94%84%EB%A1%A0%ED%8A%B8%EC%97%94%EB%93%9C-%ED%85%8C%EC%8A%A4%ED%8A%B8%EC%9D%98-%EB%AA%A8%EB%93%A0-%EA%B2%83-48912486f72d)
- **우아한테크코스 2026 팀 이슈**: "프론트엔드 테스트 전략과 주요 기능 자동화를 수립한다"와 "단위 테스트를 보강한다"는 이슈가 있다. 교육 과정에서도 테스트 전략 수립이 과제로 다뤄진다. — [GitHub Issue #295](https://github.com/woowacourse-teams/2026-jachwi-sunbae/issues/295); [Issue #296](https://github.com/woowacourse-teams/2026-jachwi-sunbae/issues/296)
- **카카오스타일 시리즈 구성(2023-08-04)**: 1편, 2편 "요구사항 분석", 3편 "구현하기", 4편 "테스트 환경 구성"으로 이어진다. **요구사항을 먼저 분석하고 그다음 테스트를 설계**하는 순서가 시리즈 구조 자체에 드러난다. — [카카오스타일 2편](https://devblog.kakaostyle.com/ko/2023-08-04-2-frontend-testing-2-requirement/); [3편](https://devblog.kakaostyle.com/ko/2023-08-04-3-frontend-testing-3-implement/)
- **토스 모닥불 EP.3(2024-07-10)**: 테스트의 장점을 "장기적으로 생산성이 확대되고, 피드백 사이클이 짧아지고, 안정적으로 기능을 배포할 수 있다"고 소개한다. 목차에 "초단기적, 단기적, 장기적 생산성"과 "토스가 쓰는 테스트 vs. 안 쓰는 테스트"가 있다. — [toss.tech firesidechat_frontend_3](https://toss.tech/article/firesidechat_frontend_3)
- **모양 논쟁**
  - Fowler(2021): 논쟁은 정의 문제이고, 비율보다 경계가 분명하고 빠르고 믿을 수 있는 테스트가 중요하다. — [martinfowler.com](https://martinfowler.com/articles/2021-test-shapes.html)
  - Kent(2021): 비율 논쟁은 "a distraction"이다. — [kentcdodds.com](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications)
  - 요즘IT(2024): 처음에는 회귀 방지를 목표로 시작하고 거짓 양성(정상인데 실패)을 줄이라고 한다. — [요즘IT](https://yozm.wishket.com/magazine/detail/2471/)

### Inferences
- 국내 사례의 공통 해법은 세 가지다.
  - 사용자 관점의 쿼리와 행동으로 테스트한다.
  - 경계는 네트워크(MSW)나 명시적 DI로 끊는다.
  - 공유 상태를 없애고 fixture는 Builder로 만든다.
  이것이 AI 하네스에서도 "AI가 써도 리팩터링에 견디는 테스트"를 판정하는 체크리스트가 될 수 있다. 예를 들어 파일 경로 mock 금지, `getByRole` 우선, expect 필수, 테스트 사이 상태 격리 같은 항목을 lint나 리뷰 규칙으로 둘 수 있다. 이는 추론이다.
- "테스트 → 요구사항" 순서를 강조하는 사례가 많다. 카카오스타일의 요구사항 분석 편, 우아한형제들의 "명세 기반"과 "기획서 없이 코드만 보고 쓰면 한계"가 그렇다. AI에게 테스트를 맡길 때 **입력으로 코드가 아니라 명세를 줘야 한다**는 근거로 연결된다.

### Gaps
- 팀 단위 테스트 문화(리뷰 규칙, PR당 테스트 필수 여부, 유지 비용 정량치)를 다룬 국내 기업 1차 자료는 찾지 못했다.
- 우아콘, if(kakao), DEVIEW, 인프콘에서 프론트엔드 단위·통합 테스트를 주제로 한 2023~2026 발표 제목과 내용은 이번 조사(도구 호출 약 20회)에서 확인하지 못했다. 국내 컨퍼런스 영상 자료가 필요하면 FEConf와 우아콘 세션 목록을 따로 조사해야 한다.
