# 용어집

[위키 홈](../README.md) · [Next.js 홈](README.md)

여러 문서에 반복해서 나오는 용어를 모았다. 정의는 세션 원문의 설명을 따르고, 자세한 내용은 연결된 문서에 있다.

## 렌더링

| 용어 | 뜻 | 문서 |
| --- | --- | --- |
| 서버 컴포넌트 (RSC) | 서버에서만 실행되는 컴포넌트. 코드가 클라이언트 JS 번들에 포함되지 않고, 결과가 RSC Payload로 전달된다. App Router의 기본값이다. | [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md) |
| 클라이언트 컴포넌트 | `'use client'`로 선언한 파일의 컴포넌트. 첫 로드 때는 서버에서 HTML로 미리 렌더링되고 브라우저에서 하이드레이션된다. | [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md) |
| `'use client'` | "이 지점부터 클라이언트 번들에 포함된다"는 경계 선언. 클라이언트 전용이라는 뜻이 아니며, 이 파일이 import하는 모듈로 전파된다. | [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md) |
| RSC Payload | 서버 컴포넌트의 렌더 결과, 클라이언트 컴포넌트의 위치와 JS 파일 참조, 서버에서 넘긴 props를 담은 직렬화 데이터. 첫 로드 때는 HTML에 인라인되고, 소프트 내비게이션에서는 이것만 온다. | [하이드레이션 동작 원리](hydration.md), [내비게이션](navigation.md) |
| SSR | 컴포넌트를 HTML 문자열로 렌더링해 첫 화면을 빠르게 보여 주는 방식. RSC와 다른 개념이며 App Router에서는 함께 쓰인다. | [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md) |
| 하이드레이션 | 서버가 만든 HTML에 React가 이벤트 핸들러와 상태를 연결하는 과정. 대상은 클라이언트 컴포넌트뿐이고 첫 로드 때 한 번만 일어난다. | [하이드레이션 동작 원리](hydration.md) |
| `hydrateRoot` | DOM을 새로 만들지 않고 이미 있는 DOM 노드를 Fiber 트리와 연결하는 React API. | [하이드레이션 동작 원리](hydration.md) |
| 스트리밍 SSR | 느린 부분은 fallback HTML을 먼저 보내고, 준비되면 실제 HTML 조각과 교체 스크립트를 같은 응답에 이어 보내는 방식. | [하이드레이션 동작 원리](hydration.md) |
| 선택적 하이드레이션 | Suspense 경계마다 독립적으로 하이드레이션하고, 사용자가 클릭한 영역을 우선 처리하는 동작. | [하이드레이션 동작 원리](hydration.md) |
| 하이드레이션 미스매치 | 서버 HTML과 클라이언트의 첫 렌더 결과가 다른 상태. 해당 부분을 클라이언트에서 다시 그리게 된다. | [하이드레이션 동작 원리](hydration.md) |
| FCP / TTI | 화면이 처음 보이는 시점 / 상호작용할 수 있게 되는 시점. 둘 사이가 "보이는데 클릭이 안 되는" 구간이다. | [하이드레이션 동작 원리](hydration.md) |

## 내비게이션

| 용어 | 뜻 | 문서 |
| --- | --- | --- |
| 하드 내비게이션 | 주소창 입력, 새로고침, 새 탭, 외부 링크로 들어오는 이동. HTML과 RSC Payload를 받아 하이드레이션한다. | [내비게이션](navigation.md) |
| 소프트 내비게이션 | `<Link>`나 `router.push()`로 하는 이동. RSC Payload만 받아 기존 트리에 병합한다. | [내비게이션](navigation.md) |
| Prefetch | `<Link>`가 뷰포트에 들어오면 대상 경로의 RSC Payload를 미리 받아 두는 동작. | [내비게이션](navigation.md) |
| 클라이언트 라우터 캐시 | 받아 온 RSC Payload를 브라우저 메모리에 두는 캐시. HTTP 헤더와 무관하게 Next.js가 관리한다. | [내비게이션](navigation.md), [ISR과 Cache-Control](isr-vs-cache-control.md) |

## 이미지

| 용어 | 뜻 | 문서 |
| --- | --- | --- |
| `sizes` | 이미지가 화면에서 대략 몇 px로 표시될지 브라우저에 알려 주는 힌트. `fill`에서 빠뜨리면 100vw 기준으로 큰 파일을 받는다. | [next/image](next-image.md) |
| `priority` / `preload` | LCP 이미지의 lazy loading을 끄고 preload하는 prop. Next.js 16부터 `priority`는 deprecated이고 `preload`를 쓴다. | [next/image](next-image.md) |
| custom loader | 이미지 변환을 외부 CDN에 맡기고 `next/image`의 `srcset` 생성, lazy loading, CLS 방지만 쓰는 설정. | [next/image](next-image.md) |
| LCP / CLS | 가장 큰 콘텐츠가 그려진 시각 / 레이아웃이 예고 없이 움직인 정도. Core Web Vitals 지표다. | [next/image](next-image.md) |

## 캐시와 배포

| 용어 | 뜻 | 문서 |
| --- | --- | --- |
| SSG | HTML을 빌드 시점에 미리 만들어 두는 방식. 요청이 미들웨어를 건너뛴다는 뜻은 아니다. | [SSG 페이지와 미들웨어](ssg-and-middleware.md) |
| 미들웨어 (`proxy.ts`) | 라우트 매칭과 캐시 조회보다 먼저 실행되는 코드. Next.js 16부터 파일 이름이 `proxy.ts`로 바뀌었다. | [SSG 페이지와 미들웨어](ssg-and-middleware.md) |
| ISR | 미리 만든 정적 결과물을 일정 시간마다 또는 원할 때 다시 생성해 교체하는 방식. | [ISR과 온디맨드 revalidate](isr.md) |
| stale-while-revalidate | 낡은(stale) 응답을 먼저 주고 뒤에서 갱신하는 전략. ISR의 의도된 설계이자 `Cache-Control`의 디렉티브 이름이기도 하다. | [ISR](isr.md), [ISR과 Cache-Control](isr-vs-cache-control.md), [브라우저 캐싱 전략](../web-network-security/browser-caching.md) |
| 온디맨드 revalidate | 시간을 기다리지 않고 `revalidateTag`, `revalidatePath`, `updateTag`로 캐시를 무효화하는 것. | [ISR과 온디맨드 revalidate](isr.md) |
| `updateTag` | Server Action 전용. 즉시 만료시키고 같은 요청에서 새 데이터를 읽는다 (read-your-writes). | [ISR과 온디맨드 revalidate](isr.md) |
| `revalidateTag(tag, profile)` | `'max'`면 stale-while-revalidate, `{ expire: 0 }`이면 즉시 만료되어 다음 요청이 새 데이터를 기다린다. | [ISR과 온디맨드 revalidate](isr.md) |
| `s-maxage` | CDN 같은 공유 캐시가 응답을 신선하다고 보는 시간. 브라우저는 무시한다. | [ISR과 Cache-Control](isr-vs-cache-control.md) |
| CDN purge | CDN에 남은 응답을 직접 지우는 작업. 셀프 호스팅에서는 Next 쪽 revalidate와 별도로 해야 한다. | [ISR과 Cache-Control](isr-vs-cache-control.md), [셀프 호스팅의 공유 캐시](self-hosting-cache.md) |
| `cacheHandler` | ISR 캐시를 Redis, S3 같은 공유 저장소에 두기 위한 설정. `'use cache'` 데이터는 별도의 `cacheHandlers`로 설정한다. | [셀프 호스팅의 공유 캐시](self-hosting-cache.md) |
| OpenNext | Vercel이 플랫폼으로 제공하는 캐시·재생성 구조를 AWS 리소스로 재구성한 프로젝트. | [셀프 호스팅의 공유 캐시](self-hosting-cache.md) |
