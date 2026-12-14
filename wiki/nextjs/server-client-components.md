# 서버 컴포넌트와 클라이언트 컴포넌트

[위키 홈](../README.md) · [Next.js 홈](README.md) · [하이드레이션 동작 원리](hydration.md) →

## 요약

- App Router에서는 모든 컴포넌트가 기본적으로 **서버 컴포넌트**다.
- 서버 컴포넌트는 서버에서만 실행된다. DB, 파일, 비밀 키에 직접 접근할 수 있고, 컴포넌트 코드가 클라이언트 JS 번들에 포함되지 않는다. 대신 state, effect, 이벤트 핸들러는 쓸 수 없다.
- 파일 맨 위에 `'use client'`를 선언하면 그 파일부터 **클라이언트 컴포넌트**가 된다. 클라이언트 컴포넌트도 첫 로드 때는 서버에서 HTML로 미리 렌더링되고, 브라우저에서 하이드레이션된 뒤 상호작용할 수 있다.
- 기본 전략: 데이터를 가져오고 화면 구조를 만드는 부분은 서버 컴포넌트로 두고, 상호작용이 필요한 부분만 클라이언트 컴포넌트로 잘게 분리한다.

## 비교

| 구분 | 서버 컴포넌트 | 클라이언트 컴포넌트 |
|---|---|---|
| 선언 | 기본값 | `'use client'` |
| 실행 위치 | 서버에서만 (빌드 시점 또는 요청 시점) | 서버에서 미리 렌더링한 뒤 브라우저에서 하이드레이션 |
| JS 번들 | 포함되지 않음 | 포함됨 |
| 데이터 접근 | `async/await`로 DB, 파일, 비밀 키에 직접 접근 | API 경유 (또는 서버에서 props로 받음) |
| Hooks (`useState`, `useEffect`) | 불가 | 가능 |
| 이벤트 핸들러, 브라우저 API | 불가 | 가능 |
| 결과물 | RSC Payload (직렬화된 트리) | HTML과 하이드레이션용 JS |

## 예시

```tsx
// app/posts/[id]/page.tsx — 서버 컴포넌트 (기본값)
import { db } from '@/lib/db';
import LikeButton from './LikeButton';

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await db.post.findUnique({ where: { id } }); // DB에 직접 접근

  return (
    <article>
      <h1>{post?.title}</h1>
      <p>{post?.content}</p>
      <LikeButton postId={id} initialCount={post?.likes ?? 0} />
    </article>
  );
}
```

```tsx
// app/posts/[id]/LikeButton.tsx — 클라이언트 컴포넌트
'use client';

import { useState } from 'react';

interface Props {
  postId: string;
  initialCount: number;
}

export default function LikeButton({ postId, initialCount }: Props) {
  const [count, setCount] = useState(initialCount);
  return <button onClick={() => setCount((c) => c + 1)}>♥ {count}</button>;
}
```

## 핵심 포인트

1. **`'use client'`는 "클라이언트 전용"이 아니다.** "이 지점부터 클라이언트 번들에 포함된다"는 경계 선언이다. 클라이언트 컴포넌트도 첫 요청 때는 서버에서 HTML로 렌더링(SSR)된다.
2. **RSC와 SSR은 다른 개념이다.**
   - SSR: 컴포넌트를 HTML 문자열로 렌더링해 첫 화면을 빠르게 보여 주는 방식.
   - RSC: 컴포넌트를 서버에서만 실행하고 결과를 직렬화된 트리(RSC Payload)로 보내는 방식.
   - App Router는 RSC Payload를 만든 뒤 그것을 바탕으로 SSR까지 수행한다. 두 개념은 함께 쓰인다.
3. **조합 규칙**
   - 서버 컴포넌트는 클라이언트 컴포넌트를 import할 수 있다.
   - 클라이언트 컴포넌트는 서버 컴포넌트를 직접 import할 수 없다 (import하면 클라이언트 컴포넌트로 취급된다).
   - 대신 `children`이나 props로 서버 컴포넌트를 넘겨받을 수 있다.

   ```tsx
   // layout.tsx (서버)
   <Modal>          {/* 클라이언트 */}
     <ServerCart /> {/* 서버 컴포넌트를 children으로 전달 */}
   </Modal>
   ```

4. **경계를 넘는 props는 직렬화할 수 있어야 한다.** 함수나 클래스 인스턴스는 넘길 수 없다. 예외는 Server Actions(`'use server'`)다.
5. **`'use client'`는 전파된다.** `'use client'` 파일이 import하는 모듈은 모두 클라이언트 번들에 포함된다. 경계를 트리의 말단(leaf)으로 최대한 내리는 것이 번들 최적화의 핵심이다. 서버 전용 코드가 클라이언트로 새는 것은 `import 'server-only'`로 막는다.
6. **Context Provider는 클라이언트 컴포넌트다.** Provider를 별도의 `'use client'` 파일로 분리해 layout에서 감싸는 패턴이 일반적이다.

## 예상 꼬리 질문

- **언제 클라이언트 컴포넌트를 쓰나?** `useState`/`useEffect`, `onClick` 같은 이벤트, `window`/`localStorage` 같은 브라우저 API, 클라이언트 전용 라이브러리(차트, 애니메이션 등)가 필요할 때.
- **서버 컴포넌트의 장점은?** 번들 크기 감소, 데이터 소스와 가까워 생기는 워터폴 감소, 비밀 키 보호, `Suspense`와 결합한 스트리밍.
- **Pages Router의 `getServerSideProps`와 차이는?** 데이터 패칭이 페이지 단위에서 컴포넌트 단위로 내려왔고, 서버에서만 쓰는 컴포넌트 코드는 번들에 아예 들어가지 않는다.

## 관련 문서

- [하이드레이션 동작 원리](hydration.md)
- [하드 내비게이션과 소프트 내비게이션](navigation.md)
- [용어집](glossary.md)

## 다른 위키의 관련 문서

- [프론트엔드 보안 위협](../web-network-security/frontend-security-threats.md): `NEXT_PUBLIC_` 환경 변수 노출, 클라이언트만의 권한 체크

---

[위키 홈](../README.md) · [Next.js 홈](README.md) · [하이드레이션 동작 원리](hydration.md) →
