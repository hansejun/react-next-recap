# 웹 네트워크와 보안

[위키 홈](../README.md)

"웹 네트워크와 보안" 면접 정리(2026-12-14)를 주제 단위 문서로 나눈 위키다. 각 문서는 **핵심 개념 → 실무 포인트 → 면접용 답변** 순서로 되어 있다.

## 문서

### API 설계

| # | 문서 | 한 줄 요약 |
| --- | --- | --- |
| 1 | [REST API와 RESTful API](rest-api.md) | 자원은 URI, 행위는 HTTP 메서드. RESTful은 그 원칙을 잘 지킨 API다. |

### 캐싱

| # | 문서 | 한 줄 요약 |
| --- | --- | --- |
| 2 | [CDN](cdn.md) | 엣지 서버에 캐싱해 사용자와 가까운 곳에서 응답한다. 해시 파일은 길게, HTML은 `no-cache`. |
| 3 | [브라우저 캐싱 전략](browser-caching.md) | `Cache-Control`로 신선도를 정하고 `ETag`로 재검증한다. |
| 4 | [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md) | 브라우저 캐시는 서버가 지울 수 없다. 브라우저는 짧게, CDN은 길게. |
| 5 | [ETag는 누가 처리하나](etag.md) | 서버가 만들고 브라우저가 자동으로 처리한다. |

### 프로토콜과 연결

| # | 문서 | 한 줄 요약 |
| --- | --- | --- |
| 8 | [HTTP와 HTTPS](http-vs-https.md) | 기밀성, 무결성, 인증. 비대칭키로 대칭키를 합의한다. |
| 9 | [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md) | 3-way 핸드셰이크, 멀티플렉싱과 QUIC, 인증서 신뢰 체인. |
| 10 | [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md) | 연결은 1개, 동시 스트림 수는 서버가 정한다. |
| 15 | [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md) | DNS → TCP → TLS → HTTP → 파싱 → 렌더링. 왕복 횟수와 거리를 줄인다. |
| 16 | [리소스 힌트: dns-prefetch, preconnect, preload, prefetch](resource-hints.md) | `preconnect`는 연결을, `preload`는 현재 페이지 리소스를 미리 준비한다. |

### 보안과 인증

| # | 문서 | 한 줄 요약 |
| --- | --- | --- |
| 7 | [프론트엔드 보안 위협](frontend-security-threats.md) | 클라이언트는 믿지 않는다. XSS, CSRF, 클릭재킹, 공급망 공격. |
| 12 | [세션 관리와 쿠키 보안](session-cookie-security.md) | 하이재킹, 세션 고정, CSRF와 `HttpOnly`·`Secure`·`SameSite`. |
| 13 | [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md) | AT는 메모리, RT는 `HttpOnly` 쿠키. 새로고침은 Silent Refresh로 복구. |
| 14 | [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md) | 통제하지 못하는 코드를 우리 사이트 권한 그대로 실행한다. |

### 실행 환경과 인코딩

| # | 문서 | 한 줄 요약 |
| --- | --- | --- |
| 6 | [서버리스 함수와 에지 함수](serverless-vs-edge.md) | 에지는 사용자와 가깝지만 DB와는 멀 수 있다. |
| 11 | [Base64 인코딩](base64.md) | 텍스트만 들어갈 자리에 바이너리를 넣기 위한 인코딩. 암호화가 아니다. |

## 모아 보기

- [면접용 답변 모음](interview-answers.md): 주제별 답변을 접어 둔 목록
- [용어집](glossary.md): 캐시 디렉티브, 쿠키 속성, 프로토콜 용어

## 읽는 순서

- **캐싱**: [브라우저 캐싱 전략](browser-caching.md) → [ETag는 누가 처리하나](etag.md) → [CDN](cdn.md) → [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md)
- **요청 한 번의 여정**: [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md) → [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md) → [HTTP와 HTTPS](http-vs-https.md) → [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md) → [리소스 힌트: dns-prefetch, preconnect, preload, prefetch](resource-hints.md)
- **인증과 보안**: [프론트엔드 보안 위협](frontend-security-threats.md) → [세션 관리와 쿠키 보안](session-cookie-security.md) → [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md) → [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md)

## 이 위키에 대해

- 본문은 세션 정리 원문을 그대로 옮겼고, 문서 번호는 원문의 순서다. 원문에 없는 내용은 "보강" 절에 따로 두었다.
- Next.js 쪽 동작과 이어지는 문서는 "다른 위키의 관련 문서"에서 [Next.js 위키](../nextjs/README.md)로 연결했다.
