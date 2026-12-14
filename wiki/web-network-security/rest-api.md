# REST API와 RESTful API

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · [CDN](cdn.md) →

## 핵심

- **REST**: 2000년 로이 필딩이 제안한 아키텍처 스타일. 자원(Resource)을 URI로 식별하고, 행위는 HTTP 메서드로, 상태는 JSON 같은 표현(Representation)으로 주고받는다.
- **REST API**: REST 원칙을 기반으로 만든 API (넓은 의미).
- **RESTful API**: REST 원칙을 **잘 지킨** API (형용사).

## REST의 6가지 제약 조건

1. Client-Server
2. Stateless (서버가 클라이언트 상태를 저장하지 않음)
3. Cacheable
4. Uniform Interface (HATEOAS 포함)
5. Layered System
6. Code on Demand (선택)

## RESTful 설계 규칙

```typescript
// ❌ URI에 동사
fetch('/getUsers');
fetch('/createUser', { method: 'POST' });

// ✅ URI는 명사(자원), 행위는 HTTP 메서드
fetch('/users');                          // 목록 조회
fetch('/users/1');                        // 단건 조회
fetch('/users', { method: 'POST' });      // 생성
fetch('/users/1', { method: 'PATCH' });   // 일부 수정
fetch('/users/1', { method: 'DELETE' });  // 삭제
fetch('/users/1/posts');                  // 하위 자원
```

- 컬렉션은 복수형, 계층은 `/`, 단어 구분은 `-`, 끝에 `/` 붙이지 않기
- 상태 코드를 알맞게 사용 (200, 201, 204, 400, 401, 403, 404, 500)

## 생성 "페이지"는 어떻게 표현하나

REST 규칙은 **API**에 대한 것이고, 화면(프론트엔드 라우트)에는 꼭 적용할 필요가 없다.

| 구분 | 예시 |
|---|---|
| API (생성) | `POST /users` |
| 페이지 (생성 폼) | `/users/new` (Rails 관례) |
| 페이지 (수정 폼) | `/users/1/edit` |

`/users/create`는 API로는 RESTful하지 않지만(행위가 `POST`와 중복), 페이지 라우트로는 틀린 것이 아니다.

## HATEOAS

- 읽기: 주로 "헤이티오스", "하테오스"
- Hypermedia As The Engine Of Application State
- 응답에 다음 행동으로 갈 링크를 포함하는 방식

```json
{
  "id": 1,
  "name": "Kim",
  "_links": {
    "self": { "href": "/users/1" },
    "posts": { "href": "/users/1/posts" }
  }
}
```

**실무에서 거의 안 쓰는 이유**: 프론트가 이미 URL을 알고 있고, UI 로직은 결국 하드코딩되며, Swagger·타입 공유가 대신하고, 비용 대비 효용이 낮다. 페이지네이션 `next`/`prev` 링크처럼 부분적으로만 쓰는 경우가 많다.

## 면접용 답변

> "REST는 자원을 URI로 식별하고 HTTP 메서드로 행위를 표현하는 아키텍처 스타일이고, REST API는 이를 바탕으로 만든 API, RESTful API는 그 원칙을 잘 지킨 API입니다. 예를 들어 `/getUser` 대신 `GET /users/1`처럼 설계합니다. HATEOAS까지 지키는 경우는 드물고, 실무에서는 비용 대비 이점이 적어 페이지네이션 링크처럼 부분적으로만 씁니다."

**꼬리 질문**: PUT과 PATCH의 차이, 멱등성, REST와 GraphQL 비교

## 관련 문서

- [브라우저 캐싱 전략](browser-caching.md)
- [용어집](glossary.md)

---

[위키 홈](../README.md) · [웹 네트워크와 보안 홈](README.md) · [CDN](cdn.md) →
