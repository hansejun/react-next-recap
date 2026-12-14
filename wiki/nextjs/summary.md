# 핵심 요약

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md)

- **[서버/클라이언트 컴포넌트](server-client-components.md)**: 기본은 서버 컴포넌트. `'use client'`는 클라이언트 전용이 아니라 번들 경계 선언이며, 클라이언트 컴포넌트도 첫 로드 때 SSR된다. 경계는 트리 말단으로 내린다.
- **[하이드레이션](hydration.md)**: 서버 HTML에 이벤트와 상태를 연결하는 과정. 대상은 클라이언트 컴포넌트뿐이고, Suspense 단위로 스트리밍과 선택적 하이드레이션이 일어난다. 첫 로드 때 한 번만 일어난다.
- **[내비게이션](navigation.md)**: 하드 내비게이션은 HTML + RSC Payload → 하이드레이션. 소프트 내비게이션은 RSC Payload만 받아 기존 트리에 병합하며, 공유 layout의 state가 유지된다.
- **[next/image](next-image.md)**: 반응형 크기, 포맷 변환, lazy loading, CLS 방지를 자동 처리. 대가는 on-demand 변환에 드는 서버 자원과 비용, 정적 export 제약, 설정 부담. LCP 이미지에는 `priority`, `fill`에는 `sizes`를 반드시 지정한다.
- **[SSG와 미들웨어](ssg-and-middleware.md)**: Next 서버나 Vercel에서는 SSG 페이지도 미들웨어를 거친다. 정적 export이거나 앞단 CDN이 HTML 캐시에 적중하면 거치지 않는다.
- **[ISR](isr.md)**: stale-while-revalidate 설계라 재생성 중 방문자는 이전 버전을 받는다. 당사자는 `updateTag`, 기다리게 하려면 즉시 만료, 실시간 데이터는 ISR에서 빼고 동적으로 가져오며 최종 검증은 서버에서 한다.
- **[셀프 호스팅](self-hosting-cache.md)**: 여러 인스턴스면 공유 `cacheHandler`가 필요하고, 앞단 CDN의 purge도 직접 처리한다. Vercel은 이를 플랫폼 차원에서 제공한다.
- **[ISR vs Cache-Control](isr-vs-cache-control.md)**: 헤더는 CDN에 주는 힌트일 뿐이고, 본질은 Next.js 서버의 캐시와 재생성, 그리고 데이터 단위의 온디맨드 무효화다.
