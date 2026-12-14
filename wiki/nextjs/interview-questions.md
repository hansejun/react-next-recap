# 면접 질문 모음

[위키 홈](../README.md) · [Next.js 홈](README.md)

각 문서의 예상 꼬리 질문을 한곳에 모았다. 답은 질문 아래에 접어 두었으니 먼저 스스로 답해 본다.

## 서버 컴포넌트와 클라이언트 컴포넌트

<details>
<summary>언제 클라이언트 컴포넌트를 쓰나?</summary>

`useState`/`useEffect`, `onClick` 같은 이벤트, `window`/`localStorage` 같은 브라우저 API, 클라이언트 전용 라이브러리(차트, 애니메이션 등)가 필요할 때.

→ [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md)

</details>

<details>
<summary>서버 컴포넌트의 장점은?</summary>

번들 크기 감소, 데이터 소스와 가까워 생기는 워터폴 감소, 비밀 키 보호, `Suspense`와 결합한 스트리밍.

→ [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md)

</details>

<details>
<summary>Pages Router의 `getServerSideProps`와 차이는?</summary>

데이터 패칭이 페이지 단위에서 컴포넌트 단위로 내려왔고, 서버에서만 쓰는 컴포넌트 코드는 번들에 아예 들어가지 않는다.

→ [서버 컴포넌트와 클라이언트 컴포넌트](server-client-components.md)

</details>


## 하이드레이션 동작 원리

<details>
<summary>하이드레이션 비용을 줄이려면?</summary>

클라이언트 경계를 트리 말단으로 내려 대상을 줄이고, `Suspense`로 쪼개 선택적 하이드레이션을 활용하고, 무거운 컴포넌트는 `dynamic import`로 지연 로딩한다.

→ [하이드레이션 동작 원리](hydration.md)

</details>

<details>
<summary>서버 컴포넌트도 하이드레이션되나?</summary>

되지 않는다. JS 코드가 브라우저로 가지 않고 결과만 RSC Payload로 전달되므로 하이드레이션 비용이 없다. RSC의 핵심 성능 이점이다.

→ [하이드레이션 동작 원리](hydration.md)

</details>

<details>
<summary>FCP와 TTI 사이의 간극이 왜 문제인가?</summary>

화면은 보이는데 클릭이 안 되는 구간이 생긴다. 이 구간이 길면 INP 같은 지표와 사용자 경험이 나빠진다.

→ [하이드레이션 동작 원리](hydration.md)

</details>

<details>
<summary>Islands Architecture(Astro)와 비교하면?</summary>

필요한 부분만 하이드레이션한다는 점은 비슷하다. RSC는 하나의 React 트리 안에서 서버와 클라이언트 경계를 나누고, 클라이언트 내비게이션 때도 RSC Payload로 트리를 갱신한다는 점이 다르다.

→ [하이드레이션 동작 원리](hydration.md)

</details>


## next/image를 쓰는 이유와 트레이드오프

<details>
<summary>`sizes`는 왜 중요한가?</summary>

브라우저는 CSS가 적용되기 전에 어떤 이미지를 받을지 정해야 한다. `sizes`는 이미지가 화면에서 대략 몇 px로 표시될지 알려 주는 힌트다. 없으면 `fill` 이미지는 뷰포트 너비 전체를 기준으로 큰 파일을 받는다.

→ [next/image를 쓰는 이유와 트레이드오프](next-image.md)

</details>

<details>
<summary>`priority`는 몇 개에 쓰나?</summary>

첫 화면의 LCP 후보 1~2개에만 쓴다. 남발하면 preload끼리 대역폭을 다툰다.

→ [next/image를 쓰는 이유와 트레이드오프](next-image.md)

</details>

<details>
<summary>CLS를 어떻게 막나?</summary>

`width`/`height`로 `aspect-ratio`를 계산해 공간을 미리 잡는다.

→ [next/image를 쓰는 이유와 트레이드오프](next-image.md)

</details>


## SSG 페이지와 미들웨어

<details>
<summary>SSG로 빌드한 페이지는 미들웨어를 거치지 않고 CDN에서 바로 서빙되는 것 아닌가요?</summary>

**배포 환경에 따라 다르다.** Next.js 서버나 Vercel로 배포했다면 **SSG 페이지도 미들웨어를 거친다.** "정적 페이지는 CDN에서 바로 나가니 미들웨어를 안 탄다"는 전제는 특정 배포 구조에서만 맞다.

→ [SSG 페이지와 미들웨어](ssg-and-middleware.md)

</details>


## ISR revalidate와 Cache-Control 헤더의 관계

<details>
<summary>결국 ISR의 revalidate 설정은 Cache-Control 헤더 컨트롤 아닌가요?</summary>

**절반만 맞다.** Next.js가 ISR 페이지에 `Cache-Control` 헤더를 붙이는 것은 사실이지만, 그건 ISR의 결과물 중 하나일 뿐이다. 본질은 **서버 쪽 캐시와 재생성 메커니즘**이다.

→ [ISR revalidate와 Cache-Control 헤더의 관계](isr-vs-cache-control.md)

</details>

