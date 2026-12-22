# 카카오 계열 기술 블로그 문체 분석 (tech.kakao.com, tech.kakaopay.com, 카카오엔터프라이즈)

분석 표본 (프론트엔드 글 위주, 본문 전체를 내려받아 종결어미를 자동 집계함)
- tech.kakao.com: 586 「FE 성능개선기 1부: 주문하기」(2023), 605 「CommonJS에서 ESM으로 전환하기」(2023), 627 「주니어 FE 개발자의 색상 추출 라이브러리 개발기」(2024), 685 「대규모 앵귤러 웹 애플리케이션 성능 최적화: 카카오 챗봇 관리자센터 사례」(2025), 686 「오픈채팅 Lite FE 성능 개선의 모든 것」(2025)
  - 본문은 `https://tech.kakao.com/api/v1/posts/<id>` JSON으로 받았다. 글 주소는 `https://tech.kakao.com/posts/<id>`
- tech.kakaopay.com: 「CSR 환경에서 Suspense로 발생한 문제 해결하고 성능 개선하기」, 「React 18: 리액트 서버 컴포넌트 준비하기」, 「AI Agent, 넌 누구냐 2」(2026.11)
- 카카오엔터프라이즈: 테크니컬 라이팅팀 「개발자를 위한 테크니컬 라이팅 10계명」(DI 매체 요약본)

종결어미 집계 (문장 끝 패턴 기준이라 대략적인 값)

| 글 | 합니다체 | 해요체 | 한다체 | 문단 평균 글자 수 | 독자에게 던진 질문 |
|---|---|---|---|---|---|
| kakao 586 주문하기 | 100 | 2 | 0 | 140 | 1 |
| kakao 605 ESM | 144 | 0 | 0 | 100 | 0 |
| kakao 627 색상 추출 | 64 | 3 | 0 | 128 | 3 |
| kakao 685 앵귤러 | 203 | 2 | 0 | 150 | 2 |
| kakao 686 오픈채팅 Lite | 95 | 18 | 3 | 150 | 8 |
| kakaopay CSR prefetch | 75 | 9 | 0 | 98 | 1 |
| kakaopay RSC | 93 | 1 | 2 | 129 | 0 |

---

## 1. 종결어미와 높임 수준 (해요체 / 합니다체 / 한다체)

### Takeaway
카카오 계열은 거의 모두 **합니다체**로 쓴다. 해요체는 가볍게 섞는 수준이고(오픈채팅 Lite 글만 약 15%), 한다체 본문은 표본에 없었다. 글쓴이마다 차이는 "합니다체에 구어체 연결어미(~는데요, ~죠, ~네요)를 얼마나 섞는가" 정도다.

### Cited Findings
- 문장 끝 패턴으로 집계하면 kakao 605(ESM)는 합니다체 144문장에 해요체와 한다체가 0, 685(앵귤러)는 합니다체 203, 해요체 2였다 — [tech.kakao.com/posts/605](https://tech.kakao.com/posts/605), [tech.kakao.com/posts/685](https://tech.kakao.com/posts/685)
- 대표 문장 (합니다체, 프론트엔드 글)
  - "결과적으로 두 페이지 모두 TBT 수치가 약 150ms 가량 감소했으며, 성능 점수도 각각 69점에서 88점으로, 74점에서 94점으로 크게 상승했습니다." — [kakao 685](https://tech.kakao.com/posts/685)
  - "하지만 플래그 변수로 렌더링을 제어하는 방식은 코드의 가독성을 떨어뜨리고, 상태 관리가 복잡해질 수 있기 때문에 지양하는 것이 좋습니다." — [kakao 685](https://tech.kakao.com/posts/685)
  - "아래와 같이 Home 컴포넌트의 useQuery를 사용하는 부분의 suspense 옵션을 제거하면 두 개의 쿼리가 병렬로 실행됩니다." — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
  - "스크롤이 위아래로 움직일 때의 리렌더링을 최대한 억제하기 위해, React.memo를 이용해 컴포넌트를 메모이제이션하는 것이 도움이 됩니다." — [kakao 686](https://tech.kakao.com/posts/686)
  - "규칙 파일을 길게 쓰면 Agent가 지시를 놓치기 쉽습니다." / "개선했다고 느끼는 것과 개선된 것은 다릅니다." — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
- 해요체를 섞은 사례 (오픈채팅 Lite, 저자 3인 공저)
  - "약간의 개선 혹은 개악으로도 유저들의 체감 성능이 극적으로 바뀔 수 있기 때문이에요." / "메시지를 주고받는 동안에도 문제가 발생했어요." / "이 현상은 안드로이드보다는 iOS에서 더 잘 재현되었어요." — [kakao 686](https://tech.kakao.com/posts/686)
  - 같은 글에서 감탄형 ~네요도 쓴다: "a와 n을 줄일 수 있다면 위의 두 가지 문제를 해결할 수 있을 것 같네요!", "그래프만으로도 성능이 극적으로 상승한 것을 확인할 수 있네요!" — [kakao 686](https://tech.kakao.com/posts/686)
- 합니다체 안에 섞는 구어체 연결어미
  - "~죠": "라이트하우스는 구글에서 개발한 Synthetic monitoring 도구로, 사용자가 지정한 일정한 환경 아래에서 웹 페이지의 성능을 측정할 수 있죠." — [kakao 586](https://tech.kakao.com/posts/586)
  - "~는데요": "아래 GIF처럼, 카테고리 클릭 시 해당되는 카테고리 위치로 바로 이동해야 했는데요, …" — [kakao 586](https://tech.kakao.com/posts/586); "이 Hook들은 이름이 정해져 있는데요." — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
- 독자에게 하는 요청은 "~해 주세요"로 쓴다: "lazy를 통한 코드 분할에 대한 자세한 설명은 React 공식 문서를 참고해 주세요." — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/); "접근성을 위해 role="button" 필드를 붙이는 것을 잊지 마세요!" — [kakao 686](https://tech.kakao.com/posts/686)
- 카카오엔터프라이즈 테크니컬 라이팅 10계명은 "기술문서는 보통 '~다'로 끝내지만" 표나 간단한 항목에는 명사형(~임, ~함) 개조식을 쓰라고 한다(8계명). 이 가이드는 블로그가 아니라 기술 문서 기준이다 — [DI, 바쁜 개발자를 위한 테크니컬 라이팅 10계명](https://ditoday.com/?p=50840)

### Inferences
- 블로그 글(합니다체)과 기술 문서(한다체, 개조식)는 문체를 다르게 가져간다. 학습 블로그를 "블로그"로 볼지 "문서"로 볼지부터 정해야 한다. 이 프로젝트 문서는 지금 한다체(CLAUDE.md, 글 본문)다.
- 해요체는 공저나 서비스 친화적인 팀에서 분위기용으로 섞는 정도다. 기본값은 합니다체이고, 한 글 안에서 해요체 비율이 20%를 넘는 사례는 표본에 없었다.

### Gaps
- tech.kakao.com 전체 글을 집계하지는 않았다. 560~760번 중 프론트엔드 태그가 붙은 글만 봤다.
- 카카오모빌리티, 카카오뱅크, 카카오스타일 블로그는 시간 제약으로 확인하지 못했다.

---

## 2. 글의 구조 (인사, 배경·문제, 접근, 결과, 마치며)와 제목 쓰는 법

### Takeaway
틀은 거의 고정돼 있다. "안녕하세요, ○○팀(파트)의 ○○입니다"로 시작하고, 이 글에서 다룰 내용을 한두 문장으로 예고한 뒤, 배경 → 문제 → 해결(여러 개면 번호) → 결과 순서로 가고, "마치며/맺으며"에서 배운 점을 적고 감사 인사로 끝낸다. 제목은 짧은 명사구가 기본이다. 최근 카카오페이는 문장형 소제목도 쓴다.

### Cited Findings
- 인사 문장
  - "안녕하세요. 비즈FE 파트의 도비입니다. 저는 현재, 카카오의 배달서비스 주문하기와 입점을 위한 사장님 센터의 Frontend를 담당하고 있습니다." — [kakao 586](https://tech.kakao.com/posts/586)
  - "안녕하세요, 카카오 FE 플랫폼 조직의 톡메시지 FE에서 챗봇 관리자센터를 개발하고 있는 글링입니다." — [kakao 685](https://tech.kakao.com/posts/685)
  - "안녕하세요. 카카오페이 결제클라이언트파티 린입니다." — [kakaopay RSC](https://tech.kakaopay.com/post/react-server-components/)
- 인사 바로 뒤에 글의 범위와 결과를 미리 알린다
  - "이 글에서는 … CommonJS를 ESM으로 전환하게 된 이유와 ESM으로 전환하는 과정에 대해 설명드리고자 합니다." — [kakao 605](https://tech.kakao.com/posts/605)
  - "CSR 환경에서 Suspense를 통한 선언적 로딩 처리를 할 때에 순차적 API 호출이 발생하고 있었는데, 이를 해결하면서 약 30% 정도의 성능 개선 효과를 얻을 수 있었습니다." (결과 수치를 도입부에서 먼저 밝힘) — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
  - "이 포스트에서는 리액트 서버 컴포넌트는 무엇이고 어떤 문제를 해결하기 위한 컴포넌트인지 알아보겠습니다." — [kakaopay RSC](https://tech.kakaopay.com/post/react-server-components/)
  - "먼저, 이 글은 성공 사례가 아닙니다. 의도대로 잘 돌아간 부분도 있고 그렇지 않은 부분도 있었습니다." (기대치를 먼저 맞춤) — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
- 제목(h2/h3) 예시
  - 586: 서문 / 성능 측정 도구 - Pharus / 주문하기 성능 개선 첫 번째 - 이미지 지연 로드 / 주문하기 성능 개선 두 번째 - Windowing 적용 / 1. 재사용이 가능하게 하기 위한 컴포넌트 제작 / 맺으며 / 📚 참고 문서 — [kakao 586](https://tech.kakao.com/posts/586)
  - 685: 개요 / 프로젝트 배경 / 목표 및 개선 방향 / CLS 개선 / CLS란? / TBT란? / 트러블 슈팅 - … / 문제 현상 / 원인 분석 / 문제 해결 / 성능 개선 결과 / 주요 개선 사항 요약 / 맺으며 — [kakao 685](https://tech.kakao.com/posts/685)
  - 686: 서론 / disclaimer / 주요 성능 이슈 / 사용할수록 점점 느려지는 앱 / 배경 / 원인 / 해결 방안 / 주의점 / 결론 / 성능 개선 효과 / 마치며… — [kakao 686](https://tech.kakao.com/posts/686)
  - 605는 번호를 단 h2에 h4 "(1) (2) (3)"까지 세 단계로 깊게 나눈다: "1. ESM으로 전환하게 된 배경" … "7. 마무리", "8. 참고 문서" — [kakao 605](https://tech.kakao.com/posts/605)
  - 카카오페이 CSR 글은 문제를 그대로 제목으로 쓴다: "@tanstack/react-query와 함께 Suspense를 사용했을 때의 문제점" / "순차적 API 호출을 제거할 수 있는 방법" / "useQueries가 아닌 loader를 선택한 이유" / "마치며" / "출처" — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
  - 최근 카카오페이 글은 h3를 주장 문장으로 쓴다: "규칙 파일 하나로는 부족했습니다", "별도 오케스트레이터 Agent를 두지 않았습니다", "개발은 이렇게 했습니다". 질문형 제목도 쓴다: "도메인 지식을 어떻게 담았나" — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
- 끝맺음 패턴 ("지금까지 ~ 살펴보았습니다/소개해 드렸습니다" → 배운 점 → 독자에게 도움이 되길 → 동료에게 감사)
  - "지금까지 ESM 라이브러리를 사용하기 위해 CommonJS 환경에서 운영하던 서비스를 ESM 환경으로 전환하는 과정을 살펴보았습니다." … "독자 분들의 서비스가 이러한 변화에 맞춰 ESM으로 전환해야 할 때 이 글이 도움 되었으면 좋겠습니다. 감사합니다." — [kakao 605](https://tech.kakao.com/posts/605)
  - "제 경험이 비슷한 고민을 하고 있는 개발자분들께 조금이나마 도움이 되길 바라며 글을 마칩니다. 마지막으로 함께 고민하고 피드백해 주신 reilly.o, … 에게도 감사를 전합니다!" — [kakao 685](https://tech.kakao.com/posts/685)
  - "0.4초라는 수치의 개선은 사실 큰 차이를 느끼지 어려울 수 있지만, 서비스 품질에 작게라도 영향을 줄 수 있는 의미있는 수치라고 생각합니다." (성과의 크기를 과장하지 않고 의미를 적음) — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
- 글 맨 위의 장치
  - 카카오페이 최근 글에는 본문 앞에 "요약" 인용 블록과 "💡 리뷰어 한줄평"(리뷰어 아이디 + 두 문장 추천평)이 있다. 요약: "네이티브 개발자의 FE 개발을 돕기 위해 AI Agent 하네스를 만들었습니다. 무엇을 담았고, 어떻게 Agent를 강제하고 운영했는지, 그리고 왜 금방 레거시가 되었는지 돌아봅니다." — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
  - 카카오페이 CSR 글은 인사보다 먼저 "이 글에서 사용되는 라이브러리의 최소 버전은 아래와 같습니다."를 둔다(버전 전제 명시) — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
  - 오픈채팅 Lite 글은 서론에 "disclaimer" 소제목을 따로 둔다 — [kakao 686](https://tech.kakao.com/posts/686)

### Inferences
- 우리 글의 "문제 → 해결 → 성과"는 카카오의 "문제 현상 → 원인 분석 → 문제 해결 → 결과"와 대응한다. 카카오는 **원인**을 독립된 소제목으로 떼어 내는 경우가 많다(685, 686).
- 도입부에서 결과 수치를 먼저 말하는 방식(카카오페이 "약 30%")은 독자가 계속 읽을 동기를 준다. 학습 글이라면 "이 글을 읽고 나면 ~를 할 수 있다" 같은 문장으로 바꿔 쓸 수 있다.
- 인사와 자기소개는 회사 블로그에만 맞는 장치라 개인 학습 블로그에는 옮겨 쓸 필요가 없다. "이 글에서 다룰 것"을 예고하는 문장만 가져오면 된다.

### Gaps
- 리뷰어 한줄평과 요약 블록이 카카오페이의 모든 글에 붙는지, 언제부터 붙었는지는 확인하지 못했다. 2022~2023년 React 글 두 편에는 없었다.

---

## 3. 기술 용어 처리 (영어/한국어 섞기, 처음 나올 때의 설명)

### Takeaway
기술 식별자(API, 라이브러리, 훅 이름)는 영문 그대로 두고, 개념어는 "한글 표기(영문)"이나 "영문(한국어 풀이)"로 처음 한 번 풀어 준다. 어려운 지표는 "○○란?"이라는 소제목을 따로 만들어 정의부터 설명한다.

### Cited Findings
- 한글 표기 + 괄호 영문: "챗봇 관리자센터는 앵귤러(Angular), RxJS, 타입스크립트(TypeScript)를 이용해 개발하고 있습니다." / "자체 개발한 성능 측정 도구인 파루스(Pharus)" — [kakao 685](https://tech.kakao.com/posts/685)
- 영문 약어 + 괄호 풀이: "Next.js 기반의 SSR (Server Side Rendering)", "코드 분할(Code Splitting)" — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
- 용어를 괄호 안에서 바로 정의: "역할이 정해진 Subagent(메인 세션이 일을 넘기는 별도의 Agent)와 Skill(작업 절차를 담은 문서)이" — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
- "A는 B입니다" 정의 문장
  - "Hook은 Agent가 일하는 동안 정해진 시점마다 스크립트를 실행할 수 있게 해 주는 기능입니다." / "이 글에서 하네스는 모델을 둘러싼 규칙 파일, Skill, Subagent, Hook 같은 실행 환경 전체를 가리킵니다." (이 글 안에서의 뜻을 한정) — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
  - "Code splitting이란 하나의 거대한 자바스크립트 번들을 여러 개의 작은 번들로 쪼개어 필요할 때마다 클라이언트로 전송하는 방법입니다." — [kakaopay RSC](https://tech.kakaopay.com/post/react-server-components/)
  - "Lighthouse는 Google에서 만든 정적 성능 분석 도구로, Chrome 환경에서 웹 서비스에 접속해 성능 정보를 수집하고 성능 리포트를 생성해 줍니다." — [kakao 605](https://tech.kakao.com/posts/605)
- 정의용 소제목: "CLS란?", "TBT란?", "메인 스레드란?"(685), "ts-node란?"(605), "서버 사이드 렌더링이란?"(kakaopay RSC) — [kakao 685](https://tech.kakao.com/posts/685), [kakao 605](https://tech.kakao.com/posts/605), [kakaopay RSC](https://tech.kakaopay.com/post/react-server-components/)
- 한 번 더 쉬운 말로 바꿔 주는 문장: "쉽게 말해서 평소 여러분이 다양한 채널로부터 수신하고 있는 메시지를 발송할 수 있는 봇을 만드는 플랫폼이라고 할 수 있습니다." — [kakao 685](https://tech.kakao.com/posts/685)
- 사내 도구는 처음 나올 때 괄호로 설명한다: "70점대였던 파루스(라이트하우스 기반 성능 측정) 점수를 90점대로 대폭 상승시켰습니다." — [kakao 686](https://tech.kakao.com/posts/686)
- 같은 글 안에서도 표기가 흔들린다. 586은 "라이트하우스"와 "Total blocking time", "Windowing"을 섞어 쓰고, RSC 글은 "Data fetching", "data fetching", "data-fetching"을 섞어 쓴다 — [kakao 586](https://tech.kakao.com/posts/586), [kakaopay RSC](https://tech.kakaopay.com/post/react-server-components/)
- 카카오엔터프라이즈 10계명 10번 「외래어 표기 체크하기」: "어플리케이션, 비지니스, 컨텐츠, 콘트롤"은 틀린 표기이고 "애플리케이션, 비즈니스, 콘텐츠, 컨트롤"로 쓰라고 하며 국립국어원 어문 규범을 참고하라고 한다. 3번 「올바른 조사 사용하기」: 영단어에는 발음에 맞는 조사를 붙이고, 괄호 안 내용은 무시하고 괄호 앞 단어를 기준으로 조사를 고른다 — [DI 요약](https://ditoday.com/?p=50840)

### Inferences
- 스킬 규칙 후보: (1) 코드 식별자는 영문 그대로 쓰고 `<code>`로 감싼다. (2) 개념어는 처음 나올 때 "한글(영문)"으로 쓰고 한 문장으로 정의한다. (3) 이후에는 한 가지 표기만 쓴다(표기 흔들림은 카카오 글의 약점이다). (4) "이 글에서 X는 ~를 가리킨다"처럼 글 안에서의 범위를 정한다.

### Gaps
- 카카오 블로그 차원의 용어 표기 기준(용어집)이 공개돼 있는지는 찾지 못했다.

---

## 4. 문장과 문단의 길이, 목록과 산문, "저희/우리", 독자를 대하는 태도, 질문 쓰기

### Takeaway
문단은 2~4문장(평균 100~150자)으로 짧고, 설명은 주로 산문으로 한다. 목록은 "다음과 같습니다/아래와 같습니다" 뒤에 단계나 이유를 나열할 때만 쓴다. 1인칭은 거의 드러나지 않는다(저희·우리가 0~3회). 독자에게 던지는 수사 질문은 다음 단락으로 넘어가는 다리로 글당 1~8회 쓴다.

### Cited Findings
- 문단 평균 길이: 605는 100자, 685와 686은 150자, 카카오페이 CSR 글은 98자 (위 표, 자동 집계)
- 1인칭 빈도: 605와 685에서 "저희"와 "우리"가 0회, 686은 "저희" 1회·"우리" 3회 — [kakao 605](https://tech.kakao.com/posts/605), [kakao 685](https://tech.kakao.com/posts/685), [kakao 686](https://tech.kakao.com/posts/686). 주어는 주로 서비스나 조직이 맡는다: "카카오 FE 플랫폼 조직은 사용자가 경험하는 서비스 품질을 핵심 가치로 설정하고…" — [kakao 685](https://tech.kakao.com/posts/685)
- "우리"를 독자와 같은 편으로 묶을 때 쓴다: "한 페이지에서 여러 정보를 보여주는 컴포넌트를 개발한다면 우리는 흔히 아래와 같이 컴포넌트를 구성합니다." — [kakaopay RSC](https://tech.kakaopay.com/post/react-server-components/)
- 결정의 주체로 "저희"를 쓴다: "저희는 후자를 택했습니다." — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
- 다음 단락으로 넘어가는 질문
  - "성능 개선 진행 후, 실제로 성능이 개선되었는지에 대한 여부는 어떻게 확인할 수 있을까요?" — [kakao 586](https://tech.kakao.com/posts/586)
  - "그렇다면 데이터가 준비된 후 화면을 전환하는 건 어떨까요?" / "왜 이런 현상이 발생하고 있었을까요?" — [kakao 685](https://tech.kakao.com/posts/685)
  - "그렇다면 해당 기능을 적용한 서비스는 어느 정도의 성능 개선 효과를 얻을 수 있었을까요?" — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
- 독자를 "독자분들/개발자분들/여러분"으로 부르며 정중하게 권한다: "독자분들도 사용자와 개발자 모두에게 이득이 될 수 있는 성능 개선을 진행해 보시는 것을 적극 권장드리며…" — [kakao 586](https://tech.kakao.com/posts/586)
- 단정 대신 권장으로 쓴다: "~지양하는 것이 좋습니다"(685), "~점검하고 개선하는 것을 권장합니다"(685), "~것을 추천합니다"(RSC) — [kakao 685](https://tech.kakao.com/posts/685), [kakaopay RSC](https://tech.kakaopay.com/post/react-server-components/)
- 한 문장에 절을 여러 개 이어 붙이는 긴 문장도 흔하다. 예: "결과적으로 이렇게 6시간 간격으로 측정 리포트가 발행되고, 그 결과가 거의 영구적으로 서버에 저장되기에, 언제든 특정 작업이 웹 페이지의 성능에 영향을 미쳤는지 파악할 수 있습니다." — [kakao 586](https://tech.kakao.com/posts/586)
- 카카오엔터프라이즈 10계명의 문장 규칙: 주어·목적어·필수 부사어를 빼지 않는다(1), 문장 성분의 호응을 맞춘다(2), 피동·사동 대신 능동으로 쓴다("클릭되어야" → "클릭해야")(4), 이중 부정을 쓰지 않는다(5), "조금·꽤" 대신 구체적인 수치를 쓰고 지시어가 가리키는 대상을 분명히 한다(6), 순서가 있으면 번호 목록, 없으면 글머리 기호를 쓴다(7) — [DI 요약](https://ditoday.com/?p=50840)

### Inferences
- 카카오 글이 읽기 쉬운 이유는 짧은 문단, 단계마다 "아래와 같습니다"로 예고, 질문으로 전환하는 방식이다. 반대로 "~하는 것이 ~할 수 있는" 식의 명사화와 긴 연결 문장은 카카오 글에도 흔한 약점이라 그대로 따라 하지 않는 편이 좋다. 10계명(능동형, 이중 부정 금지, 구체적 수치)이 그 교정 기준이 된다.
- 질문은 문제에서 원인으로, 원인에서 해결로 넘어가는 자리에만 쓰는 것이 패턴이다. 문단마다 질문을 쓰지는 않는다.

### Gaps
- 문장 길이(어절 수)는 정밀하게 집계하지 않았다.

---

## 5. 코드, 도식, 수치, 트레이드오프를 글로 소개하는 방법

### Takeaway
코드와 그림 앞에는 거의 항상 "아래는 ~입니다", "아래와 같이 ~", "다음과 같은 ~" 예고 문장이 있다. 그림 뒤에는 "~것을 확인할 수 있습니다"로 무엇을 봐야 하는지 짚는다. 수치는 "A에서 B로" 전후를 짝지어 쓰고, 측정 도구(파루스=Lighthouse 기반)와 주기를 밝힌다. 트레이드오프는 "주의점", "~를 선택한 이유" 소제목으로 따로 뺀다.

### Cited Findings
- 코드 예고
  - "아래는 개선된 kakao-content-style 컴포넌트 코드입니다." — [kakao 685](https://tech.kakao.com/posts/685)
  - "아래의 Home 컴포넌트에서는 두 개의 useQuery를 사용하는데, suspense 옵션을 켜게 되면 첫 번째 쿼리가 내부적으로 Promise를 발생시키고 … 순차적으로 API 호출이 발생하게 됩니다." (코드 앞에서 동작을 먼저 설명) — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
  - "아래는 PreToolUse 이벤트에서 호출을 거부할 때의 출력 형식입니다." — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
  - "“WindowedList”의 실제 props는 아래와 같습니다." — [kakao 586](https://tech.kakao.com/posts/586)
- 그림을 보는 법을 짚어 줌
  - "네트워크 탭을 확인해 보면 아래의 이미지와 같이 API 요청이 순차적으로 발생하고 있습니다." / "…기존에 순차적이던 API 요청이 병렬로 바뀐 것을 확인할 수 있습니다." (같은 도구로 전후 비교) — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
  - "이를 아래 사진에서 확인할 수 있듯, 파루스를 통해 측정한 성능 점수가 최악의 경우 20점이라는 경악할 만한 점수를 보여주었습니다." — [kakao 586](https://tech.kakao.com/posts/586)
  - 그림 캡션은 명사구다: "별도 오케스트레이터를 두는 구조와 메인 세션이 Subagent를 직접 지휘하는 구조 비교" — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
- 수치
  - "챗봇 관리자센터의 평균 성능 점수가 81점에서 91점으로 약 10점 상승했습니다." / "프로젝트 초기에 설정했던 정량적 목표도 달성했습니다." (목표와 대비) — [kakao 685](https://tech.kakao.com/posts/685)
  - 측정 환경 설명: "파루스는 6시간 간격으로 등록된 페이지들의 성능을 측정하고 리포트를 생성해 주기 때문에…" — [kakao 685](https://tech.kakao.com/posts/685)
  - 정량 비교를 하지 못한 경우 그렇다고 밝힌다: "정량 비교는 하지 못했고, 운영하면서 느낀 변화를 바탕으로 정리한 내용입니다." — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
  - 수치에 맥락을 단다: "예를 들어 60Hz 모니터에서는 약 16.66ms 간격으로, 144Hz 모니터에서는 약 6.94ms 간격으로 실행됩니다." — [kakao 686](https://tech.kakao.com/posts/686)
- 트레이드오프와 한계
  - "loader를 이용하면서 느낀 주의해야 할 점은 아래와 같습니다." → HTTP 1.1 연결 제한: "요청 시점은 앞으로 당겨졌지만, 대기해야 하는 시간이 생길 수 있다는 것을 유의해야 합니다." — [kakaopay CSR prefetch](https://tech.kakaopay.com/post/react-router-dom-csr-prefetch/)
  - "Code splitting은 앱의 퍼포먼스를 크게 향상할 수 있으나 두 가지 단점이 존재합니다." — [kakaopay RSC](https://tech.kakaopay.com/post/react-server-components/)
  - "별도 오케스트레이터가 있으면 Subagent를 호출하기 전에 한 단계가 더 생겨 핸드오프가 늘고, 그만큼 컨텍스트 손실과 토큰 소모가 늘 것으로 예상했기 때문입니다." (선택하지 않은 쪽의 비용을 설명) — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
  - "여러 가지 상황을 논의한 결과, 서버에서 받은 메시지를 중간에 저장하는 Message Queue를 도입하기로 결정했습니다." — [kakao 686](https://tech.kakao.com/posts/686)
- 원인을 요약하는 문장: "문제점이 발생했던 이유를 요약하면 다음과 같습니다." — [kakao 686](https://tech.kakao.com/posts/686)

### Inferences
- 이 프로젝트 규칙(CodeBlock 앞의 설명, MeasureNote, 한계 적기)과 잘 맞는다. 스킬 규칙으로 옮기면: 코드와 도식 앞에는 "무엇을 보여주는지" 한 문장, 뒤에는 "무엇을 확인할 수 있는지" 한 문장. 수치는 "전 → 후"와 측정 조건을 함께 쓰고, 측정하지 못했으면 그렇다고 적는다.
- "아래와 같습니다"를 너무 자주 쓰면(586은 매 단락) 단조로워진다. 예고 문장에 내용을 담는 편이 낫다("아래 코드는 suspense 옵션을 끈 Home 컴포넌트입니다").

### Gaps
- 없음

---

## 6. 공개된 글쓰기 가이드와 편집·리뷰 과정

### Takeaway
카카오(본사) 블로그 글 끝에는 "written by / edited by" 서명이 붙어 편집자가 있음을 알 수 있고, 카카오페이 최근 글에는 "리뷰어 한줄평"이 실려 사내 리뷰를 거친다는 것이 드러난다. 공개된 문장 규칙으로는 카카오엔터프라이즈 테크니컬 라이팅팀의 「개발자를 위한 테크니컬 라이팅 10계명」이 가장 구체적이다. 블로그 운영 절차를 직접 설명한 공식 글은 찾지 못했다.

### Cited Findings
- 편집자 서명: 605 글 끝 "written by Ethan.eunwu / edited by June.6", 685 글 끝 "Edited by marron.b". 2023~2024년 글 611, 612, 618, 622, 623에도 "edited by"가 있다 — [kakao 605](https://tech.kakao.com/posts/605), [kakao 685](https://tech.kakao.com/posts/685). 작성자는 "Developer Relations at Kakao Corp." 계정이 운영하는 블로그다 — [kakao 650 API 메타데이터](https://tech.kakao.com/posts/650)
- 동료 리뷰에 대한 감사 문장이 관행처럼 들어간다: "함께 고민하고 피드백해 주신 reilly.o, frey.ryu, nina.oh, alvin.chip, wes.lee에게도 감사를 전합니다!" — [kakao 685](https://tech.kakao.com/posts/685)
- 카카오페이 "💡 리뷰어 한줄평" (리뷰어 sueaty.cho): "트렌드가 워낙 빠른 마켓이라 이제는 모델의 발전에 따라 하네스의 필요성에 물음표를 던지는 요즘입니다. 그럼에도 회사에서 전문 분야가 다른 개발자들 간 협업을 할 때 최소한의 규칙과 가이드를 제공하고 싶은 팀이 있다면 꼭 읽어봤으면 하는 글입니다." — [kakaopay AI Agent 2](https://tech.kakaopay.com/post/ai-agent-2/)
- 카카오엔터프라이즈 테크니컬 라이팅 10계명 (항목명 원문): 1 필수 문장 생략하지 않기 / 2 문장 성분 호응 살피기 / 3 올바른 조사 사용하기 / 4 피동형/사동형, 피해야 / 5 이중 부정 사용 않기 / 6 명확하게 표현하기 / 7 순서와 목록 구분하기 / 8 개조식 활용하기 / 9 맞춤법과 띄어쓰기 체크하기 / 10 외래어 표기 체크하기. 맞춤법 검사로 다음 맞춤법 검사기와 부산대 맞춤법 검사기를 권한다 — [DI, 2021.06.25](https://ditoday.com/?p=50840)
- 카카오엔터프라이즈는 2020년 4월 기술 블로그 'tech &'를 열었고 Tech Log, Krew Talk, Our Story 세 섹션으로 구성했다 — [카카오 보도자료](https://www.kakaocorp.com/page/detail/8790)
- 카카오엔터테인먼트 테크니컬 라이팅 가이드 파일이 존재한다는 제3자 언급이 있으나(wikidocs 노트), 원문 페이지는 403으로 막혀 확인하지 못했다 — [wikidocs 381086](https://wikidocs.net/381086) (미확인)

### Inferences
- 카카오는 "작성자 + 편집자 + 동료 리뷰" 3단계로 글을 다듬는 것으로 보인다(서명과 감사 문장에서 추정). 학습 블로그용 스킬에서는 "작성 → 문장 규칙 검사(10계명) → 독자 관점 한 줄 평 쓰기"로 흉내 낼 수 있다. 리뷰어 한줄평처럼 "누가 읽으면 좋은 글인지"를 한 문장으로 적어 보면 글의 목적이 선명한지 점검할 수 있다.

### Gaps
- tech.kakao.com과 tech.kakaopay.com이 기고 절차, 리뷰 기준, 문체 지침을 공식 글로 공개했는지는 찾지 못했다. 검색 결과가 없었고, tech.kakao.com은 클라이언트 렌더링이라 목록 검색이 어려웠다.
- 10계명 원문(카카오엔터프라이즈 홈페이지)은 찾지 못했고 매체 요약본만 확인했다. 원문의 예시 문장은 이미지라 텍스트로 확인할 수 없었다.
