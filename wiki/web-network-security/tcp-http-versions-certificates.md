# TCP 핸드셰이크, HTTP/1.1·2·3, 인증서 신뢰 방식

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [HTTP와 HTTPS](http-vs-https.md) · [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md) →

## TCP 3-way 핸드셰이크

```text
클라이언트                     서버
   | --- SYN (seq=100) -------> |  연결 요청
   | <-- SYN+ACK (seq=300,      |  확인 + 서버도 연결 요청
   |          ack=101) -------- |
   | --- ACK (ack=301) -------> |  확인
```

- SYN: 연결 요청 + 시퀀스 번호, ACK: 받은 번호 + 1로 확인 응답
- 3번인 이유: 양쪽 모두 송신·수신 가능 여부를 확인해야 하므로
- 종료는 4-way (FIN → ACK → FIN → ACK)

## HTTPS 연결 전체 순서

| 단계 | 왕복 |
|---|---|
| DNS 조회 | 상황에 따라 |
| TCP 핸드셰이크 | 1 RTT |
| TLS 1.3 핸드셰이크 | 1 RTT |
| HTTP 요청·응답 | 1 RTT |

## HTTP/1.1 → HTTP/2 → HTTP/3

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| 전송 계층 | TCP | TCP | UDP (QUIC) |
| 동시 요청 | 연결 여러 개 (보통 6개) | 연결 1개에서 멀티플렉싱 | 연결 1개, 독립 스트림 |
| HOL Blocking | HTTP·TCP 계층 모두 | TCP 계층만 남음 | 해결 |
| 헤더 | 텍스트, 압축 없음 | HPACK | QPACK |
| 암호화 | 선택 | 사실상 필수 | 필수 |

- HTTP/1.1 시절 우회 기법(스프라이트, 과도한 번들링, 도메인 샤딩)은 HTTP/2에서 불필요하거나 해롭다 → 적당한 코드 스플리팅
- HTTP/2 서버 푸시는 주요 브라우저에서 제거됨
- HTTP/3: TCP+TLS 핸드셰이크 통합(1-RTT, 재접속 0-RTT), Connection ID로 네트워크 전환 시에도 연결 유지
- DevTools Network의 Protocol 컬럼으로 `http/1.1`, `h2`, `h3` 확인

## 인증서 신뢰 체인

```text
[루트 CA]   ← 브라우저·OS 신뢰 저장소에 내장
    │ 서명
[중간 CA]   ← 서버가 함께 전송
    │ 서명
[서버 인증서]
```

검증 순서: 서버 인증서 서명을 중간 CA 공개키로 검증 → 중간 CA 서명을 루트 CA 공개키로 검증 → 루트가 신뢰 저장소에 있는지 확인 → 도메인(SAN), 유효 기간, 폐기 여부(OCSP, CRL) 확인

- 중간 CA를 두는 이유: 루트 개인키는 오프라인 보관, 중간 CA 유출 시 그것만 폐기
- 안전한 이유: CA가 도메인 소유를 검증 후 발급, 서명 위조에는 CA 개인키 필요
- 실무 이슈: 중간 인증서 누락, 자체 서명 인증서(`mkcert`), 인증서 만료(자동 갱신)

## 면접용 답변

> "TCP 3-way 핸드셰이크로 연결을 맺고, TLS 핸드셰이크로 인증서 확인과 대칭키 합의를 한 뒤 HTTP 요청을 보냅니다. HTTP/2는 바이너리 프레이밍과 멀티플렉싱으로 연결 하나에서 여러 요청을 처리하고 헤더를 압축하지만 TCP 레벨 HOL Blocking이 남아, HTTP/3는 QUIC으로 이를 해결했습니다. 인증서는 서버 → 중간 CA → 루트 CA 순으로 서명을 검증하고 루트가 신뢰 저장소에 있으면 신뢰합니다."

## 관련 문서

- [HTTP와 HTTPS](http-vs-https.md)
- [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md)
- [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [HTTP와 HTTPS](http-vs-https.md) · [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md) →
