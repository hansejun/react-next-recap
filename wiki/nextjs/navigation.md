# 하드 내비게이션과 소프트 내비게이션

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [하이드레이션 동작 원리](hydration.md) · [next/image를 쓰는 이유와 트레이드오프](next-image.md) →

## 요약

- [하이드레이션 동작 원리](hydration.md)의 흐름은 **첫 진입(하드 내비게이션)**에만 해당한다.
- `<Link>`나 `router.push()`로 이동하는 **소프트 내비게이션**에서는 HTML이 오지 않고 **RSC Payload만** 온다.
- 이미 React가 페이지를 관리하고 있으므로 새 화면은 일반적인 클라이언트 렌더링으로 DOM을 직접 만든다. 하이드레이션이 필요 없다.

## 소프트 내비게이션 흐름

```
[브라우저]
1. <Link> 클릭 → 서버에 RSC 요청
   (요청 헤더 `RSC: 1`, URL에 `?_rsc=...` 붙음)

[서버]
2. 이동할 경로의 서버 컴포넌트만 실행 → RSC Payload 생성
   (HTML 렌더링, 즉 SSR은 하지 않음)
3. RSC Payload 스트리밍 응답

[브라우저]
4. 새 클라이언트 컴포넌트의 JS 청크가 필요하면 로드
5. React가 RSC Payload를 기존 트리에 병합(reconcile)
   → 바뀐 세그먼트만 DOM 업데이트
   → 공유 layout은 리렌더링되지 않아 state가 유지됨
```

## 비교

| | 하드 내비게이션 | 소프트 내비게이션 |
|---|---|---|
| 발생 상황 | 주소창 입력, 새로고침, 새 탭, 외부 링크 | `<Link>` 클릭, `router.push()` |
| 응답 | HTML과 RSC Payload | RSC Payload만 |
| 서버 작업 | RSC 실행과 SSR | RSC 실행만 |
| 브라우저 작업 | 하이드레이션 | reconcile (일반 클라이언트 렌더링) |
| 클라이언트 컴포넌트 | 서버에서 HTML로 미리 렌더링됨 | 브라우저에서 처음 렌더링됨 |
| 공유 layout의 state | 초기화됨 | 유지됨 |

## 관련 개념

- **Prefetch**: `<Link>`가 뷰포트에 들어오면 대상 경로의 RSC Payload를 미리 받아 둔다. 동적 경로는 `loading.tsx` 경계까지만 미리 받는다.
- **클라이언트 라우터 캐시**: 받아 온 RSC Payload를 메모리에 캐시해 뒤로 가기·앞으로 가기를 빠르게 처리한다.
- **`router.refresh()`와 Server Action 이후의 갱신**: HTML이 아니라 RSC Payload를 다시 받아 병합한다. 클라이언트 state를 잃지 않고 서버 데이터만 새로 반영된다.
- **하이드레이션 미스매치는 첫 로드에서만 생긴다.** 소프트 내비게이션으로 처음 등장한 클라이언트 컴포넌트는 서버 HTML이 없으므로 미스매치가 생길 수 없다.

## 한 줄 정리

> 첫 진입 때는 HTML과 RSC Payload를 함께 받아 하이드레이션하고, 이후 `<Link>` 이동에서는 RSC Payload만 받아 기존 React 트리에 병합한다. 하이드레이션은 한 번만 일어나고, 그 뒤로는 SPA처럼 동작하면서도 서버 컴포넌트의 이점을 유지한다.

## 관련 문서

- [하이드레이션 동작 원리](hydration.md)
- [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [리소스 힌트](../web-network-security/resource-hints.md): `<Link>`의 prefetch가 속한 리소스 힌트 전체 그림

---

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [하이드레이션 동작 원리](hydration.md) · [next/image를 쓰는 이유와 트레이드오프](next-image.md) →
