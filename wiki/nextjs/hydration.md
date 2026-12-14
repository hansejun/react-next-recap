# 하이드레이션 동작 원리

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md) · [하드 내비게이션과 소프트 내비게이션](navigation.md) →

## 요약

- 하이드레이션은 서버가 만든 **정적인 HTML에 React가 이벤트 핸들러와 상태를 연결해 상호작용 가능한 앱으로 만드는 과정**이다.
- 브라우저는 HTML을 받아 화면을 먼저 그린다. 이어서 JS 번들을 실행하면 React가 컴포넌트 트리를 다시 렌더링해 기존 DOM과 맞춰 보고, DOM을 새로 만들지 않고 재사용하면서 이벤트만 붙인다.
- App Router에서 하이드레이션 대상은 **클라이언트 컴포넌트뿐**이다. 서버 컴포넌트의 결과는 RSC Payload로 전달되어 그대로 쓰인다.
- `Suspense` 단위로 스트리밍과 선택적 하이드레이션이 일어나므로, 준비된 부분부터 상호작용할 수 있다.
- **하이드레이션은 첫 로드(하드 내비게이션) 때 한 번만 일어난다.** 이후 페이지 이동은 [하드 내비게이션과 소프트 내비게이션](navigation.md) 참고.

## 첫 로드의 단계별 흐름

```
[서버]
1. 서버 컴포넌트 실행 → RSC Payload 생성
2. RSC Payload + 클라이언트 컴포넌트로 HTML 렌더링 (SSR)
3. HTML 스트리밍 전송 (Suspense 경계별로 순차 전송)

[브라우저]
4. HTML 파싱 → 즉시 화면 표시 (FCP)        ← 아직 클릭은 안 됨
5. JS 번들 다운로드 (React + 클라이언트 컴포넌트 코드)
6. RSC Payload로 서버/클라이언트 트리 재구성
7. hydrateRoot() → 클라이언트 컴포넌트를 렌더링해 기존 DOM과 비교·연결
8. 이벤트 핸들러 부착, useEffect 실행 → 상호작용 가능 (TTI)
```

- **RSC Payload**: 서버 컴포넌트의 렌더 결과, 클라이언트 컴포넌트의 위치와 JS 파일 참조, 서버에서 클라이언트로 넘긴 props를 담은 직렬화 데이터. 첫 로드 때는 HTML 안에 `<script>self.__next_f.push(...)</script>` 형태로 인라인된다. 브라우저는 서버 컴포넌트를 다시 실행하지 않고 이 데이터로 트리를 복원한다.
- **hydrateRoot**: `createRoot`와 달리 DOM을 새로 만들지 않는다. 이미 있는 DOM 노드를 순서대로 Fiber 트리와 연결한다.
- **useEffect 시점**: 하이드레이션이 끝난 뒤 실행된다. 서버에서는 절대 실행되지 않는다.

## 스트리밍과 선택적 하이드레이션 (React 18 이상)

```tsx
// app/page.tsx (서버 컴포넌트)
import { Suspense } from 'react';

export default function Page() {
  return (
    <>
      <Header />                          {/* 먼저 전송, 먼저 하이드레이션 */}
      <Suspense fallback={<Skeleton />}>
        <SlowComments />                  {/* 데이터 준비되면 나중에 스트리밍 */}
      </Suspense>
    </>
  );
}
```

- **스트리밍 SSR**: 느린 부분은 fallback HTML을 먼저 보내고, 데이터가 준비되면 실제 HTML 조각과 교체 스크립트를 같은 응답 스트림에 이어서 보낸다. `loading.tsx`가 바로 이 Suspense 경계다.
- **선택적 하이드레이션**: Suspense 경계마다 독립적으로 하이드레이션된다. 사용자가 아직 하이드레이션되지 않은 영역을 클릭하면 React가 그 영역을 우선 하이드레이션하고, 이벤트를 기록해 두었다가 다시 실행한다.
- React 17 이전 방식은 "전체 HTML → 전체 JS → 전체 하이드레이션"이 끝나야 상호작용할 수 있는 all-or-nothing 구조였다.

## 하이드레이션 미스매치

서버에서 렌더링한 HTML과 클라이언트의 첫 렌더 결과가 다르면 에러가 난다. React는 해당 부분을 클라이언트에서 다시 그리기 때문에 성능이 떨어지고 화면이 깜빡인다.

**주요 원인**

- `Date.now()`, `Math.random()`, `new Date().toLocaleString()`처럼 실행할 때마다 값이 달라지는 코드 (서버와 클라이언트의 시간대 차이 포함)
- 렌더 중에 `typeof window !== 'undefined'`로 분기하는 코드
- `localStorage` 값으로 첫 렌더를 결정하는 코드
- `<p>` 안에 `<div>`를 넣는 등 잘못된 HTML 중첩 (브라우저가 DOM을 자동 수정함)
- 브라우저 확장 프로그램이 DOM을 변형하는 경우

**해결 방법**

```tsx
'use client';
import { useEffect, useState } from 'react';

// 1) 마운트 이후에만 클라이언트 전용 값 표시
export function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    setTime(new Date().toLocaleTimeString());
  }, []);
  return <span>{time ?? '--:--'}</span>;
}
```

```tsx
// 2) 아예 SSR에서 제외
import dynamic from 'next/dynamic';
const Chart = dynamic(() => import('./Chart'), { ssr: false });
```

```tsx
// 3) 불가피한 미세 차이 → 경고 억제 (최후의 수단)
<time suppressHydrationWarning>{new Date().toISOString()}</time>
```

## 예상 꼬리 질문

- **하이드레이션 비용을 줄이려면?** 클라이언트 경계를 트리 말단으로 내려 대상을 줄이고, `Suspense`로 쪼개 선택적 하이드레이션을 활용하고, 무거운 컴포넌트는 `dynamic import`로 지연 로딩한다.
- **서버 컴포넌트도 하이드레이션되나?** 되지 않는다. JS 코드가 브라우저로 가지 않고 결과만 RSC Payload로 전달되므로 하이드레이션 비용이 없다. RSC의 핵심 성능 이점이다.
- **FCP와 TTI 사이의 간극이 왜 문제인가?** 화면은 보이는데 클릭이 안 되는 구간이 생긴다. 이 구간이 길면 INP 같은 지표와 사용자 경험이 나빠진다.
- **Islands Architecture(Astro)와 비교하면?** 필요한 부분만 하이드레이션한다는 점은 비슷하다. RSC는 하나의 React 트리 안에서 서버와 클라이언트 경계를 나누고, 클라이언트 내비게이션 때도 RSC Payload로 트리를 갱신한다는 점이 다르다.

## 관련 문서

- [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md)
- [하드 내비게이션과 소프트 내비게이션](navigation.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [브라우저 렌더링 과정 (네트워크 관점)](../web-network-security/browser-rendering-network.md): HTML이 도착하기까지의 네트워크 단계와 렌더링 차단 리소스

## 이 저장소에서 실습하기

- [05.2 SSR: 한 번에 보내기에서 스트리밍으로](../../src/app/topics/rendering/ssr/page.tsx): 스트리밍 응답 조각과 `$RC` 교체 스크립트를 직접 관찰
- [05.1 CSR: 빈 화면을 프리렌더한 셸로 채우기](../../src/app/topics/rendering/csr/page.tsx): 클라이언트 컴포넌트도 서버에서 프리렌더된다는 점을 측정으로 확인

---

[위키 홈](../README.md) · [Next.js 홈](README.md) · ← [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md) · [하드 내비게이션과 소프트 내비게이션](navigation.md) →
