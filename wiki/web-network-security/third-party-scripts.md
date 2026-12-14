# 서드파티 스크립트의 성능·보안 위험

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md) · [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md) →

> 핵심: **통제하지 못하는 코드를 우리 사이트 권한 그대로 실행한다.**

## 성능 위험

- 렌더링 차단 (동기 스크립트)
- 메인 스레드 Long Task → INP 악화
- 추가 DNS·TCP·TLS, 연쇄 로딩(태그 매니저)
- 늦게 뜨는 위젯 → CLS
- 외부 장애 전파(SPOF), 예고 없는 업데이트

**대응**

| 방식 | 적합한 경우 |
|---|---|
| `defer` | 페이지 기능 관련 |
| `async` | 독립적인 분석 도구 |
| 지연 로딩 (load 이후, 유휴 시간, 상호작용 시) | 채팅, 광고, 리뷰 |
| Facade 패턴 | YouTube, 채팅 버튼, 지도 |

```typescript
const loaded = new Map<string, Promise<void>>();
export function loadScript(src: string): Promise<void> {
  if (loaded.has(src)) return loaded.get(src)!;
  const p = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => { loaded.delete(src); reject(new Error(`Failed: ${src}`)); };
    document.body.appendChild(s);
  });
  loaded.set(src, p);
  return p;
}
```

그 외: `preconnect`(핵심 1~2개), 자리 미리 확보, Partytown(Web Worker), DevTools Request Blocking으로 영향 측정

## 보안 위험

- 같은 출처 권한: DOM, 입력값, `localStorage`, HttpOnly 아닌 쿠키, API 호출, 키 입력
- **공급망 공격**: 2024년 polyfill.io 사건(도메인 소유권 변경 후 악성 코드 주입), Magecart(폼재킹)
- 개인정보 유출 (쿼리 스트링의 이메일·토큰 전송)
- CSP 약화 (`unsafe-inline`, `unsafe-eval`), 태그 매니저 통한 무검토 배포

**대응**

- **SRI**: 버전 고정 파일에만 가능 (계속 업데이트되는 SDK에는 불가)
- **CSP**: `script-src`로 실행 출처, `connect-src`로 데이터 전송 출처 제한
- 직접 호스팅
- **iframe 샌드박스 격리** (결제 입력란이 iframe인 이유)
- 로그인·결제·개인정보 페이지에서는 제외
- 도입 검토, 정기 정리, 태그 매니저 권한 관리

## 면접용 답변

> "서드파티 스크립트는 우리 출처의 권한으로 실행돼 성능과 보안을 통제할 수 없다는 게 핵심입니다. 성능은 `async`·`defer`, Facade 패턴, 공간 확보로, 보안은 버전 고정 스크립트의 SRI, CSP로 실행·전송 출처 제한, iframe 격리, 민감 페이지 제외로 대응합니다."

## 관련 문서

- [프론트엔드 보안 위협](frontend-security-threats.md)
- [리소스 힌트: dns-prefetch, preconnect, preload, prefetch](resource-hints.md)
- [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md) · [브라우저 렌더링 과정 (네트워크 관점)](browser-rendering-network.md) →
