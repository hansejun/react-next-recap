# ISR과 온디맨드 revalidate

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [SSG 페이지와 미들웨어](ssg-and-middleware.md) · [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md) →

## 요약

- ISR은 미리 만든 정적 결과물(HTML과 RSC Payload)을 **일정 시간마다(time-based)** 또는 **원할 때(on-demand)** 다시 생성해 교체하는 방식이다.
- 재생성되는 동안 들어온 방문자는 **이전 버전(stale)**을 받는다. 이는 부작용이 아니라 **stale-while-revalidate라는 의도된 설계**다.
- ISR은 약간 늦게 반영되는 일관성(eventual consistency)을 받아들이는 대신 속도와 안정성을 얻는 트레이드오프다. 블로그 글, 상품 설명, 공지처럼 몇 초 늦게 반영돼도 되는 콘텐츠에 맞다.

## 기본 동작: stale-while-revalidate

```
[revalidate 호출 또는 시간 만료]
 → 캐시가 stale로 표시됨

[다음 방문자 A]
 → 기존(stale) 페이지를 즉시 받음        ← 기다리지 않음
 → 동시에 백그라운드에서 재생성 시작

[재생성 중 방문자 B, C]
 → 계속 stale 페이지를 받음 (재생성은 한 번만 일어남)

[재생성 완료]
 → 캐시 교체, 이후 방문자는 새 페이지를 받음
```

이렇게 설계한 이유:

- **응답 속도 보장**: 누구도 재생성을 기다리지 않는다.
- **장애 내성**: 재생성 중 API나 DB 에러가 나도 마지막으로 성공한 페이지를 계속 보여 준다.
- **서버 부하 방지**: 동시 요청이 몰려도 재생성은 한 번만 일어난다.

## stale이 문제일 때: 방문자 유형별 대응

**1) 변경을 일으킨 당사자 (예: 글을 수정한 관리자)** — Server Action에서 즉시 반영한다.

```ts
// app/actions.ts
'use server';
import { updateTag } from 'next/cache';

export async function updatePost(id: string, data: PostInput): Promise<void> {
  await db.post.update({ where: { id }, data });
  updateTag(`post-${id}`); // 즉시 만료 + 이 요청에서 바로 새 데이터를 읽음 (read-your-writes)
}
```

**2) 재생성 중에 새로 들어온 방문자** — 기본은 stale을 받는 것이 맞다. "오래된 화면보다 잠깐 기다리는 게 낫다"면 즉시 만료로 바꿔 다음 요청이 새 데이터를 기다리게(blocking) 한다.

```ts
// app/api/revalidate/route.ts — CMS webhook 등
import { revalidateTag } from 'next/cache';
import type { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  const { tag } = (await request.json()) as { tag: string };

  revalidateTag(tag, 'max');          // 기본: stale-while-revalidate
  // revalidateTag(tag, { expire: 0 }); // 즉시 만료: 다음 요청은 새 데이터를 기다림

  return Response.json({ revalidated: true });
}
```

**3) 이미 페이지를 열어 둔 방문자** — 서버 캐시가 갱신돼도 브라우저에 떠 있는 화면은 그대로다. 실시간이 필요한 부분은 ISR로 해결할 문제가 아니다.

## 실시간성이 중요한 데이터는 ISR에 맡기지 않는다

```tsx
// app/products/[id]/page.tsx
import { Suspense } from 'react';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id); // 설명, 이미지 → 캐시 (ISR)

  return (
    <>
      <ProductInfo product={product} />
      <Suspense fallback={<StockSkeleton />}>
        <LiveStock id={id} /> {/* 재고 → 매 요청마다 동적으로 */}
      </Suspense>
    </>
  );
}
```

- 정적인 부분은 캐시하고 자주 바뀌는 부분(재고, 가격)만 동적으로 가져온다. Partial Prerendering이나 Cache Components가 이 패턴을 프레임워크 차원에서 지원한다.
- 화면 값이 조금 늦더라도 **최종 검증은 항상 서버에서** 한다 (예: 결제할 때 재고 재확인).
- 진짜 실시간이 필요하면 WebSocket, SSE, 폴링을 쓴다.

## 버전 참고

`updateTag`와 `revalidateTag(tag, profile)` 시그니처는 Next.js 16 기준이다. 15 이하에서는 `revalidateTag(tag)` 하나로 처리했다. 면접에서는 API 이름보다 **"stale을 허용할지, 기다리게 할지, 아예 동적으로 뺄지"라는 판단 기준**이 더 중요하다.

## 보강: Next.js 16.5 문서 확인

세션 원문에는 없고, 이 저장소에 설치된 Next.js 16.5.1 문서(`node_modules/next/dist/docs`)와 대조해 덧붙인 내용이다.

- `updateTag`는 Server Action에서만 호출할 수 있다. Route Handler(웹훅)에서 즉시 만료가 필요할 때 `revalidateTag(tag, { expire: 0 })`를 쓴다.
- `revalidateTag(tag)`처럼 인자 하나만 넘기는 형태는 Next.js 16에서 deprecated다.

## 관련 문서

- [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md)
- [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md)
- [SSG 페이지와 미들웨어](ssg-and-middleware.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [브라우저 캐싱 전략](../web-network-security/browser-caching.md): HTTP 계층의 `stale-while-revalidate`

## 이 저장소에서 실습하기

- [05.3 SSG와 ISR: 고정된 페이지를 다시 만들기](../../src/app/topics/rendering/ssg-isr/page.tsx): `x-nextjs-cache: STALE → HIT`와 `updateTag`를 데모로 확인
- [05.4 부분 프리렌더링](../../src/app/topics/rendering/ppr/page.tsx): 캐시한 부분과 요청 시 데이터를 한 페이지에 섞는 패턴

---

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [SSG 페이지와 미들웨어](ssg-and-middleware.md) · [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md) →
