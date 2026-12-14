# 서버리스 함수와 에지 함수

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [ETag는 누가 처리하나](etag.md) · [프론트엔드 보안 위협](frontend-security-threats.md) →

| 구분 | 서버리스 함수 | 에지 함수 |
|---|---|---|
| 실행 위치 | 지정한 리전 | 사용자와 가까운 엣지 |
| 런타임 | Node.js 전체 | V8 Isolate 경량 런타임 (Web 표준 API 위주) |
| 콜드 스타트 | 상대적으로 느림 | 매우 빠름 |
| API 제약 | 거의 없음 (`fs`, 네이티브 모듈 가능) | `fs` 등 일부 Node API 불가 |
| 실행 시간·메모리 | 넉넉함 | 짧고 작게 제한 |
| 대표 | AWS Lambda, Vercel Functions(Node.js) | Cloudflare Workers, Netlify Edge |

## 에지의 함정

사용자와는 가깝지만 **DB와는 멀 수 있다.** DB가 다른 리전이면 여러 번 왕복해서 오히려 느려진다.
→ 에지는 DB 없이 끝나는 작업(지역 리다이렉트, 쿠키 유무 확인, A/B 분기, 헤더 조작)에 적합. DB를 쓰는 로직은 DB와 같은 리전의 서버리스 함수로.

## 최근 흐름 (2026년 기준)

- Vercel은 공식 문서에서 성능·안정성을 이유로 edge 런타임 대신 Node.js 사용을 권장
- Next.js 16에서 `middleware`가 `proxy`로 이름이 바뀌고 Node.js 런타임이 기본, Proxy 파일에서 `runtime` 설정 시 에러
- Next.js 16.3부터 `runtime = 'edge'` 설정 미지원
- 에지 런타임 개념 자체는 Cloudflare Workers 등에서 여전히 핵심

## 면접용 답변

> "서버리스 함수는 특정 리전에서 Node.js 전체 런타임으로 실행돼 할 수 있는 일이 많지만 콜드 스타트가 있고, 에지 함수는 엣지에서 V8 Isolate로 실행돼 콜드 스타트가 거의 없지만 제약이 있습니다. 에지는 DB와 멀 수 있어 가벼운 작업에 적합하고, 최근 Next.js 16에서는 Proxy도 Node.js가 기본이 됐습니다."

## 보강: Next.js 16.5 문서 확인

세션 원문에는 없고, 이 저장소에 설치된 Next.js 16.5.1 문서(`node_modules/next/dist/docs`)와 대조해 덧붙인 내용이다.

- 설치된 문서 기준으로 `export const runtime = 'edge'`는 **deprecated**이며 제거하라는 경고가 난다. Cache Components를 켠 프로젝트에서는 `runtime` export 자체(`'nodejs'` 포함)를 지원하지 않는다.
- 원문의 "16.3부터 미지원"이라는 버전 시점은 설치된 문서에서 확인하지 못했다. 문서의 표현은 "미지원"이 아니라 "deprecated"다.
- Proxy가 Node.js 런타임을 기본으로 쓰고 Proxy 파일에서 `runtime`을 설정하면 에러가 난다는 내용은 문서와 일치한다 (v16.0.0).

## 관련 문서

- [CDN](cdn.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [SSG 페이지와 미들웨어](../nextjs/ssg-and-middleware.md): 미들웨어(Proxy)의 실행 순서와 배포 환경별 동작

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [ETag는 누가 처리하나](etag.md) · [프론트엔드 보안 위협](frontend-security-threats.md) →
