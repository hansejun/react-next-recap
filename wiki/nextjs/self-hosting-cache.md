# 셀프 호스팅의 공유 캐시와 Vercel

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [ISR과 온디맨드 revalidate](isr.md) · [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md) →

## 문제: 서버 인스턴스가 여러 대일 때

- ISR 캐시는 기본적으로 각 인스턴스의 로컬 디스크(와 메모리)에 저장된다.
- revalidate가 한 인스턴스에만 반영되면 서버마다 다른 버전을 보여 줄 수 있다.
- 해결: Redis, S3 같은 공유 저장소를 쓰는 custom `cacheHandler`를 연결한다.

```ts
// next.config.ts
import type { NextConfig } from 'next';

const config: NextConfig = {
  cacheHandler: require.resolve('./cache-handler.mjs'), // Redis 등에 저장하는 구현
  cacheMaxMemorySize: 0, // 인스턴스별 메모리 캐시를 끄고 공유 저장소만 사용
};

export default config;
```

## Vercel은 어떻게 하나

- Vercel에서 Next.js 서버 코드는 **서버리스 함수**로 실행된다. 인스턴스는 생겼다 사라지고 로컬 디스크도 휘발되므로, 로컬 디스크 캐시 방식이 애초에 통하지 않는다.
- 그래서 Vercel은 빌드 결과물과 ISR 재생성 결과를 **함수 밖의 지속적인 공유 저장소**에 두고, 전 세계 엣지 CDN과 연동한다. revalidate가 일어나면 공유 캐시와 CDN 캐시가 함께 갱신·무효화된다.

| 필요한 것 | 셀프 호스팅 | Vercel |
|---|---|---|
| 인스턴스 간 공유 캐시 | 직접 구성 (custom `cacheHandler` + Redis, S3 등) | 플랫폼 제공 |
| CDN 캐시 무효화 | 직접 purge 처리 | revalidate와 자동 연동 |
| 재생성 작업 조율 | 직접 고려 (중복 재생성, 큐 등) | 플랫폼 제공 |

- 참고: AWS 셀프 호스팅에 많이 쓰는 **OpenNext**는 이 역할을 AWS 리소스로 재구성한 프로젝트다 (S3에 캐시 저장, DynamoDB로 태그 관리, 큐로 재생성 처리).

## 보강: Next.js 16.5 문서 확인

세션 원문에는 없고, 이 저장소에 설치된 Next.js 16.5.1 문서(`node_modules/next/dist/docs`)와 대조해 덧붙인 내용이다.

- `cacheHandler`(단수)는 ISR·라우트 캐시의 저장소 설정이다. `'use cache'`로 캐시한 데이터의 저장소는 별도 옵션인 `cacheHandlers`(복수, `default`/`remote`)로 설정한다. Cache Components를 쓰는 프로젝트에서 인스턴스 간 공유가 필요하면 이쪽을 구성한다.
- `'use cache'`의 기본 저장소는 디스크가 아니라 **프로세스별 메모리**이며, 재시작하면 사라진다.

## 관련 문서

- [ISR과 온디맨드 revalidate](isr.md)
- [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md)
- [SSG 페이지와 미들웨어](ssg-and-middleware.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [CDN](../web-network-security/cdn.md): 엣지 캐시와 Purge
- [브라우저 캐시와 CDN 캐시](../web-network-security/browser-vs-cdn-cache.md): 무효화 가능 여부의 차이

---

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [ISR과 온디맨드 revalidate](isr.md) · [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md) →
