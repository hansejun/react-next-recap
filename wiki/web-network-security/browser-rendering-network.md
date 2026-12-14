# 브라우저 렌더링 과정 (네트워크 관점)

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md) · [리소스 힌트: dns-prefetch, preconnect, preload, prefetch](resource-hints.md) →

| 단계 | 하는 일 |
|---|---|
| 1. URL 해석·캐시 확인 | HSTS, Service Worker, HTTP 캐시 |
| 2. DNS 조회 | 브라우저 → OS → 리졸버 → 루트 → TLD → 권한 네임서버 (TTL 캐싱, CDN은 가까운 엣지 IP 반환) |
| 3. TCP 연결 | 3-way 핸드셰이크 (HTTP/3는 QUIC) |
| 4. TLS | 인증서 체인 검증, 키 합의, ALPN |
| 5. HTTP 요청·응답 | CDN 또는 원본, 압축, 리다이렉트는 그 자체로 비용 → TTFB |
| 6. HTML 파싱·하위 리소스 | 스트리밍 파싱, 리소스 발견 시 추가 요청 |
| 7. 렌더링 | DOM·CSSOM → 렌더 트리 → 레이아웃 → 페인트 → 합성 |

## 리소스별 영향

| 리소스 | 동작 |
|---|---|
| CSS | **렌더링 차단** |
| 일반 `<script>` | **파싱 차단** |
| `defer` | 병렬 다운로드, 파싱 후 순서대로 실행 |
| `async` | 받는 즉시 실행, 순서 보장 안 함 |
| 이미지 | 차단 안 함 (LCP 이미지는 중요) |
| 웹 폰트 | 사용 시 요청, FOIT·FOUT |

- **프리로드 스캐너**: 파서가 멈춘 동안 HTML을 미리 훑어 요청. JS 실행 후 생기는 요청은 찾지 못함
- **CSR SPA 워터폴**: HTML(빈 div) → JS → 실행 → API → 렌더. SSR·SSG로 단축

## 최적화

| 단계 | 방법 |
|---|---|
| DNS | `dns-prefetch`, 외부 도메인 수 줄이기 |
| TCP·TLS | `preconnect`, TLS 1.3, HTTP/2·3, CDN |
| 응답 | CDN 캐싱, Brotli, 리다이렉트 제거, `103 Early Hints` |
| 하위 리소스 | 핵심 CSS 인라인, `defer`, `preload`, `fetchpriority="high"` |
| 재방문 | `Cache-Control` + 해시 파일명 |
| SPA | 코드 스플리팅, 라우트 진입 시 prefetch, SSR |

## 면접용 답변

> "HSTS와 캐시 확인 후 DNS로 IP를 찾고, TCP와 TLS 핸드셰이크로 보안 연결을 맺어 HTTP 요청을 보냅니다. HTML을 스트리밍 파싱하며 하위 리소스를 요청하는데, CSS는 렌더링을, 일반 스크립트는 파싱을 차단합니다. 이후 DOM·CSSOM으로 렌더 트리를 만들어 레이아웃, 페인트, 합성을 거칩니다. 네트워크 관점에선 왕복 횟수와 거리를 줄이는 게 핵심입니다."

## 관련 문서

- [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md)
- [리소스 힌트: dns-prefetch, preconnect, preload, prefetch](resource-hints.md)
- [CDN](cdn.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [하이드레이션 동작 원리](../nextjs/hydration.md): HTML 도착 이후 React가 하는 일
- [하드 내비게이션과 소프트 내비게이션](../nextjs/navigation.md): 첫 진입과 이후 이동의 차이

## 이 저장소에서 실습하기

- [05.1 CSR: 빈 화면을 프리렌더한 셸로 채우기](../../src/app/topics/rendering/csr/page.tsx): CSR 워터폴(HTML → JS → 실행 → API → 렌더)을 측정으로 확인
- [05.2 SSR: 한 번에 보내기에서 스트리밍으로](../../src/app/topics/rendering/ssr/page.tsx): 스트리밍 파싱과 TTFB

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md) · [리소스 힌트: dns-prefetch, preconnect, preload, prefetch](resource-hints.md) →
