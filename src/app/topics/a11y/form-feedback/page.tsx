import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { SignupFormDemo } from "./_components/signup-form-demo";

const link = "underline underline-offset-4";

export default function FormFeedbackPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.5"
        title="폼 오류와 동적 알림: 빨간 테두리는 들리지 않는다"
        summary="입력 오류를 빨간 테두리로만 알리고, 저장 완료를 잠깐 떴다 사라지는 글자로만 보여 주면 스크린 리더 사용자는 무슨 일이 일어났는지 모른다. 이름(label), 상태(aria-invalid), 설명(aria-describedby), 포커스 이동, 라이브 영역으로 화면의 변화를 소리로도 전한다."
      />

      <Section label="문제" title="가입하기를 눌렀는데 아무 일도 일어나지 않은 것처럼 들린다">
        <SubSection title="상황: 디자인 시안 그대로 만든 가입 폼">
          <p>
            이메일과 비밀번호 두 칸짜리 가입 폼이다. 시안에는 칸 위에 이름이 없고 칸 안의 회색 글자(<code>placeholder</code>)만
            있다. 잘못 입력하면 칸 테두리가 빨개지고 아래에 빨간 문구가 나온다. 저장에 성공하면 버튼 옆에 &quot;저장했습니다&quot;가
            2초 동안 보인다. 눈으로 보면 충분해 보인다.
          </p>
          <p>
            아래 데모의 오른쪽 기록은 스크린 리더가 읽었을 문장이다. 포커스가 간 요소를 읽은 것과, 화면의 변화를 알린 것(
            <Term description="aria-live 속성이나 role=&quot;status&quot;·&quot;alert&quot;가 붙은 영역. 이 안의 글자가 바뀌면 포커스가 다른 곳에 있어도 스크린 리더가 읽어 준다.">
              라이브 영역
            </Term>
            )이 쌓인다.
          </p>
          <SignupFormDemo variant="broken" />
        </SubSection>

        <SubSection title="무엇이 빠졌나">
          <ul className="list-disc pl-5">
            <li>
              <strong>칸에 이름이 없다.</strong> <code>placeholder</code>는 이름이 없을 때 마지막으로 쓰이는 값이라
              브라우저와 스크린 리더마다 읽기도 하고 안 읽기도 한다. 데모의 계산 결과처럼 &quot;(이름 없음), 편집창&quot;이
              되기도 한다. 글자를 입력하면 눈으로 보는 사용자에게서도 사라진다.
            </li>
            <li>
              <strong>오류가 색으로만 표시된다.</strong> 빨간 테두리는 접근성 트리에 아무 정보도 남기지 않는다. 오류 문구도
              입력 칸과 연결되지 않은 그냥 글자라, 칸에 포커스가 가도 함께 읽히지 않는다.
            </li>
            <li>
              <strong>제출에 실패해도 포커스가 버튼에 남는다.</strong> 스크린 리더 사용자는 버튼을 누른 뒤 아무 소리도 듣지
              못한다. 폼 위쪽으로 돌아가 칸을 하나씩 다시 확인해야 무엇이 틀렸는지 안다.
            </li>
            <li>
              <strong>저장 완료가 조용히 사라진다.</strong> 포커스와 상관없는 곳에서 글자가 나타났다 사라지는 변화는 라이브
              영역이 아니면 읽히지 않는다.
            </li>
          </ul>
          <p>
            흔한 문제다. WebAIM이 해마다 상위 100만 개 홈페이지를 검사하는{" "}
            <a href="https://webaim.org/projects/million/" className={link}>
              WebAIM Million
            </a>
            에서 이름(label) 없는 입력 칸은 낮은 명암비, 대체 텍스트 누락과 함께 늘 가장 많이 나오는 오류에 든다.
          </p>
        </SubSection>

        <SubSection title="코드로 보기">
          <p>
            <code>error</code>는 그 칸의 오류 문구(없으면 빈 값), <code>status</code>는 저장에 성공했을 때 넣었다가 2초 뒤
            비우는 알림 문구다. 둘 다 컴포넌트의 state다.
          </p>
          <CodeBlock title="a11y/form-feedback/_components/signup-form-demo.tsx" highlightLines={[4, 5, 11]}>{`
{/* 이름 대신 placeholder만 있다 */}
<input
  type="email"
  placeholder="이메일"
  className={error ? "border-rose-600" : ""}
/>
<p className="text-rose-700">{error}</p>

<button type="submit">가입하기</button>
{/* 2초 뒤 비워지는 평범한 div */}
<div>{status}</div>
`}</CodeBlock>
        </SubSection>
      </Section>

      <Section label="해결" title="이름·상태·설명을 붙이고, 변화는 포커스나 라이브 영역으로 전한다">
        <SubSection title="1. 칸마다 보이는 label을 둔다">
          <p>
            <code>{"<label htmlFor>"}</code>는 칸의 이름이 되고, 누르면 칸으로 포커스가 간다. 글자를 입력해도 사라지지
            않으므로 눈으로 보는 사용자에게도 낫다. 시안에 이름 칸이 없다면 디자이너와 먼저 이야기한다. 보이지 않게 숨긴
            label은 마지막 수단이다.
          </p>
        </SubSection>

        <SubSection title="2. 오류 상태는 aria-invalid, 오류 문구는 aria-describedby">
          <p>
            <code>aria-invalid=&quot;true&quot;</code>는 &quot;값이 잘못됐다&quot;는 상태를 트리에 남긴다. 오류 문구에{" "}
            <code>id</code>를 주고 칸의 <code>aria-describedby</code>로 가리키면, 칸에 포커스가 갈 때 이름 → 역할 → 상태 →
            설명 순서로 함께 읽힌다.
          </p>
          <p>
            빨간 테두리도 같은 속성에서 건다. FEConf 2025 발표 「중요하지만 긴급하지 않은 일, 그럼에도 계획해야 하는 웹
            접근성」(김무훈)에서 소개한 방식으로, 오류용 클래스 이름을 따로 두지 않고{" "}
            <code>aria-invalid</code> 속성 선택자로 스타일을 정한다. 그러면 화면의 빨간 테두리와 스크린 리더의 &quot;잘못된
            값&quot;이 서로 어긋날 수 없다. Tailwind에는 <code>aria-invalid</code>용 기본 변형이 없어서{" "}
            <code>aria-[invalid=true]:</code>처럼 대괄호로 쓴다.
          </p>
          <CodeBlock title="a11y/form-feedback/_components/signup-form-demo.tsx" highlightLines={[8, 9]}>{`
<label htmlFor={emailId}>이메일</label>
<input
  id={emailId}
  ref={emailRef}
  type="email"
  required
  // 상태와 설명. 오류가 없으면 속성을 빼서 트리에도 남기지 않는다
  aria-invalid={error ? true : undefined}
  aria-describedby={error ? errorId : undefined}
  // 오류 모양을 상태 속성에서 바로 건다
  className="border aria-[invalid=true]:border-rose-600"
/>
<p id={errorId}>{error && \`오류: \${error}\`}</p>
`}</CodeBlock>
          <p>
            <code>emailId</code>와 <code>errorId</code>는 <code>useId()</code>로 만든 고유 id이고, <code>emailRef</code>는
            다음 단계에서 포커스를 옮길 때 쓰는 칸의 ref다. 오류 문구 앞에 &quot;오류:&quot;를 붙인 것은 색을 볼 수 없는
            사용자에게도 이 글자가 오류라는 것을 글로 알리기 위해서다.
          </p>
        </SubSection>

        <SubSection title="3. 제출에 실패하면 첫 오류 칸으로 포커스를 옮긴다">
          <p>
            포커스를 옮기면 스크린 리더는 옮겨 간 칸을 바로 읽는다. 사용자는 무엇이 틀렸는지 듣고 그 자리에서 고친다.
            순서가 중요하다. 오류 상태가 DOM에 들어가기 전에 포커스를 옮기면 &quot;잘못된 값&quot;과 오류 문구 없이 칸
            이름만 읽힌다. 그래서 <code>flushSync</code>로 오류를 먼저 화면에 반영하고 포커스를 옮긴다.
          </p>
          <p>
            아래 코드의 <code>values</code>는 두 칸의 입력값, <code>setErrors</code>와 <code>setStatus</code>는 앞 블록의{" "}
            <code>error</code>와 <code>status</code>를 담은 state의 setter다.
          </p>
          <CodeBlock title="a11y/form-feedback/_components/signup-form-demo.tsx">{`
const onSubmit = (e: FormEvent) => {
  e.preventDefault();
  // validate는 칸별 오류 문구를 담은 객체를 돌려준다. 예: { email: "이메일 형식이 아닙니다." }
  const errors = validate(values);
  const firstError = (["email", "password"] as const).find((field) => errors[field]);
  if (!firstError) {
    setStatus("가입 신청을 저장했습니다.");
    return;
  }
  // aria-invalid와 오류 문구를 먼저 DOM에 반영한다
  flushSync(() => setErrors(errors));
  // 그다음 옮겨야 오류가 함께 읽힌다
  inputRefs.current[firstError]?.focus(); // [!code highlight]
};
`}</CodeBlock>
          <p>
            <code>inputRefs.current</code>는 칸 이름(<code>email</code>, <code>password</code>)마다 입력 요소를 담아 둔
            객체다. 버튼을 비활성으로 막아 두는 방식은 쓰지 않았다. 네이버 널리의{" "}
            <a href="https://nuli.navercorp.com/community/article/1133239" className={link}>
              「스크린 리더를 위한 올바른 상태 정보 적용하기」
            </a>
            도 비활성 버튼은 왜 누를 수 없는지 알려 주지 못하므로, 누르게 둔 뒤 알림과 포커스로 이유를 전하라고 권한다.
          </p>
        </SubSection>

        <SubSection title={'4. 포커스를 옮기지 않을 변화는 role="status"로 알린다'}>
          <p>
            저장 완료처럼 사용자가 하던 일을 끊을 필요가 없는 소식은 포커스를 옮기지 않고 라이브 영역으로 알린다.{" "}
            <code>role=&quot;status&quot;</code>는 <code>aria-live=&quot;polite&quot;</code>와 같아서, 지금 읽던 문장을 다
            읽은 뒤에 알린다. 결제 실패처럼 바로 알아야 하는 것만 <code>role=&quot;alert&quot;</code>(
            <code>assertive</code>)를 쓴다. assertive는 읽던 것을 끊으므로 남발하면 사용자가 아무것도 끝까지 듣지 못한다.
          </p>
          <CodeBlock title="a11y/form-feedback/_components/signup-form-demo.tsx" highlightLines={[2]}>{`
{/* 영역은 처음부터 DOM에 두고, 알릴 때 글자만 바꾼다 */}
<div role="status">{status}</div>
`}</CodeBlock>
          <p>
            라이브 영역은 <strong>이미 있던 영역 안의 글자가 바뀔 때</strong> 읽힌다. 알릴 때 영역째로 새로 붙이면 스크린
            리더가 영역을 아직 감시하지 않아 놓치는 경우가 많다. 토스의{" "}
            <a href="https://toss.tech/article/38743" className={link}>
              「귀로 듣는 챗봇의 탄생」
            </a>
            도 같은 두 가지를 나눠 썼다. 사용자가 답해야 하는 새 선택지에는 포커스를 옮기고, 상담원이 입력 중이라는
            상태는 <code>aria-live=&quot;polite&quot;</code>로 알렸다.
          </p>
        </SubSection>

        <SignupFormDemo variant="fixed" />
        <p>
          빈 채로 누르면 포커스가 이메일 칸으로 옮겨 가며 &quot;이메일, 편집창, 잘못된 값, 필수, 오류: 이메일 형식이
          아닙니다…&quot;가 읽힌다. 올바르게 채워 누르면 포커스는 버튼에 그대로 있고 &quot;가입 신청을 저장했습니다&quot;가
          알림으로 읽힌다.
        </p>
      </Section>

      <Section label="성과" title="화면의 변화가 스크린 리더에서도 들린다">
        <OutcomeTable
          columns={["placeholder와 빨간 테두리", "label·aria-invalid·role=status"]}
          rows={[
            {
              action: "이메일 칸에 포커스를 둔다",
              results: ["이름이 없거나 placeholder에 기댄다. 입력하면 화면에서도 사라진다", "“이메일, 편집창, 필수”로 읽힌다"],
            },
            {
              action: "빈 채로 가입하기를 누른다",
              results: [
                "테두리만 빨개진다. 포커스는 버튼에 남고 아무것도 읽히지 않는다",
                "첫 오류 칸으로 포커스가 옮겨 가고 “잘못된 값”과 오류 문구가 함께 읽힌다",
              ],
            },
            {
              action: "올바르게 채워 저장한다",
              results: ["“저장했습니다”가 떴다 사라지지만 읽히지 않는다", "포커스를 옮기지 않고 상태 알림으로 읽힌다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              오른쪽 기록은 포커스 이동과 라이브 영역의 글자 변화를 데모가 직접 문장으로 바꾼 것이다. 라이브 영역을 언제,
              얼마나 끊고 읽는지는 VoiceOver, NVDA, TalkBack, 센스리더마다 다르므로 실제 스크린 리더로 확인한다.
            </li>
            <li>
              입력할 때마다 검사해 오류를 바로 띄우는 실시간 검사는 다루지 않았다. 글자 하나마다 오류를 읽어 주면 오히려
              방해가 되므로 칸을 벗어날 때(<code>blur</code>)나 제출할 때 알리는 것이 보통이다.
            </li>
            <li>
              오류가 여러 개인 긴 폼은 폼 위에 오류 요약 목록을 두고 각 칸으로 가는 링크를 다는 방식이 더 낫다. 이 데모는 두
              칸이라 첫 오류 칸으로 옮기는 것으로 충분했다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y/aria-widget" className={link}>
          ← 12.4 ARIA 위젯과 roving tabindex
        </Link>
        <Link href="/topics/a11y/color" className={link}>
          12.6 색 대비와 색에 기대지 않는 표시 →
        </Link>
      </PostFooter>
    </article>
  );
}
