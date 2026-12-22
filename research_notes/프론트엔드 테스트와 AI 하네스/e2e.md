# E2E 테스트 실무: 도구, 시나리오 선정, 서버·환경 준비, 플래키, CI, 운영형 E2E (국내 중심, 2023–2026)

> 조사일 2026-12-21. 국내 대형 기술 블로그(토스·우아한형제들·카카오·당근)에서 "웹 E2E 운영기"를 다룬 1차 글은 검색으로 거의 찾지 못했다. 대신 FEConf 2024(스티비), 토스 메이커스 컨퍼런스 2025(Piece of Cake), LY(LINE NEXT) 기술 블로그, 노머스(구 원더월) 기술 블로그, 미리디 QA 챕터 글이 가장 구체적인 국내 사례다. 전역 근거는 Playwright 공식 문서와 Google·Atlassian 등의 플래키 자료로 보강했다.

## 1. E2E를 어떻게 작성하나 (도구, 로케이터, POM, codegen) / 모든 시나리오 vs 핵심 여정

### Takeaway
국내외 모두 새로 도입하는 웹 E2E 도구는 사실상 Playwright로 수렴했다. 작성 원칙은 "사용자에게 보이는 동작을 role 기반 로케이터로 검증하고, web-first assertion으로 자동 대기"다. 시나리오는 모든 경우를 다루지 않는다. 배포 주기에 맞춘 스모크 테스트와 핵심 사용자 여정(로그인→구매, 결제 등)만 E2E로 두고, 조합이 많은 경우는 단위·컴포넌트 테스트로 내리는 것이 공통 합의다.

### Cited Findings
- **도구 흐름**: FEConf 2024 "쉽고 편리한 E2E 테스트 자동화를 꿈꾸며"(백부석, 스티비 CTO)는 Selenium(녹화→재생, 깨지기 쉬운 CSS/XPath 셀렉터) → Puppeteer(네트워크 제어는 강하지만 코드 생성이 없음) → Playwright(멀티 브라우저, 병렬 실행, 네트워크 가로채기, 녹화 기반 codegen, 단계별 DOM·콘솔·네트워크 리포트) 순으로 옮겨 온 과정을 설명한다. 발표자는 codegen을 가장 중요한 기능으로 꼽았고, 테스트 코드 대부분을 codegen으로 만든다고 했다. — [요즘IT 정리 (2024-12-05)](https://yozm.wishket.com/magazine/detail/2877/), [발표 영상](https://www.youtube.com/watch?v=HqlCfWT3oZU)
- **선택 이유**: 노머스(fromm 스토어 팀)는 속도, 크로스 브라우저 지원, 접근성 기반 로케이터를 근거로 Cypress 대신 Playwright를 골랐다. — [Knowmerce Tech, 2023-07-31](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **도입 이유(사내 도입기)**: 병렬 실행으로 빠른 속도, Microsoft가 관리한다는 점, codegen. 설계는 공식 문서가 권하는 Page Object Model(POM)을 참고했고, Jenkins로 QA 서버 배포 직후 E2E가 자동 실행되는 것을 목표로 삼았다. — [velog 사내 E2E 도입 경험기 #1](https://velog.io/@myoungji-kim/e2e-background), [#2 (2023-04)](https://velog.io/@myoungji-kim/e2e-playwright)
- **Cypress→Playwright 전환 사례(국내 서비스 Coloso)**: 비교 실행 한 번에서 CI 워크플로가 Cypress 약 3분 24초에서 Playwright 약 1분 17초로 줄었다. 대신 `setTimeout`이 들어간 입력 테스트에서는 Playwright만 갱신 전 값을 제출해 실패했다(Playwright 1.29.1). — [dongwonnn.dev](https://dongwonnn.dev/posts/transfrom-playwright)
- **해외 전환 사례**: Lightdash는 저장소의 자동화 도구를 하나로 통일하려고 E2E 스위트 전체를 Playwright로 옮겼고, 장점으로 샤딩과 실패 시 trace 제공을 꼽았다. 테스트마다 빈 브라우저 컨텍스트를 쓰면서 개별 스펙은 느려졌지만 CI 잡 전체는 더 빨리 끝났다. — [lightdash PR #31766](https://github.com/lightdash/lightdash/pull/31766)
- **채택 추세**: State of JS 2024 테스트 항목에서 한 도구가 사용률은 4위지만 관심·유지율·긍정 평가에서 1위로 나온다(공식 페이지 발췌). Playwright 유지율 94%, Cypress 약 66%라는 수치는 제3자 블로그에만 있어 공식 데이터로는 확인하지 못했다. — [State of JS 2024 Testing](https://2024.stateofjs.com/en-US/libraries/testing/), [TestDino (미검증 수치)](https://testdino.com/blog/testing-framework-trends)
- **Playwright 공식 권장 사항**:
  - 구현 세부가 아니라 "사용자에게 보이는 동작"을 테스트한다.
  - 테스트마다 storage, 쿠키, 데이터를 격리한다.
  - 로케이터는 `getByRole` 같은 사용자 관점 로케이터를 쓴다.
  - `expect(locator).toBeVisible()` 같은 web-first assertion을 쓴다. 이 방식은 조건이 맞을 때까지 재시도한다.
  - `npx playwright codegen`으로 동작을 녹화한다.
  - CI 실패는 영상보다 trace viewer로 분석한다. 다만 `--trace on`을 매번 켜지는 않는다.
  - `no-floating-promises` 린트 규칙으로 빠진 `await`를 잡는다.

  — [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- **role 로케이터와 접근성의 연결**: 노머스 글은 Given/When/Then 단계를 role(button, alertdialog, textbox, form)로 옮겨 적는다. 흔한 실수도 짚는다. 링크에 `role='listitem'`을 직접 달면 link role이 덮어써진다. 접근 가능한 이름이 없는 listitem이나 alert를 name으로 찾으려 하면 찾지 못한다. 해결책은 `li > a`로 중첩하거나, `aria-label`을 달거나, `.filter({ hasText })`를 쓰는 것이다. 결론적으로 "테스트가 role과 name으로 요소를 찾을 수 있게 접근성을 설계하라"고 한다. — [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **토스 Piece of Cake(토스 메이커스 컨퍼런스 2025, 강민우, "누구나 작성하는 E2E 테스트를 향하여: 접근성에서 찾은 답")**:
  - **기존 문제**: 테스트 코드는 유지보수가 어려웠고, 테스트 전용 코드가 너무 많았으며, API 모킹에 크게 의존했다. 비개발자는 테스트를 작성할 수 없었다.
  - **방식**: 모델 기반 테스트를 쓴다. 상태 기계를 정의하고 상태별 검증 함수와 이벤트 트리거를 작성하면, 상태 전이 시나리오가 자동으로 추론되어 JSON 테스트 모델이 된다. 실행 엔진이 이 모델을 돌린다.
  - **작성 도구**: CDP 기반 크롬 확장으로 노코드 작성을 지원한다.
  - **접근성 활용**: 접근 가능한 요소는 자동으로 테스트 대상이 되고, 접근성이 부족한 요소에는 경고를 띄운다. 요소는 CSS 셀렉터가 아니라 의미로 고른다.

  같은 행사의 RN 프레임워크 세션은 프레임워크를 바꿀 때마다 E2E 자동 테스트를 돌린다고 소개했다. 출처는 참가자 후기이며 1차 자료는 아니다. — [velog 토스 메이커스 컨퍼런스 2025 후기](https://velog.io/@alice0751/%ED%86%A0%EC%8A%A4-%EB%A9%94%EC%9D%B4%EC%BB%A4%EC%8A%A4-%EC%BB%A8%ED%8D%BC%EB%9F%B0%EC%8A%A4-2025-%ED%94%84%EB%A1%A0%ED%8A%B8%EC%97%94%EB%93%9C-%EC%84%B8%EC%85%98)
- **시나리오 선정: 여정 단위**: 노머스 글의 예시는 비로그인 사용자가 "구매하기"를 누르면 로그인 AlertDialog가 뜨고, 로그인 후 원래 상품 페이지로 돌아오는 흐름이다. 장바구니는 "빈 상태 / 채워진 상태"를 따로 테스트하지 않는다. 대신 "담기 → 장바구니 → 전체 삭제 → 빈 상태 확인"을 한 여정으로 묶어, 시작 상태와 관계없이 통과하게 만든다. 원칙은 "E2E는 주요 흐름만, 세부 로직과 조합 케이스는 단위·컴포넌트 테스트로"이며, 테스트가 많을수록 유지보수 비용이 커진다고 본다. 또 수동 테스트와 탐색적 테스트를 먼저 해 본 뒤에 자동화하라고 권한다. — [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **시나리오 선정: 우선순위(미리디 QA 챕터)**: 비즈하우스는 주 단위로 배포하므로 스모크 테스트를 먼저 자동화했다. 다음이 핵심 기능, 그다음이 결제(레거시와 MSA 이관 구간 양쪽)다. 효과는 스모크 20분 → 3분, 핵심 기능 2시간 → 15분, 결제 6시간 → 3시간이다. 결제 테스트 커버리지 목표는 95% 이상이다. — [미리디 QA 챕터 velog (본문상 작성일 2024-10-07, 메타데이터 날짜와 불일치)](https://velog.io/@miridih/%EB%AF%B8%EB%A6%AC%EB%94%94-QA-%EC%B1%95%ED%84%B0%EC%9D%98-E2E-%EC%9E%90%EB%8F%99%ED%99%94-%ED%85%8C%EC%8A%A4%ED%8A%B8%EB%A1%9C-%ED%9A%A8%EC%9C%A8%EC%84%B1-%EB%86%92%EC%9D%B4%EA%B8%B0)
- **스티비의 시나리오**: 회원가입·로그인, 주소록 생성, 이메일 작성·발송·수신처럼 서비스에서 반복되는 핵심 업무 흐름을 다룬다. 결과는 주로 스크린샷으로 검토한다(영상보다 보기 쉬웠다고 함). — [요즘IT](https://yozm.wishket.com/magazine/detail/2877/)

### Inferences
- 국내 사례 모두 "전체 시나리오 검증"이 아니라 **배포를 막는 스모크와 매출·핵심 여정**에 집중한다. 케이스 수를 늘리는 대신 여정 단위로 묶는 설계가 반복해서 나온다.
- role 로케이터 채택은 **접근성 개선과 같은 투자**로 다뤄진다(노머스, 토스 Piece of Cake). 접근성이 테스트 안정성의 전제 조건이 된다.
- POM은 여전히 언급되지만, Playwright에서는 fixture로 POM이나 로그인 상태를 주입하는 방식이 함께 쓰이는 것으로 보인다. 이 부분은 국내 1차 사례로 뒷받침하지 못했다.

### Gaps
- 토스·우아한형제들·카카오·당근이 웹 E2E 운영을 다룬 공식 기술 블로그 글은 검색에서 찾지 못했다. 토스 Piece of Cake도 1차 자료(발표 영상, 슬라이드)는 확인하지 못했고 참가자 후기에만 의존했다.
- 국내 회사의 Playwright 대 Cypress 점유율 통계는 찾지 못했다.

## 2. E2E에 필요한 서버 측 준비: 테스트 계정, 인증, 데이터 시드·초기화, 테스트 전용 API, 환경, 결제·외부 연동

### Takeaway
국내 사례는 크게 두 갈래다. 하나는 "**지속 환경(dev/staging)에 고정 테스트 데이터와 계정을 합의해 두고 거기서 실제 서버로 돌린다**"(노머스, 스티비)이고, 다른 하나는 "테스트마다 Docker로 DB와 서버를 새로 띄운다"(임시 환경)이다. 실무 글은 앞쪽을 더 많이 택한다. 인증은 `storageState`로 로그인 상태를 저장해 재사용하는 방식이 표준이다. 테스트 전용 API는 유지보수 부담 때문에 되도록 줄이고, SMS·이메일 인증·reCAPTCHA·결제 같은 외부 장벽만 최소한의 우회 장치로 푼다.

### Cited Findings
- **임시 환경 vs 지속 환경(스티비)**:
  - 임시 환경은 실행마다 Docker로 DB와 서버를 띄운다. 실패율은 낮지만 실제 환경에 적용하기 어렵다.
  - 지속 환경은 기존 테스트·스테이징 환경에서 돌린다. 1년 전에 만든 계정 같은 오래된 데이터도 포함되고, 운영 중인 시스템을 주기적으로 검사할 수 있다. 발표자는 이쪽을 택했다.
  - 유지보수 원칙으로 "데이터 조작 엔드포인트 같은 테스트 전용 API를 만들지 말라"고 한다. 테스트 코드를 관리할 수 없게 되고 결국 팀이 버리게 되기 때문이다.

  — [요즘IT (FEConf 2024)](https://yozm.wishket.com/magazine/detail/2877/)
- **외부 장벽 우회(스티비)**:
  - **이메일 인증**(Gmail, 네이버, 다음): WebSocket 기반 메일 서비스로 실제 인증 메일을 받아 처리한다. 테스트 전용 API는 쓰지 않는다.
  - **reCAPTCHA**: 외부 solver 서비스를 쓰는데 1분가량 걸려 타임아웃 처리가 필요하다.
  - **SMS 인증**: 적당한 서비스를 찾지 못했다. n8n(오픈소스 로우코드 자동화 도구)으로 전화번호에 해당하는 6자리 코드를 DB에서 꺼내는 작은 API를 만들었다.

  — [요즘IT](https://yozm.wishket.com/magazine/detail/2877/)
- **고정 데이터 합의(노머스)**: 운영과 비슷한 dev 환경에서 `CLIENT_HOST`·`API_HOST` 상수로 대상을 지정한다. 테스트 데이터는 이해관계자와 합의해 미리 넣어 둔다. 예를 들어 "2099년에 판매 시작하는 상품", "품절되지 않는 상품"이다. 테스트 계정이 지워지거나 상품이 품절되면 테스트가 깨지므로 데이터 유지는 팀 책임으로 본다. 필요한 사용자 상태는 기획·QA와 맞춘다. 계정은 "구독 중인 친구", "미구독 친구"처럼 한국어 도메인 상수로 매개변수화한다. — [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **인증 처리 방법(노머스)**: 쿠키와 localStorage 상태를 파일로 저장해 복원하거나(Playwright storage state), REST API로 로그인해 토큰을 재사용한다. 2FA·CAPTCHA는 한 번 수동으로 인증한 뒤 쿠키나 토큰을 저장해 쓰라고 제안한다. — [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **인증 처리 방법(LY)**: 운영 모니터링 E2E에서 제품별 로그인 상태를 `.auth/dosi-citizen-user.json` 같은 파일(쿠키, localStorage, sessionStorage)로 저장해 실행 간에 재사용한다. 시작 전 Before ALL 훅에서 CAPTCHA 초기화 등을 한 번 수행한다. — [LY 기술 블로그](https://techblog.lycorp.co.jp/ko/smart-monitoring-system-with-playwright-and-jira)
- **Playwright 공식 권장(격리·DB)**:
  - 로그인 상태는 setup 프로젝트로 만들어 재사용한다.
  - 데이터는 직접 통제하고, 바뀌지 않는 스테이징 환경을 대상으로 테스트한다.
  - 재시도일 때만 서버 상태를 정리하는 패턴(`if (testInfo.retry) await cleanSomeCachesOnTheServer()`)을 쓸 수 있다.

  — [Best Practices](https://playwright.dev/docs/best-practices), [Test retries](https://playwright.dev/docs/test-retries)
- **Playwright 자체에는 DB 상태 제어 기능이 없다**: 테스트 케이스마다 DB 상태를 바꾸는 기능이 없어서 서버 쪽 도구(예: Java/Spring DBUnit)로 보완한다는 일본 사례가 있다. — [Zenn](https://zenn.dev/izumi_ren/articles/07d6906e23f6cd)
- **결제·외부 연동**:
  - 미리디는 카카오페이·네이버페이 같은 외부 결제창을 여전히 수동으로 테스트한다. — [미리디 velog](https://velog.io/@miridih/%EB%AF%B8%EB%A6%AC%EB%94%94-QA-%EC%B1%95%ED%84%B0%EC%9D%98-E2E-%EC%9E%90%EB%8F%99%ED%99%94-%ED%85%8C%EC%8A%A4%ED%8A%B8%EB%A1%9C-%ED%9A%A8%EC%9C%A8%EC%84%B1-%EB%86%92%EC%9D%B4%EA%B8%B0)
  - 노머스도 이메일·결제는 보통 수동으로 둔다. 대안으로 Mailhog, 임시 메일 서비스, 2FA를 생략하는 결제 테스트 환경을 든다. — [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **데이터 충돌 문제(스티비)**: 고정 입력값을 쓰면 첫 실행은 통과하지만 이후 실행은 키 중복으로 실패한다. 해결책은 Faker로 입력값을 무작위화하는 것이다. 이 내용은 FEConf 2024 발표 요약(DEV Community·Zenn 번역판)에 나오며, 요즘IT 1부 정리에는 없다. — [DEV Community FEConf 번역](https://dev.to/feconf/dreaming-of-easy-and-convenient-e2e-test-automation-pt-1-346g), [Zenn 2부](https://zenn.dev/feconf/articles/dreaming-of-easy-and-convenient-e2e-test-2)
- **파괴적 정리 헬퍼의 위험**: WordPress의 `deleteAllMedia()` 같은 정리 유틸은 기존 데이터까지 지운다는 지적이 있다. 정리 범위는 테스트가 만든 데이터로 한정해야 한다. — [WordPress Trac #66227](https://core.trac.wordpress.org/ticket/66227)
- **PR 프리뷰와 계정 주입(국내 학생·사이드 프로젝트 사례, 참고용)**:
  - Vercel Preview를 대상으로 Playwright E2E를 돌리고 결과를 PR 댓글로 공유한다. QA 계정의 refresh_token 쿠키를 주입하는 fixture로 로그인한다. — [YAPP PR #219](https://github.com/YAPP-Github/28th-Web-Team-1-FE/pull/219)
  - "CI에는 테스트할 백엔드 서버가 없어 로컬과 dev 서버에서 직접 실행한다"는 사례도 있다. — [GitHub 검색 결과 (BSB_MONO PR #429)](https://github.com/prgrms-be-adv-devcourse/beadv8_5_BSB_MONO/pull/429)
  - 테스트 계정은 저장소 파일이 아니라 환경변수(`E2E_*`)로 주입하라는 리뷰 의견이 있다. 이 의견은 검색 요약에서 확인했고, 어느 저장소인지는 특정하지 못했다.

### Inferences
- **FE가 주도하는 E2E에서 서버 쪽 해결책은 대개 세 가지**다.
  1. 고정 테스트 데이터·계정에 합의한다(백엔드·기획·QA와 협업).
  2. `storageState`·토큰 주입으로 로그인을 우회한다.
  3. 외부 의존(메일, SMS, CAPTCHA, 결제)에만 최소한의 우회 장치를 둔다.

  대규모 "테스트 전용 시드·리셋 API"는 비용 때문에 피하는 쪽 의견이 국내 발표에 있다(스티비).
- 데이터가 오염되면 플래키가 생긴다. 이를 막는 방법은 "테스트가 필요한 데이터를 직접 만든다"(Faker, 테스트가 만든 데이터만 정리)와 "변하지 않는 기준 데이터(2099년 판매 상품)" 두 가지로 정리된다.

### Gaps
- 국내 대기업이 "E2E 전용 환경·PR별 프리뷰 백엔드(ephemeral env)·feature flag로 테스트 분기"를 운영한 1차 사례는 찾지 못했다. 백엔드 팀과 테스트 전용 API를 협의한 구체적 사례도 확인하지 못했다.
- 결제 샌드박스(토스페이먼츠·포트원 테스트 키 등)를 E2E에 연결한 국내 기업 사례는 찾지 못했다.

## 3. 실제 서버 E2E vs 네트워크 모킹 E2E (page.route, 브라우저 MSW)

### Takeaway
공식 권장은 "통제할 수 없는 서드파티만 모킹"이다. 국내 실무 글도 모킹을 "최후의 수단"으로 본다. 모킹 E2E는 빠르고 안정적이지만 실제 백엔드와 어긋나면 "테스트는 통과하고 운영은 실패"하는 위험이 있다. 토스는 API 모킹에 과하게 의존하는 것 자체를 기존 방식의 문제로 꼽았다.

### Cited Findings
- **공식 권장**: Playwright는 "Only test what you control"을 원칙으로 둔다. 외부 응답은 `page.route()`와 `route.fulfill()`로 모킹하라고 한다. — [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- **노머스의 견해**:
  - 모킹은 최후의 수단이다. 한 단계를 모킹하면 그 결과에 의존하는 이후 단계가 모두 깨진다.
  - 예시로 회원가입 이메일 인증을 `page.route` 래퍼(`simpleMockApi`)로 모킹하고 하드코딩한 인증 코드를 검사하게 했는데, 유지보수 비용이 컸다.
  - 모킹이 실제 백엔드와 어긋나면 테스트는 통과하는데 운영은 실패할 수 있다.

  — [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **토스**: Piece of Cake 발표에서 "API 모킹 과다 의존", "테스트 전용 코드 과다"를 기존 E2E의 문제로 들었다. — [토스 메이커스 컨퍼런스 2025 후기](https://velog.io/@alice0751/%ED%86%A0%EC%8A%A4-%EB%A9%94%EC%9D%B4%EC%BB%A4%EC%8A%A4-%EC%BB%A8%ED%8D%BC%EB%9F%B0%EC%8A%A4-2025-%ED%94%84%EB%A1%A0%ED%8A%B8%EC%97%94%EB%93%9C-%EC%84%B8%EC%85%98)
- **PR CI에서의 혼합형**: 외부 Google 계정에 의존하지 않도록 백엔드 인증 응답만 통제하고, 프론트의 로그인·권한 흐름을 검증한 사례가 있다(교육·사이드 프로젝트). — [YAPP PR #219](https://github.com/YAPP-Github/28th-Web-Team-1-FE/pull/219)
- **역할 인식형 목 서버**: 역할(role)별 응답을 주는 목 서버로 Playwright E2E를 확장한 해외 사례가 있다. — [DEV Community](https://dev.to/buildwithbalaji/scaling-playwright-e2e-tests-with-a-role-aware-mockserver-4fi3)

### Inferences
- 실무에서는 두 층으로 나누는 구성이 자연스럽다. PR CI에서는 모킹(또는 일부 모킹) E2E로 FE 흐름을 빠르게 검증한다. 배포 후·스테이징·운영에서는 실제 서버 E2E로 통합을 확인한다. 이 구성은 위 사례들을 종합한 추론이다.
- 모킹 데이터가 실제 응답과 맞는지(정합성)는 별도 장치(스키마·계약 테스트)가 필요하다. 이 주제는 MSW 담당 조사에 넘긴다.

### Gaps
- 국내 기업이 "브라우저 MSW를 E2E에 쓰는 방식"과 "실제 서버 E2E 방식"을 정량 비교한 글은 찾지 못했다.

## 4. 플래키 테스트, CI 시간·병렬화·샤딩, 유지보수 비용, 소유권(FE/QA/SDET)

### Takeaway
플래키의 주된 원인은 고정 대기(`waitForTimeout`), `networkidle` 대기, 공유 데이터와 테스트 순서 의존, 외부 의존이다. 대응책은 다음과 같이 정리된다.
- auto-wait와 web-first assertion을 쓴다.
- 재시도는 CI에서만 켜고, 재시도해서 통과한 테스트는 "flaky"로 분류해 따로 추적한다.
- 실패 시에만 trace를 남긴다.
- 상습 플래키 테스트는 quarantine으로 격리한다.
- 테스트마다 데이터를 격리한다.

소유권은 국내에서 FE 개발자가 주도하는 경우(노머스, 스티비 CTO)와 QA 챕터가 주도하는 경우(미리디)로 나뉜다.

### Cited Findings
- **Playwright의 결과 분류**: 첫 실행에 통과하면 "passed", 처음엔 실패했다가 재시도에서 통과하면 "flaky", 모든 재시도에서 실패하면 "failed"다. 실행 중에는 `testInfo.retry`로 재시도 여부를 알 수 있다. — [Playwright Test retries](https://playwright.dev/docs/test-retries)
- **병렬화와 샤딩**: 기본은 병렬 실행이다. 파일 안 테스트도 `test.describe.configure({ mode: 'parallel' })`로 병렬화할 수 있고, `--shard=1/3`으로 여러 머신에 나눠 돌린다. CI는 비용이 낮은 Linux에서 돌리고 필요한 브라우저만 설치하라고 권한다. — [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- **대기 전략(노머스)**:
  - 모든 동작과 assertion에 `await`를 붙인다.
  - 기본 타임아웃은 5000ms이고, 사용자도 그만큼 기다릴 때만 늘린다.
  - `waitForTimeout`은 느리고 플래키를 만드므로 금지한다.
  - `expect(await ...all()).toHaveLength(n)`은 재시도하지 않는다. 재시도하는 `expect(locator).toHaveCount(n)`으로 바꾼다.

  — [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **`networkidle` 함정(LY)**: 일부 사이트는 백그라운드에서 API 폴링을 계속해 네트워크가 idle 상태가 되지 않았다. 이 때문에 오탐 알림이 나서 `waitUntil`을 `networkidle`에서 `load`로 바꿨다. Playwright 문서도 `networkidle`을 권하지 않는다. — [LY 기술 블로그](https://techblog.lycorp.co.jp/ko/smart-monitoring-system-with-playwright-and-jira)
- **재시도 상한과 2단계 확인(LY)**: 1분 주기 안에 끝내야 해서 Playwright 재시도는 2회로 제한했다. 알림은 "Playwright 재시도가 모두 실패하고, 다음 pod 실행도 실패할 때"만 보낸다. 이렇게 바꾸기 전에는 다음 실행에서 저절로 회복되는 알림이 많았다. — [LY 기술 블로그](https://techblog.lycorp.co.jp/ko/smart-monitoring-system-with-playwright-and-jira)
- **스티비의 실패 재개 장치**: Puppeteer 시절, 긴 흐름이 실패하면 처음부터 다시 돌리지 않으려고 session/localStorage에 체크포인트를 두고 실패한 단계부터 재개했다. — [요즘IT](https://yozm.wishket.com/magazine/detail/2877/)
- **플래키의 규모(전역)**:
  - Google 테스트 블로그(2016)는 "테스트의 약 16%가 어느 정도 플래키하다"고 밝혔다. — [Google Testing Blog](https://testing.googleblog.com/2016/05/)
  - Atlassian은 한 대형 저장소에서만 플래키 실패를 조사하느라 연간 약 150,000 개발자 시간이 낭비된다고 추정했다. 사내 도구 Flakinator는 플래키 테스트를 감지하면 소유자를 찾아 기한이 있는 Jira 티켓을 만들고, Bitbucket은 자동 quarantine을 제공한다. — [Atlassian Engineering](https://www.atlassian.com/blog/atlassian-engineering/taming-test-flakiness-how-we-built-a-scalable-tool-to-detect-and-manage-flaky-tests), [Bitbucket flaky detection](https://www.atlassian.com/blog/bitbucket/introducing-flaky-test-detection-in-bitbucket-tests)
  - Slack은 플래키 자동 감지와 억제를 운영한다. 본문은 확인하지 못했다. — [Slack Engineering](https://slack.engineering/handling-flaky-tests-at-scale-auto-detection-suppression)
  - GitLab은 quarantine 절차를 핸드북에 공개했다. — [GitLab Quarantine Process](https://handbook.gitlab.com/handbook/engineering/testing/quarantine-process/)
- **유지보수 비용**: 스티비 발표는 "유지보수 비용이 큰 부분을 최소화하라", 그중에서도 "테스트 전용 API를 만들지 말라"고 강조한다. 노머스는 "테스트가 많을수록 유지보수 비용이 커지므로 E2E는 주요 흐름으로 제한하라"고 한다. — [요즘IT](https://yozm.wishket.com/magazine/detail/2877/), [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
- **소유권**:
  - 미리디는 QA 챕터가 주도하고 개발팀이 지원한다. Playwright(TypeScript)와 Checkly를 쓴다. — [미리디 velog](https://velog.io/@miridih/%EB%AF%B8%EB%A6%AC%EB%94%94-QA-%EC%B1%95%ED%84%B0%EC%9D%98-E2E-%EC%9E%90%EB%8F%99%ED%99%94-%ED%85%8C%EC%8A%A4%ED%8A%B8%EB%A1%9C-%ED%9A%A8%EC%9C%A8%EC%84%B1-%EB%86%92%EC%9D%B4%EA%B8%B0)
  - 노머스는 FE 개발자가 작성한다. — [Knowmerce Tech](https://tech.knowmerce.com/articles/playwrighte2etestforuser/)
  - LY는 제품팀이 시나리오와 장애 등급을 정의하고 DevOps팀이 스크립트로 구현한다. — [LY](https://techblog.lycorp.co.jp/ko/smart-monitoring-system-with-playwright-and-jira)
  - 토스는 플랫폼팀이 도구를 만들고, 비개발자도 쓸 수 있게 노코드 작성을 지향한다. — [토스 후기](https://velog.io/@alice0751/%ED%86%A0%EC%8A%A4-%EB%A9%94%EC%9D%B4%EC%BB%A4%EC%8A%A4-%EC%BB%A8%ED%8D%BC%EB%9F%B0%EC%8A%A4-2025-%ED%94%84%EB%A1%A0%ED%8A%B8%EC%97%94%EB%93%9C-%EC%84%B8%EC%85%98)
- **CI 실행 시간 목표(사이드 프로젝트 사례)**: E2E 전체를 10분 안에 끝내 PR 검사에 붙이는 목표를 세운 사례가 있다. — [GitHub 이슈 #344](https://github.com/sandcorporation/sandcorp-daypage/issues/344)

### Inferences
- 실무 기본값은 다음과 같다. 재시도는 CI에서만 1~2회로 두고 flaky 결과를 별도로 집계한다. trace는 첫 재시도에서만 남긴다(`on-first-retry`, Playwright 기본 설정 템플릿의 일반적인 값). 샤딩으로 PR 검사 시간을 약 10분 안으로 맞춘다. 상습 플래키는 quarantine으로 격리하고 소유자에게 티켓을 만든다.
- 국내에서는 SDET 직군보다 "FE 개발자 + QA 엔지니어(자동화 담당)" 조합이 보이고, 플랫폼팀이 도구를 제공하는 모델(토스)이 대기업 쪽 흐름이다.

### Gaps
- 국내 기업의 플래키 비율, 샤딩 수, CI 비용(분·금액)을 공개한 1차 자료는 찾지 못했다.
- Slack의 "CI 실패율 56.76% → 3.85%" 수치는 2차 요약에만 있어 원문으로 확인하지 못했다.

## 5. 모니터링형 E2E (합성 모니터링, 운영 환경 주기 실행)

### Takeaway
E2E를 "배포 전 검사"뿐 아니라 **운영 환경 합성 모니터링**으로 쓰는 국내 사례가 분명히 있다. LY(LINE NEXT)는 Playwright 시나리오를 1분 주기 Kubernetes CronJob으로 돌리고, 장애 등급 분류와 Jira·Slack 자동화까지 묶었다. 미리디는 Checkly로 스모크와 API 모니터링을 한다.

### Cited Findings
- **LY(LINE NEXT DevOps, 시스템 이름 "Roly-Poly")**:
  - **전환 배경**: 외부 시스템(TTS)으로는 모니터링·변경 관리·장애 처리를 직접 통제할 수 없었다. 시나리오를 등록하려면 매번 다른 팀과 조율해야 했다. 또 낮은 등급 장애일수록 해결이 오래 걸렸다.
  - **대상과 주기**: Playwright로 DOSI Citizen·Store·IAM·Market의 로그인, 이동, 요소 노출을 검사한다. 제품마다 CronJob을 두고 `* * * * *`(매분) 실행하며, Helm values로 개별 중지를 설정한다.
  - **Playwright로 못 하는 앱**(예: Kaia Wallet)은 API 테스트로 대신한다. 200 응답과 JSON 키 존재를 확인한다.
  - **장애 등급**: 시나리오마다 `testRanks`로 `OUTAGE_RANK_MID`, `OUTAGE_RANK_LOW` 같은 등급을 매핑한다.
  - **Jira·Slack 연동**: 실패하면 같은 서비스의 열린 티켓이 있는지 확인하고, 없으면 티켓을 만든다. 스크린샷과 함께 담당 그룹을 태그해 Slack에 알린다. 이모지 반응(확인, 해결, 종료, 재확인)으로 티켓 상태를 바꾸고, 아무도 반응하지 않으면 10분마다 다시 알린다. 시나리오가 다시 통과하면 티켓을 자동으로 해결 처리한다.
  - **작성 시점**: 글에 2023년 1월~2024년 장애 데이터와 2024년 10월 스크린샷이 실려 있다.

  — [LY 기술 블로그](https://techblog.lycorp.co.jp/ko/smart-monitoring-system-with-playwright-and-jira)
- **미리디**: Checkly로 스모크 테스트를 자동 실행하고, API 응답 시간·상태 코드·데이터 형식·인증과 권한 문제(만료 토큰 등)를 실시간으로 감시한다. 코드가 바뀌면 회귀 테스트를 자동으로 돌린다. 언어별(한국어·영어·일본어) 서비스와 Chrome·Edge를 대상으로 한다. — [미리디 velog](https://velog.io/@miridih/%EB%AF%B8%EB%A6%AC%EB%94%94-QA-%EC%B1%95%ED%84%B0%EC%9D%98-E2E-%EC%9E%90%EB%8F%99%ED%99%94-%ED%85%8C%EC%8A%A4%ED%8A%B8%EB%A1%9C-%ED%9A%A8%EC%9C%A8%EC%84%B1-%EB%86%92%EC%9D%B4%EA%B8%B0)
- **스티비**: 지속 환경을 택한 이유 중 하나가 "운영 중인 시스템에서 주기적으로 돌려 문제를 일찍 발견"하는 것이었다. — [요즘IT](https://yozm.wishket.com/magazine/detail/2877/)
- **배포 직후 테스트**: Forge 앱에서 빌드 → 배포 → Playwright 테스트를 GitHub Actions 하나로 묶은 사례가 있다. — [오픈소스컨설팅 테크블로그](https://tech.osci.kr/forge-app-e2e-test-playwright/)

### Inferences
- 운영 합성 모니터링 E2E에서는 "오탐 억제"(재시도 상한, 연속 실패 확인, `networkidle` 회피)와 "장애 등급 매핑"이 핵심 설계 요소다. 테스트가 곧 알림 시스템이 되므로 플래키 비용이 CI보다 크다.
- 운영 대상 E2E는 읽기 위주 시나리오(로그인, 이동, 노출)로 제한된다. 결제처럼 부작용이 있는 흐름은 사례에 나오지 않는다.

### Gaps
- 국내 기업의 Checkly·Datadog Synthetics 도입 비용이나 운영 규모 수치는 찾지 못했다.

## 참고: AI 기반 E2E (다른 조사원 담당, 링크만 기록)
- 네이버페이 금융FE, "AI 에이전트를 위한 Playwright E2E 테스트 하네스" (ENGINEERING DAY 2026 발표를 옮긴 글, 본문은 403으로 열지 못함) — https://medium.com/p/43b437b842fa
- 라포랩스 QA: 테스트케이스 → LLM이 해석 → Playwright MCP가 실행 → 실패 건은 QA가 검토 — https://blog.rapportlabs.kr/78344
- 엑셈 LLM 플랫폼팀: Claude Code와 Playwright MCP로 테스트 자동화를 정착시키고, 실패 시 GitHub Issue를 자동 등록 — https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa
- SK DEVOCEAN, "TC = 프롬프트" (Cursor + Playwright) — https://devocean.sk.com/blog/techBoardDetail.do?ID=167378
- 인포그랩, Playwright MCP로 E2E 자동화 (2025-05-28) — https://insight.infograb.net/blog/2025/05/28/playwright-mcp/
- Tokyo Test Fest 2026, "E2E Test というハーネス" — https://speakerdeck.com/daishukojima/ttf2026-e2e-test-harness
