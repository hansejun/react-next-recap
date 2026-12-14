# 세션 관리와 쿠키 보안

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [Base64 인코딩](base64.md) · [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md) →

## 쿠키 기반 세션 흐름

1. 로그인 시 서버가 랜덤 세션 ID 생성, 저장소(Redis 등)에 저장
2. `Set-Cookie: sid=...; HttpOnly; Secure; SameSite=Lax`
3. 브라우저가 매 요청에 **자동 전송** (편리함이자 CSRF의 원인)
4. 서버가 세션 ID로 사용자 식별

| | 서버 세션 | JWT |
|---|---|---|
| 상태 위치 | 서버 | 토큰 |
| 강제 로그아웃 | 즉시 | 어려움 (블랙리스트 필요) |
| 확장성 | 공유 저장소 필요 | 서버 무상태 |

## 주요 위협과 대응

| 위협 | 내용 | 대응 |
|---|---|---|
| 세션 하이재킹 | 세션 ID 탈취 | `HttpOnly`, `Secure`, HSTS, URL에 넣지 않기, 충분한 난수 |
| 세션 고정 | 공격자가 아는 세션 ID를 피해자에게 심음 | **로그인 성공 시 세션 ID 재발급** |
| CSRF | 쿠키 자동 전송 악용 | `SameSite`, CSRF 토큰 |
| 만료·로그아웃 미흡 | 세션이 무기한 유효 | 유휴·절대 만료, 로그아웃 시 서버 세션 삭제 |
| 쿠키 범위 실수 | 서브도메인 노출, Cookie Tossing | `Domain` 생략, `__Host-` 접두사 |

```typescript
// 세션 고정 방지 (Express + express-session)
req.session.regenerate((err) => {
  if (err) return next(err);
  req.session.userId = user.id;
  res.json({ ok: true });
});
```

## SameSite

- `Strict`: 외부 링크 이동에도 미전송 (가장 안전, 로그인 풀린 듯 보일 수 있음)
- `Lax`: 외부 링크 GET 이동은 전송, POST·iframe·fetch는 미전송 (일반적)
- `None`: 항상 전송, `Secure` 필수, 별도 CSRF 대책 필요

## 권장 쿠키

```text
Set-Cookie: __Host-sid=...; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=86400
```

`__Host-` 접두사: `Secure` 필수, `Domain` 금지, `Path=/` 필수 → 서브도메인에서 덮어쓰기 불가

## 면접용 답변

> "주요 위협은 세션 하이재킹, 세션 고정, CSRF입니다. 하이재킹은 `HttpOnly`·`Secure`·HSTS로, 세션 고정은 로그인 시 세션 ID 재발급으로, CSRF는 `SameSite`와 CSRF 토큰으로 막습니다. 유휴·절대 만료를 두고, 로그아웃 시 서버 세션까지 삭제하며, `__Host-` 접두사로 서브도메인 노출을 막습니다."

## 관련 문서

- [프론트엔드 보안 위협](frontend-security-threats.md)
- [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md)
- [HTTP와 HTTPS](http-vs-https.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [Base64 인코딩](base64.md) · [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md) →
