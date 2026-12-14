# ISR revalidate와 Cache-Control 헤더의 관계

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md) · [핵심 요약](summary.md) →

## 질문

> 결국 ISR의 revalidate 설정은 Cache-Control 헤더 컨트롤 아닌가요?

## 답

**절반만 맞다.** Next.js가 ISR 페이지에 `Cache-Control` 헤더를 붙이는 것은 사실이지만, 그건 ISR의 결과물 중 하나일 뿐이다. 본질은 **서버 쪽 캐시와 재생성 메커니즘**이다.

## 맞는 부분

`revalidate: 60`인 페이지는 대략 다음 헤더로 응답한다.

```
Cache-Control: s-maxage=60, stale-while-revalidate=...
```

- `s-maxage`: CDN 같은 공유 캐시가 60초 동안 신선하다고 보고 보관한다.
- `stale-while-revalidate`: 만료 후에도 일정 기간 stale 응답을 먼저 주고 뒤에서 갱신한다.
- 앞단 CDN이 이 헤더를 존중하면 CDN 레벨에서도 ISR과 비슷한 효과가 난다.

## 헤더만으로는 설명되지 않는 부분

1. **재생성은 Next.js 서버가 한다.** CDN은 응답을 보관·만료시킬 뿐 페이지를 만들지 못한다. CDN이 만료를 감지하고 원본에 다시 요청했을 때 빠르게 응답하는 것은 Next.js의 ISR 캐시다. 헤더만 있고 ISR이 없으면 원본은 매번 처음부터 렌더링해야 한다.
2. **온디맨드 무효화는 헤더로 불가능하다.** `Cache-Control`은 응답을 보내는 순간 정해진다. 이미 나간 응답을 나중에 무효화할 수 없다. `revalidatePath`/`revalidateTag`는 Next.js 자체 캐시를 무효화하는 기능이다. 그래서 셀프 호스팅에서 앞단 CDN이 `s-maxage`만큼 캐시하고 있으면 Next 쪽을 revalidate해도 CDN에는 옛 버전이 남는다 → **CDN purge도 함께 해야 한다.**
3. **캐시 단위가 데이터다 (App Router).** `fetch` 결과나 `'use cache'` 함수 단위로 revalidate 시간과 태그를 지정한다. 페이지의 revalidate는 그 페이지가 쓰는 데이터 중 가장 짧은 값으로 정해지고, 하나의 태그로 여러 페이지를 한꺼번에 무효화할 수 있다. HTTP 헤더는 응답 하나에만 적용된다.
4. **브라우저 캐시와는 별개다.** `s-maxage`는 공유 캐시에만 적용되고 브라우저는 무시한다. 브라우저 안에서 RSC Payload를 캐시하는 클라이언트 라우터 캐시는 헤더와 무관하게 Next.js가 따로 관리한다.

## 비교

| | Cache-Control 헤더 | ISR |
|---|---|---|
| 캐시 위치 | CDN, 프록시 (공유 캐시) | Next.js 서버의 캐시 (+ 헤더로 CDN에 힌트) |
| 콘텐츠 재생성 | 불가 (원본에 다시 요청할 뿐) | 백그라운드에서 재생성 |
| 온디맨드 무효화 | 불가 (CDN purge API 별도 필요) | `revalidatePath`, `revalidateTag` |
| 캐시 단위 | 응답 하나 | 데이터(fetch, 태그) 단위 → 여러 페이지에 전파 |

## 관련 문서

- [ISR과 온디맨드 revalidate](isr.md)
- [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [브라우저 캐싱 전략](../web-network-security/browser-caching.md): `Cache-Control` 디렉티브 전체
- [브라우저 캐시와 CDN 캐시](../web-network-security/browser-vs-cdn-cache.md): `max-age`와 `s-maxage`의 역할 분담
- [CDN](../web-network-security/cdn.md): Cache Busting과 Purge

## 이 저장소에서 실습하기

- [05.3 SSG와 ISR: 고정된 페이지를 다시 만들기](../../src/app/topics/rendering/ssg-isr/page.tsx): ISR 응답의 `Cache-Control: s-maxage=10, stale-while-revalidate=3590` 헤더 확인

---

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md) · [핵심 요약](summary.md) →
