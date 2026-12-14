# SSG 페이지와 미들웨어

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [next/image를 쓰는 이유와 트레이드오프](next-image.md) · [ISR과 온디맨드 revalidate](isr.md) →

## 질문

> SSG로 빌드한 페이지는 미들웨어를 거치지 않고 CDN에서 바로 서빙되는 것 아닌가요?

## 답

**배포 환경에 따라 다르다.** Next.js 서버나 Vercel로 배포했다면 **SSG 페이지도 미들웨어를 거친다.** "정적 페이지는 CDN에서 바로 나가니 미들웨어를 안 탄다"는 전제는 특정 배포 구조에서만 맞다.

## 이유: 미들웨어는 라우트 매칭과 캐시 조회보다 먼저 실행된다

```
요청
 → next.config의 headers / redirects
 → 미들웨어          ← 여기서 먼저 실행
 → beforeFiles rewrites
 → 파일 시스템 라우트 (public, _next/static, 빌드된 SSG HTML 등)
 → 동적 라우트
```

- SSG는 "HTML을 빌드 시점에 미리 만들어 둔다"는 뜻일 뿐, 요청이 미들웨어를 건너뛴다는 뜻이 아니다.
- Vercel에서도 미들웨어가 엣지에서 캐시 조회보다 먼저 실행되고, 그다음 CDN 캐시에서 정적 HTML을 꺼낸다. "CDN에서 서빙된다"와 "미들웨어를 거친다"가 동시에 성립한다.

## 배포 환경별 정리

| 배포 형태 | SSG 페이지가 미들웨어를 거치나? |
|---|---|
| `next start` (Node 서버) | 거침 |
| Vercel | 거침 (엣지에서 캐시 조회 전에 실행) |
| `output: 'export'`로 S3 같은 정적 호스팅 | 미들웨어 자체를 지원하지 않음 (서버가 없음) |
| Next 서버 앞에 CDN(CloudFront 등)을 두고 HTML까지 캐시 | CDN 캐시에 적중하면 Next 서버까지 오지 않으므로 거치지 않음 |

> 함정: 셀프 호스팅에서 앞단 CDN이 HTML을 캐시하면 미들웨어의 인증 체크가 우회될 수 있다. 반드시 실행돼야 하는 로직을 미들웨어에 둔다면 CDN이 어떤 경로를 캐시하는지 함께 확인해야 한다.

## 실무 포인트

**matcher로 실행 범위 좁히기** — 불필요한 경로를 제외해 응답 지연을 줄인다.

```ts
// middleware.ts (Next.js 16부터는 proxy.ts)
import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('session');
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg)$).*)'],
};
```

**정적 페이지 + 미들웨어 rewrite 패턴** — 여러 변형을 모두 SSG로 빌드해 두고, 미들웨어가 쿠키·국가·언어를 보고 알맞은 버전으로 rewrite한다. 정적이라 빠르면서도 사용자별로 다른 화면을 보여 줄 수 있다 (A/B 테스트, i18n, 지역별 페이지).

```ts
export function middleware(request: NextRequest) {
  const variant = request.cookies.get('ab-variant')?.value ?? 'a';
  return NextResponse.rewrite(new URL(`/landing/${variant}`, request.url));
}
```

**버전 참고** — Next.js 16부터 `middleware.ts`가 `proxy.ts`로 이름이 바뀌었다 (기존 이름은 deprecated). 실행 위치와 순서에 대한 개념은 같다.

## 관련 문서

- [ISR과 온디맨드 revalidate](isr.md)
- [셀프 호스팅의 공유 캐시와 Vercel](self-hosting-cache.md)
- [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [서버리스 함수와 에지 함수](../web-network-security/serverless-vs-edge.md): 미들웨어(Proxy)의 런타임 변화
- [CDN](../web-network-security/cdn.md): 앞단 CDN이 HTML을 캐시할 때의 동작

---

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [next/image를 쓰는 이유와 트레이드오프](next-image.md) · [ISR과 온디맨드 revalidate](isr.md) →
