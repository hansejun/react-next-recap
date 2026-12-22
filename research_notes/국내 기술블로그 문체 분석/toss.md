# 토스 기술 블로그(toss.tech)와 토스 글쓰기 가이드의 문체

조사 범위: toss.tech 글 5편(2022~2025, 프론트엔드·TypeScript 중심), 토스 테크니컬 라이팅 가이드(technical-writing.dev, GitHub `toss/technical-writing` 원문 mdx 직접 확인), Frontend Fundamentals(GitHub `toss/frontend-fundamentals` 원문 직접 확인), toss.tech의 "토스의 8가지 라이팅 원칙" 글.

TW 가이드 원문 경로(GitHub, master 브랜치):
- 문장: https://github.com/toss/technical-writing/tree/master/docs/sentence (subject, compactness, concreteness, natural-kor-expression, consistency)
- 구조: https://github.com/toss/technical-writing/tree/master/docs/architecture (heading, overview, one-thing-per-one-page, predictability, value-first-cost-later, background)
- 문서 유형: https://github.com/toss/technical-writing/tree/master/docs/type

---

## 1. 문장 종결과 높임 수준(해요체 / 합니다체 / 한다체)

### Takeaway
최근 toss.tech 글(2025년)과 토스의 가이드 문서는 **해요체가 기본**이고, 정의·결론·사실 진술에 합니다체를 섞습니다. 한다체는 쓰지 않습니다. 2022~2023년 글은 합니다체 중심이어서, 시기와 작성자에 따라 차이가 있습니다. 회사 전체 규칙으로 통일되어 있지는 않습니다.

### Cited Findings
- **해요체 중심 (2025, 프론트엔드)**:
  - "HMR은 변경된 코드 조각만 런타임에서 동적으로 교체하는 기능이에요." — [ESBuild를 위한 HMR, 직접 만들기](https://toss.tech/article/frontend-esbuild-hmr)
  - "ESBuild는 초고속 번들링을 목표로 개발된 번들러이기 때문에, 기본적으로 HMR 기능을 제공하지 않아요." — [같은 글](https://toss.tech/article/frontend-esbuild-hmr)
  - "저희처럼 플러그인을 쓴다면 이 API와 별개로 직접 처리를 해줘야 해요." — [같은 글](https://toss.tech/article/frontend-esbuild-hmr)
  - 같은 글에도 합니다체가 섞입니다. "중요한 점은 모듈이 런타임에서 교체 가능한 상태로 등록된다는 점입니다." / "다음 데모에서 볼 수 있듯이 코드를 수정하면 즉시 앱에 반영되고, 컴포넌트의 상태도 유지됩니다." — [같은 글](https://toss.tech/article/frontend-esbuild-hmr)
  - "따라서 그리드 레이아웃 UI는 라이브러리 없이 바닥부터 직접 구현하기로 결정했어요." — [자료구조를 활용한 복잡한 프론트엔드 컴포넌트 제작하기](https://toss.tech/article/frontend-tree-structure)
  - "패널들의 레이아웃은 이진 트리 구조로 표현할 수 있었어요." / "이진 트리를 활용한다는 틀을 잡은 후부터는 큰 난관이 없었어요." — [같은 글](https://toss.tech/article/frontend-tree-structure)
  - 구어적 종결어미도 씁니다. "이 모듈을 클래스로 만들었고 "Layout Manager" 라고 이름을 붙일게요." / "…코멘트도 받을 수 있었답니다." — [같은 글](https://toss.tech/article/frontend-tree-structure)
- **합니다체와 해요체 혼용 (2025-12)**: 서사(경험)는 합니다체, 설명은 해요체로 쓰는 경향이 보입니다.
  - "39개의 페이지 파일을 하나씩 열어보며 며칠을 보냈습니다." / "저희는 정적 분석을 선택했습니다." — [AST로 Outdated 없는 퍼널 문서 만들기](https://toss.tech/article/ast-funnel-visualization)
  - "판매자 입점 퍼널은 판매자가 토스페이에 가입하는 과정을 말해요." / "이렇게 하면 어떤 조건일 때 이 경로로 가는지까지 알 수 있어요." / "결국 같은 문제가 반복되는 거였죠." — [같은 글](https://toss.tech/article/ast-funnel-visualization)
- **합니다체 중심 (2022~2023)**:
  - "이런 문제를 해결하기 위해서는 오래된 브라우저에서 없는 구현을 채워주어야 합니다." / "꼭 필요한 Polyfill 스크립트만 선택적으로 불러올 수 있는 방법은 없을까요?" — [smart-polyfills (박서진, 2023-01)](https://toss.tech/article/smart-polyfills)
  - "구조적 타이핑이란 오직 멤버만으로 타입을 관계시키는 방식입니다." / "이번글에서는 "타입 호환성 (type compatibility)"에 대해 알아보고자 합니다." — [TypeScript 타입 시스템 뜯어보기: 타입 호환성 (2022-10)](https://toss.tech/article/typescript-type-compatibility)
- **가이드 문서도 해요체 중심 + 지시문은 "-하세요"**:
  - "좋은 프론트엔드 코드는 변경하기 쉬운 코드예요." / "…기존 코드를 수정하고 배포하기 수월한 코드가 좋은 코드죠." / "위험성이 높지 않은 경우에는, 가독성을 우선하여 코드 중복을 허용하세요." — [Frontend Fundamentals 코드 품질](https://frontend-fundamentals.com/code-quality/code/)
  - "**매직 넘버**(Magic Number)란 정확한 뜻을 밝히지 않고 소스 코드 안에 직접 숫자 값을 넣는 것을 말해요." — [매직 넘버에 이름 붙이기](https://github.com/toss/frontend-fundamentals/blob/main/fundamentals/code-quality/code/examples/magic-number-readability.md)
  - TW 가이드는 한 페이지 안에서도 해요체와 합니다체를 섞습니다. 예를 들어 "문장을 짧고 간결하게 유지하세요. … 짧은 문장은 독자가 내용을 이해하고 정보를 처리하기 더 쉽습니다." 다음에 "…독자가 내용을 빠르게 이해하기 어려워져요."가 옵니다. — [compactness.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/compactness.mdx). 가이드의 Do 예시 문장은 대부분 합니다체(지시는 "-하세요")입니다.
- UX 라이팅(앱 문구)은 해요체로 통일했다고 보도됐습니다(2차 출처). — [ditoday](https://ditoday.com/?p=151644). 8가지 원칙 글 자체도 해요체입니다. "토스에는 여덟 가지 라이팅 프린시플이 있어요." / "우리는 모바일 앱을 쓸 때 읽지 않아요. 스캔하죠." — [8-writing-principles-of-toss](https://toss.tech/article/8-writing-principles-of-toss)

### Inferences
- 토스 스타일을 따른다면 **설명은 해요체("-이에요/-해요/-돼요")**, 독자에게 행동을 요구할 때는 "-하세요", 흐름을 잇는 맞장구에는 "-죠", "-는데요"를 씁니다. 한 섹션 안에서 합니다체가 섞여도 허용되는 분위기입니다.
- 한다체(이 프로젝트의 CLAUDE.md 문체)는 토스에서 관찰되지 않습니다. 이 프로젝트가 토스 문체를 그대로 따르려면 종결어미부터 바꿔야 합니다. 한다체를 유지하더라도 아래 2~6번의 문장 규칙은 종결어미와 무관하게 적용할 수 있습니다.

### Gaps
- toss.tech에 공식 "블로그 문체 규정"이 공개되어 있는지는 확인하지 못했습니다. 관찰한 표본이 5편뿐이라서 해요체·합니다체 비율은 정량화하지 않았습니다.

---

## 2. 도입부와 제목 짓는 방식

### Takeaway
도입부는 (a) 독자에게 던지는 질문, (b) 작성자가 실제로 겪은 상황, (c) "이번 글에서는 ~를 살펴보려고 해요" 식의 예고, 이 세 가지를 2~4문장 안에 조합합니다. 제목은 대부분 **명사구나 "~하기"형**이고, 장 끝은 "결과", "마치며", "마무리하며"로 맺습니다.

### Cited Findings
- **질문으로 시작하는 도입**: "프론트엔드 개발을 하면서 좋은 개발 경험이 무엇인지 고민해 보신 적 있으신가요?" → "요즘 우리는 이미 좋은 환경에서 개발하고 있다고 생각하는데요." → "이번 시간에는 그 중에서도 제가 생각하는 가장 편한 기능을 소개해 보려고 해요." → "바로 HMR(Hot Module Replacement)인데요." — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr)
- **제품 화면을 묻는 도입**: "토스증권 PC의 종목 상세 페이지에 접속해 보신 적이 있나요?" → "이 레이아웃 기능은 어떻게 구현되어 있을까요?" → "토스증권 PC에서는 이 기능을 구현할 때 라이브러리를 사용하지 않고 모두 직접 구현했습니다." — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure)
- **실제 겪은 상황으로 시작하는 도입**: "토스팀에 합류하고 처음 받은 과제는 판매자 입점 퍼널을 이해하는 것이었습니다." 다음에 동료와 나눈 대화를 인용 블록으로 보여줍니다("이 페이지 다음에 어디로 가요?" "음... 조건에 따라 달라요. 코드 보시면..."). 이어서 "39개의 페이지 파일을 하나씩 열어보며 며칠을 보냈습니다."가 옵니다. — [ast-funnel-visualization](https://toss.tech/article/ast-funnel-visualization)
- **배경 → 문제 → 예고**: "토스 앱은 넓은 범위의 기기를 지원하면서도 현대적인 JavaScript를 이용해서 개발되고 있습니다." → "그렇지만 … "Polyfill" 문제를 해결해야 하는데요." → "이번 아티클에서는 Polyfill 문제가 무엇인지 알아보고, 토스에서 어떻게 똑똑하게 다루고 있는지 살펴보려고 합니다." — [smart-polyfills](https://toss.tech/article/smart-polyfills)
- **제목 예시**:
  - 명사구: "Polyfill이란?", "Polyfill의 문제", "자체 Polyfill 서비스 구축하기", "마치며" — [smart-polyfills](https://toss.tech/article/smart-polyfills)
  - "방법: ~하기": "첫 번째 방법: @babel/preset-env 사용하기", "두 번째 방법: User-agent에 따라 동적으로 스크립트 생성하기" — [같은 글](https://toss.tech/article/smart-polyfills)
  - "HMR이란", "번들러별 HMR 구현 방식", "Webpack: 전통적인 HMR 방식", "Vite: 네이티브 ESM을 활용한 HMR". 구현 단계는 "1. 런타임 모듈 접근 구현" ~ "7. 증분 빌드 구현"처럼 번호를 붙이고, 끝은 "결과", "마무리하며" — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr)
  - "복잡한 요구사항", "직접 구현 vs 라이브러리 커스텀", "레이아웃을 데이터로 표현하기", "결과" — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure)
  - 문제 섹션 제목에 인용된 대사를 쓰기도 합니다. ""그 문서는 아직 최신화 안되어 있어요"", "런타임 vs 정적 분석", "Step 1. 분석할 페이지 파일 찾기", "완성된 다이어그램, 그리고 효과", "무엇이 바뀌었나", "마치며" — [ast-funnel-visualization](https://toss.tech/article/ast-funnel-visualization)
- **TW 가이드의 제목 규칙**:
  - 핵심 키워드를 넣습니다. Don't "에러를 해결하는 방법은?" → Do "`NOT_FOUND_USER` 에러를 해결하는 방법" — [heading.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/heading.mdx)
  - 같은 수준의 제목은 형태를 통일합니다("동사형 또는 명사형으로 통일"). Don't "키워드를 포함하세요 / 일관성 유지 / 평서문으로 작성하기" → Do "키워드 포함하기 / 일관성 유지하기 / 평서문으로 작성하기" — [같은 문서](https://github.com/toss/technical-writing/blob/master/docs/architecture/heading.mdx)
  - "제목은 30자 이내로 간결하게 쓰세요", "제목은 평서문으로 작성하세요"(느낌표·물음표 금지), "단계가 있다면 숫자를 사용하세요" — [같은 문서](https://github.com/toss/technical-writing/blob/master/docs/architecture/heading.mdx)
  - 제목 깊이가 H4 이상이면 문서를 나눕니다. "`#### (H4)`부터는 문서가 지나치게 깊어졌다는 신호예요." — [one-thing-per-one-page.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/one-thing-per-one-page.mdx)
- **개요(도입) 규칙**: 개요는 제목 바로 아래에 두고, "이 문서를 읽으면 무엇을 할 수 있는가?"에 답해야 합니다. Don't "React에서 상태 관리란 무엇일까요? React는 컴포넌트 기반 UI 라이브러리로…" → Do "이 문서는 React에서 상태(state) 관리의 개념과 주요 기법을 설명합니다. `useState`, `useReducer`, Context API, Redux 등의 방법을 비교하고…" — [overview.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/overview.mdx)
- **가치를 먼저 말하기**: Don't "리버스 프록시 설정은 2019년에 도입되었고, 많은 수정이 있었습니다..." → Do "리버스 프록시 설정을 적용하면 네트워크 지연 문제를 최소화할 수 있어요." 또 "독자는 "이 기능이 왜 필요한가?", "내게 어떤 도움이 되는가?"를 먼저 알고 싶어 해요." — [value-first-cost-later.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/value-first-cost-later.mdx)

### Inferences
- 블로그 글(경험담)은 질문형 도입을 자주 씁니다. 반면 가이드 문서(TW 가이드)는 질문형 도입과 물음표 제목을 피하라고 합니다. 이 프로젝트의 학습 글은 문제 섹션 도입에는 블로그식으로 독자의 상황이나 질문을 쓰고, 제목과 개요는 가이드식으로 평서문과 키워드를 쓰는 조합이 맞아 보입니다.
- "결과", "마치며"는 토스 블로그에서 흔히 쓰는 마무리 섹션 이름입니다.

### Gaps
- 질문형 제목("Polyfill이란?")은 2023년 글에 있습니다. TW 가이드가 나온 뒤에 블로그 제목 규칙이 실제로 바뀌었는지는 확인하지 못했습니다.

---

## 3. 기술 용어 처리 (영어·한국어 표기, 첫 등장 설명, 괄호)

### Takeaway
약어는 첫 등장 때 **"약어(풀네임)"으로 풀어 쓰고 곧바로 한 문장 정의**를 붙입니다. 한국어 용어는 "한국어(영어)"로 병기합니다. 코드 식별자는 백틱으로 감쌉니다. 같은 개념은 한 가지 말로만 부릅니다.

### Cited Findings
- 약어와 정의: "바로 HMR(Hot Module Replacement)인데요." 다음 "HMR이란" 섹션이 "HMR은 변경된 코드 조각만 런타임에서 동적으로 교체하는 기능이에요."로 시작합니다. — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr)
- "AST(Abstract Syntax Tree)는 코드를 트리 구조로 표현한 것입니다." — [ast-funnel-visualization](https://toss.tech/article/ast-funnel-visualization)
- 한국어(영어) 병기: "구조적 서브타이핑(structural subtyping)". 같은 글 안에서도 괄호 앞 띄어쓰기가 일정하지 않습니다("타입 호환성 (type compatibility)"). — [typescript-type-compatibility](https://toss.tech/article/typescript-type-compatibility)
- 굵게 + 영어 병기 + "~란 ~를 말해요" 정의: "**매직 넘버**(Magic Number)란 정확한 뜻을 밝히지 않고 소스 코드 안에 직접 숫자 값을 넣는 것을 말해요." 바로 다음에 구체 예를 붙입니다. "예를 들어, 찾을 수 없음(Not Found)을 나타내는 HTTP 상태 코드로 `404` 값을 바로 사용하는 것이나, 하루를 나타내는 `86400`초를 그대로 사용하는 것이 있어요." — [magic-number-readability.md](https://github.com/toss/frontend-fundamentals/blob/main/fundamentals/code-quality/code/examples/magic-number-readability.md)
- "**결합도**(Coupling)란, 코드를 수정했을 때의 영향범위를 말해요." — [Frontend Fundamentals](https://frontend-fundamentals.com/code-quality/code/)
- 직접 만든 이름은 따옴표로 소개합니다. ""Layout Manager" 라고 이름을 붙일게요." — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure)
- **TW 가이드 규칙**:
  - "약어는 먼저 풀어쓴 후 사용하세요. … 약어와 괄호 사이는 띄어 쓰지 마세요." Don't "이 기능은 SSR을 지원합니다." → Do "이 기능은 SSR(Server-Side Rendering)을 지원합니다." 실습 정답: "클라이언트 사이드 렌더링(Client-Side Rendering, CSR)은 …" — [consistency.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/consistency.mdx)
  - "공식 기술 용어를 따르세요"(위키피디아와 공식 문서 표기, 대소문자 포함). Don't "K8을 사용하면…" → Do "쿠버네티스(Kubernetes)를 사용하면…". Don't "자바스크립트 비동기 실행 방식" → Do "JavaScript의 비동기 실행 방식" — [같은 문서](https://github.com/toss/technical-writing/blob/master/docs/sentence/consistency.mdx)
  - "같은 개념을 여러 방식으로 표현하지 마세요": "추가/첨부/넣다"가 섞인 문장을 "업로드" 하나로 통일하게 합니다. 한 문서 안에서 "Error Handling"과 "오류 처리"를 섞어 쓰지 않습니다. — [consistency.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/consistency.mdx), [predictability.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/predictability.mdx)
  - 외래어 표기는 사용 빈도를 따릅니다. "토스에서는 구글 트렌드 기준으로 외래어 표기법보다 5배 이상 많이 사용되는 표기가 있으면 그 표기를 사용해요." 예: "프런트엔드" 대신 "프론트엔드" — [consistency.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/consistency.mdx)
  - 새 개념은 한두 문장으로 정의합니다. Don't "이 서비스는 이벤트 소싱 방식을 사용해 상태를 관리합니다." → Do "…이벤트 소싱(Event Sourcing) 방식을 사용해 상태를 관리합니다. 이벤트 소싱은 상태의 최종 결과만 저장하는 대신, 상태 변화를 일으킨 모든 이벤트를 기록하는 방식입니다." — [background.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/background.mdx)
  - 업계 은어를 실제 동작으로 바꿉니다. Don't "에러가 발생하면 Exception을 던집니다." → Do "에러가 발생하면 예외(`Exception`)를 일으킵니다." Don't "클라이언트가 서버를 찔러서 응답을 확인합니다." → Do "클라이언트가 서버에 요청을 보내서 응답을 확인합니다." — [concreteness.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/concreteness.mdx)

### Inferences
- 이 프로젝트의 `Term`(hover 툴팁)만으로는 첫 등장 정의 규칙을 대신하기 어렵습니다. 토스 방식이라면 본문에도 "X(풀네임)는 ~하는 기능이에요" 한 문장을 둡니다.
- "던지다(throw)"는 JS 개발자 사이에서 널리 쓰이는 말이지만 TW 가이드는 지양하라고 합니다. 블로그 실무에서 이 규칙을 엄격하게 지키는지는 확인하지 못했습니다.

### Gaps
- 블로그 글에서 "Polyfill", "Headless 컴포넌트"처럼 영어를 그대로 쓰는 경우와 한국어로 옮기는 경우를 가르는 명시적 기준은 찾지 못했습니다. TW 가이드의 "공식 표기 + 빈도" 원칙이 유일한 근거입니다.

---

## 4. 문장 길이, 문단 길이, 목록과 산문, 인칭, 독자 호칭

### Takeaway
**한 문장에는 한 가지 생각**, 문단은 1~4문장(한 문장 문단도 흔함)으로 씁니다. 목록은 요구사항·요약·체크리스트에만 쓰고 설명은 산문으로 합니다. 1인칭은 "저/제"와 "토스(팀)"을 주로 쓰고 "저희"는 가끔 씁니다. "여러분"은 거의 쓰지 않습니다. 독자에게는 "~해 보신 적 있으신가요?" 같은 높임 질문으로 말을 겁니다.

### Cited Findings
- **TW 가이드 "필요한 정보만 남기기"**: "문장을 짧고 간결하게 유지하세요. 한 문장에 하나의 생각만 담으세요." — [compactness.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/compactness.mdx)
  - Don't "버튼을 클릭하면 다음 단계로 이동하게 되며, 그 이후의 작업을 진행할 수 있습니다." → Do "버튼을 클릭하면 다음 단계로 이동합니다. 이동 후 이어서 작업을 진행하세요."
  - Don't "이 API를 호출할 때 요청 헤더를 포함해야 하며, 올바른 인증 정보를 제공해야 정상적으로 응답을 받을 수 있습니다." → Do "이 API를 호출할 때 요청 헤더와 인증 정보를 포함하세요."
  - 실습: "사용자는 설정 파일을 변경한 후 저장하고, 변경 사항이 적용되었는지 확인한 다음, 필요하면 서버를 다시 시작해야 합니다." → "설정 파일을 변경한 후 저장하세요. 그런 다음, 변경 사항이 적용되었는지 확인하고 필요하면 서버를 다시 시작하세요."
- **메타 담화 최소화**(같은 문서): 줄일 표현을 세 종류로 나눕니다. 흐름 설명("다음으로", "앞서 설명했듯이", "이제 알아보겠습니다"), 불필요한 강조("사실은", "솔직히 말하면", "결론적으로"), 독자 반응 유도("아시겠지만", "여러분도 아실 것입니다"). Don't "앞에서 설명했지만, 결론은 이 설정을 변경하는 것이 가장 효과적인 방법이라는 겁니다." → Do "이 설정을 변경하는 것이 가장 효과적인 방법입니다." / Don't "아시다시피, 이 설정은 성능에 영향을 줍니다." → Do "이 설정은 성능에 영향을 줍니다." — [compactness.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/compactness.mdx)
  - 주의: 블로그 글은 이 규칙을 엄격하게 지키지 않습니다. 예: "이번 시간에는 … 소개해 보려고 해요", "글을 마무리하면서, 글의 내용을 요약해보자면 아래와 같습니다." — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr), [smart-polyfills](https://toss.tech/article/smart-polyfills)
- **문단 길이(관찰)**: 대부분 1~3문장이고 한 문장 문단도 흔합니다. 목록은 요구사항 8개를 짧은 명사구로 나열할 때 한 번만 씁니다. — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure). 문단은 보통 2~4문장이고 전환용 한 줄 문단이 있으며, 구현 단계는 번호 목록으로 씁니다. — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr). 문단은 1~4문장이고 목록은 마지막 요약 3개에만 씁니다. — [typescript-type-compatibility](https://toss.tech/article/typescript-type-compatibility)
- **짧은 문장 리듬**: "그리고 생각했어요." / "그런데 이것만으로는 부족했습니다." / "신규 입사자의 시선이 오히려 도움이 됐습니다." — [ast-funnel-visualization](https://toss.tech/article/ast-funnel-visualization)
- **목록을 독자의 속마음 질문으로 쓰기**: 코드 냄새를 설명할 때 독자가 떠올릴 의문을 목록으로 나열합니다. "- 애니메이션이 완료될 때까지 기다리는 걸까? - 좋아요 반영에 시간이 걸려서 기다리는 걸까? - 테스트 코드였는데, 깜빡하고 안 지운 걸까?" — [magic-number-readability.md](https://github.com/toss/frontend-fundamentals/blob/main/fundamentals/code-quality/code/examples/magic-number-readability.md)
- **인칭**:
  - "저"는 "제 경험을 토대로", "저는 … 판단했어요"처럼 쓰고, "여러분"은 한 번뿐입니다("여러 패널들이 여러분을 반겨줍니다."). — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure)
  - "저희"는 한 번("저희는 정적 분석을 선택했습니다.")이고 "제가"가 더 많습니다. — [ast-funnel-visualization](https://toss.tech/article/ast-funnel-visualization)
  - "우리"는 개발자 전체를 묶는 포괄적 의미로 씁니다. "요즘 우리는 이미 좋은 환경에서 개발하고 있다고 생각하는데요." — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr)
  - 2023년 글에는 "우리/저희/여러분"이 없고 "토스팀에서는 …할 수 있었습니다"처럼 씁니다. — [smart-polyfills](https://toss.tech/article/smart-polyfills)
- **독자 호칭과 질문**: "고민해 보신 적 있으신가요?", "이 모양 어딘가 익숙하지 않으신가요?", "어떤 게 더 유리할까요?" — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr), [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure). 함께 해 보자는 권유형도 씁니다. "가정해봅시다", "이해해봅시다" — [typescript-type-compatibility](https://toss.tech/article/typescript-type-compatibility)
- **문장의 주체(TW 가이드)**: "기술 문서에서는 **문서를 읽는 사람이 곧 행동의 주체**예요." 도구를 주어로 쓰지 않습니다. Don't "이 라이브러리는 데이터베이스 초기화를 수행해요." → Do "이 명령어를 실행하면 데이터베이스를 초기화할 수 있어요." 다만 동작 자체를 설명할 때는 도구를 주어로 써도 됩니다("Impression 로그는 두 가지 방식으로 동작해요."). — [subject.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/subject.mdx)
- **능동형**: Don't "애플리케이션이 실행되기 전에 설정이 완료되어야 합니다." → Do "애플리케이션을 실행하기 전에 설정을 완료하세요." / 실습: "이 문서는 업데이트된 이후 다시 검토될 필요가 있습니다." → "이 문서를 업데이트한 후 다시 검토하세요." — [subject.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/subject.mdx), [compactness.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/compactness.mdx)

### Inferences
- "한 문장 한 생각"은 실무에서 대체로 "~하며, ~하고, ~해서"처럼 연결어미를 세 번 이상 잇지 않는 것으로 드러납니다. 쉼표로 이어진 긴 문장을 두 문장으로 나누는 것이 가장 자주 쓰이는 고쳐 쓰기 방법입니다.
- 블로그 글은 "~는데요", "~죠", 짧은 독백 문장("그리고 생각했어요.")으로 말하는 듯한 리듬을 만듭니다. 가이드 문서보다 느슨합니다.

### Gaps
- 평균 문장 길이(어절 수)를 정량 측정한 자료는 없습니다. 관찰치만 있습니다.

---

## 5. 코드, 도식, 수치를 본문에서 소개하고 설명하는 방식

### Takeaway
코드 블록 앞에는 **"다음은 ~예요" / "~는 다음과 같아요"처럼 무엇을 보여주는지 알리는 한 문장**을, 뒤에는 **그 코드로 무엇을 할 수 있게 되었는지 한 문장**을 둡니다. TW 가이드는 설명을 코드 뒤가 아니라 **앞에** 두라고 명시합니다. 수치는 맥락 없는 형용사("많을 때", "빠르게") 대신 구체적인 숫자와 단위로 씁니다.

### Cited Findings
- **코드 앞 소개 문장**:
  - "다음은 Metro의 HMR 지원을 위한 코드 일부예요." / "그래서 다음과 같이 ESBuild의 onLoad 훅에서 넘어오는 args.path를 모듈 ID로 활용하기로 했어요." — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr)
  - "그리드 레이아웃을 표현하기 위해서 두 가지 종류의 트리 노드를 정의했어요." / "Movable Grid 의 인터페이스를 사용처에서의 코드로 나타내보면 다음과 같아요." (쓰는 쪽 코드를 먼저 보여줌) — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure)
  - "예를 들어서, 웹 페이지가 Internet Explorer 11을 지원해야 한다면 아래와 같이 `babel.config.js` 를 설정할 수 있습니다." — [smart-polyfills](https://toss.tech/article/smart-polyfills)
  - "다음 코드는 좋아요 버튼을 눌렀을 때 좋아요 개수를 새로 내려받는 함수예요." — [magic-number-readability.md](https://github.com/toss/frontend-fundamentals/blob/main/fundamentals/code-quality/code/examples/magic-number-readability.md)
- **코드 뒤 해석 문장**:
  - "이제 이 두 가지 종류의 노드들을 사용하면 패널들의 배치 상태를 이진 트리로 완전하게 표현할 수 있어요." — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure)
  - "`components/`나 `hooks/` 폴더는 페이지가 아니니까 제외합니다." / "그런데 이것만으로는 부족했습니다."(다음 단계로 넘어가는 장치) — [ast-funnel-visualization](https://toss.tech/article/ast-funnel-visualization)
  - "이렇게 `@babel/preset-env`에 브라우저 지원 범위를 설정하면 Polyfill을 안정적으로 포함하면서 스크립트의 크기를 감축할 수 있습니다." — [smart-polyfills](https://toss.tech/article/smart-polyfills)
- **Frontend Fundamentals의 고정 구조**: "📝 코드 예시"(한 문장 소개 + 코드) → "👃 코드 냄새 맡아보기"(문제를 독자의 의문 목록으로 보여줌) → "✏️ 개선해보기"("숫자 `300`의 맥락을 정확하게 표시하기 위해서 상수 `ANIMATION_DELAY_MS`로 선언할 수 있어요." + 바뀐 줄을 강조한 코드) → "🔍 더 알아보기". 코드 블록 메타에 강조할 줄 번호(`typescript 1,5`)를 적습니다. — [magic-number-readability.md](https://github.com/toss/frontend-fundamentals/blob/main/fundamentals/code-quality/code/examples/magic-number-readability.md)
- **TW 가이드, 설명은 코드 앞에**: Don't는 코드 블록 다음에 "이 코드는 서버에서 데이터를 가져와 JSON으로 변환하는 코드입니다."를 둔 경우이고, Do는 코드 앞에 "서버에서 데이터를 가져와 JSON으로 변환하는 방법을 알아봅니다."를 둔 경우입니다. — [predictability.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/predictability.mdx)
- **도식 소개**: "다음 다이어그램은 ESBuild 리포지토리에 게시된 Architecture 자료의 일부인데요." / "다음 데모에서 볼 수 있듯이 코드를 수정하면 즉시 앱에 반영되고, 컴포넌트의 상태도 유지됩니다." — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr). 그림 캡션 없이 본문에서 상황을 가정하며 들어갑니다. "…다음 그림에서 유저가 3번 패널을 드래그해서 1번 패널의 밑으로 이동시키는 상황을 가정해 볼게요." — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure). TW 가이드의 설명 문서 원칙에도 "시각 자료를 적극적으로 활용해요"가 있습니다. — [type/explanation.mdx](https://github.com/toss/technical-writing/blob/master/docs/type/explanation.mdx)
- **수치 표현**:
  - 숫자를 문장의 주어나 목적어로 씁니다. "39개 페이지가 82개의 서로 다른 조건으로 연결되어 있었습니다." — [ast-funnel-visualization](https://toss.tech/article/ast-funnel-visualization)
  - 전후를 비교합니다. Polyfill 수를 "총 221개의 Polyfill이 포함됩니다." → "…훨씬 적은 25개의 Polyfill이 포함됩니다."로 대비합니다. — [smart-polyfills](https://toss.tech/article/smart-polyfills)
  - TW 가이드: Don't "데이터가 많을 때는 성능이 저하될 수 있습니다." → Do "데이터가 10,000건을 넘으면 응답 시간이 1초 이상 걸립니다." / 실습 정답: "초당 요청량이 1,000건을 넘기면 API 응답 시간이 2초 이상 증가할 수 있습니다." — [concreteness.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/concreteness.mdx)
  - 성과 수치가 본문에 없는 글도 있습니다. HMR 글은 "5배 정도" 같은 속도 수치를 댓글에만 적었습니다. — [frontend-esbuild-hmr](https://toss.tech/article/frontend-esbuild-hmr)
- **한계를 적는 방식**: 정적 분석의 한계("동적 로직 파악 어려움")를 런타임 분석과 비교하는 표에 넣고, 의도한 트레이드오프로 설명합니다. — [ast-funnel-visualization](https://toss.tech/article/ast-funnel-visualization)
- **결과 섹션의 마무리**: "…처음에 상정했던 요구사항을 모두 구현해낼 수 있었어요." — [frontend-tree-structure](https://toss.tech/article/frontend-tree-structure). "토스팀에서는 자체 제작한 Polyfill 시스템을 이용하여 … 빠짐없이 지원할 수 있었습니다." — [smart-polyfills](https://toss.tech/article/smart-polyfills)

### Inferences
- "~했어요 → (코드) → 이제 ~할 수 있어요"는 결정, 구현, 얻은 능력의 순서입니다. 이 프로젝트의 "해결" 섹션 코드 설명에 그대로 옮겨 쓸 수 있습니다.
- Frontend Fundamentals의 "예시 → 냄새 → 개선" 구조는 이 프로젝트의 "문제 → 해결 → 성과"와 거의 같습니다. 특히 "문제"를 독자가 품을 의문 목록으로 보여주는 기법을 참고할 만합니다.

### Gaps
- toss.tech 프론트엔드 글에서 성능 지표 표(전후 ms 비교)를 쓰는 패턴은 이번 표본에서 확인하지 못했습니다(성능 최적화 글은 표본에 없음).

---

## 6. 토스의 공개 글쓰기 원칙 (UX 라이팅 8원칙 + 테크니컬 라이팅 가이드)

### Takeaway
UX 라이팅 8원칙은 "읽지 않고 스캔한다"를 전제로 군더더기를 빼고, 핵심만 남기고, 말하듯 쉽게 쓰라고 합니다. 테크니컬 라이팅 가이드는 이를 문장 규칙 5개 묶음(주체 명확, 정보 압축, 구체성, 자연스러운 한국어, 일관성)과 구조 규칙(제목, 개요, 한 페이지 한 주제, 예측 가능성, 가치 먼저, 배경 설명), 그리고 문서 유형 4가지로 체계화했습니다.

### Cited Findings
- **UX 라이팅 8원칙**(원 글에서는 영어 이름으로 제시): Predictable hint(다음 화면을 예상할 수 있게), Weed cutting(의미를 바꾸지 않는 말 빼기, 예: "앞으로"), Remove empty sentences(제목을 반복하거나 빈 화면을 채우려는 문장 빼기), Focus on key message(지금 필요한 정보만), Easy to speak(어려운 말을 피하고 소리 내어 읽을 수 있게), Suggest over force(겁주거나 강요하지 않고 제안하기), Universal words(모두가 이해하는 말, 은어 금지), Find hidden emotion(받는 사람의 감정 고려). 전제 문장: "사용자는 쏟아지는 정보를 모두 읽지 않아요." / "우리는 모바일 앱을 쓸 때 읽지 않아요. 스캔하죠." — [8-writing-principles-of-toss](https://toss.tech/article/8-writing-principles-of-toss) (원 글의 before/after 예시는 이미지라서 텍스트로 확인하지 못함)
- **TW 가이드 구성**: 시작하기, 튜토리얼(문서 유형 정하기, 정보 구조 만들기, 문장 다듬기), AI와 함께 쓰기(리뷰 프롬프트) — [technical-writing.dev](https://technical-writing.dev), [GitHub](https://github.com/toss/technical-writing)
- **문장 다듬기 5원칙**(목차 원문) — [sentence/index.md](https://github.com/toss/technical-writing/blob/master/docs/sentence/index.md)
  1. 문장의 주체를 분명하게 하기: 도구나 시스템을 행동의 주체로 쓰지 않기, 능동형으로 쓰기
  2. 필요한 정보만 남기기: 짧고 간결하게(한 문장 한 생각), 메타 담화 줄이기
  3. 구체적으로 쓰기: 명사 대신 동사, 모호한 표현 대신 명확한 표현, 누가/무엇을/어디에/어떻게, 실제 동작, 수치, 참조 맥락
  4. 자연스러운 한국어 표현 쓰기: 불필요한 한자어 빼기, 번역체 고치기
  5. 일관되게 쓰기: 공식 용어, 같은 개념은 한 표현으로, 약어 풀어 쓰기, 외래어는 빈도 기준
- **원칙별 before → after (원문 그대로)**:
  - 명사 대신 동사: "코드 최적화 진행 후 배포 수행이 필요합니다." → "코드를 최적화한 후 배포하세요" / "MongoDB 연결 정보 설정 및 초기화가 필요합니다." → "MongoDB에 연결할 호스트와 포트를 설정하고 데이터베이스를 초기화합니다." / "데이터 백업 진행 후 시스템 설정 변경이 필요합니다." → "데이터를 백업하고 나서 시스템 설정을 A로 바꿔주세요." — [concreteness.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/concreteness.mdx)
  - 모호한 표현 빼기("가능성이 있다", "일부 경우", "필요할 수도 있다"): "일부 브라우저에서 정상적으로 동작하지 않을 가능성이 있습니다." → "Internet Explorer에서는 정상적으로 동작하지 않습니다." / "설정 파일을 변경하면 기존 설정이 영향을 받을 수도 있습니다." → "설정 파일을 변경하면 기존 설정이 삭제됩니다." — [같은 문서](https://github.com/toss/technical-writing/blob/master/docs/sentence/concreteness.mdx)
  - 누가, 어디에: "파일을 업로드하면 자동으로 저장됩니다." → "사용자가 파일을 업로드하면 서버에 자동으로 저장됩니다." / "에러가 발생하면 로그를 확인하세요." → "에러가 발생하면 애플리케이션 서버에서 에러 로그 파일(`/var/log/app/error.log`)을 확인하세요." — [같은 문서](https://github.com/toss/technical-writing/blob/master/docs/sentence/concreteness.mdx)
  - 참조 맥락: 변수를 처음 만들 때 어디에 쓰는지 알리고("이 키는 3단계(3단계 링크)에서 API 키 인증에 사용됩니다."), 다시 쓸 때는 어디서 만들었는지 알립니다("1단계(1단계 링크)에서 `apiKey`에 저장한 API 키로 인증합니다."). — [같은 문서](https://github.com/toss/technical-writing/blob/master/docs/sentence/concreteness.mdx)
  - 불필요한 한자어("수행하다", "실행하다", "진행하다"): "로그 파일을 삭제하는 작업을 수행합니다." → "로그 파일을 삭제합니다." / "설정 변경을 수행한 후 적용을 진행합니다." → "설정을 바꾼 뒤 적용합니다." — [natural-kor-expression.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/natural-kor-expression.mdx)
  - 번역체(영어 -tion/-ing/-ment 명사형, "~를 통해"): "API 키를 이용한 사용자 인증 처리가 완료된 후, 데이터베이스 접속 설정 진행이 가능합니다." → "API 키로 사용자를 인증한 후, 데이터베이스에 접속하도록 설정할 수 있습니다." / "시스템 모니터링 수행을 통해 서버 성능 측정 작업을 실시하게 됩니다." → "시스템을 모니터링해서 서버 성능을 측정합니다." / "이 API를 통해 데이터를 가져올 수 있습니다." → "이 API로 데이터를 가져올 수 있습니다." — [같은 문서](https://github.com/toss/technical-writing/blob/master/docs/sentence/natural-kor-expression.mdx)
  - 피동 피하기: "변경 사항이 적용된 후 다시 빌드되어야 합니다." → "변경 사항을 적용한 후 다시 빌드하세요." — [subject.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/subject.mdx)
  - 같은 용어 쓰기: "추가/첨부/넣다" → "업로드"로 통일. 문서 안에서 "데이터 저장"과 "값 유지"처럼 표현이 흔들리던 것을 "상태(state)를 저장"으로 고정한 예도 있습니다. — [consistency.mdx](https://github.com/toss/technical-writing/blob/master/docs/sentence/consistency.mdx), [predictability.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/predictability.mdx)
- **구조 규칙**:
  - 논리적 순서: "핵심 개념 → 구체적인 사용법 → 예제 코드 → 심화 내용". 예: useEffect 문서는 "기본적인 사용법 → 비동기 데이터 요청하기 → 클린업 함수 활용하기" 순서로 씁니다. — [predictability.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/predictability.mdx)
  - 문서마다 섹션 이름을 통일합니다(한 문서는 "설치", 다른 문서는 "환경 설정"처럼 쓰지 않기). — [같은 문서](https://github.com/toss/technical-writing/blob/master/docs/architecture/predictability.mdx)
  - 기능이 어떤 조건에서 어떻게 동작하는지 씁니다. Don't "`sessions[].duration`: 세션의 지속 시간을 나타냅니다." → Do에서는 조건별 의미(수동 로그아웃이면 실제 이용 시간, 시간 초과면 마지막 활동 시점까지)와 "단위는 밀리초(ms)입니다."를 덧붙입니다. — [background.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/background.mdx)
  - 한 페이지에서는 하나만 다루고, 여러 개념은 개요 페이지에서 하위 문서로 연결합니다(예: "React 기본 개념" 개요 → "컴포넌트", "상태 관리", "라이프사이클" 문서). — [one-thing-per-one-page.mdx](https://github.com/toss/technical-writing/blob/master/docs/architecture/one-thing-per-one-page.mdx)
- **문서 유형 4가지와 템플릿** — [type/index.md](https://github.com/toss/technical-writing/blob/master/docs/type/index.md)
  - 학습 중심(튜토리얼): 목표 → 사전 요구사항 → 단계별 가이드 → 최종 결과 확인
  - 문제 해결 중심(How-to, 트러블슈팅): 문제 정의 → 사전 요구사항 → 해결 방법(1, 2…) → 문제 해결 후 확인 방법
  - 참조: 개요 → 속성 및 옵션(표) → 시그니처 → 반환 값 → 사용 예제
  - 설명: 개념 소개 → 등장 배경 → 활용
  - 문제 해결 문서 원칙: "문제가 발생한 원인과 그로 인해 나타난 현상을 구분해서 설명하세요." / "해결책이 어떤 원리로 문제를 해결하는지도 언급하면 좋아요." / 트러블슈팅은 "독자가 해결 방법을 적용했을 때 기대할 수 있는 정상적인 동작까지 설명하면 좋아요." — [problem-solving.mdx](https://github.com/toss/technical-writing/blob/master/docs/type/problem-solving.mdx), [type/index.md](https://github.com/toss/technical-writing/blob/master/docs/type/index.md)
  - 설명 문서 체크리스트: "핵심 원리와 배경이 명확하게 설명되었나요?", "복잡한 개념을 시각화하여 설명했나요?", "선행 지식이 충분히 안내되었나요?" — [explanation.mdx](https://github.com/toss/technical-writing/blob/master/docs/type/explanation.mdx)

### Inferences
- 이 프로젝트 기준으로 보면 개요 글은 "설명 문서"(개념 소개 → 등장 배경 → 활용), 하위 글은 "문제 해결 문서"(문제 정의 → 해결 → 확인)에 해당합니다. CLAUDE.md의 "왜 필요한가", "문제 → 해결 → 성과"와 구조가 잘 맞습니다.
- 스킬로 만들 때 기계적으로 검사할 수 있는 항목은 다음과 같습니다.
  1. "수행/진행/실시/처리/완료 + 하다/되다/필요" 명사형 서술
  2. "~를 통해", "~에 대해", "~하게 됩니다", "~되어집니다" 번역체와 이중 피동
  3. 연결어미가 3개 이상인 긴 문장(~하며, ~하고, ~해서)
  4. "가능성이 있다", "일부", "~할 수도 있다" 모호 표현
  5. 메타 담화("앞서 설명했듯이", "아시다시피", "사실은", "결론적으로")
  6. 첫 등장 약어에 괄호 풀네임이 있는지
  7. 같은 개념의 동의어 혼용
  8. 같은 수준 제목의 형태 통일과 물음표·느낌표 사용

### Gaps
- UX 라이팅 8원칙 글의 before/after 예시는 이미지라서 원문 텍스트를 인용하지 못했습니다. 원칙의 한국어 공식 명칭도 원 글에서 확인되지 않았습니다(영어 이름만 확인).
- technical-writing.dev의 "AI와 함께 쓰기(리뷰 프롬프트)" 페이지(`docs/tutorial/review-prompt.mdx`)는 읽지 않았습니다. 스킬을 만들 때 참고할 가치가 큽니다: https://github.com/toss/technical-writing/blob/master/docs/tutorial/review-prompt.mdx
