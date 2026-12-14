# 실무: AccessToken과 RefreshToken 저장 위치

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [세션 관리와 쿠키 보안](session-cookie-security.md) · [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md) →

> 구성: React SPA + 외부 NestJS 서버, 로그인 시 AT·RT 발급

## 권장 조합

| 토큰 | 저장 위치 | 이유 |
|---|---|---|
| RefreshToken | `HttpOnly; Secure; SameSite` 쿠키 | 수명이 길어 JS 접근 차단 필수 |
| AccessToken | **메모리** | 수명이 짧고 헤더에 붙여야 함 |

| 저장 위치 | XSS 탈취 | CSRF | 새로고침 후 유지 |
|---|---|---|---|
| `localStorage` | 바로 탈취 | 없음 | 유지 |
| 메모리 | 어려움 | 없음 | 사라짐 |
| `HttpOnly` 쿠키 | JS로 읽기 불가 | 대책 필요 | 유지 |

## 새로고침 문제 → Silent Refresh

새로고침으로 메모리 AT가 사라져도 RT 쿠키는 남아 있으므로, **앱 시작 시 `/auth/refresh`를 호출해 AT를 재발급**한다. (의도된 설계, 요청 1회 추가 비용)

```typescript
// tokenStore.ts
let accessToken: string | null = null;
export const tokenStore = {
  get: () => accessToken,
  set: (token: string | null) => { accessToken = token; },
};
```

```typescript
// client.ts
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 동시 401에도 재발급은 한 번만
let refreshPromise: Promise<string> | null = null;
export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = axios
      .post<{ accessToken: string }>(`${import.meta.env.VITE_API_URL}/auth/refresh`, null, { withCredentials: true })
      .then((res) => {
        tokenStore.set(res.data.accessToken);
        return res.data.accessToken;
      })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;
      try {
        const token = await refreshAccessToken();
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch {
        tokenStore.set(null);
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);
```

```tsx
// App.tsx: 인증 확인 전 로딩으로 깜빡임 방지
useEffect(() => {
  refreshAccessToken().catch(() => {}).finally(() => setIsReady(true));
}, []);
if (!isReady) return <FullPageSpinner />;
```

> `refreshPromise` 공유가 없으면 동시 401마다 재발급 요청이 나가고, RT Rotation 환경에서는 나머지 요청이 실패해 로그아웃되는 버그가 생긴다.

## NestJS 쿠키 설정

```typescript
res.cookie('refreshToken', refreshToken, {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/auth',                       // 재발급·로그아웃 API에만 전송
  maxAge: 1000 * 60 * 60 * 24 * 14,
});
return { accessToken };
```

## 도메인 구성 확인

| 구성 | 예시 | 쿠키 |
|---|---|---|
| 같은 사이트 | `app.example.com` ↔ `api.example.com` | `SameSite=Lax`로 충분 (권장) |
| 다른 사이트 | `my-app.vercel.app` ↔ `api.example.com` | `SameSite=None; Secure`, **서드파티 쿠키로 차단될 수 있음** |

해결: API를 같은 사이트 서브도메인으로 연결하거나 `/api` 프록시로 같은 출처 만들기.
CORS: `app.enableCors({ origin: 'https://app.example.com', credentials: true })` (와일드카드 불가)

## 보안 체크

- RefreshToken Rotation, 재사용 감지 시 전체 세션 종료
- 로그아웃: 서버에서 RT 삭제 + 쿠키 만료, 프론트 메모리 토큰 `null`
- `/auth/refresh` CSRF: 응답 본문은 CORS 때문에 공격자가 못 읽음 → Origin 정확히 지정 필수
- 메모리 저장도 XSS 방어를 대신하지 않음

## 대안: AT도 HttpOnly 쿠키

프론트가 단순해지지만 모든 API가 쿠키 인증이 되므로 CSRF 대책 필수, 서버도 쿠키에서 토큰을 읽도록 변경 필요.

## 면접용 답변

> "AccessToken은 메모리에, RefreshToken은 `HttpOnly`·`Secure`·`SameSite` 쿠키에 저장했습니다. 새로고침 시에는 앱 시작 시 `/auth/refresh`를 호출하는 Silent Refresh로 복구했고, 401 시 인터셉터에서 재발급 후 재시도하되 동시 요청에도 재발급이 한 번만 일어나도록 Promise를 공유했습니다. 서버는 RefreshToken Rotation을 적용했고, API 도메인은 같은 사이트 서브도메인으로 맞춰 서드파티 쿠키 차단을 피했습니다."

## 관련 문서

- [세션 관리와 쿠키 보안](session-cookie-security.md)
- [프론트엔드 보안 위협](frontend-security-threats.md)
- [Base64 인코딩](base64.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [세션 관리와 쿠키 보안](session-cookie-security.md) · [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md) →
