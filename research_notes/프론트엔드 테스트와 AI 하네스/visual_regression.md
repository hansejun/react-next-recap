# 시각적 회귀 테스트(Visual Regression Testing, VRT): 국내 실무 중심 (2023–2026)

## 1. 도구 지형과 비용 (Chromatic, Playwright toHaveScreenshot, Storybook, Percy, Applitools, reg-suit, BackstopJS, Argos 등)

### Takeaway
국내 팀은 비용 때문에 **Playwright `toHaveScreenshot()` + Docker(무료, 자체 운영)**로 가거나, Storybook을 이미 쓰면 **Chromatic(유료 SaaS, 리뷰 UI 제공)**을 쓴다. 일본에서는 storycap + reg-suit가 사실상 표준이었다. 유료 SaaS는 "스냅샷 수" 기준 과금이라 컴포넌트 × 모드(테마·뷰포트) 조합이 커질수록 비용이 급증한다.

### Cited Findings
- **Playwright 내장 비교**: 기준 이미지는 `<테스트명>-<n>-<브라우저>-<플랫폼>.png`(예: `example-test-1-chromium-darwin.png`)로 OS·브라우저별로 따로 저장된다. 공식 문서가 "렌더링은 OS, 버전, 설정, 하드웨어, 전원, headless 모드에 따라 달라지므로 기준 이미지를 만든 환경에서 테스트를 돌리라"고 경고한다. 기준 이미지가 없으면 연속 두 장이 일치할 때까지 찍어 마지막 것을 저장한다. 옵션: `threshold`(픽셀별 색상 허용치, 기본 0.2), `maxDiffPixels`, `stylePath`(캡처할 때 iframe 같은 변동 요소를 숨기는 CSS). 의도한 변경은 `npx playwright test --update-snapshots`로 갱신한다. `-snapshots` 디렉터리는 VCS에 커밋한다 — [Playwright Docs: Visual comparisons](https://playwright.dev/docs/test-snapshots)
- (참고, 공식 문서 이 페이지에서는 확인하지 못함) `animations: 'disabled'`, `maxDiffPixelRatio`, `mask` 옵션은 서드파티 가이드에서 자주 권장된다 — [Argos 블로그: Playwright VRT in CI](https://argos-ci.com/blog/playwright-visual-regression-testing-ci)
- **Chromatic 가격**: 무료 플랜은 월 5,000 스냅샷에 Chrome만 지원하고 추가 스냅샷은 $0.006이다. 유료 플랜은 월 $349에 85,000 스냅샷이다. 2025년 9월 Standard 플랜 이름이 Pro로 바뀌었다(검색 요약 기준이며 실제 가격은 라이브 페이지를 확인해야 한다). 서드파티 사이트는 초과 단가를 $0.008로 적어 공식 페이지와 다르다 — [Chromatic Pricing](https://chromatic.com/pricing), [Chromatic Billing docs](https://Chromatic.com/docs/billing)
- **Chromatic TurboSnap**: 의존성이 바뀌지 않은 스토리는 "turbosnap"으로 처리돼 0.2 스냅샷으로 과금되고, 어떤 테스트의 의존성도 바뀌지 않은 빌드는 스냅샷을 모두 건너뛴다(0 과금) — [Chromatic Billing docs](https://Chromatic.com/docs/billing)
- Vendr 추정 Chromatic 평균 계약액은 약 $38,000이다(2차 추정치) — [Vendr](https://www.vendr.com/marketplace/chromatic)
- **Argos**: 무료로 월 5,000 스크린샷, Pro는 월 $100이다. Playwright SDK로 캡처하고 Git 이력에서 고른 기준 이미지와 비교해 PR 상태 체크를 단다 — [Argos: Visual Testing for AI Coding Agents (2026-07-21, 2026-12-01 갱신)](https://argos-ci.com/blog/visual-testing-ai-coding-agents)
- **Storybook 9(2025)**: Vitest와 통합한 테스트 위젯에서 인터랙션·접근성·시각 테스트·커버리지를 함께 돌린다. 시각 테스트는 Chromatic 클라우드로 실행된다("parallelization and consistency across thousands of tests"). 설치는 `@chromatic-com/storybook` 애드온이다 — [Storybook 9 announce](https://storybook.js.org/announce/sb9), [Storybook Docs: Visual tests](https://storybook.js.org/docs/writing-tests/visual-testing), [InfoQ 2025-07](https://infoq.com/news/2025/07/storybook-v9-released)
- **reg-suit/reg-viz (일본)**: 로글래스(Loglass)의 2022년 12월 글은 VRT 도구를 비교하면서 storycap + reg-suit 조합이 가장 널리 쓰인다고 평가한다. Sansan, CyberAgent(ABEMA) 사례도 링크한다 — [Loglass (wantedly)](https://sg.wantedly.com/companies/loglass/post_articles/463738), [Classmethod 2024-05](https://dev.classmethod.jp/articles/visual-regression-testing-using-storycap-and-reg-suit/), [Quramy: reg-viz 발표](https://speakerdeck.com/quramy/reg-viz-vrt-tools)
- **11번가(2021, 오래된 자료)**: Percy·Chromatic·Applitools(유료)와 BackstopJS·Cypress Visual Regression(오픈소스)을 비교했다. 유료 도구는 소스 수준 통합이 안 돼 제외하고, 가장 단순하고 유연한 BackstopJS를 골랐다 — [11번가 기술블로그](https://11st-tech.github.io/2021/08/30/auto-regression-test/)
- **우아한형제들(2024-04)**: Chromatic은 유료라서, BackstopJS는 한글을 지원하지 않아서 제외하고 Playwright를 택했다. 무료이고 한글을 지원하며 E2E로 확장할 수 있고 HTML 리포트가 있다는 점이 이유였다 — [우아한형제들 기술블로그: 디자인 시스템에 시각적 회귀 테스트 적용하기](https://techblog.woowahan.com/17081/)
- **카카오엔터테인먼트(2023-02-23)**: BackstopJS로 VRT를 구축한 글이 있다(작성자 박수빈). 본문 수집에 실패해 세부 내용은 확인하지 못했다 — [카카오엔터 기술블로그](https://tech.kakaoent.com/front-end/2023/230223-backstopjs-vrt/)
- 개인 개발자(1ilsang, 2024-05)는 Cypress의 병렬 실행이 유료라는 점 때문에 Playwright를 택했다 — [1ilsang.dev](https://1ilsang.dev/post/visual-regression-test)

### Inferences
- 국내 사례에서 반복되는 선택 기준은 **① 비용(무료) ② 한글 폰트 렌더링 ③ 기존 E2E 도구와의 통합**이다. 그래서 2024년 이후 국내 자체 구축형의 기본값은 Playwright로 수렴하는 모습이다.
- SaaS(Chromatic, Percy, Applitools, Argos)를 쓰는 이유는 리뷰·승인 UI, 기준 이미지 이력, 클라우드 렌더링으로 얻는 일관성이다. 자체 구축하면 이 부분을 직접 만들어야 한다(11번가의 대시보드, 우아한형제들의 S3 리포트).

### Gaps
- Percy와 Applitools의 2025–2026 공식 가격, Lost Pixel·BackstopJS의 최근 동향은 출처를 확보하지 못했다.
- LY Corporation(LINE) 기술블로그의 reg-suit 글은 검색으로 찾지 못했다. reg-suit와 LINE의 관계는 확인하지 못했으니 단정하지 말 것.

## 2. 실무 운영: 무엇을 찍을지, 가짜 실패(flakiness) 처리, 리뷰·승인, 기준 이미지 관리

### Takeaway
실무의 기본값은 **디자인 시스템 컴포넌트의 상태별 Storybook 스토리를 격리된 iframe에서 찍는 것**이다. 가짜 실패의 주원인은 OS·폰트 렌더링 차이, 렌더링 완료 전 캡처, 애니메이션과 타이머, 동적 데이터와 서드파티 iframe이다. 해법은 **Docker로 환경 고정, 렌더 완료를 이벤트로 대기, 애니메이션·타이머 비활성화, 변동 영역 숨김/마스킹, 재시도**로 정형화돼 있다. 승인은 PR 단위로 하며, 의도한 변경이면 기준 이미지를 갱신한다.

### Cited Findings
- **우아한형제들(우아한공방, 2024-04-16, 금교영·이수정)**
  - 배경: 컴포넌트 115개, 단위 테스트 커버리지 91%인데도 "단위 테스트로는 확인할 수 없는 UI 변경 사항이 있습니다." 의존 컴포넌트와 전역 스타일 변경이 다른 컴포넌트에 번진다.
  - 테스트 대상: Storybook, 테스트 앱, 공식 문서 사이트 중 **Storybook**을 골랐다. 이미 115개 컴포넌트 모두 상태별 스토리가 있었고, iframe으로 격리 렌더링돼 요소를 따로 고를 필요가 없었다.
  - 가짜 실패 ①: `waitUntil: "networkidle"`로는 렌더링 완료를 보장하지 못했다. `addInitScript`로 `MutationObserver`를 주입하고 `exposeFunction`으로 Node에 알려, DOM 변경이 멈춘 뒤에 캡처했다.
  - 가짜 실패 ②: `setTimeout`으로 넘어가는 배너가 두 번째 슬라이드에서 찍히곤 했다. 테스트할 때는 `setTimeout`을 끄고 시간 의존 동작은 단위 테스트로 넘겼다.
  - CI(GitLab): MR 이벤트에서 MS Playwright Docker 이미지로 실행한다. Playwright 이미지가 사내망에 접근하지 못해 리포트를 S3에 올리는 Job을 분리했고, MR에 "View app" 링크를 단다. 기준 이미지 갱신은 `--update-snapshots`를 수동 Job으로 돌린다. 테스트를 통과해야 머지할 수 있다.
  - 리포트: expected/actual/diff 이미지와 트레이스 뷰어를 본다(예: "1% 픽셀 차이, 1,970 pixels").
  - 스스로 "아직 초기 단계"라고 적었다.
  — [우아한형제들 기술블로그](https://techblog.woowahan.com/17081/)
- **레몬베이스(GeekNews 2025-03-21 요약)**: ① 약 0.01%의 미세한 픽셀 차이로 가짜 실패가 났다. 원인은 OS·브라우저·디스플레이별 폰트 렌더링 차이였고 Docker로 환경을 통일했다. ② 로딩 중 UI가 찍히는 문제는 특정 텍스트가 보일 때까지 기다리는 유틸(`getByText` + `toBeVisible`)로 풀었다. ③ CSS 애니메이션, Canvas, SVG, WebGL 타이밍 차이는 애니메이션을 끄는 방식으로 풀었다. ④ 피드백·설문·챗봇 iframe 위젯은 캡처용 공통 CSS로 숨겼다. ⑤ 스크롤이 긴 페이지는 `fullPage: true`를 썼다. "완벽한 솔루션은 아니지만" 환경을 계속 다듬어야 한다고 결론 냈다 — [GeekNews](https://news.hada.io/topic?id=19878), [원문: 레몬베이스 블로그](https://blog.lemonbase.team/playwright-visual-comparisons%EB%A5%BC-%ED%99%9C%EC%9A%A9%ED%95%B4-%ED%9A%A8%EC%9C%A8%EC%A0%81%EC%9C%BC%EB%A1%9C-%EB%8D%94-%EC%95%88%EC%A0%84%ED%95%9C-%EA%B0%9C%EB%B0%9C-%ED%99%98%EA%B2%BD-%EB%A7%8C%EB%93%A4%EA%B8%B0-464790b5bd98)
- **11번가(2021)**: 배너, 자동 슬라이드, 실시간 검색어, 서버가 내려주는 상품 목록은 BackstopJS의 `hideSelectors`(visibility:hidden, 레이아웃 유지)와 `removeSelectors`(display:none)로 처리했다. 한 서버에 브라우저가 몰려 생긴 간헐 실패에는 TTL=3 재시도를 두고 0이 됐을 때만 알림을 보냈다. 평균 오류율이 약 11.6%에서 약 0.179%로 내려갔다(재시도는 근본 해결이 아닌 우회라고 인정). 리뷰 흐름은 PR 또는 스케줄 실행 → Slack 알림 → 자체 대시보드(Vue + NestJS, S3 + RDS)에서 전후 비교 → 의도한 변경이면 승인해 기준 이미지를 교체하는 순서다. 페이지별 이력 화면이 있다 — [11번가 기술블로그](https://11st-tech.github.io/2021/08/30/auto-regression-test/)
- **1ilsang(개인 블로그, 2024-05-06)**: 실패 원인을 6가지로 정리했다. OS 차이(이모지 렌더링), 브라우저·버전, 타임존 날짜, 리소스 로딩 타이밍, 애니메이션·타이머, 1px 차이다. 대응은 다음과 같다. CI에 `TZ: Asia/Seoul`을 주고 WebKit은 `timezoneId`를 설정한다. 고정 대기 `waitForTimeout(3000)` 대신 이미지 로드 완료와 `document.fonts.ready`를 기다린다("이미지가 3초보다 늦게 로딩되면 깨지는 불안정한 코드"). 동적 요소는 CI 빌드 플래그(`NEXT_PUBLIC_CI`)로 끄는데, 프로덕션 코드에 분기가 생긴다는 단점을 스스로 지적했다. DOM 스냅샷(`toMatchSnapshot`)과 화면 스냅샷(`toHaveScreenshot`)을 함께 쓴다. DOM 스냅샷은 구조 변경은 잡지만 CSS 변경은 잡기 어렵다. 팀이라면 Docker나 CI 전용 실행을 권한다 — [1ilsang.dev](https://1ilsang.dev/post/visual-regression-test)
- **Docker의 한계**: Docker는 변동을 줄이지만 OS, 브라우저 버전, 하드웨어, headless 차이까지 없애지는 못한다. ARM 같은 다른 아키텍처 이미지에서는 여전히 차이가 났다는 보고가 있다. 공식 Playwright 이미지의 버전을 고정해 같은 이미지로 기준 이미지를 만드는 것이 권장된다 — [adequatica: OS independent screenshot testing with Docker (2025-04-10)](https://adequatica.github.io/2025/04/10/operating-system-independent-screenshot-testing-with-playwright-and-docker.html), [Argos: Playwright VRT in CI](https://argos-ci.com/blog/playwright-visual-regression-testing-ci)
- **디자이너 협업 실패 사례(velog, 2024-04-14)**: 소규모 팀이 1개월 동안 Chromatic을 시범 운영했다. 디자이너는 Storybook 검수와 Jira 댓글에 익숙해서 Chromatic까지 확인하는 것을 번거로워했다. 스토리가 없던 상태라 모든 변경이 "new"로 잡혀 실제 변경을 구분하기 어려웠다. 디자이너는 Figma에 정의된 케이스만, 개발자는 추가 케이스까지 원해 스토리 범위를 두고 갈등했다. 실행할 때마다 드는 비용도 우려였다. 결국 "디자인팀은 chromatic 도입 반대"로 "흐지부지"됐고, 작성자는 Puppeteer로 경량 VRT를 직접 만드는 쪽으로 갔다 — [velog: 뚜까뚜까 chromatic 도입기](https://velog.io/@min_99/뚜까뚜까-chromatic-도입기)
- **실증 연구(arXiv, 2026-08)**: Chromatic을 쓰는 103개 저장소의 PR 307개를, VRT 없이 이미지만 첨부한 PR 299개와 비교했다. VRT PR은 머지율에는 차이가 없었다. 해결 시간(중앙값)은 약 3.8배 길고 토론 댓글은 약 10배 많았으며 코드 변경도 1.75~4.5배 컸다. VRT 결과는 리뷰 중반에 공유돼 "최종 관문"보다 논의를 이끄는 역할을 했다. 결함 분류는 Layout 39.7%, Appearance 27.5%, Color 14.8%, Text 9.5%, State 6.9%, Test 6.3%, Image 4.2%였다. 약 18.5%(35/189)는 스타일이 아닌 원인(정의되지 않은 상태, 콘텐츠 사라짐, 눈으로 보이지 않는 회귀)이었다. 겉보기에 무관한 파일의 변경으로 생긴 회귀도 잡았다 — [arXiv 2608.07020](https://arxiv.org/abs/2608.07020)

### Inferences
- **찍는 범위**: 디자인 시스템이나 공용 컴포넌트는 상태별 스토리 단위로 찍고(격리돼 결정적이다), 페이지 전체는 핵심 화면 몇 개에만 두면서 동적 영역은 마스킹하는 2단 구성이 실무 합의로 보인다. 페이지 전체 VRT는 동적 데이터 때문에 유지 비용이 크다(11번가: 페이지마다 수동 설정).
- **역할 분담**: 시간·상호작용 의존 동작은 단위·인터랙션 테스트로, "보이는 결과"는 VRT로 나눈다(우아한형제들의 `setTimeout` 사례). VRT는 단위 테스트가 놓치는 전역 스타일 전파와 무관한 파일 변경에 따른 회귀를 잡는 보완재다(우아한형제들 커버리지 91% 사례, arXiv 결과).
- **조직 비용**: VRT의 실제 비용은 도구값보다 **리뷰·승인 흐름을 누가 맡느냐**에 있다. 디자이너를 승인자로 넣으려다 실패한 사례가 있고, 연구에서도 VRT PR이 리뷰를 더 길게 만들었다.
- MSW나 고정 fixture로 데이터를 결정적으로 만들면 스크린샷이 안정된다. 동적 데이터 문제를 데이터 계층에서 푸는 방식이다(직접 인용 출처는 없는 추론).

### Gaps
- 토스(TDS), 당근(SEED), 카카오, 네이버, 컬리, 오늘의집의 VRT 운영을 공개한 글은 찾지 못했다. 당근 SEED는 저장소 소개에 멀티플랫폼 토큰과 Figma 연동만 있고 VRT 언급은 확인되지 않았다 — [daangn/seed-design](https://github.com/daangn/seed-design)
- FEConf, SLASH, 우아콘, if(kakao)의 VRT 전용 발표는 검색에서 확인되지 않았다(GeekNews 레몬베이스 글은 FEConf 발표와 무관).
- 카카오엔터 BackstopJS 글의 본문(설정, 가짜 실패 대응)은 수집하지 못했다.

## 3. 디자인 시스템·Storybook 주도 개발, 그리고 AI(에이전트의 시각 검증, AI 비교)

### Takeaway
2026년 패턴은 두 층이다. ① **에이전트의 실시간 자가 확인**: Playwright MCP나 Chromatic MCP로 브라우저를 열어 스크린샷과 접근성 트리를 본다. ② **CI의 결정적 비교 관문**: 승인된 기준 이미지와 비교한다. 벤더들도 "비교는 결정적으로 두고, AI는 해석 층에만 둔다"고 말한다. 스토리(상태 목록)는 에이전트가 무엇을 확인할지 알려 주는 체크리스트가 된다.

### Cited Findings
- **Argos(2026-07, 12월 갱신)**: "Agents cannot [see], so the pipeline has to see for them." 흐름은 에이전트 PR → CI가 Playwright로 캡처 → 기준 이미지와 비교해 PR 상태 체크 → 에이전트나 사람이 diff를 JSON으로 받아(`argos` CLI) 수정하거나 승인·거절하는 순서다. 에이전트의 역할을 reporter, first reviewer, self-healer로 구분한다. 리뷰를 제출하려면 개인 토큰이 필요하다. "The diff should stay deterministic; AI belongs in the interpretation layer above it." — [Argos 블로그](https://argos-ci.com/blog/visual-testing-ai-coding-agents)
- Argos는 Playwright MCP가 그 자체로는 회귀 도구가 아니므로 비교 플랫폼이 별도로 필요하다고 주장한다(벤더 주장) — [Argos: Playwright MCP and Visual Testing](https://argos-ci.com/blog/playwright-mcp-visual-testing)
- **Chromatic(Codrops, 2026-12-14, Chromatic 후원 글, Varun Vachhar)**: 에이전트는 UI를 볼 수 없다. 스크린샷 한 장으로는 수십 개 변형과 무엇이 깨졌는지 알 수 없다. 해법은 이렇다. 에이전트가 상태마다 스토리를 쓴다(확인할 것의 체크리스트). 테마와 뷰포트는 Chromatic modes로 둔다. 푸시할 때마다 시각·접근성·인터랙션을 검사한다. 결과는 Chromatic MCP로 읽어 의도한 변경인지 판단하고 고친다. 예시로 2 테마 × 4 뷰포트 × 3 상태를 검사해 낮은 대비, 갱신되지 않는 페이지네이션, 잘린 콘텐츠를 잡았다. 판단이 필요한 변경은 여전히 개발자가 리뷰한다(도식) — [Codrops](https://tympanus.net/codrops/2026/12/14/agents-ui-experts-chromatic/)
- Applitools와 Percy(BrowserStack)도 AI 코딩 도우미용 MCP 서버와 플러그인을 내놨다 — [Applitools MCP](https://applitools.com/blog/add-visual-testing-to-your-ai-workflow-with-the-applitools-mcp-server/), [Percy AI agents plugin](https://www.browserstack.com/docs/percy/ai-agents/visual-testing-plugin)
- 스크린샷 검사는 "기대대로 렌더되는지"를 확인할 뿐 "디자인이 좋은지"는 확인하지 않는다. 에이전트의 눈 확인은 반복 수정에 도움이 되지만, 시간에 따른 drift를 잡으려면 스크린샷 단언이 필요하고, 둘 다 단독으로는 정확성을 증명하지 못한다(2차 가이드) — [qaskills.sh](https://qaskills.sh/blog/claude-code-screenshot-frontend-verification-mcp)

### Inferences
- AI 하네스 설계에 쓸 원칙: **(a) 에이전트에게 상태 목록(스토리)을 먼저 쓰게 하거나 사람이 고정한다. (b) 비교 엔진은 픽셀·구조 diff로 결정적으로 둔다. (c) 기준 이미지 승인 권한은 사람에게 남긴다.** 에이전트가 `--update-snapshots`로 기준 이미지를 마음대로 갱신하면 테스트가 "항상 통과"하는 쪽으로 오염될 위험이 있다. Argos가 리뷰 권한을 개인 토큰으로 분리한 것도 이 경계를 둔 것으로 볼 수 있다.
- 스토리가 없는 상태는 검사되지 않는다. 에이전트의 자가 수정 품질은 스토리 커버리지에 묶인다(Codrops 글의 한계, 필자 해석).
- AI 관련 근거는 대부분 벤더 블로그다. 독립적인 수치(오탐률, 누락률)는 없다.

### Gaps
- 국내 기업이 AI 에이전트와 VRT를 묶어 운영한 공개 사례는 찾지 못했다.
- Applitools "Visual AI"(사람 눈과 비슷한 비교)의 정확도를 독립적으로 검증한 자료는 확보하지 못했다.

## 4. 접근성(ARIA) 스냅샷: 구조 회귀 테스트

### Takeaway
Playwright `toMatchAriaSnapshot()`(1.49+)은 접근성 트리를 YAML 템플릿과 비교한다. 픽셀 diff보다 렌더링 환경에 덜 민감하고 의미 구조(role, 이름, 계층)의 회귀를 잡는다. 그래서 VRT의 저비용 보완재이자 AI 에이전트가 읽기 좋은 검증 형식이다.

### Cited Findings
- `expect(page|locator).toMatchAriaSnapshot()`은 접근성 구조를 YAML 템플릿과 비교한다. 설정에서 모든 호출의 children 매칭 기본 모드를 정할 수 있다. 공식 문서는 자주 바뀌지 않는 구조의 회귀 검사에 적합하다고 설명한다 — [Playwright Docs: ARIA snapshots](https://playwright.dev/docs/aria-snapshots)
- 버전 이력: `toMatchAriaSnapshot`과 `ariaSnapshot()`은 1.49.0, `/children`·`/url` 매칭은 1.52, `page.ariaSnapshot()`은 1.59에서 추가됐다(일본어 2차 가이드, 공식 changelog로 재확인 필요). 갱신은 `npx playwright test -u`로 한다 — [issoh.co.jp](https://www.issoh.co.jp/md/tech/6230)
- Vitest Browser Mode도 ARIA 스냅샷을 지원한다 — [Vitest: ARIA snapshots](https://vitest.dev/guide/browser/aria-snapshots)
- 스냅샷은 버튼이 "있다"는 것만 보여 주고 클릭이 "동작한다"는 것은 증명하지 못하므로 일반 단언과 함께 써야 한다 — [qaskills.sh ARIA guide](https://qaskills.sh/blog/playwright-aria-snapshots-tomatchariasnapshot-guide)
- Playwright MCP는 접근성 트리를 읽어 에이전트에게 픽셀과 구조를 함께 제공한다 — [Argos: Playwright MCP and Visual Testing](https://argos-ci.com/blog/playwright-mcp-visual-testing)

### Inferences
- 구성 제안: 스타일 회귀는 픽셀 VRT로, 의미·구조 회귀는 ARIA 스냅샷으로, 동작은 인터랙션·E2E 단언으로 나눈다. ARIA 스냅샷은 텍스트(YAML)라 PR diff로 리뷰하기 쉽고 Docker나 폰트 문제가 없다. AI가 만든 UI의 접근성 구조 검증에 특히 잘 맞는다.

### Gaps
- 국내 팀이 ARIA 스냅샷을 운영에 도입한 공개 사례는 찾지 못했다.
