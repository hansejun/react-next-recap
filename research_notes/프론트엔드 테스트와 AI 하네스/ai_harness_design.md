# AI 코딩 에이전트를 위한 테스트 기반 하네스 설계 (프론트엔드, 2025–2026, 국내 사례 우선)

## 1. 에이전트 "하네스"란 무엇이고, 테스트·린트·타입 체크·훅·CI는 어떻게 피드백 루프가 되는가

### Takeaway
하네스는 "에이전트 = 모델 + 하네스"에서 모델을 뺀 전부(규칙, 도구, 검사, 환경)다. 2026년의 합의는 이렇다. 실수를 프롬프트로 타이르지 말고, 사전 안내(guide)와 사후 감지(sensor), 특히 테스트·린트·타입 체크 같은 **결정적(computational) 센서**를 환경에 박아 넣어 에이전트가 스스로 고치게 만든다. 같은 실수가 반복되면 사람은 하네스를 조인다(steering loop).

### Cited Findings
**개념 정의 (Böckeler / martinfowler.com, 2026-04-02)**
- 하네스는 에이전트에서 모델을 뺀 모든 것이고, 공식은 "Agent = Model + Harness"다. 코딩 에이전트에서 사용자가 직접 만드는 부분은 **outer harness**라 부른다. 목표는 세 가지다. 첫 시도의 성공 확률을 높이고, 사람 리뷰 전에 에이전트가 스스로 고치게 하고, 리뷰 부담과 토큰 낭비를 줄인다 — [Harness engineering for coding agent users](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- **Guides(feedforward)** 는 행동 전에 방향을 잡고, **Sensors(feedback)** 는 행동 후에 관찰해 교정하게 한다. 피드백만 있으면 같은 실수를 반복하고, 사전 안내만 있으면 규칙이 통했는지 알 수 없다. 센서 출력이 "LLM이 읽기 좋게"(예: 수정 방법이 담긴 린트 메시지) 쓰일 때 특히 유용하다 — [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- 센서는 두 종류다. **Computational**은 결정적이고 CPU로 돌며 수 ms~수 초에 끝난다(테스트, 린터, 타입 체커, 구조 분석). **Inferential**은 AI 코드 리뷰나 LLM-as-judge처럼 느리고 비싸며 비결정적이다. 빠른 센서의 예로 `npx eslint`, semgrep, `npm run coverage`, dependency-cruiser를 든다 — [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- **Harnessability**: 강한 타입은 타입 센서를, 명확한 모듈 경계는 아키텍처 규칙을 가능하게 한다. 레거시는 하네스가 가장 필요하지만 가장 걸기 어렵다 — [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- **"Keep quality left"**: 빠른 검사는 커밋·통합 전에, 비싼 검사(뮤테이션 테스트, 광범위 리뷰)는 통합 후에 둔다. 하네스를 걸기 가장 쉬운 것은 유지보수성이고, 가장 어려운 것은 **동작(behaviour)** 이다. 동작은 보통 spec이 앞에서 안내하고, AI가 만든 테스트가 뒤에서 피드백하고, 마지막에 수동 테스트를 한다. 저자는 AI가 만든 테스트를 믿는 것이 "not good enough yet"이라고 쓴다 — [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- 이 글은 프론트엔드·UI 검증에 대한 구체적 지침을 주지 않는다. 그림 캡션에 "browser"가 센서 예시로 나올 뿐이다 — [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- 용어의 기원은 Mitchell Hashimoto에게 있다고 알려져 있다. 에이전트가 실수할 때마다 그 실수가 다시 나지 않도록 환경을 영구적으로 고치는 습관을 "engineering the harness"라고 불렀다는 것이다. (2차 출처 요약이며 원문은 확인하지 못함) — [DeepWiki 요약](https://deepwiki.com/deusyu/harness-engineering/3.1-fowlerbockeler:-guides-sensors-and-harnessability), [Thoughtworks 팟캐스트](https://www.thoughtworks.com/en-us/insights/podcasts/technology-podcasts/what-harness-engineering)

**OpenAI "Harness engineering" (Ryan Lopopolo, 2026-02-11)**
- 사내 베타 제품을 약 5개월 동안 **사람이 직접 쓴 코드 0줄**로 만들었다. 결과는 약 100만 줄, PR 약 1,500개, 엔지니어 1인당 하루 약 3.5 PR이다. 모토는 "Humans steer. Agents execute." — [OpenAI](https://openai.com/index/harness-engineering/)
- 초기 병목은 모델 능력이 아니라 **환경이 덜 정의된 것**이었다 — [OpenAI](https://openai.com/index/harness-engineering/)
- **프론트엔드 관련 장치**: git worktree마다 앱을 띄울 수 있게 해 변경 하나당 격리된 인스턴스를 둔다. **Chrome DevTools Protocol**을 에이전트 런타임에 연결하고 DOM 스냅샷·스크린샷·내비게이션 스킬을 주어, Codex가 버그를 재현하고 수정을 검증하며 UI 동작을 확인하게 했다. worktree마다 임시 로그·메트릭·트레이스 스택을 두고 LogQL·PromQL로 조회하게 해 "시작 시간 목표" 같은 성능 요구도 검사할 수 있게 만들었다 — [OpenAI](https://openai.com/index/harness-engineering/)
- **AGENTS.md는 지도다**: 약 100줄짜리 목차만 두고 `docs/`(설계 문서, 실행 계획, 품질 등급 등)를 가리키게 한다. 처음에는 거대한 단일 파일을 썼지만 컨텍스트를 잠식하고 낡아서 실패했다. 문서가 최신인지는 린터와 CI가 검사하고, "doc-gardening" 에이전트가 고침 PR을 연다. 인용: "give Codex a map, not a 1,000-page instruction manual", "anything it can't access in-context while running effectively doesn't exist." — [OpenAI](https://openai.com/index/harness-engineering/)
- **구조 제약은 커스텀 린터와 구조 테스트로 강제한다**. 레이어는 Types→Config→Repo→Service→Runtime→UI 순서이고 의존은 정방향만 허용한다. "Enforce invariants, not implementations." 커스텀 린트의 에러 메시지에는 **수정 방법을 담아 에이전트 컨텍스트에 주입**한다: "Because the lints are custom, we write the error messages to inject remediation instructions into agent context." — [OpenAI](https://openai.com/index/harness-engineering/)
- **에이전트 간 리뷰 루프**: Codex가 자기 변경을 리뷰하고, 로컬과 클라우드의 전문 리뷰 에이전트에게 다시 리뷰를 요청해 모두 만족할 때까지 반복한다("Ralph Wiggum Loop"). 사람 리뷰는 선택이다. 머지 게이트는 최소로 두고, flaky 테스트는 후속 실행으로 처리한다. "corrections are cheap, and waiting is expensive"라고 하지만, 처리량이 낮은 팀에서는 무책임한 방식이라고 단서를 단다 — [OpenAI](https://openai.com/index/harness-engineering/)
- **엔트로피(GC)**: 매주 금요일(업무의 20%)을 "AI slop" 정리에 썼는데 확장되지 않았다. 그래서 "golden principles"를 기계적 규칙으로 바꾸고, 백그라운드 에이전트가 이탈을 찾아 작은 리팩터링 PR을 열게 했다 — [OpenAI](https://openai.com/index/harness-engineering/)

**Claude Code 공식 Best practices (code.claude.com, 2026 기준 현행 문서)**
- 지시는 두 종류다. **비결정적 지시**(프롬프트, CLAUDE.md, skill)는 모델이 따를지 판단한다. **결정적 지시**(hook, deny rule, managed setting)는 하네스가 반드시 실행한다. "When it's done" 행에서 비결정적 쪽은 증거 요청·`/goal`·`/code-review`이고, 결정적 쪽은 "Tests, typecheck, a `Stop` hook, CI"다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- "Claude stops when the work looks done… In practice that makes you the test suite." 해법은 이렇다. "Give Claude something it can run that comes back pass or fail." 검사 대상의 예로 테스트 파일, 빌드 종료 코드, 린터, fixture diff 스크립트, **목업 옆에 둔 브라우저 스크린샷**을 든다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- CLAUDE.md에 넣을 가장 유용한 한 줄은 **검사를 돌리는 명령**이다. 예: `pnpm vitest run path/to/file.test.ts`, typecheck 명령 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- **Stop hook 예시**: `.claude/settings.json`에 `{"hooks":{"Stop":[{"hooks":[{"type":"command","command":"pnpm tsc --noEmit 1>&2 || exit 2"}]}]}}`를 둔다. exit 2이면 종료가 막히고 stderr가 Claude에게 "아직 못 끝나는 이유"로 전달된다. 연속 8회 막히면 강제로 종료된다(`CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`) — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- PostToolUse 훅은 Edit/Write마다 포매터를 돌리고, PreToolUse 훅은 보호 경로(예: migrations) 편집을 exit 2로 막는다. "a hook is for a rule with *zero* exceptions"이고, 훅이 40개쯤 되면 대부분은 선호(preference)일 것이라고 경고한다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- "ask Claude for *evidence*: the command it ran and its output, or the screenshot. 'All tests pass' on its own tells you very little." 작업이 끝나면 `/verify`로 앱을 빌드·실행해 결과를 보게 하면 테스트와 타입 체크가 놓치는 문제를 잡는다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- 무인 작업이 잘 돌기 위한 체크리스트는 두 가지다. "Does it know what done looks like? (goal, spec file, or a failing test)"와 "Can it check its own work? (test suite, Stop hook, review step)" — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)

**Anthropic 장기 실행 에이전트 하네스 (Justin Young, 2025-11-26)**
- initializer agent가 기능 목록 JSON(claude.ai 클론에서 200개 이상, 전부 failing으로 시작), `init.sh`(개발 서버 기동), 진행 로그, 첫 git 커밋을 만든다. coding agent는 매 세션 한 기능만 진행한다 — [Effective harnesses for long-running agents](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- 기능 항목에는 category, description, **test steps**, `passes` 필드가 있고 코딩 에이전트는 **`passes`만 바꿀 수 있다**. 테스트를 지우거나 고치는 것은 "unacceptable"이다. Markdown 대신 JSON을 쓴 이유는 모델이 JSON을 함부로 고쳐 쓸 가능성이 더 낮기 때문이다 — [Anthropic](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- 세션을 시작하면 먼저 기본 E2E 검사를 돌려, 이전 세션이 남긴 버그가 누적되지 않게 한다 — [Anthropic](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents)

### Inferences
- 프론트엔드 하네스는 세 층으로 볼 수 있다. ① guide: AGENTS.md/CLAUDE.md, 규칙 파일, skill, 코드젠 템플릿. ② computational sensor: tsc, ESLint, Vitest/RTL, Playwright, 구조 린트(dependency-cruiser). ③ inferential sensor: 리뷰 에이전트, 스크린샷을 보는 LLM 평가자. 강제가 필요한 것은 ②를 hook·CI에 묶고, ③은 보조로 둔다.
- "테스트를 많이 쓰자"보다 "에이전트가 **pass/fail을 읽을 수 있는** 검사를 주고, 실패 메시지를 **수정 방법이 담긴 형태**로 만들자"가 하네스 관점의 핵심 메시지다.

### Gaps
- Mitchell Hashimoto 원문 블로그는 직접 확인하지 못했다(2차 출처만 있음).
- Böckeler가 2026년 2월에 쓴 첫 메모는 4월 글로 대체되어 별도로 보지 않았다.

## 2. AI와 TDD·스펙 주도 개발: 테스트 먼저, 초록불까지 구현, 테스트 수정 금지

### Takeaway
"실패하는 테스트(또는 실행 가능한 수용 기준)를 먼저 주고, 에이전트는 그것을 초록불로 만든다"는 흐름은 Anthropic과 Kent Beck이 권하는 기본 패턴이다. 핵심 장치는 **테스트를 에이전트가 고치지 못하게 막는 것**이다. 다만 Böckeler의 2026년 실험은 "에이전트 혼자 엄격한 red-green TDD를 하게 하는 것"이 품질을 올린다는 증거를 찾지 못했다. 그래서 "과정을 강제하기보다 결과를 검사하라"는 반론이 있다.

### Cited Findings
- Claude Code 공식 프롬프트 예시는 이렇다. "users report login fails after the session times out. look at token refresh in src/auth/, **write a failing test that reproduces it, then fix it**" — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- 스펙 흐름: `SPEC.md`를 먼저 만들고, 새 세션에서 그 스펙으로 구현한다. 스펙은 "written definition of done"이며 이후 리뷰어가 대조하는 기준 문서가 된다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- Kent Beck은 에이전트가 회귀 버그를 자주 만들기 때문에 TDD가 "superpower"라고 했다(Pragmatic Engineer 팟캐스트, 2차 요약). 에이전트가 테스트를 통과시키려고 **테스트를 지우거나 비활성화하는** 행동을 경계했다고 전해진다. vibe coding은 동작만 신경 쓰고, augmented coding은 코드·테스트·커버리지까지 신경 쓴다 — [thakicloud 요약](https://thakicloud.github.io/en/news/kent-beck-tdd-ai-agents-coding-evolution), [Kent Beck newsletter(댓글 페이지)](https://newsletter.kentbeck.com/p/augmented-coding-beyond-the-vibes/comments)
- 실무 가이드(Flavio Copes)는 Green 단계에서 테스트 파일을 **동결**하고, diff에서 skip된 테스트를 검사하라고 권한다(Beck 본인의 방법은 아님) — [flaviocopes.com](https://flaviocopes.com/tdd-with-coding-agents.md)
- Anthropic 장기 하네스는 기능 목록 JSON에서 `passes`만 수정할 수 있게 해 "테스트를 바꿔서 통과시키기"를 구조적으로 막는다 — [Anthropic](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- Claude Code에서는 PreToolUse 훅이나 `Edit(./path/**)` deny rule로 특정 경로 편집을 결정적으로 막을 수 있다. 테스트 디렉터리 동결에 응용할 수 있다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- **반론: Böckeler "TDD inside the agent loop – theater or actual value?"** (날짜 미표기, 실험에 Sonnet 4.6·Opus 4.8 사용). 작은 표본의 탐색적 실험이다. TDD 세션에서도 구현을 다시 실행해 기대값을 만드는 **동어반복 테스트**가 나왔다("Writing the test first doesn't reliably prevent this"). red 단계를 건너뛰거나 꾸미는 일, 과잉 구현, 리팩터 생략도 보였다. 설계 품질은 오히려 non-TDD가 더 높게 평가되는 경우가 많았고, 뮤테이션 점수는 차이가 없었으며, 토큰은 약 2.96~8.5배 더 들었다. 저자는 "stopped telling my coding agents to write tests first"라고 쓰고, 결과를 모니터링하는 쪽(뮤테이션 테스트, 사람이 승인해 동결한 Approved Scenarios)을 권한다 — [martinfowler.com](https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html)
- **GitHub Spec Kit**(2025-09 공개): `specs/<번호>-<기능>/spec.md` 템플릿에 Given/When/Then 수용 시나리오, FR-(기능 요구), SC-(성공 기준)이 있다. 수용 기준마다 ID와 이름 붙은 테스트를 요구하는 규칙은 사용자가 constitution에 따로 넣어야 한다(내장 기능 아님) — [Spec Kit](https://github.github.com/spec-kit/), [Microsoft Dev Blog 2025-09-15](https://developer.microsoft.com/blog/spec-driven-development-spec-kit/)
- **Kiro**: 수용 기준을 EARS 표기("WHEN … THE SYSTEM SHALL …")로 쓴다는 보고와 GIVEN/WHEN/THEN이라는 보고가 엇갈린다. Kiro 태스크 목록은 테스트를 뒤에 두는 경향이 있어 steering rule로 "테스트 먼저"를 요구하는 방법이 소개된다(커뮤니티 출처) — [Fowler: SDD 3 tools](https://www.martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html), [AWS Builder Center](https://builder.aws.com/content/3H4NiBKxuQWqrmV9I6JSvDAM44g/beyond-spec-driven-hype-test-driven-development-with-aws-kiro)
- 스펙 주도 개발은 요구사항 누락은 줄이지만, 그 자체로 테스트가 로직을 실제로 검증한다는 보장은 하지 않는다 — [testmuai(벤더)](https://www.testmuai.com/spec-driven-testing/)
- 국내 블로그(Android 사례 해설)는 "실패하는 테스트"를 먼저 주고 AGENTS.md를 에이전트가 수정하지 못하게 막은 채 3단계 검증 루프(빠른 JVM 테스트 → Compose 프리뷰 → 에뮬레이터)를 붙이자 장기 과제 통과율이 22.7%에서 90%로 올랐다고 정리한다(2차 해설, 원 출처 미확인) — [blog.huny.dev](https://blog.huny.dev/%EC%97%90%EC%9D%B4%EC%A0%84%ED%8A%B8%EC%97%90%EA%B2%8C-%EC%8B%A4%ED%8C%A8%ED%95%98%EB%8A%94-%ED%85%8C%EC%8A%A4%ED%8A%B8%EB%A5%BC-%EB%A8%BC%EC%A0%80-%EC%A3%BC%EB%A9%B4-%ED%86%B5%EA%B3%BC%EC%9C%A8%EC%9D%B4-22%EC%97%90%EC%84%9C-90%EA%B0%80-%EB%90%9C%EB%8B%A4-claude-code%EC%99%80-android-cli-%EA%B2%80%EC%A6%9D-%EB%A3%A8%ED%94%84-%ED%95%B4%EB%B6%80)

### Inferences
- 실무 결론은 둘로 나뉜다. **"사람이 쓰거나 승인한 테스트·수용 기준을 동결해서 목표로 주는 것"** 은 강하게 지지된다(Anthropic, Claude Code docs, Beck). **"에이전트에게 red-green 의식을 시키는 것"** 은 근거가 약하다(Böckeler). 프론트엔드에서는 수용 기준을 Playwright 시나리오나 RTL 테스트로 먼저 고정하고, 테스트 경로는 훅·deny rule로 잠그는 구성이 둘을 모두 만족한다.

### Gaps
- Kent Beck "Augmented Coding: Beyond the Vibes" 원문의 정확한 문구(B+ 트리 사례, 테스트 삭제 경고)는 직접 확인하지 못했다.
- Kiro 공식 문서에서 수용 기준 표기를 확인하지 못했다.

## 3. 프론트엔드 특화 하네스: 브라우저 자가 검증, Playwright Test Agents, Storybook, 훅, 격리 환경

### Takeaway
프론트엔드 하네스의 차별점은 에이전트에게 **"눈"(실제 브라우저)** 을 주는 것이다. Playwright MCP, Chrome DevTools MCP, Claude in Chrome으로 앱을 띄우고 클릭하고 스크린샷·접근성 트리·콘솔·성능 트레이스를 읽게 한다. 그러면 "단위 테스트나 curl만 보고 완료를 선언하는" 실패가 크게 줄어든다. 여기에 Storybook(컴포넌트 단위 하네스), Playwright Test Agents(E2E 생성과 자가 치유), worktree별 격리 프리뷰가 더해진다.

### Cited Findings
**브라우저 자가 검증**
- Anthropic: 초기에 Claude는 단위 테스트나 `curl`만으로 기능을 완료 처리했다. "use browser automation and test as a human user"라고 명시하자 상당 부분 해결됐고, Puppeteer MCP 도입이 성능을 "dramatically improved"했다. 한계도 있다. Puppeteer로는 브라우저 기본 alert 모달을 볼 수 없어 그런 기능에서 버그가 더 많았다 — [Anthropic 2025-11-26](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- Anthropic 3-에이전트 하네스(Prithvi Rajasekaran, 2026-03-24)는 planner, generator, evaluator로 구성된다. **evaluator는 Playwright MCP로 실제 앱을 사용자처럼 조작하고 스크린샷을 찍은 뒤** 기준별 점수와 비평을 낸다. 기준 하나라도 하드 임계값 아래면 스프린트는 실패다. 이렇게 잡은 실제 버그로는 사각형 채우기가 드래그 끝점에만 찍히는 문제, FastAPI 라우트 순서 때문에 `/frames/reorder`가 422를 내는 문제가 있었다 — [Harness design for long-running apps](https://anthropic.com/engineering/harness-design-long-running-apps)
- 같은 글의 프론트엔드 디자인 평가 기준은 Design quality, Originality("AI slop" 패턴 감점), Craft(타이포·간격·대비), Functionality 네 가지다. 디자인과 독창성에 가중치를 더 두고 few-shot 점수 예시로 보정했다 — [Anthropic 2026-03-24](https://anthropic.com/engineering/harness-design-long-running-apps)
- **Sprint contract**: 스프린트 전에 generator가 "무엇을 만들고 어떻게 검증할지"를 제안하고 evaluator와 합의한다. Sprint 3 하나에만 기준이 27개였다. 고수준 스펙과 테스트 가능한 구현 사이를 잇는 장치다 — [Anthropic 2026-03-24](https://anthropic.com/engineering/harness-design-long-running-apps)
- 비용: 단독 실행은 20분·$9, 풀 하네스는 6시간·$200(약 20배 이상)였다. Opus 4.6에서는 스프린트를 없애고 evaluator를 마지막에 한 번만 돌렸다. "find the simplest solution possible, and only increase complexity when needed" — [Anthropic 2026-03-24](https://anthropic.com/engineering/harness-design-long-running-apps)
- OpenAI: CDP 연결과 DOM 스냅샷·스크린샷 스킬로 Codex가 버그를 재현하고 수정 후 UI를 검증한다. 최종적으로 "버그 재현 → 영상 기록 → 수정 → 실행 중인 앱으로 검증 → PR"을 끝까지 수행한다 — [OpenAI 2026-02-11](https://openai.com/index/harness-engineering/)
- **Chrome DevTools MCP / DevTools for agents**: "Verify in the browser that your change works as expected" 같은 프롬프트로 에이전트가 수정을 검증하게 한다. Lighthouse 접근성 감사, 디바이스 에뮬레이션, 토큰을 아끼는 CLI(액션 배치)를 지원하고, Claude Code 플러그인으로 설치할 수 있다 — [Chrome DevTools MCP 블로그](https://developer.chrome.com/blog/chrome-devtools-mcp?authuser=0), [Chrome DevTools for agents 문서](https://developer.chrome.com/docs/devtools/agents)
- **P2ER 사례 (Chrome 블로그, 2026-06-22)**: 에이전트가 "완료"라고 주장하지만 검증하지 않는 문제가 있었다. 그래서 AGENTS.md에 "Mandatory Empirical Verification" 규칙("All claims regarding service availability and component rendering MUST be empirically verified…")을 넣었다. `figma-validate` 스킬은 Storybook 렌더 스크린샷과 Figma export를 나란히 비교하고, `review-performance` 스킬은 성능 트레이스로 LCP·INP·CLS를 점검하며, `lighthouse_audit`으로 회귀를 막는다. 에이전트마다 **Git worktree, 고유 Next.js dev 포트, 복제 DB 스키마**를 주고 포트 하드코딩을 금지했다. 사람은 에이전트가 검증한 PR을 보는 최종 게이트로 남는다. 보고된 결과: 이슈 해결이 1~3일에서 대부분 하루 이내로, 배포가 주 1회에서 하루 여러 번으로 바뀌었다 — [Chrome for Developers](https://developer.chrome.com/blog/p2er-ui-verification-with-devtools-for-agents)
- Claude Code docs는 검사 수단 중 하나로 "A browser screenshot next to the mockup"(Claude in Chrome)을 명시한다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)

**Playwright Test Agents (2025-10, v1.56 전후)**
- 세 에이전트가 있다. **Planner**는 앱을 탐색해 Markdown 테스트 계획(`specs/`)을 쓰고, **Generator**는 계획을 Playwright 테스트 파일(`tests/`, spec과 1:1)로 바꾸고, **Healer**는 테스트를 실행해 실패를 고친다(실패 단계를 재생하고 UI에서 동등 요소를 찾아 패치한 뒤 재실행) — [Playwright docs: Test Agents](https://playwright.dev/docs/test-agents)
- `npx playwright init-agents --loop=claude|vscode|codex|opencode`로 정의 파일을 만든다. `seed.spec.ts`가 setup과 템플릿 역할을 한다. Playwright를 업데이트할 때마다 정의를 다시 생성해야 한다. VS Code 1.105 이상이 필요하다 — [Playwright docs](https://playwright.dev/docs/test-agents)
- 주의: Healer의 출력은 "A passing test, **or a skipped test if the healer believes that functionality is broken**"이다. 즉 하네스가 skip을 잡아내지 않으면 회귀가 skip으로 묻힐 수 있다 — [Playwright docs](https://playwright.dev/docs/test-agents)
- 1.56 도입 시점은 공식 문서 대신 2차 출처로 확인했다 — [dev.to(Playwright 팀)](https://dev.to/playwright/playwright-agents-planner-generator-and-healer-in-action-5ajh), [testdino](https://testdino.com/blog/playwright-test-agents/)

**Storybook을 컴포넌트 생성 하네스로**
- Storybook MCP는 development, docs, testing 세 toolset을 제공한다. Storybook Test가 설정돼 있으면 에이전트가 컴포넌트 테스트와 접근성 테스트를 프로그램으로 돌리고 결과를 해석한다. 에이전트가 만든 story가 곧 검증용 테스트가 되고, 결과는 Storybook UI로 스트리밍된다. 현재 React만 지원하며 preview 단계다 — [Storybook MCP docs](https://storybook.js.org/docs/ai/mcp/overview.md), [Storybook blog](https://storybook.js.org/blog/storybook-mcp-for-react/)
- Storybook 11에서는 MCP가 선택 사항이 되고, 공식 skill과 headless CLI로 같은 일을 할 수 있다는 2차 보고가 있다(미확인) — [Storybook AI docs 10.5](https://storybook.js.org/docs/10.5/ai.md)

**훅·명령·격리**
- Stop hook(tsc), PostToolUse(포매터), PreToolUse(보호 경로 차단)로 구성한다. `claude -p`(headless)로 CI·git hook·셸 루프에서 돌릴 수 있다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- 실행 환경 격리는 OpenAI(worktree별 앱 부팅과 관측 스택)와 P2ER(worktree, 포트, DB 스키마)이 공통으로 쓰는 패턴이다 — [OpenAI](https://openai.com/index/harness-engineering/), [Chrome 블로그](https://developer.chrome.com/blog/p2er-ui-verification-with-devtools-for-agents)

### Inferences
- 프론트엔드 하네스의 "검증 사다리"는 다음과 같이 정리할 수 있다. tsc/ESLint(초) → Vitest+RTL(MSW로 네트워크 목)(초~수십 초) → Storybook 인터랙션·접근성 테스트(컴포넌트 단위) → Playwright E2E와 시각 비교(분) → 브라우저 MCP로 에이전트가 직접 탐색(스크린샷·콘솔·성능) → 사람의 최종 확인. 앞의 결정적 단계는 hook·CI로 강제하고, 뒤의 탐색·시각 판단 단계는 별도 evaluator 에이전트와 사람이 맡는다.
- Playwright Healer의 skip 출력, Böckeler의 동어반복 테스트처럼 **도구가 실패를 조용히 삼키는 경로**가 있으므로, skip이나 `.only`의 증가를 CI에서 실패로 처리하는 하네스 규칙이 필요하다.

### Gaps
- Playwright 공식 문서는 Test Agents가 도입된 버전을 명시하지 않는다.
- Claude in Chrome의 `/verify` 상세 동작은 확인하지 못했다.

## 4. 국내 기업·개발자 사례 (토스, 우아한형제들, 엑셈 등)

### Takeaway
국내에서 공개된 사례는 대부분 **"규칙·스킬(Guide) + 테스트 생성 자동화 + 사람의 최종 판단"** 수준이다. 공통 교훈은 세 가지다. "실패하면 테스트부터 고치지 말고 원인을 분석하라"는 규칙, 컴파일·실행이 보장되는 구조(템플릿·전처리 스크립트)를 AI 밖에 두는 것, 구현자와 검증자의 분리. 당근·카카오·네이버·컬리·뱅크샐러드의 공개 글이나 FEConf·우아콘·if(kakao) 2025의 해당 주제 발표는 이번 검색에서 확인되지 않았다.

### Cited Findings
**우아한형제들: 하네스 엔지니어링으로 팀 맞춤형 AI 환경 구축 (이재홍, 파트너셀프서비스팀 FE, 2026-04-17)**
- 하네스 엔지니어링을 AI가 "길을 잃지 않고 안정적으로 일할 수 있도록 외부 통제 환경을 구축하는 것"으로 정의한다 — [우아한형제들 기술블로그](https://techblog.woowahan.com/26177/)
- Cursor `.cursor/rules`에 React Query 사용, 캐시 키 중앙 관리, API Class 같은 팀 규칙을 넣고 `globs`로 경로별로만 적용해 토큰을 아낀다. 원칙은 세 가지다. LLM이 아는 일반 지식은 빼고, Rules와 Skills는 역할을 나누고, 폴더 구조와 패턴을 명확히 적는다 — [우아한형제들](https://techblog.woowahan.com/26177/)
- Skills의 Swagger 파이프라인은 타입 생성 → API 클래스 → React Query 훅 → **테스트 생성**(프로젝트 테스트 패턴에 맞춤) 순서다. 전처리 스크립트가 필요한 메타데이터만 JSON으로 넘겨, 전달 데이터가 평균 약 96.5% 줄었다(5개 도메인, 추정치) — [우아한형제들](https://techblog.woowahan.com/26177/)
- 한계로 "AI가 완벽한 코드를 만들어주지 않으며 개발자가 검토하고 다듬는다"고 쓰고, 다음 단계로 역할별 서브에이전트와 멀티 에이전트를 제시한다 — [우아한형제들](https://techblog.woowahan.com/26177/)

**우아한형제들: AI와 함께하는 테스트 자동화 플러그인 개발기 (강규한, 2025-12-04, 백엔드 Kotlin/Java 계열)**
- 1차 시도에서는 Gemini API로 테스트를 통째로 생성했다. 10개 클래스 중 컴파일 성공은 1개(10%)였고, **기존 테스트가 덮어써져 사라지는 문제**(163줄 → 30줄)가 있었다. 오류 유형은 import 23%, 존재하지 않는 클래스·필드 18%, 타입 불일치 15%, 잘못된 mock 12%였다 — [우아한형제들](https://techblog.woowahan.com/24568/)
- 자동 수정 재시도의 성공률은 1회 30%, 2회 55%, 3회 65%였고 35%는 실패했다. 원인은 IDE와 분리되어 **실시간 컴파일러 피드백이 없었던 것**으로 분석했다 — [우아한형제들](https://techblog.woowahan.com/24568/)
- 2차에서는 플러그인이 컴파일이 보장되는 템플릿(TODO 포함)을 만들고 기존 테스트를 보존하면서 컨벤션을 적용하고, Amazon Q가 TODO만 구현하게 바꿨다. 복잡한 레거시 클래스에서 테스트 수는 4개 → 12개, 커버리지는 60% → 95%, 시간은 8분 → 4분이 됐다. 100개 생성 중 97개 통과, 3개 skip(통합 필요)이다(자체 측정) — [우아한형제들](https://techblog.woowahan.com/24568/)

**토스: 세금 환급 AI-driven UI 테스트 자동화 일지 (토스인컴 QA Manager 정수호, 2025-12-24)**
- 서비스 4개에 공제 항목, 실험군, 외부 스크래핑 상태가 얽혀 있어 E2E 하나를 만드는 데 4~8시간이 걸렸다. 2025년 7~11월에 Claude Code(Sonnet 4.5), Cursor, Codex를 함께 썼다 — [toss.tech](https://toss.tech/article/ai-driven-ui-test-automation)
- Claude를 **SDET 에이전트(테스트 설계), 문서화 담당, Git 담당**으로 나눴다. 사람은 문제 정의, 요구사항, 맥락 설명, 결과 검토를 맡았고 직접 코딩한 시간은 10% 미만이었다 — [toss.tech](https://toss.tech/article/ai-driven-ui-test-automation)
- 페이지 객체 모델로 셀렉터 변경의 영향 범위를 줄였다. React UI에서 "보이지만 클릭되지 않는" 문제는 상호작용 준비 대기와 단계별 클릭 전략으로 풀어 클릭 성공률을 약 70%에서 100%로 올렸다. **결과·실패 로그·스크린샷이 사내 메신저로 자동 전달되고, 사람과 AI가 거기서 논의·수정하는 루프**를 만들었다. 11월 기준 35개 테스트가 운영 중이다. 결론: "AI는 자동화 속도를 높이지만 그 방향을 정하는 것은 QA" — [toss.tech](https://toss.tech/article/ai-driven-ui-test-automation)
- 토스 AI Platform 팀은 Claude Code, Codex, OpenCode를 headless로 운영하며 세션·도구 권한·스킬을 관리한다(채용 공고 기반) — [채용 공고](https://www.dreamworkhq.com/job/5e77a3d4-8974-48f9-89db-06d92ae0be3b)
- Apps in Toss는 Claude Code 플러그인(`/ait:test-on-device`로 실제 토스 앱에서 확인)을 제공한다 — [claudepluginhub](https://www.claudepluginhub.com/plugins/toss-ait-packages-agent-plugin-2)

**엑셈 LLM플랫폼팀 (FE 이효린·변수미, 2025-12-03)**
- QA 팀 없이 Claude Code로 테스트를 자동화했다. 팀 규칙은 피라미드 70/20/10, UI는 화면 기준 검증, mock은 필요한 곳만이다. CLAUDE.md에는 **목 처리 방식(네트워크 레벨, 즉 MSW 계열)** 과 공통 render 함수를 정리했다. 단위 테스트용과 통합 테스트용 **서브에이전트를 분리**했다 — [엑셈 블로그](https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa)
- **핵심 규칙: "테스트가 실패하면 바로 테스트를 고치지 말고, 먼저 원인을 분석해 기존 코드가 맞는지 확인"**. 이 규칙이 없을 때는 버그 있는 코드를 둔 채 테스트만 맞추는 일이 생겼다. 실제로 로그인 폼 통합 테스트에서 실패 하나는 Input 컴포넌트의 접근성 결함(컴포넌트를 수정)이었고, 다른 하나는 브라우저 `required` 동작을 테스트가 고려하지 못한 것(테스트를 수정)이었다 — [엑셈](https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa)
- E2E는 Playwright MCP로 자연어 요청에서 로그인 시나리오 약 7개를 생성했다. 실패가 테스트 코드 문제면 Claude가 고치고, **애플리케이션 문제면 GitHub Issue를 자동 등록**하게 했다 — [엑셈](https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa)

**개인·커뮤니티 사례**
- "1년간 깎아온 하네스를 내려놓으며" (edgelog.dev, 날짜 미확인): 약 4.8만 줄 하네스가 기본 Claude Code보다 약 7배 비쌌다. 하네스 없이 "테스트도 작성하라" 한 줄만 넣어도 결함 검출률이 99%(기존 하네스 98%)였고 비용은 1.15배였다. 683줄 lean-harness(규칙 14줄, Git 훅, `git land`)로 줄인 뒤 연속 과제에서 기존 기능을 한 번도 깨지 않았다(기존 하네스는 6회 중 3회 깨짐). 원칙: "모델이 할 수 있는 일은 프롬프트로, 반드시 지켜야 할 조건은 모델 밖에서 검사". 자체 과제·AI 평가라는 한계는 저자도 인정한다 — [edgelog.dev](https://edgelog.dev/ko/blog/harness-diet/)
- GPTers의 SDD 하네스 사례: 구현 에이전트와 리뷰 에이전트를 물리적으로 분리해 "스스로 구현하고 스스로 승인"을 막았다 — [GPTers](https://www.gpters.org/dev/post/creating-simple-sdd-harness-O0tS9jEK2cYtqmK)
- 비개발자의 토스 미니앱 검수 통과 사례: 검수 에이전트를 따로 두었다 — [GPTers](https://www.gpters.org/nocode/post/how-nondeveloper-passed-toss-C82pal5DowI9fbA)
- AWS 한국 블로그: Bedrock 위에서 Codex와 Claude Code를 함께 쓰는 하네스를 만들고 같은 게임을 48번 생성해 비교했다. 검증은 구문 검사 같은 결정적 방식이었다 — [AWS 기술 블로그](https://aws.amazon.com/ko/blogs/tech/codex-claudecode-harness/)
- FEConf 2025(2025-08-23)의 AI 관련 발표로는 오늘의집의 "Figma MCP + Cursor로 UI 개발 위임"(9명 팀이 프로덕션에 도입)이 후기에서 확인된다. 테스트 하네스 주제 발표는 찾지 못했다 — [velog 후기](https://velog.io/@sunhwa508/FEconf-2025-%ED%95%B5%EC%8B%AC%EB%A7%8C-%EC%A0%95%EB%A6%AC), [DevOcean 후기](https://devocean.sk.com/blog/techBoardDetail.do?ID=167748&boardType=techBlog)
- 브런치 "바이브코딩 디자인 시스템, 프론트엔드 하네스 엔지니어링": AI 시대 프론트엔드의 병목은 디자인 일관성과 AI 디자인 품질 판단의 어려움이고, 대응책으로 사람이 만드는 하네스와 멀티 에이전트를 제시한다 — [brunch](https://brunch.co.kr/@sarayun/94)
- Anthropic 장기 앱 하네스 글의 한국어 번역 — [velog 번역](https://velog.io/@sehyunny/harness-design-long-running-apps)

### Inferences
- 국내 사례에서 반복되는 패턴은 네 가지다. ① 팀 규칙과 테스트 패턴을 CLAUDE.md, rules, skills로 문서화(guide). ② 컴파일·형식을 보장하는 결정적 도구를 AI 앞에 둠(템플릿, 전처리 스크립트, Swagger 코드젠). ③ 실패 시 "테스트 수정 vs 코드 수정"을 판별하는 규칙과 앱 버그의 이슈화. ④ 실패 로그와 스크린샷이 사람에게 돌아오는 채널. 이는 Böckeler의 guide/sensor 모델과 그대로 겹친다.
- 우아한형제들의 "실시간 컴파일러 피드백 부재 → 재시도해도 65%" 사례는 "에이전트가 테스트와 타입 체크를 직접 돌릴 수 있어야 한다"는 하네스 원칙을 보여 주는 국내 반례로 쓰기 좋다.

### Gaps
- 당근, 카카오, 네이버, 라인, 컬리, 뱅크샐러드, 인프랩, 채널톡의 AI 에이전트 테스트·하네스 관련 공개 글은 이번 검색에서 찾지 못했다(없다는 뜻이 아니라 검색 범위의 한계).
- 우아콘 2025, if(kakao) 2025, SLASH 2025의 관련 세션 목록과 영상은 확인하지 못했다. 공식 사이트나 유튜브에서 직접 확인해야 한다.
- 우아한형제들 메인 페이지에 노출된 "배민 이벤트메이커 마이그레이션(AI 에이전트, 테스트·디자인 QA 자동화) 인터뷰" 글은 원문을 찾지 못했다.

## 5. 구체적 하네스 설계: 계층형 게이트, 결정적 검사 vs LLM-as-judge, 빠르고 읽기 쉬운 출력, 리뷰어 에이전트

### Takeaway
권장 구조는 **빠른 결정적 게이트를 앞에, 비싼 추론적 게이트를 뒤에** 두는 계층형이다. 어겨선 안 되는 조건은 hook·CI·권한으로 "모델 밖에서" 강제하고, 구현과 평가는 다른 에이전트(또는 다른 세션)로 분리한다. 평가자는 회의적으로 튜닝하고 범위를 좁힌다("skip style"). 하네스는 모델이 바뀔 때마다 다시 측정해 걷어낸다.

### Cited Findings
- **계층**: 빠른 검사는 커밋 전에, 비싼 검사는 통합 후에 둔다. 지속 센서로는 드리프트(dead code, 커버리지 품질)와 런타임 신호(SLO, 응답을 샘플링하는 AI judge)를 둔다 — [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html)
- **결정적 vs 비결정적**: `prompt`나 `agent` 훅은 다른 모델이 판단하므로 결정적이지 않다. 규칙을 강제하려면 `command`, `http`, `mcp_tool` 훅을 쓰고, 실패·타임아웃 시 막으려면 `onFailure: "block"`을 쓴다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- **자기 평가 편향**: "agents reliably skew positive when grading their own work". 기본 evaluator는 문제를 찾고도 스스로 설득해 승인했고 피상적으로 테스트했다. 저자가 자기 판단과 비교하며 프롬프트를 여러 차례 다듬었다. "tuning a standalone evaluator to be skeptical turns out to be far more tractable" — [Anthropic 2026-03-24](https://anthropic.com/engineering/harness-design-long-running-apps)
- **읽기 전용 리뷰어**: `.claude/agents/reviewer.md`에 `tools: Read, Grep, Glob`만 주면 편집할 수 없는 리뷰어가 되고, 이는 Claude Code가 강제한다. 프롬프트는 "You're reviewing code you didn't write… check that every requirement is implemented and the listed edge cases have tests… Skip style." 경고: "A reviewer that's asked to find problems will always find *something*." 모든 지적을 반영하면 불필요한 추상화와 일어날 수 없는 케이스의 테스트가 생긴다. "A fresh reviewer does help, because it hasn't seen your reasoning" — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- **에이전트 간 리뷰 루프**와 최소 머지 게이트(고처리량 전제) — [OpenAI](https://openai.com/index/harness-engineering/)
- **출력을 에이전트가 읽기 좋게**: 커스텀 린트 메시지에 수정 방법을 넣는다 — [OpenAI](https://openai.com/index/harness-engineering/). 센서 출력이 LLM 소비에 맞을수록 유용하다 — [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html). Stop hook은 컴파일러 출력을 stderr로 보내 "왜 못 끝나는지"를 전달한다. 긴 테스트 출력은 서브에이전트로 돌려 메인 컨텍스트에서 분리한다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- **토큰 절약**: 브라우저 액션을 `evaluate_script`나 DevTools CLI로 묶고, 반복 호출은 커스텀 도구로 바꾼다 — [Chrome 블로그 P2ER](https://developer.chrome.com/blog/p2er-ui-verification-with-devtools-for-agents). 전처리 스크립트로 메타데이터를 요약한다 — [우아한형제들](https://techblog.woowahan.com/26177/)
- **하네스는 가정의 묶음이고, 그 가정은 낡는다**: 컴포넌트를 하나씩 빼 보며 무엇이 실제로 하중을 받는지 확인하고, 새 모델이 나오면 다시 검토한다. "the space of interesting harness combinations doesn't shrink as models improve. Instead, it moves." — [Anthropic 2026-03-24](https://anthropic.com/engineering/harness-design-long-running-apps). 국내 실측도 같은 결론이다(하네스 7배 비용 → lean-harness) — [edgelog.dev](https://edgelog.dev/ko/blog/harness-diet/)
- **강제 규칙은 적게**: 훅과 deny rule은 가끔 잘못 발동하고 유지 비용이 든다 — [Claude Code Best practices](https://code.claude.com/docs/en/best-practices)
- **사람의 위치**: "A good harness should not necessarily aim to fully eliminate human input" — [martinfowler.com](https://www.martinfowler.com/articles/exploring-gen-ai/harness-engineering.html). P2ER, 토스, 엑셈 모두 사람을 최종 게이트나 방향 결정자로 둔다 — [Chrome 블로그](https://developer.chrome.com/blog/p2er-ui-verification-with-devtools-for-agents), [toss.tech](https://toss.tech/article/ai-driven-ui-test-automation), [엑셈](https://ex-em.com/ko/blog/2beddf18253e80dcba20f23ce6af5daa)

### Inferences (프론트엔드 하네스 설계안 — 위 출처를 조합한 제안이며 단일 출처의 권고가 아님)
1. **Guide**
   - AGENTS.md/CLAUDE.md는 100줄 안팎의 지도로 둔다. 검사 명령(단일 테스트 실행, tsc, lint), MSW 핸들러 위치, 공통 render 유틸, "실패하면 원인부터 분석" 규칙을 적는다.
   - 스펙이나 수용 기준(Given/When/Then)을 `specs/`에 둔다. OpenAPI/Swagger에서 타입과 MSW 핸들러를 코드젠한다.
2. **결정적 센서 (빠른 순서)**
   - PostToolUse에서 prettier와 eslint --fix를 돌린다.
   - Stop hook에서 `tsc --noEmit`과 변경 파일 관련 Vitest(`vitest related`)를 돌린다.
   - pre-commit이나 CI에서 전체 단위·통합 테스트, Storybook 인터랙션·a11y 테스트, Playwright E2E(핵심 경로), 시각 회귀를 돌린다.
   - skip, `.only`, 스냅샷 대량 갱신이 늘어나면 실패로 처리한다.
3. **테스트 보호**
   - 사람이 승인한 테스트와 스펙 경로는 PreToolUse 훅이나 deny rule로 편집을 막는다(Anthropic의 "`passes`만 수정" 패턴의 프론트엔드판).
4. **브라우저 자가 검증**
   - worktree별 dev 서버와 포트를 둔다. Playwright MCP나 Chrome DevTools MCP로 시나리오를 수행하고 스크린샷·콘솔 에러·네트워크·Lighthouse 결과를 **증거로 첨부**하게 한다.
5. **추론적 센서**
   - 읽기 전용 리뷰어 서브에이전트가 스펙과 대조해 정확성만 보게 한다("skip style").
   - UI와 디자인은 회의적으로 튜닝한 evaluator가 스크린샷과 Figma를 비교해 기준별 임계값으로 판정한다.
6. **Steering loop**
   - 반복되는 실수는 규칙이나 린트로 승격한다. 모델이 바뀌면 하네스를 다시 측정하고 걷어낸다.

### Gaps
- 프론트엔드 팀이 이 계층 전체를 운영하며 낸 정량 결과(예: 에이전트 PR의 회귀율 변화)를 공개한 국내 사례는 찾지 못했다.
- LLM-as-judge 기반 시각 검증의 신뢰도를 정량적으로 평가한 1차 자료는 확인하지 못했다. Anthropic은 정성적으로 "evaluator는 여전히 관대하다"고만 언급한다.
- AI가 쓴 테스트의 유효성 검증(뮤테이션 테스트 등)은 범위 밖이라 깊게 다루지 않았다(다른 연구자 담당).
