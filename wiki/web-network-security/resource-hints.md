# 리소스 힌트: dns-prefetch, preconnect, preload, prefetch

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md) · [면접용 답변 모음](interview-answers.md) →

| 힌트 | 미리 하는 일 | 대상 |
|---|---|---|
| `dns-prefetch` | DNS 조회만 | 도메인 |
| `preconnect` | DNS + TCP + TLS | 도메인 |
| `preload` | **현재 페이지** 리소스 다운로드 | 파일 |
| `prefetch` | **다음 페이지** 리소스를 한가할 때 다운로드 | 파일 |

- 흔히 보는 `prefetch`는 React Router·Next.js `<Link>`가 자동 처리
- `dns-prefetch`를 직접 쓰는 경우가 드문 이유: `preconnect`가 더 많은 일을 함, 라이브러리가 대신 넣음(Google Fonts 코드), 외부 도메인 축소 추세, 인기 도메인은 이미 DNS 캐시
- 쓰는 경우: `preconnect`의 fallback, 외부 도메인이 아주 많을 때 (핵심 2~3개는 `preconnect`, 나머지는 `dns-prefetch`)
- `preconnect`로 연 연결은 쓰이지 않으면 보통 10초 안팎에 닫힘 → 곧 요청할 도메인에만

## preconnect 효과 예시 (RTT 약 50ms 가정)

**SPA + 외부 API 서버**

| | 흐름 | 총 시간 |
|---|---|---|
| 없음 | HTML → JS 다운로드 → JS 실행 → **DNS·TCP·TLS** → API 요청 → 렌더 | 640ms |
| 사용 | HTML → JS 다운로드 (동시에 API 서버 **DNS·TCP·TLS**) → JS 실행 → API 요청 → 렌더 | 500ms (140ms 단축) |

**Google Fonts**

| | 흐름 | 폰트 적용까지 |
|---|---|---|
| 없음 | HTML → 폰트 CSS → CSSOM → **gstatic DNS·TCP·TLS** → 폰트 파일 → 렌더 | 570ms |
| 사용 | HTML 파싱 시 gstatic 연결을 미리 맺음 → CSSOM 직후 바로 폰트 파일 요청 → 렌더 | 430ms (140ms 단축) |

## 폰트 CSS와 폰트 파일

| | 폰트 CSS | 폰트 파일 |
|---|---|---|
| 도메인 | `fonts.googleapis.com` | `fonts.gstatic.com` |
| 형식 | 텍스트 (CSS) | 바이너리 (`.woff2`) |
| 내용 | `@font-face` 규칙: 이름, 굵기, 파일 위치, `unicode-range` | 글자 모양 데이터 |
| 주소를 아는 시점 | HTML을 읽자마자 | **CSS를 받아 읽은 뒤** |

```css
@font-face {
  font-family: 'Noto Sans KR';
  font-weight: 400;
  font-display: swap;
  src: url(https://fonts.gstatic.com/s/notosanskr/.../xxx.woff2) format('woff2');
  unicode-range: U+AC00-AD9F;
}
```

- 비유: 폰트 CSS = 메뉴판, 폰트 파일 = 음식
- 한글 폰트는 글자 범위별로 100개 가까운 파일로 분할되고, 페이지에 실제로 나오는 글자가 포함된 파일만 받음
- `googleapis.com` preconnect는 `<head>` 맨 위에 `<link rel="stylesheet">`가 있으면 **효과가 거의 없음** (시작 시점이 같아 앞당길 시간이 없음)
  - 효과 있는 경우: `<link>`가 아래쪽에 있거나, `@import`로 불러오거나, JS로 동적 삽입
- `gstatic.com` preconnect는 **효과가 큼** (늦게 발견되는 리소스)
- 더 줄이려면 폰트 직접 호스팅 + `<link rel="preload" as="font" type="font/woff2" crossorigin>`

## crossorigin 속성

**"다른 도메인이다"라는 표시가 아니라 "이 연결로 나갈 요청이 CORS(쿠키 없는) 방식이다"라는 표시.**
브라우저는 자격 증명을 보내는 요청과 보내지 않는 요청의 연결을 따로 관리하므로, 실제 요청 방식과 맞지 않으면 미리 연 연결이 재사용되지 않는다.

| 실제 요청 | preconnect |
|---|---|
| 일반 `<link rel="stylesheet">`, `<script>`, `<img>` | `crossorigin` 없이 |
| 폰트 파일(명세상 항상 CORS), 쿠키 없는 `fetch`, `type="module"` | `crossorigin` |
| `credentials: 'include'`, axios `withCredentials: true` | `crossorigin="use-credentials"` |

```html
<!-- Google Fonts -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<!-- 쿠키를 쓰는 외부 API (SPA) -->
<link rel="preconnect" href="https://api.example.com" crossorigin="use-credentials">
<link rel="dns-prefetch" href="https://api.example.com">
```

방식이 어긋나면 Chrome Console에 "preconnect가 사용되지 않았다"는 경고가 뜬다. 효과는 DevTools Timing의 DNS Lookup, Initial connection, SSL로 확인.

## 면접용 답변

> "`dns-prefetch`는 DNS만, `preconnect`는 DNS·TCP·TLS까지 미리 맺는 힌트이고, `preload`는 현재 페이지, `prefetch`는 다음 페이지 리소스를 미리 받습니다. 실무에서는 주로 `preconnect`를 쓰고, `dns-prefetch`는 fallback이나 외부 도메인이 많을 때 씁니다. SPA에서는 API 도메인, 폰트는 늦게 발견되는 폰트 파일 도메인을 `preconnect`하면 효과가 크고, 실제 요청 방식에 맞춰 `crossorigin` 속성을 붙여야 연결이 재사용됩니다."

## 관련 문서

- [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md)
- [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md)
- [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [하드 내비게이션과 소프트 내비게이션](../nextjs/navigation.md): `<Link>`의 Prefetch
- [next/image를 쓰는 이유와 트레이드오프](../nextjs/next-image.md): LCP 이미지 preload

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md) · [면접용 답변 모음](interview-answers.md) →
