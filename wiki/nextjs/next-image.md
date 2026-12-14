# next/image를 쓰는 이유와 트레이드오프

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [하드 내비게이션과 소프트 내비게이션](navigation.md) · [SSG 페이지와 미들웨어](ssg-and-middleware.md) →

## 요약

- `next/image`는 반응형 크기 생성, WebP/AVIF 변환, 기본 lazy loading, 레이아웃 이동(CLS) 방지를 자동으로 처리한다. LCP와 CLS 같은 Core Web Vitals를 쉽게 개선할 수 있다.
- 대신 이미지 변환을 서버가 **요청 시점(on-demand)**에 처리하므로 서버 자원과 비용이 들고, 정적 export에서는 기본 기능을 쓸 수 없고, `width`/`height`나 `remotePatterns` 같은 설정 부담이 있다.
- 트래픽이 크거나 이미 이미지 CDN이 있다면 custom loader로 변환을 외부 CDN에 맡기는 것을 고려한다.

## 쓰는 이유 (`<img>` 대비)

| 기능 | 효과 |
|---|---|
| 반응형 크기 자동 생성 | `srcset`과 `sizes`를 자동 생성, 모바일에서는 작은 이미지를 받음 |
| 포맷 변환 | 브라우저의 `Accept` 헤더를 보고 WebP/AVIF로 변환 |
| 기본 lazy loading | 화면 밖 이미지는 나중에 로드 |
| CLS 방지 | `width`/`height` 또는 `fill`로 공간을 미리 확보 |
| LCP 최적화 | `priority` 지정 시 preload 링크 삽입, lazy loading 해제 |
| placeholder | `placeholder="blur"`로 로딩 중 흐린 미리보기 (정적 import 시 자동 생성) |
| 캐싱 | 변환 결과를 서버에 캐시해 같은 요청은 재변환하지 않음 |

## 예시

```tsx
import Image from 'next/image';
import hero from '@/public/hero.jpg'; // 정적 import → width/height/blur 자동

export default function Page() {
  return (
    <>
      {/* LCP 이미지: priority로 lazy 해제 + preload */}
      <Image src={hero} alt="메인 배너" priority placeholder="blur" />

      {/* 원격 이미지: 크기 직접 지정 + next.config의 remotePatterns 필요 */}
      <Image src="https://cdn.example.com/product.jpg" alt="상품" width={400} height={300} />

      {/* 크기를 모를 때: fill + 부모에 position과 크기 지정 */}
      <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9' }}>
        <Image
          src="/cover.jpg"
          alt="커버"
          fill
          sizes="(max-width: 768px) 100vw, 50vw" // 없으면 100vw로 간주돼 과도한 크기를 받음
          style={{ objectFit: 'cover' }}
        />
      </div>
    </>
  );
}
```

```ts
// next.config.ts
import type { NextConfig } from 'next';

const config: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.example.com' }],
    formats: ['image/avif', 'image/webp'],
  },
};

export default config;
```

## 트레이드오프

1. **서버 자원과 비용**: 변환은 `/_next/image?url=...&w=...&q=...` 요청 시점에 일어난다. 셀프 호스팅에서는 sharp가 CPU와 메모리를 쓰고 결과를 디스크에 캐시한다. Vercel에서는 이미지 최적화가 과금 대상이다.
2. **첫 요청 지연**: 캐시가 없는 첫 요청은 변환 시간만큼 느리다. width × format × quality 조합이 다양하면 캐시 적중률이 떨어진다.
3. **배포 환경 제약**: `output: 'export'`에서는 기본 로더를 쓸 수 없어 `unoptimized` 또는 custom loader가 필요하다. 서버리스·엣지 환경에서는 캐시가 휘발되기 쉽다.
4. **개발 편의성 부담**: 원격 이미지는 크기를 알아야 하고, 모르면 `fill`과 부모 스타일을 잡아야 한다. 외부 도메인마다 `remotePatterns` 등록이 필요하다(보안상 의도된 제약). `fill`에서 `sizes`를 빠뜨리면 오히려 큰 이미지를 받는다.
5. **잘못 쓰면 역효과**: LCP 이미지에 `priority`를 주지 않으면 기본 lazy loading 때문에 LCP가 나빠진다. SVG와 애니메이션 GIF는 최적화 이점이 거의 없다.

## 대안: custom loader로 외부 CDN에 위임

변환은 CDN에 맡기고 `next/image`의 lazy loading, CLS 방지, `srcset` 생성만 활용한다.

```ts
// lib/imageLoader.ts
import type { ImageLoaderProps } from 'next/image';

export default function cdnLoader({ src, width, quality }: ImageLoaderProps): string {
  return `https://cdn.example.com${src}?w=${width}&q=${quality ?? 75}&f=auto`;
}
```

```ts
// next.config.ts
images: { loader: 'custom', loaderFile: './lib/imageLoader.ts' }
```

## 예상 꼬리 질문

- **`sizes`는 왜 중요한가?** 브라우저는 CSS가 적용되기 전에 어떤 이미지를 받을지 정해야 한다. `sizes`는 이미지가 화면에서 대략 몇 px로 표시될지 알려 주는 힌트다. 없으면 `fill` 이미지는 뷰포트 너비 전체를 기준으로 큰 파일을 받는다.
- **`priority`는 몇 개에 쓰나?** 첫 화면의 LCP 후보 1~2개에만 쓴다. 남발하면 preload끼리 대역폭을 다툰다.
- **CLS를 어떻게 막나?** `width`/`height`로 `aspect-ratio`를 계산해 공간을 미리 잡는다.

## 보강: Next.js 16.5 문서 확인

세션 원문에는 없고, 이 저장소에 설치된 Next.js 16.5.1 문서(`node_modules/next/dist/docs`)와 대조해 덧붙인 내용이다.

- Next.js 16부터 `priority` prop은 **deprecated**다. 같은 preload 동작은 `preload` prop으로, lazy loading만 끄려면 `loading="eager"`를 쓴다. `preload`는 fetch 우선순위를 정하지 않으므로 필요하면 `fetchPriority="high"`를 함께 준다. 이 문서의 `priority`는 15 이하 기준 표기로 읽는다.

## 관련 문서

- [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [리소스 힌트](../web-network-security/resource-hints.md): `preload`가 하는 일
- [브라우저 캐시와 CDN 캐시](../web-network-security/browser-vs-cdn-cache.md): 이미지 캐시 기간과 저장 방식

---

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [하드 내비게이션과 소프트 내비게이션](navigation.md) · [SSG 페이지와 미들웨어](ssg-and-middleware.md) →
