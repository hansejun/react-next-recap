# 면접용 답변 모음

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md)

각 문서의 면접용 답변을 한곳에 모았다. 주제를 보고 먼저 스스로 답한 뒤 펼쳐 본다. 면접용 답변이 따로 없는 문서(ETag, HTTP와 HTTPS, HTTP/2 멀티플렉싱의 한계, Base64)는 본문을 본다.

## API 설계

<details>
<summary>REST API와 RESTful API</summary>

> "REST는 자원을 URI로 식별하고 HTTP 메서드로 행위를 표현하는 아키텍처 스타일이고, REST API는 이를 바탕으로 만든 API, RESTful API는 그 원칙을 잘 지킨 API입니다. 예를 들어 `/getUser` 대신 `GET /users/1`처럼 설계합니다. HATEOAS까지 지키는 경우는 드물고, 실무에서는 비용 대비 이점이 적어 페이지네이션 링크처럼 부분적으로만 씁니다."

꼬리 질문: PUT과 PATCH의 차이, 멱등성, REST와 GraphQL 비교

→ [REST API와 RESTful API](rest-api.md)

</details>


## 캐싱

<details>
<summary>CDN</summary>

> "CDN은 전 세계 엣지 서버에 콘텐츠를 캐싱해 사용자와 가까운 곳에서 응답하는 네트워크로, 물리적 거리가 줄어 TTFB와 LCP가 개선되고 원본 서버 부하도 줄어듭니다. 빌드 파일명에 해시를 붙여 정적 자원은 `immutable`로 길게, HTML은 `no-cache`로 두어 배포 즉시 새 버전이 반영되게 구성합니다."

→ [CDN](cdn.md)

</details>

<details>
<summary>브라우저 캐싱 전략</summary>

> "`Cache-Control`로 신선도를 정하고, 만료 후에는 `ETag`나 `Last-Modified`로 재검증해 변경이 없으면 `304`로 기존 캐시를 재사용합니다. 해시 붙은 JS·CSS는 1년 `immutable`, HTML은 `no-cache`, 사용자별 응답은 `private`, 민감 정보는 `no-store`로 처리합니다."

→ [브라우저 캐싱 전략](browser-caching.md)

</details>

<details>
<summary>브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식</summary>

> "브라우저 캐시는 사용자 한 명의 private 캐시라 히트하면 요청 자체가 없고, CDN 캐시는 여러 사용자가 공유하는 캐시라 원본까지의 거리와 부하를 줄입니다. 가장 큰 차이는 무효화 가능 여부로, CDN은 Purge할 수 있지만 브라우저 캐시는 서버가 지울 수 없어서 해시 파일이 아니면 `max-age`는 짧게, `s-maxage`는 길게 둡니다."

→ [브라우저 캐시와 CDN 캐시, 이미지 캐시 저장 방식](browser-vs-cdn-cache.md)

</details>


## 프로토콜과 연결

<details>
<summary>TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식</summary>

> "TCP 3-way 핸드셰이크로 연결을 맺고, TLS 핸드셰이크로 인증서 확인과 대칭키 합의를 한 뒤 HTTP 요청을 보냅니다. HTTP/2는 바이너리 프레이밍과 멀티플렉싱으로 연결 하나에서 여러 요청을 처리하고 헤더를 압축하지만 TCP 레벨 HOL Blocking이 남아, HTTP/3는 QUIC으로 이를 해결했습니다. 인증서는 서버 → 중간 CA → 루트 CA 순으로 서명을 검증하고 루트가 신뢰 저장소에 있으면 신뢰합니다."

→ [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md)

</details>

<details>
<summary>브라우저 렌더링 과정 (네트워크 관점)</summary>

> "HSTS와 캐시 확인 후 DNS로 IP를 찾고, TCP와 TLS 핸드셰이크로 보안 연결을 맺어 HTTP 요청을 보냅니다. HTML을 스트리밍 파싱하며 하위 리소스를 요청하는데, CSS는 렌더링을, 일반 스크립트는 파싱을 차단합니다. 이후 DOM·CSSOM으로 렌더 트리를 만들어 레이아웃, 페인트, 합성을 거칩니다. 네트워크 관점에선 왕복 횟수와 거리를 줄이는 게 핵심입니다."

→ [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md)

</details>

<details>
<summary>리소스 힌트: dns-prefetch, preconnect, preload, prefetch</summary>

> "`dns-prefetch`는 DNS만, `preconnect`는 DNS·TCP·TLS까지 미리 맺는 힌트이고, `preload`는 현재 페이지, `prefetch`는 다음 페이지 리소스를 미리 받습니다. 실무에서는 주로 `preconnect`를 쓰고, `dns-prefetch`는 fallback이나 외부 도메인이 많을 때 씁니다. SPA에서는 API 도메인, 폰트는 늦게 발견되는 폰트 파일 도메인을 `preconnect`하면 효과가 크고, 실제 요청 방식에 맞춰 `crossorigin` 속성을 붙여야 연결이 재사용됩니다."

→ [리소스 힌트: dns-prefetch, preconnect, preload, prefetch](resource-hints.md)

</details>


## 보안과 인증

<details>
<summary>프론트엔드 보안 위협</summary>

> "대표적으로 XSS, CSRF, 클릭재킹, 민감 정보 노출, 공급망 공격이 있습니다. XSS는 이스케이프와 sanitize, CSP, HttpOnly 쿠키로 막고, React에서는 `dangerouslySetInnerHTML`과 사용자 입력 URL을 특히 주의합니다. CSRF는 SameSite 쿠키와 CSRF 토큰, 클릭재킹은 `frame-ancestors`로 막고, 시크릿은 서버에만 두며 권한 검증도 서버에서 합니다."

→ [프론트엔드 보안 위협](frontend-security-threats.md)

</details>

<details>
<summary>세션 관리와 쿠키 보안</summary>

> "주요 위협은 세션 하이재킹, 세션 고정, CSRF입니다. 하이재킹은 `HttpOnly`·`Secure`·HSTS로, 세션 고정은 로그인 시 세션 ID 재발급으로, CSRF는 `SameSite`와 CSRF 토큰으로 막습니다. 유휴·절대 만료를 두고, 로그아웃 시 서버 세션까지 삭제하며, `__Host-` 접두사로 서브도메인 노출을 막습니다."

→ [세션 관리와 쿠키 보안](session-cookie-security.md)

</details>

<details>
<summary>실무: AccessToken과 RefreshToken 저장 위치</summary>

> "AccessToken은 메모리에, RefreshToken은 `HttpOnly`·`Secure`·`SameSite` 쿠키에 저장했습니다. 새로고침 시에는 앱 시작 시 `/auth/refresh`를 호출하는 Silent Refresh로 복구했고, 401 시 인터셉터에서 재발급 후 재시도하되 동시 요청에도 재발급이 한 번만 일어나도록 Promise를 공유했습니다. 서버는 RefreshToken Rotation을 적용했고, API 도메인은 같은 사이트 서브도메인으로 맞춰 서드파티 쿠키 차단을 피했습니다."

→ [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md)

</details>

<details>
<summary>서드파티 스크립트의 성능·보안 위험</summary>

> "서드파티 스크립트는 우리 출처의 권한으로 실행돼 성능과 보안을 통제할 수 없다는 게 핵심입니다. 성능은 `async`·`defer`, Facade 패턴, 공간 확보로, 보안은 버전 고정 스크립트의 SRI, CSP로 실행·전송 출처 제한, iframe 격리, 민감 페이지 제외로 대응합니다."

→ [서드파티 스크립트의 성능·보안 위험](third-party-scripts.md)

</details>


## 실행 환경과 인코딩

<details>
<summary>서버리스 함수와 에지 함수</summary>

> "서버리스 함수는 특정 리전에서 Node.js 전체 런타임으로 실행돼 할 수 있는 일이 많지만 콜드 스타트가 있고, 에지 함수는 엣지에서 V8 Isolate로 실행돼 콜드 스타트가 거의 없지만 제약이 있습니다. 에지는 DB와 멀 수 있어 가벼운 작업에 적합하고, 최근 Next.js 16에서는 Proxy도 Node.js가 기본이 됐습니다."

→ [서버리스 함수와 에지 함수](serverless-vs-edge.md)

</details>

