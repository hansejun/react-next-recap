# CDN

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [REST API와 RESTful API](rest-api.md) · [브라우저 캐싱 전략](browser-caching.md) →

## 핵심

전 세계에 분산된 **엣지 서버**에 콘텐츠를 캐싱해 두고, 사용자와 가장 가까운 곳에서 응답하는 네트워크.

1. 사용자가 리소스 요청 → DNS가 가장 가까운 엣지로 안내
2. 엣지에 캐시가 있으면 바로 응답 (Cache Hit)
3. 없으면 원본(Origin)에서 받아 응답하고 저장 (Cache Miss)

## 성능 기여

- **지연 시간 감소**: RTT, TCP·TLS 핸드셰이크 시간 단축 → TTFB 개선
- **전송 최적화**: Brotli·gzip, HTTP/2·3, 이미지 리사이즈·포맷 변환
- **원본 부하 감소**, DDoS 방어
- **Core Web Vitals 개선**: LCP, FCP
- **엣지 컴퓨팅**: 리다이렉트, A/B 테스트 등을 엣지에서 처리

## 캐싱 전략 (Cache Busting)

```text
main.a1b2c3.js, style.d4e5f6.css  → Cache-Control: public, max-age=31536000, immutable
index.html                        → Cache-Control: no-cache
```

HTML은 매번 확인하고, 해시가 붙은 정적 자원은 영구 캐싱. 배포하면 파일명이 바뀌므로 Purge 없이 새 버전이 반영된다.

## 주의점

- 해시 없는 파일을 오래 캐싱하면 배포 후에도 옛 파일이 나감
- 사용자별 응답을 캐싱하면 다른 사용자에게 노출 → `private`, `no-store`
- 첫 요청(Cache Miss)은 오히려 조금 느릴 수 있음

## 면접용 답변

> "CDN은 전 세계 엣지 서버에 콘텐츠를 캐싱해 사용자와 가까운 곳에서 응답하는 네트워크로, 물리적 거리가 줄어 TTFB와 LCP가 개선되고 원본 서버 부하도 줄어듭니다. 빌드 파일명에 해시를 붙여 정적 자원은 `immutable`로 길게, HTML은 `no-cache`로 두어 배포 즉시 새 버전이 반영되게 구성합니다."

## 관련 문서

- [브라우저 캐싱 전략](browser-caching.md)
- [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md)
- [서버리스 함수와 에지 함수](serverless-vs-edge.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [ISR revalidate와 Cache-Control 헤더의 관계](../nextjs/isr-vs-cache-control.md): CDN이 `s-maxage`만큼 캐시할 때 Next.js revalidate와 어긋나는 문제
- [셀프 호스팅의 공유 캐시와 Vercel](../nextjs/self-hosting-cache.md): CDN purge를 직접 처리해야 하는 경우
- [SSG 페이지와 미들웨어](../nextjs/ssg-and-middleware.md): 앞단 CDN이 HTML을 캐시하면 미들웨어가 우회되는 함정

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [REST API와 RESTful API](rest-api.md) · [브라우저 캐싱 전략](browser-caching.md) →
