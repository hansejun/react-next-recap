@AGENTS.md

# 프로젝트 개요

React·Next.js를 비롯한 웹 개발 지식을 학습하고 정리하는 프로젝트다. 주제는 React·Next.js에 국한하지 않는다. 각 주제를 **학습 블로그 글**처럼 구성하고, 글 안에서 개념을 직접 조작·관찰할 수 있는 예제를 함께 제공한다.

- Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript · Tailwind CSS v4
- 패키지 매니저: pnpm
- 개발 서버: `pnpm dev` → http://localhost:3000
- 원격 저장소: https://github.com/hansejun/react-next-recap

# 구조

```
src/
├── app/
│   ├── layout.tsx                  # 루트 레이아웃
│   ├── page.tsx                    # 루트 페이지 = 그룹 목록 (주제는 나열하지 않는다)
│   ├── notes/<그룹 id>/page.tsx    # 그룹별 학습 노트 = 그 그룹의 주제 목차 (예: /notes/react-next)
│   ├── api/agent/route.ts          # AI 대화 API (Claude Agent SDK). 로컬 요청만 받는다
│   ├── demo/<slug>/<variant>/      # 라우트 자체가 예제인 데모 (예: 렌더링 방식 비교). 주제 레이아웃을 상속하지 않고, 글에서 iframe으로 띄운다
│   └── topics/
│       ├── layout.tsx              # 주제 페이지 공통 레이아웃 (사이드바 + 본문 + 오른쪽 목차)
│       ├── <slug>/                 # 단일 페이지 주제
│       │   ├── page.tsx
│       │   └── _components/        # 해당 주제 전용 컴포넌트 (필요할 때만)
│       └── <slug>/                 # 여러 페이지로 나뉜 주제 (예: concurrent)
│           ├── page.tsx            # 개요 글
│           ├── _components/        # 하위 페이지들이 함께 쓰는 컴포넌트·지표 정의
│           └── <page-slug>/
│               ├── page.tsx        # 문제·해결·성과 글
│               └── _components/
├── components/
│   ├── agent/                      # 오른쪽 AI 대화 패널 (상태는 agent-store.ts, 통신 형식은 protocol.ts)
│   ├── ui/                         # shadcn/ui 컴포넌트 (radix-luma). 지금은 AI 대화 패널만 쓴다
│   ├── sidebar/                    # 목차와 글에 씌우는 사이드바 (SiteShell). /demo에는 씌우지 않는다
│   ├── post.tsx                    # 블로그 글 구성 요소 (PostHeader, Section, SubSection, Callout, CodeBlock, MetricTable, OutcomeTable, MeasureNote, PostFooter)
│   ├── live-demo.tsx              # 조작형 데모의 틀 (LiveDemo, DemoResult, DemoButton)
│   ├── post-toc.tsx                # 글 오른쪽의 "이 글의 목차" (Section·SubSection 제목으로 자동 생성)
│   ├── waterfall.tsx               # 시간 축 도식 (Waterfall). 작성 절차는 waterfall 스킬
│   ├── term.tsx                    # hover 시 설명이 뜨는 용어 툴팁 (Term)
│   ├── render-count.tsx            # 데모의 렌더 횟수 표시 (createRenderLog, useRenderCount, RenderCard, RenderResult)
│   └── book-source.tsx             # 책을 바탕으로 한 글의 출처 표시 (BookSource)
└── lib/
    ├── topics.ts                   # 학습 주제 레지스트리 (목차의 단일 출처)
    └── headings.ts                 # 제목 번호 계산 (목차와 AI 대화가 쓴다)
```

학습 노트는 분류(`category`)별 그룹으로 나눈다. React와 Next.js는 하나의 그룹(`React · Next.js`)이다. 메인(`/`)에는 그룹만 두고, 그룹을 누르면 그 그룹의 목차(`/notes/<그룹 id>`)가 나온다. 사이드바의 그룹은 제목을 누르면 그룹 목차로 이동하고, 옆의 버튼으로 주제 목록을 펼치고 접는다. 처음에는 보고 있는 그룹만 펼쳐져 있다. 그룹 제목은 주제 링크보다 진한 글씨로 쓰고, 그룹 사이는 구분선으로 나눈다. 사이드바는 레지스트리에서 자동으로 만들어지며, 1280px(`xl`) 이상에서는 본문 옆에 고정되어 접고 펼 수 있고 그보다 좁으면 서랍으로 열린다.

그룹 목차는 주제 단위로 번호를 매기고(`01`), 하위 페이지가 있는 주제는 주제 제목(개요 글 링크) 아래에 하위 페이지 링크(`01.1`, `01.2`)를 둔다. 그룹 목차와 사이드바 모두 번호순으로, 앞 번호가 맨 위에 온다. 번호는 추가한 순서 그대로이고, 하위 글은 읽는 순서대로 둔다.

# AI 대화 패널

`SiteShell`을 쓰는 모든 페이지의 오른쪽에서 열고 닫는다. 새 글을 추가할 때 따로 할 일은 없다.

- **인증**: 이 컴퓨터의 Claude Code에 로그인된 개인 구독을 쓴다. API 키 환경 변수는 일부러 빼고 실행한다. Anthropic은 다른 사용자에게 claude.ai 구독 인증을 제공하는 것을 허용하지 않으므로 로컬에서 혼자 쓸 때만 동작하게 유지한다. 배포해서 공개하려면 API 키 방식으로 바꿔야 한다.
- **모델**: 입력창 아래에서 고른다. 목록과 기본값(`claude-sonnet-5-5`)은 `src/components/agent/protocol.ts`에 있고, 서버는 목록 밖의 값을 거절한다.
- **화면(A2UI 1.0)**: 설명은 Markdown 글로, 고르거나 입력하거나 비교할 것이 있을 때만 [A2UI](https://a2ui.org) 화면으로 답한다. 모델이 쓸 수 있는 부품은 `a2ui-catalog.ts`, 부품의 모양은 `a2ui-components.tsx`, 퀴즈 유형 같은 작성 지침은 `src/app/api/agent/prompt.ts`에 있다. 부품을 더하면 세 곳을 함께 고친다. Markdown은 variant가 기본인 `Text`에만 쓰고, `caption`과 각 부품의 `label`·선택지는 `` `코드` ``와 `**굵게**`만 처리한다. 외부 요청이 생기는 부품(이미지, 동영상, 링크 열기)은 넣지 않는다.
- **모양(shadcn/ui)**: 패널과 화면 부품은 `src/components/ui/`의 shadcn 컴포넌트(radix-luma 프리셋)로 그린다. 추가는 `pnpm dlx shadcn@latest add <이름>`. 공용 CSS와 색 토큰은 `src/app/shadcn.css`에 있고, 다크 모드는 사이트와 같이 `prefers-color-scheme`을 따른다(`.dark` 클래스를 쓰지 않는다). 위계는 패널 배경 < 카드(`bg-card`) < 입력 부품(`bg-input` 채움) 순으로 밝아진다.
- **번들**: `@a2ui/*`와 Shiki는 패널을 열거나 코드 블록이 나올 때만 내려받는다. 사이드바가 항상 불러오는 `agent-store.ts`에서는 타입만 import한다.
- **zod**: `@a2ui/*`는 zod 3, Claude Agent SDK는 zod 4를 쓴다. `.pnpmfile.cjs`가 둘을 나누므로 지우지 않는다.
- **컨텍스트**: 질문을 보낼 때 화면에 보이는 본문 글자(`innerText`)를 읽어, 지난 질문 뒤로 바뀌었을 때만 함께 보낸다. 도구는 모두 꺼 두어 에이전트가 파일이나 웹에 접근하지 않는다.
- **넓게 보기**: 패널 머리줄의 버튼으로 패널을 넓힌다(xl 이상에서 최대 화면의 절반, 56rem). 대화와 입력창은 가운데 48rem 폭에 둔다. 선택은 `localStorage`(`agent-wide`)에 저장한다. 640px 미만에서는 패널이 이미 화면 전체라서 버튼을 숨긴다. 1280px 이상에서 넓게 보기를 켜면(넓게 보기 상태로 패널을 열 때도) 사이드바를 접고, 넓게 보기를 끄거나 패널을 닫으면 다시 편다. 사용자가 원래 접어 둔 사이드바는 그대로 둔다(`sidebar-store.ts`).
- **진행 표시·스크롤**: 답변을 받는 동안 답변 아래에 진행 표시를 둔다. 첫 글자 전에는 "답변을 준비하고 있습니다", 화면 블록을 쓰는 동안(서버가 `<a2ui>` 시작을 보고 `a2ui-building`을 보낸다)에는 "화면을 만들고 있습니다"로 적는다. 답변은 아래로 따라가다가 마지막 질문이 목록 맨 위에 닿으면 멈춰, 긴 퀴즈도 첫 문제부터 보인다. 독자가 스크롤을 옮기면 그 답변에서는 따라가지 않는다.
- **이어가기**: SDK 세션 id로 `resume`한다. 화면의 대화는 `sessionStorage`에 저장되어 페이지 이동과 새로고침 뒤에도 유지된다.

# 글 구성 방향 (학습 블로그)

## 주제 개요 글 (`/topics/<slug>`)

개념 자체를 설명하는 글이다.

- `PostHeader`: 주제명과 한두 문장 요약
- **왜 필요한가**: 이 기능이 없을 때 어떤 한계가 있는지
- **시각적 요소**: 동작 원리를 한눈에 보여주는 도식을 반드시 하나 이상 넣는다 (타임라인, 흐름도, 비교 다이어그램 등. Tailwind로 직접 그린 정적 도식 컴포넌트를 주제의 `_components/`에 둔다)
- **핵심 개념**: 용어, 관련 API 비교 표, 짧은 코드 예시
- **주의할 점**: 오해하기 쉬운 부분, 대안과의 차이 (`Callout`)
- **실습 목록**: 하위 페이지 링크

## 하위 글 (`/topics/<slug>/<page-slug>`)

구체적인 예제로 **문제 → 해결 → 성과(또는 비교)** 순서로 작성한다. 각 섹션은 `<Section label="문제|해결|성과|비교">`를 사용한다.

- **문제**: 사용자가 겪는 현상. 직접 체험할 수 있는 데모를 둔다.
- **해결**: 원인과 해결 방법. 핵심 코드와 동작 원리를 설명하고 데모를 둔다.
- **성과 또는 비교**: 최적화·수정을 적용한 글은 "성과", 방안을 나란히 놓은 글은 "비교"로 끝낸다.
  - 지표(`MetricTable`, 실시간 지표 패널)는 수치가 곧 결론인 글(웹 최적화, 렌더링 방식 성능 비교, 동시성·가상화 등)에만 쓴다. 나머지는 개선 전후 결과를 문장으로 비교한다(`OutcomeTable`).
  - 수치는 추정하지 말고 프로덕션 빌드에서 실제로 측정한다. 시나리오 반복 수를 다시 센 값, 버그를 퍼센트로 적은 값, 코드 구조 카운트, 전후 차이가 없는 값은 넣지 않는다.
  - 개선되지 않은 것(한계)을 함께 적는다.
  - 작성 절차와 검사는 `post-outcome` 스킬(`.claude/skills/post-outcome/`)을 따른다.
- 비교 기준이 되는 "개선 전" 글은 해결 자리에 **원인 분석**을, 성과 자리에 **기준 지표(Baseline)**와 목표값을 적는다.
- 하단 `PostFooter`에 이전/다음 글과 개요 글 링크를 둔다.

## 본문 레이아웃

Next.js 공식 문서의 레이아웃을 기준으로 한다. 제목 크기, 여백, 오른쪽 목차의 기준값과 검사 방법은 `post-layout` 스킬(`.claude/skills/post-layout/`)에 있다. 새 글을 쓰거나 글의 모양을 고칠 때 따른다.

- 글 제목에 부제목이 있으면 `title="주제목: 부제목"`으로 쓴다. `PostHeader`가 부제목을 아랫줄에 연한 글씨로 나눠 그린다.
- 섹션은 `Section`, 섹션 안의 소제목은 `SubSection`으로 만든다. 소제목은 한 줄을 차지하고 설명은 아랫줄에서 시작한다. `<p><strong>1. 소제목.</strong> 설명…</p>`처럼 이어 쓰지 않고, 소제목 끝에 마침표를 찍지 않는다.
- 문장 속 코드는 `<code>`로 감싼다. 모양은 `src/app/globals.css`에서 한 번에 관리한다.
- 번호는 모두 자동이다. 섹션은 `1.`, 소제목은 `1.1`, 사이드바와 그룹 목차의 글은 `01`, 하위 글은 `01.1`로 나온다. `title`에 번호를 직접 쓰지 않는다.
- 제목 크기와 여백은 공용 컴포넌트에만 둔다. 글 파일에서 클래스로 덮어쓰지 않는다.

## 문체

글의 문장은 `post-style` 스킬(`.claude/skills/post-style/`)의 규칙과 검사를 따른다. 새 글을 쓰거나 글의 문장을 고칠 때 쓴다. 근거는 `reports/국내 기술블로그 문체 분석.md`다.

- 글 본문(`p`, `li`, `Callout`, `summary`, `Term` 설명, 조작 후 `DemoResult`)은 **합니다체**로 쓴다. 독자에게 조작이나 행동을 요청할 때만 "-세요"를 쓴다.
- 제목(`Section`·`SubSection`·글 제목)은 한다체 평서문이나 명사구로 쓴다. 표 칸·버튼·라벨은 명사형으로 둔다.
- CLAUDE.md, 스킬 문서, 코드 주석, 커밋 메시지는 지금처럼 한다체로 쓴다.
- 한 문장에는 생각을 하나만 담는다. 측정 조건과 결과를 한 문장에 몰아넣지 않고, "이 글은 ~를 다룬다" 같은 흐름 안내 문장은 쓰지 않는다.

## 시간 축 도식 (워터폴)

로딩·렌더링·하이드레이션처럼 시간에 따라 진행되는 과정은 `Waterfall`(`src/components/waterfall.tsx`)로 그린다. 만들거나 고칠 때는 `waterfall` 스킬(`.claude/skills/waterfall/`)의 측정 → 구성 → 검사 절차를 따른다.

- 한 줄에는 한 가지 일만 놓고, 막대에 이름이나 시간을 직접 적는다. 범례를 찾아봐야 하는 도식은 만들지 않는다.
- 맨 윗줄에 사용자가 겪는 상태를, 그 아래에 원인이 된 일을 둔다.
- 비교하는 도식끼리는 행과 시간 축을 똑같이 맞춘다.
- 막대는 측정값으로만 그린다.

## 조작형 데모

독자가 누르거나 입력하는 데모는 `LiveDemo`(`src/components/live-demo.tsx`)로 감싼다. 글을 읽지 않고 데모만 봐도 **무엇을 하고 어디를 보면 되는지** 알 수 있어야 한다. 본보기는 10.4(`use-sync-external-store/global-store`)이다.

- 머리줄에 할 일을 한 문장으로 쓴다. 처음 해 볼 조작 하나만 강조한다(`DemoButton`의 `primary`).
- 결과는 조작한 대상 바로 옆에 둔다. 떨어진 표의 숫자를 기억해 비교하게 만들지 않는다.
- 방금 한 조작의 결과를 `DemoResult`에 한 문장으로 알린다. 조작 전에는 무엇을 하면 결과가 나오는지 적는다.
- 색은 `DEMO_TONE`(good, bad, neutral)만 쓰고 항상 글을 함께 적는다. 표시가 바뀌어도 높이는 변하지 않게 한다.
- 표시 때문에 측정 대상이 다시 렌더되면 안 된다. 표시는 별도 컴포넌트가 읽는다. 측정에 쓰는 `data-action`, `data-stat` 이름은 바꾸지 않는다.
- 개선 전/후 데모는 같은 자리, 같은 모양으로 맞춘다.

## 코드 노출

코드 블록을 넣거나 고칠 때는 `code-excerpt` 스킬(`.claude/skills/code-excerpt/`)의 절차와 검사를 따른다.

- 글 안에서 `CodeBlock`으로 코드를 보여준다. 파일 전체가 아니라 **개념이 드러나는 핵심 부분만** 발췌한다.
- `title`에 파일 경로(주제 폴더 기준)를 적고, 생략한 부분은 `// ...`로 표시한다. 스타일 클래스 등 개념과 무관한 코드는 빼고 핵심 줄에는 짧은 주석을 단다.
- 발췌해도 **그 코드만 읽고 맥락을 알 수 있어야 한다.** 블록에서 쓰는 변수·함수·타입은 같은 블록에 정의를 넣거나 바로 앞 글에서 설명한다. 정의가 생략된 이름을 남기지 않는다.
- 직접 만든 훅이나 스토어는 **쓰는 쪽 코드를 먼저** 보여주고 구현을 설명한다. 한 블록에 역할이 여러 개면 나눠서 단계별로 보여준다.
- `CodeBlock`은 Shiki(`github-dark`)로 서버에서 문법 하이라이팅한다. 가장 중요한 줄 끝에는 `// [!code highlight]`를 달아 강조하고, 개선 전/후 코드 비교에는 `// [!code ++]`, `// [!code --]`를 쓴다. 설명 주석은 표기와 같은 줄에 두지 말고 윗줄에 쓴다. JSX 자식 위치의 줄은 `//`가 주석이 아니므로 표기 대신 `highlightLines={[줄 번호]}`로 강조한다.
- 코드 블록 시각 스타일은 `src/app/globals.css`의 `.code-block`에서 관리한다. 본문보다 **작은 글자(12px)와 넉넉한 좌우 여백(1.5rem)**으로 촘촘하지 않게 보이게 하는 것이 기준이다. 캡션(파일 경로)도 코드와 같은 좌우 여백으로 맞춘다. 색상 없는 코드, 가장자리에 붙은 코드는 만들지 않는다.
- 발췌한 코드는 실제 구현과 의미가 어긋나지 않게 유지한다. 구현을 바꾸면 글의 코드도 함께 고친다.

## 지표·용어 설명

- 지표나 전문 용어에는 `Term` 컴포넌트로 hover 설명을 단다 (예: INP, Long Task, TBT).
- 여러 곳에서 쓰는 지표는 이름·설명을 한 파일에 정의해 실시간 패널과 성과 표가 같은 설명을 쓰게 한다 (예: `concurrent/_components/metric-definitions.ts`).

# 학습 주제 추가 순서

1. **레지스트리 등록**: `src/lib/topics.ts`의 `topics` 배열 끝에 항목을 추가한다.
   - `slug`: kebab-case 영문. URL은 `/topics/<slug>`.
   - `title`, `description`(한국어 한 줄), `category`(`"react-next"` | `"state"` | `"js"` | `"web"` | `"engineering"`). 새 분류가 필요하면 같은 파일의 `TopicCategory`와 `categories`(이름·설명)에 추가한다. 메인의 그룹과 사이드바는 자동으로 생기지만, 그룹 목차 페이지(`src/app/notes/<그룹 id>/page.tsx`)는 기존 파일을 본떠 직접 만든다. 동적 세그먼트(`[group]`)로 합치지 않는다. `params`를 읽으면 페이지 이동이 즉시 되지 않아 Next.js가 오류를 낸다.
   - 목차 번호는 그룹과 상관없이 배열 순서로 매겨지고 글 본문에도 적혀 있다. 기존 항목의 순서를 바꾸지 말고 끝에 추가한다. 화면에서도 이 순서대로 보인다.
   - 하위 글이 있으면 `pages`에 `slug`, `title`, `description`을 등록한다. URL은 `/topics/<slug>/<page-slug>`.
   - `README.md`의 목차 중 해당 그룹 아래에 같은 제목·설명으로 주제와 하위 글을 추가한다.
2. **페이지 작성**: 위 "글 구성 방향"에 맞춰 개요 글과 하위 글을 작성한다.
   - 기본은 Server Component로 두고, 상호작용이 필요한 데모만 `"use client"` 컴포넌트로 분리해 `_components/`에 둔다.
   - 필요하면 `loading.tsx`, `error.tsx`, `layout.tsx`, Route Handler 등을 해당 주제 폴더 안에 추가한다. 다른 주제 폴더에는 영향을 주지 않는다.
3. **확인**: `pnpm lint`, 타입 체크(`pnpm exec next typegen && pnpm exec tsc --noEmit`)를 통과시키고, 목차에서 각 글로 이동되는지 확인한다.
   - 문체 검사(`node .claude/skills/post-style/scripts/check-style.mjs <주제 slug>`)의 후보를 읽고 고친다.
   - 새 글과 바꾼 UI는 Playwright로 스크린샷을 찍어 직접 본다. 코드 블록에 강조 표기(`[!code ...]`, `{}`)가 남지 않았는지, 툴팁이 잘리지 않는지, 여백이 고른지 확인한다.
4. **커밋·푸시**: 주제 단위로 한국어 커밋 메시지를 작성해 `main`에 push한다.

# 코드 작성 규칙

- 코드 주석·문서·커밋 메시지는 한국어, 변수명·함수명은 영어로 작성한다.
- 이 Next.js 버전은 학습 데이터와 다를 수 있으므로, 새 API를 쓰기 전에 `node_modules/next/dist/docs/`의 문서를 확인한다.
- 학습용 예제이므로 추상화보다 **개념이 잘 드러나는 명확한 코드**를 우선한다. 한 주제에서만 쓰는 코드는 주제 폴더의 `_components/`에, 여러 주제가 쓰는 것만 `src/components/`·`src/lib/`에 둔다.
- 스타일은 Tailwind 유틸리티 클래스를 사용하고, 차분한 neutral 톤을 유지한다. 도식의 의미 색(긴급/지연 등)만 색을 쓴다.
