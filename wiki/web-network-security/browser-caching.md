# 브라우저 캐싱 전략

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [CDN](cdn.md) · [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md) →

## 흐름

1. 캐시가 **신선(fresh)** → 서버에 묻지 않고 사용 (`200 from memory/disk cache`)
2. 캐시가 **만료(stale)** → 조건부 요청으로 재검증
3. 변경 없음 → `304 Not Modified` (본문 없음), 기존 캐시 재사용
4. 변경 있음 → `200` + 새 리소스

## Cache-Control 디렉티브

| 디렉티브 | 의미 |
|---|---|
| `max-age=N` | N초 동안 재검증 없이 사용 |
| `no-cache` | 저장은 하되 **매번 재검증** |
| `no-store` | **아예 저장하지 않음** |
| `public` / `private` | 공유 캐시(CDN) 허용 / 브라우저에만 저장 |
| `s-maxage=N` | 공유 캐시(CDN) 전용 max-age |
| `immutable` | 기간 내 새로고침해도 재검증 안 함 |
| `must-revalidate` | 만료 후 반드시 재검증 |
| `stale-while-revalidate=N` | 만료 후 N초간 옛 캐시를 보여 주며 백그라운드 갱신 |

> 단골 질문: `no-cache`는 "저장은 하되 매번 확인", `no-store`는 "저장하지 마라"

## 재검증 헤더

| 서버 응답 | 브라우저 재검증 요청 | 기준 |
|---|---|---|
| `ETag: "abc123"` | `If-None-Match` | 콘텐츠 식별자 (더 정확, 우선) |
| `Last-Modified` | `If-Modified-Since` | 수정 시각 (초 단위) |

## 리소스별 권장 설정

| 리소스 | 헤더 |
|---|---|
| 해시 붙은 JS·CSS | `public, max-age=31536000, immutable` |
| HTML | `no-cache` |
| 해시 없는 이미지·폰트 | `max-age=86400` + `ETag` |
| 사용자별 API | `private, no-cache` |
| 개인정보·결제 | `no-store` |
| 약간 늦어도 되는 데이터 | `max-age=60, stale-while-revalidate=300` |

## 기타

- `Vary`: 요청 헤더에 따라 캐시를 따로 저장 (`Vary: Accept-Encoding`)
- 휴리스틱 캐싱: `Cache-Control` 없이 `Last-Modified`만 있으면 브라우저가 기간을 추정 → 헤더를 명시할 것
- Service Worker 전략: Cache First, Network First, Stale-While-Revalidate

## 면접용 답변

> "`Cache-Control`로 신선도를 정하고, 만료 후에는 `ETag`나 `Last-Modified`로 재검증해 변경이 없으면 `304`로 기존 캐시를 재사용합니다. 해시 붙은 JS·CSS는 1년 `immutable`, HTML은 `no-cache`, 사용자별 응답은 `private`, 민감 정보는 `no-store`로 처리합니다."

## 관련 문서

- [ETag는 누가 처리하나](etag.md)
- [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md)
- [CDN](cdn.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [ISR revalidate와 Cache-Control 헤더의 관계](../nextjs/isr-vs-cache-control.md): ISR 페이지에 붙는 `s-maxage`, `stale-while-revalidate`
- [ISR과 온디맨드 revalidate](../nextjs/isr.md): 서버 쪽 stale-while-revalidate

## 이 저장소에서 실습하기

- [05.3 SSG와 ISR: 고정된 페이지를 다시 만들기](../../src/app/topics/rendering/ssg-isr/page.tsx): `s-maxage`, `stale-while-revalidate` 헤더가 실제 응답에 붙는 것을 확인

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [CDN](cdn.md) · [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md) →
