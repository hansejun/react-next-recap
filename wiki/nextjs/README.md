# Next.js 핵심 개념과 실전 활용

[위키 홈](../README.md)

"Next.js 핵심 개념과 실전 활용" 세션 내용을 개념 단위 문서로 나눈 위키다. Next.js App Router(16 기준)를 다루며, 이전 버전과 다른 부분은 각 문서에 표기했다.

## 문서

| # | 문서 | 한 줄 요약 |
| --- | --- | --- |
| 1 | [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md) | 기본은 서버 컴포넌트. `'use client'`는 번들 경계 선언이다. |
| 2 | [하이드레이션 동작 원리](hydration.md) | 서버 HTML에 이벤트와 상태를 연결하는 과정. 첫 로드 때 한 번만 일어난다. |
| 3 | [하드 내비게이션과 소프트 내비게이션](navigation.md) | 첫 진입은 HTML + RSC Payload, 이후 이동은 RSC Payload만 받는다. |
| 4 | [next/image를 쓰는 이유와 트레이드오프](next-image.md) | 이미지 최적화를 자동화하는 대신 서버 자원과 설정 부담이 든다. |
| 5 | [SSG 페이지와 미들웨어](ssg-and-middleware.md) | Next 서버나 Vercel에서는 SSG 페이지도 미들웨어를 거친다. |
| 6 | [ISR과 온디맨드 revalidate](isr.md) | stale-while-revalidate 설계. stale을 허용할지, 기다리게 할지, 동적으로 뺄지 판단한다. |
| 7 | [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md) | 인스턴스가 여러 대면 공유 캐시와 CDN purge를 직접 구성해야 한다. |
| 8 | [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md) | 헤더는 CDN에 주는 힌트일 뿐, 본질은 서버 캐시와 재생성이다. |

## 모아 보기

- [핵심 요약](summary.md): 여덟 문서의 결론만 한 문단씩
- [면접 질문 모음](interview-questions.md): 예상 꼬리 질문과 답
- [용어집](glossary.md): RSC Payload, stale-while-revalidate 등 반복해서 나오는 용어

## 읽는 순서

- **렌더링 흐름**: [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md) → [하이드레이션 동작 원리](hydration.md) → [하드 내비게이션과 소프트 내비게이션](navigation.md)
- **캐시와 배포**: [ISR과 온디맨드 revalidate](isr.md) → [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md) → [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md) → [SSG 페이지와 미들웨어](ssg-and-middleware.md)
- **단독으로 읽어도 되는 문서**: [next/image를 쓰는 이유와 트레이드오프](next-image.md)

## 이 위키에 대해

- 본문은 세션 정리 원문을 그대로 옮겼다. 원문에 없는 내용은 각 문서의 "보강" 절에 따로 두고 근거(설치된 Next.js 16.5.1 문서)를 밝혔다.
- 같은 내용을 직접 조작·측정해 볼 수 있는 학습 글이 있으면 문서 끝의 "이 저장소에서 실습하기"에 연결했다. 글 목차는 [저장소 README](../../README.md)에 있다.
- 새 문서를 추가하면 이 표와 관련 문서의 "관련 문서" 절에 링크를 건다.
