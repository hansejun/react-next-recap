# HTTP와 HTTPS

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [프론트엔드 보안 위협](frontend-security-threats.md) · [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md) →

| 구분 | HTTP | HTTPS |
|---|---|---|
| 포트 | 80 | 443 |
| 전송 | 평문 | TLS 암호화 |
| 서버 신원 확인 | 없음 | 인증서 |
| 변조 감지 | 불가 | 가능 |

**HTTPS가 보장하는 3가지**: 기밀성, 무결성, 인증 (중간자 공격 방지)

## 동작 원리

- 비대칭키: 안전하지만 느림 / 대칭키: 빠르지만 키 전달이 문제
- → **처음에만 비대칭 방식으로 대칭키를 합의하고, 데이터는 대칭키로 암호화**

## TLS 1.3 핸드셰이크

1. Client Hello (암호화 방식, 키 교환 값)
2. Server Hello + 인증서
3. 인증서 검증 (CA 서명, 도메인, 만료)
4. 세션 키 생성 (ECDHE, 키 자체는 전송되지 않음)
5. 암호화 통신 시작

1-RTT, 재접속 시 0-RTT 가능. ALPN으로 HTTP/2 사용 여부도 협상.

## 프론트엔드 포인트

- 보안 컨텍스트 전용 기능: Service Worker, Geolocation, `getUserMedia`, Clipboard, Push (`localhost`는 예외)
- HTTP/2·3는 브라우저에서 사실상 HTTPS 전용
- Mixed Content 차단
- 쿠키 `Secure` 속성
- HSTS: `Strict-Transport-Security: max-age=31536000; includeSubDomains`

## 오해

- HTTPS = 안전한 사이트 ❌ (피싱 사이트도 HTTPS 사용)
- 도메인 이름은 DNS·SNI로 노출될 수 있음
- XSS·CSRF와는 별개

## 관련 문서

- [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md)
- [세션 관리와 쿠키 보안](session-cookie-security.md)
- [프론트엔드 보안 위협](frontend-security-threats.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [프론트엔드 보안 위협](frontend-security-threats.md) · [TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식](tcp-http-versions-certificates.md) →
