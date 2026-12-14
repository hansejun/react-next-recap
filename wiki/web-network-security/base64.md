# Base64 인코딩

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md) · [세션 관리와 쿠키 보안](session-cookie-security.md) →

## 핵심

바이너리를 64개의 안전한 ASCII 문자(A–Z, a–z, 0–9, +, /)로 표현하는 인코딩.
**텍스트만 들어갈 수 있는 자리에 바이너리를 넣기 위해** 사용한다.

- 3바이트(24비트) → 6비트씩 4글자 → **크기 약 33% 증가**
- 길이가 3의 배수가 아니면 `=` 패딩

```text
M        a        n
01001101 01100001 01101110
010011 010110 000101 101110 → T W F u → "TWFu"
```

## 네트워크에는 항상 바이트만 흐른다

| `fetch` body | 브라우저 동작 |
|---|---|
| 문자열 (`JSON.stringify` 결과) | **UTF-8 바이트로 자동 변환** (텍스트 인코딩, Base64 아님) |
| `Blob`, `File`, `ArrayBuffer` | 변환 없이 바이트 그대로 |
| `FormData` | multipart. 텍스트 필드는 UTF-8, 파일은 바이트 그대로 |

- **HTTP 본문은 바이너리를 그대로 담을 수 있어서 Base64가 자동 적용되지 않는다.**
- gzip·Brotli(`Content-Encoding`)는 압축, TLS는 암호화일 뿐 Base64와 무관

## 왜 JSON에 파일을 넣을 때 필요한가

이미지 바이트(`89 50 4E 47 0D 0A 00 ...`)에는 UTF-8로 유효하지 않은 바이트, 줄바꿈, NULL, `"`가 섞여 있어서 JSON 문자열에 그대로 넣을 수 없다 → Base64로 안전한 문자로 변환.

```text
이미지 바이트 → [Base64: 개발자] → "iVBORw0..." → JSON → [UTF-8 변환: 브라우저 자동] → 전송
```

## 언제 쓰나 (판단 기준: 텍스트만 들어갈 자리에 바이너리를 넣는가)

| 자리 | 예시 | Base64 |
|---|---|---|
| JSON 문자열 | `{ "avatar": "iVBOR..." }` | ✅ |
| HTML·CSS | Data URL | ✅ |
| URL | JWT 쿼리 파라미터 | ✅ (Base64URL) |
| HTTP 헤더 | Basic 인증 | ✅ |
| `localStorage` | 작은 이미지 | ✅ |
| 이메일 | 첨부파일 | ✅ (메일 클라이언트) |
| HTTP 본문에 파일만 | `FormData`, `Blob` | ❌ |
| 이미지 다운로드 | `<img src>` | ❌ |

## Authorization 헤더

| 방식 | 클라이언트가 인코딩? |
|---|---|
| `Bearer <token>` | ❌ 서버가 발급한 토큰을 그대로 붙임 (JWT는 서버가 이미 Base64URL로 인코딩) |
| `Basic <base64(id:pw)>` | ✅ 직접 인코딩 (axios `auth` 옵션은 자동 처리) |

JWT가 항상 `eyJ`로 시작하는 이유: `{"`의 Base64 결과.

## JWT가 Base64URL을 쓰는 이유

1. **서명은 순수 바이너리**라 반드시 인코딩 필요
2. JSON의 `"`, 공백, `{}`, 비ASCII 문자는 헤더·쿠키·URL에서 문제
3. 구분자 `.`와 원본 JSON 안의 `.`이 헷갈림 (Base64URL 문자 집합엔 `.` 없음)
4. URL에서 `+`(공백), `/`(경로), `=`(키·값 구분)가 깨짐 → `-`, `_`, 패딩 생략
5. 서명을 인코딩된 문자열 기준으로 계산하므로 검증이 단순하고 정확

```text
signature = HMAC_SHA256(base64url(header) + "." + base64url(payload), secret)
```

## 프론트엔드 코드

```typescript
btoa('hello'); // "aGVsbG8="
// btoa('안녕'); // ❌ InvalidCharacterError (Latin-1만 가능)

function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

function decodeBase64(base64: string): string {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
```

이미지 미리보기는 Base64보다 `URL.createObjectURL(file)`이 효율적 (사용 후 `revokeObjectURL`).

## 주의

- **암호화가 아니다** (JWT 페이로드에 민감 정보 금지, Basic 인증은 HTTPS 필수)
- 33% 증가 → 큰 파일은 multipart
- Data URL은 별도 캐싱 안 됨 → 작은 아이콘만 (Vite 기본 4KB 미만 인라인)

## 관련 문서

- [실무: AccessToken과 RefreshToken 저장 위치](token-storage.md)
- [HTTP와 HTTPS](http-vs-https.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · ← [HTTP/2 멀티플렉싱의 한계](http2-multiplexing-limits.md) · [세션 관리와 쿠키 보안](session-cookie-security.md) →
