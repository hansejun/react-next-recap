# 위키

면접 대비 세션 정리를 주제 단위 문서로 나눠 모아 둔 곳이다. 세션 하나가 폴더 하나이고, 폴더마다 문서 목록(`README.md`), 모아 보기, 용어집이 있다.

| 위키 | 문서 수 | 다루는 내용 |
| --- | --- | --- |
| [Next.js 핵심 개념과 실전 활용](nextjs/README.md) | 8 | 서버·클라이언트 컴포넌트, 하이드레이션, 내비게이션, next/image, 미들웨어, ISR, 셀프 호스팅 캐시 |
| [웹 네트워크와 보안](web-network-security/README.md) | 16 | REST, CDN과 브라우저 캐싱, HTTP/HTTPS와 프로토콜, 쿠키·토큰 보안, 서드파티 스크립트, 리소스 힌트 |

## 바로 가기

| | Next.js | 웹 네트워크와 보안 |
| --- | --- | --- |
| 요약·답변 | [핵심 요약](nextjs/summary.md), [면접 질문 모음](nextjs/interview-questions.md) | [면접용 답변 모음](web-network-security/interview-answers.md) |
| 용어집 | [용어집](nextjs/glossary.md) | [용어집](web-network-security/glossary.md) |

## 두 위키를 잇는 주제

같은 주제를 한쪽은 HTTP 계층에서, 다른 쪽은 Next.js 동작으로 설명한다. 함께 읽으면 좋다.

| 주제 | 웹 네트워크와 보안 | Next.js |
| --- | --- | --- |
| 캐시 헤더와 무효화 | [브라우저 캐싱 전략](web-network-security/browser-caching.md), [브라우저 캐시와 CDN 캐시](web-network-security/browser-vs-cdn-cache.md) | [ISR revalidate와 Cache-Control 헤더의 관계](nextjs/isr-vs-cache-control.md), [ISR과 온디맨드 revalidate](nextjs/isr.md) |
| CDN과 배포 구조 | [CDN](web-network-security/cdn.md) | [셀프 호스팅의 공유 캐시와 Vercel](nextjs/self-hosting-cache.md), [SSG 페이지와 미들웨어](nextjs/ssg-and-middleware.md) |
| 미들웨어와 런타임 | [서버리스 함수와 에지 함수](web-network-security/serverless-vs-edge.md) | [SSG 페이지와 미들웨어](nextjs/ssg-and-middleware.md) |
| 첫 화면이 뜨기까지 | [브라우저 렌더링 과정 (네트워크 관점)](web-network-security/browser-rendering-network.md) | [하이드레이션 동작 원리](nextjs/hydration.md), [하드 내비게이션과 소프트 내비게이션](nextjs/navigation.md) |
| 미리 받아 두기 | [리소스 힌트](web-network-security/resource-hints.md) | [next/image](nextjs/next-image.md), [내비게이션의 Prefetch](nextjs/navigation.md) |

## 작성 규칙

- 본문은 세션 정리 원문을 그대로 옮긴다. 원문에 없는 내용은 문서의 "보강" 절에 따로 두고 근거를 밝힌다.
- 문서 끝에는 같은 위키의 "관련 문서", 다른 위키로 가는 "다른 위키의 관련 문서", 직접 실습할 수 있는 학습 글이 있으면 "이 저장소에서 실습하기"를 둔다. 학습 글 목차는 [저장소 README](../README.md)에 있다.
- 새 세션은 폴더를 하나 추가하고 이 문서의 표에 등록한다.
