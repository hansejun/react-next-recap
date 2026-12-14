# ETag는 누가 처리하나

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md) · [서버리스 함수와 에지 함수](serverless-vs-edge.md) →

**클라이언트가 직접 넣는 값이 아니다.** 서버가 만들고 브라우저가 자동으로 처리한다.

| 단계 | 담당 |
|---|---|
| `ETag` 생성 | 서버 (Express, Nginx, CDN 대부분 기본 지원) |
| 저장 | 브라우저 자동 |
| `If-None-Match` 전송 | 브라우저 자동 |
| 비교 후 `304`/`200` | 서버 |
| 캐시 갱신 | 브라우저 자동 |

- `fetch`도 HTTP 캐시를 거치므로 자동. 단, 서버가 `304`를 보내도 **JS에서는 `200` + 캐시 본문**으로 보임 → 실제 여부는 DevTools에서 확인
- 직접 다루는 예외
  1. `cache: 'no-store'`로 브라우저 캐시를 우회하고 자체 캐시를 구현할 때
  2. `If-Match`로 동시 수정 충돌을 막을 때 (`412 Precondition Failed`)
  3. CORS 환경에서 JS로 ETag를 읽을 때 (`Access-Control-Expose-Headers: ETag` 필요)
- 강한 ETag `"abc"`: 바이트 단위 동일 / 약한 ETag `W/"abc"`: 의미상 동일

## 관련 문서

- [브라우저 캐싱 전략](browser-caching.md)
- [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md) · [서버리스 함수와 에지 함수](serverless-vs-edge.md) →
