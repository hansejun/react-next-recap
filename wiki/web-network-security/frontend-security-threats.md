# 프론트엔드 보안 위협

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [서버리스 함수와 에지 함수](serverless-vs-edge.md) · [HTTP와 HTTPS](http-vs-https.md) →

> 출발점: **클라이언트는 믿지 않는다.**

## XSS

악성 스크립트를 페이지에 심어 다른 사용자의 브라우저에서 실행시키는 공격.

| 유형 | 방식 |
|---|---|
| Stored | DB에 저장된 스크립트가 보는 사람마다 실행 |
| Reflected | URL 파라미터가 응답에 반사되어 실행 |
| DOM-based | 클라이언트 JS가 입력값을 DOM에 바로 삽입 |

```tsx
// ❌
<div dangerouslySetInnerHTML={{ __html: comment }} />
<a href={userInputUrl}>링크</a> // javascript: 스킴 위험

// ✅
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(comment) }} />
const isSafeUrl = (url: string) => {
  try {
    return ['http:', 'https:'].includes(new URL(url, location.origin).protocol);
  } catch {
    return false;
  }
};
```

대응: 이스케이프·sanitize, CSP, `HttpOnly` 쿠키, `innerHTML`·`eval` 지양

## CSRF

로그인 상태의 사용자 브라우저가 다른 사이트에서 우리 서버로 요청을 보내게 만드는 공격 (쿠키 자동 전송 악용).
대응: `SameSite=Lax/Strict`, CSRF 토큰, 상태 변경을 GET으로 만들지 않기

| | XSS | CSRF |
|---|---|---|
| 핵심 | 우리 사이트 안에서 공격자 스크립트 실행 | 다른 사이트에서 요청 위조 |
| 악용하는 신뢰 | 사용자 → 사이트 | 서버 → 사용자 브라우저(쿠키) |
| 대응 | 이스케이프, CSP, HttpOnly | SameSite, CSRF 토큰 |

XSS가 뚫리면 CSRF 방어도 무력화되므로 XSS 방어가 우선.

## 그 밖의 위협

- **클릭재킹**: 투명 iframe으로 클릭 유도 → `frame-ancestors 'self'`, `X-Frame-Options: DENY`
- **민감 정보 노출**: `NEXT_PUBLIC_`·`VITE_` 환경 변수는 번들에 포함, `localStorage` 토큰, 프로덕션 소스맵, 클라이언트만의 권한 체크
- **공급망 공격**: lock 파일, `npm audit`, SRI
- **오픈 리다이렉트**: 리다이렉트 주소는 내부 경로만 허용
- **Reverse Tabnabbing**: `rel="noopener noreferrer"`
- **CORS 설정 실수**: Origin 반사 + credentials 허용 금지
- **Mixed Content**: HSTS
- **Prototype Pollution**: 깊은 병합 시 `__proto__` 키 주의

## 면접용 답변

> "대표적으로 XSS, CSRF, 클릭재킹, 민감 정보 노출, 공급망 공격이 있습니다. XSS는 이스케이프와 sanitize, CSP, HttpOnly 쿠키로 막고, React에서는 `dangerouslySetInnerHTML`과 사용자 입력 URL을 특히 주의합니다. CSRF는 SameSite 쿠키와 CSRF 토큰, 클릭재킹은 `frame-ancestors`로 막고, 시크릿은 서버에만 두며 권한 검증도 서버에서 합니다."

## 관련 문서

- [세션 관리와 쿠키 보안](session-cookie-security.md)
- [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md)
- [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [서버 컴포넌트와 클라이언트 컴포넌트](../nextjs/server-client-components.md): `server-only`로 서버 코드가 번들에 새는 것을 막기

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [서버리스 함수와 에지 함수](serverless-vs-edge.md) · [HTTP와 HTTPS](http-vs-https.md) →
