# HTTP/2 멀티플렉싱의 한계

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md) · [Base64 인코딩](base64.md) →

- **커넥션**: 출처당 TCP 연결 **1개** 재사용
  - Connection Coalescing: 같은 IP + 인증서가 두 도메인을 포함하면 연결 공유
- **동시 요청(스트림)**: 서버가 `SETTINGS_MAX_CONCURRENT_STREAMS`로 결정
  - 명세는 100 이상 권장, Nginx 기본 128, Apache 기본 100
  - 초과 시 에러가 아니라 **브라우저 대기열**에서 기다림 (DevTools `Stalled`, `Queueing`)
- **연결당 총 요청 수**
  - 스트림 ID 31비트, 클라이언트는 홀수만 사용 → 이론상 약 10억 개
  - 실제로는 서버의 연결당 요청 수 제한이 먼저 걸림 (Nginx 기본 1000개 후 연결 종료, 브라우저가 자동 재연결)
- **실제 병목**: 대역폭은 나눠 씀(`fetchpriority`, `preload`로 우선순위), TCP HOL Blocking, 흐름 제어

## 관련 문서

- [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md)
- [리소스 힌트: dns-prefetch, preconnect, preload, prefetch](resource-hints.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md) · [Base64 인코딩](base64.md) →
