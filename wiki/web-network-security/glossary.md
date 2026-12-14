# 용어집

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md)

여러 문서에 반복해서 나오는 용어를 모았다. 정의는 세션 원문의 설명을 따르고, 자세한 내용은 연결된 문서에 있다.

## 캐싱

| 용어 | 뜻 | 문서 |
| --- | --- | --- |
| 엣지 서버 | CDN이 전 세계에 분산해 둔 서버. 사용자와 가장 가까운 곳에서 캐시된 콘텐츠로 응답한다. | [CDN](cdn.md) |
| Cache Hit / Miss | 엣지에 캐시가 있어 바로 응답하는 경우 / 없어서 원본에서 받아 오는 경우. | [CDN](cdn.md) |
| Cache Busting | 파일명에 해시를 붙여 내용이 바뀌면 URL도 바뀌게 하는 방법. Purge 없이 새 버전이 반영된다. | [CDN](cdn.md) |
| Purge | CDN에 저장된 캐시를 강제로 지우는 것. 브라우저 캐시에는 할 수 없다. | [브라우저 캐시와 CDN 캐시](browser-vs-cdn-cache.md) |
| fresh / stale | 캐시가 아직 유효 기간 안에 있는 상태 / 만료되어 재검증이 필요한 상태. | [브라우저 캐싱 전략](browser-caching.md) |
| `max-age` / `s-maxage` | 재검증 없이 쓸 수 있는 시간. `s-maxage`는 CDN 같은 공유 캐시 전용이다. 보존 보장이 아니라 사용 허용 기간이다. | [브라우저 캐싱 전략](browser-caching.md), [브라우저 캐시와 CDN 캐시](browser-vs-cdn-cache.md) |
| `no-cache` / `no-store` | 저장은 하되 매번 재검증 / 아예 저장하지 않음. | [브라우저 캐싱 전략](browser-caching.md) |
| `immutable` | 유효 기간 안에는 새로고침해도 재검증하지 않게 하는 디렉티브. 해시 붙은 파일에 쓴다. | [브라우저 캐싱 전략](browser-caching.md) |
| `stale-while-revalidate` | 만료 후에도 일정 시간 옛 캐시를 보여 주며 백그라운드에서 갱신하는 디렉티브. | [브라우저 캐싱 전략](browser-caching.md), [ISR과 온디맨드 revalidate](../nextjs/isr.md) |
| 조건부 요청 | `If-None-Match`, `If-Modified-Since`를 붙여 "바뀌었으면 달라"고 묻는 요청. 안 바뀌었으면 `304`가 온다. | [브라우저 캐싱 전략](browser-caching.md) |
| ETag | 서버가 만드는 콘텐츠 식별자. 브라우저가 저장했다가 `If-None-Match`로 자동 전송한다. | [ETag는 누가 처리하나](etag.md) |
| 메모리 캐시 / 디스크 캐시 | 현재 탭이 쓰는 리소스의 단기 캐시 / 재시작 후에도 남는 HTTP 캐시. 겹쳐 있는 구조다. | [브라우저 캐시와 CDN 캐시](browser-vs-cdn-cache.md) |

## 프로토콜과 연결

| 용어 | 뜻 | 문서 |
| --- | --- | --- |
| RTT | 요청이 갔다가 응답이 돌아오는 왕복 시간. 핸드셰이크 비용을 세는 단위다. | [TCP 핸드셰이크, HTTP/1.1·2·3](tcp-http-versions-certificates.md) |
| 3-way 핸드셰이크 | SYN → SYN+ACK → ACK로 TCP 연결을 맺는 절차. | [TCP 핸드셰이크, HTTP/1.1·2·3](tcp-http-versions-certificates.md) |
| TLS 핸드셰이크 | 인증서를 확인하고 대칭키를 합의하는 절차. TLS 1.3은 1-RTT, 재접속 시 0-RTT가 가능하다. | [HTTP와 HTTPS](http-vs-https.md) |
| ALPN | TLS 핸드셰이크 중에 HTTP/2 사용 여부 등을 협상하는 확장. | [HTTP와 HTTPS](http-vs-https.md) |
| HSTS | 브라우저가 해당 도메인에 항상 HTTPS로 접속하게 하는 헤더. | [HTTP와 HTTPS](http-vs-https.md) |
| 멀티플렉싱 | 연결 하나에서 여러 요청(스트림)을 동시에 처리하는 HTTP/2의 방식. | [TCP 핸드셰이크, HTTP/1.1·2·3](tcp-http-versions-certificates.md), [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md) |
| HOL Blocking | 앞선 요청이나 패킷이 막히면 뒤의 것도 기다리는 현상. HTTP/2는 TCP 계층에 남고 HTTP/3가 해결한다. | [TCP 핸드셰이크, HTTP/1.1·2·3](tcp-http-versions-certificates.md) |
| QUIC | HTTP/3가 쓰는 UDP 기반 전송 프로토콜. 핸드셰이크를 통합하고 스트림이 서로 독립적이다. | [TCP 핸드셰이크, HTTP/1.1·2·3](tcp-http-versions-certificates.md) |
| 인증서 신뢰 체인 | 서버 인증서 → 중간 CA → 루트 CA 순으로 서명을 검증하는 구조. 루트는 브라우저·OS에 내장돼 있다. | [TCP 핸드셰이크, HTTP/1.1·2·3](tcp-http-versions-certificates.md) |
| 프리로드 스캐너 | 파서가 멈춘 동안 HTML을 미리 훑어 리소스를 요청하는 브라우저 기능. JS가 만든 요청은 찾지 못한다. | [브라우저 렌더링 과정](browser-rendering-network.md) |
| 렌더링 차단 / 파싱 차단 | CSS는 받을 때까지 화면을 그리지 못하게 하고, 일반 스크립트는 HTML 파싱을 멈춘다. | [브라우저 렌더링 과정](browser-rendering-network.md) |
| `preconnect` | DNS·TCP·TLS를 미리 맺어 두는 힌트. 실제 요청 방식에 맞는 `crossorigin`을 붙여야 재사용된다. | [리소스 힌트](resource-hints.md) |
| `preload` / `prefetch` | 현재 페이지 리소스를 미리 받음 / 다음 페이지 리소스를 한가할 때 받음. | [리소스 힌트](resource-hints.md) |

## 보안과 인증

| 용어 | 뜻 | 문서 |
| --- | --- | --- |
| XSS | 악성 스크립트를 페이지에 심어 다른 사용자의 브라우저에서 실행시키는 공격. | [프론트엔드 보안 위협](frontend-security-threats.md) |
| CSRF | 로그인한 사용자의 브라우저가 다른 사이트에서 우리 서버로 요청을 보내게 만드는 공격. 쿠키 자동 전송을 악용한다. | [프론트엔드 보안 위협](frontend-security-threats.md), [세션 관리와 쿠키 보안](session-cookie-security.md) |
| CSP | 스크립트 실행 출처(`script-src`), 데이터 전송 출처(`connect-src`) 등을 제한하는 헤더. | [프론트엔드 보안 위협](frontend-security-threats.md), [서드파티 스크립트](third-party-scripts.md) |
| SRI | 스크립트 파일의 해시를 지정해 내용이 바뀌면 실행하지 않게 하는 기능. 버전이 고정된 파일에만 쓸 수 있다. | [서드파티 스크립트](third-party-scripts.md) |
| 공급망 공격 | 우리가 쓰는 패키지나 외부 스크립트를 통해 악성 코드가 들어오는 공격. | [프론트엔드 보안 위협](frontend-security-threats.md), [서드파티 스크립트](third-party-scripts.md) |
| `HttpOnly` / `Secure` | JS에서 쿠키를 읽지 못하게 함 / HTTPS에서만 쿠키를 전송함. | [세션 관리와 쿠키 보안](session-cookie-security.md) |
| `SameSite` | 다른 사이트에서 시작된 요청에 쿠키를 보낼지 정하는 속성 (`Strict`, `Lax`, `None`). | [세션 관리와 쿠키 보안](session-cookie-security.md) |
| `__Host-` 접두사 | `Secure` 필수, `Domain` 금지, `Path=/` 필수를 강제해 서브도메인이 쿠키를 덮어쓰지 못하게 한다. | [세션 관리와 쿠키 보안](session-cookie-security.md) |
| 세션 고정 | 공격자가 아는 세션 ID를 피해자에게 심는 공격. 로그인 성공 시 세션 ID를 재발급해 막는다. | [세션 관리와 쿠키 보안](session-cookie-security.md) |
| Silent Refresh | 앱 시작 시 RefreshToken 쿠키로 AccessToken을 재발급받아 메모리 토큰을 복구하는 방식. | [AccessToken과 RefreshToken 저장 위치](token-storage.md) |
| RefreshToken Rotation | 재발급할 때마다 RefreshToken도 새로 바꾸고, 재사용이 감지되면 세션을 종료하는 방식. | [AccessToken과 RefreshToken 저장 위치](token-storage.md) |
| Facade 패턴 | 무거운 서드파티 위젯 대신 가벼운 대체 UI를 먼저 보여 주고, 상호작용할 때 실제 스크립트를 불러오는 방법. | [서드파티 스크립트](third-party-scripts.md) |

## 그 밖에

| 용어 | 뜻 | 문서 |
| --- | --- | --- |
| REST / RESTful | 자원을 URI로, 행위를 HTTP 메서드로 표현하는 아키텍처 스타일 / 그 원칙을 잘 지킨 API. | [REST API와 RESTful API](rest-api.md) |
| HATEOAS | 응답에 다음 행동으로 갈 링크를 포함하는 방식. 실무에서는 부분적으로만 쓴다. | [REST API와 RESTful API](rest-api.md) |
| 서버리스 함수 / 에지 함수 | 지정한 리전에서 Node.js 전체 런타임으로 실행 / 사용자와 가까운 엣지에서 경량 런타임으로 실행. | [서버리스 함수와 에지 함수](serverless-vs-edge.md) |
| 콜드 스타트 | 함수 인스턴스가 새로 뜰 때 생기는 초기 지연. | [서버리스 함수와 에지 함수](serverless-vs-edge.md) |
| Base64 / Base64URL | 바이너리를 64개의 ASCII 문자로 표현하는 인코딩 / URL에서 깨지는 `+`, `/`, `=`를 바꾼 변형. 암호화가 아니다. | [Base64 인코딩](base64.md) |
| Data URL | 리소스를 Base64로 HTML·CSS 안에 직접 넣는 방식. 별도 캐싱이 되지 않는다. | [Base64 인코딩](base64.md) |
