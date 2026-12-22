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
        title="폼 오류와 동적 알림: 스크린 리더가 오류와 저장 완료를 읽게 하기"
        summary="입력 오류를 빨간 테두리로만 표시하고 저장 완료를 2초 동안만 보여 주면, 스크린 리더는 둘 다 읽지 않습니다. 사용자는 가입하기를 눌러도 무슨 일이 일어났는지 모릅니다. label, aria-invalid, aria-describedby, 포커스 이동, 라이브 영역을 쓰면 스크린 리더가 오류와 저장 완료를 읽습니다."
      />

      <Section label="문제" title="가입하기를 눌러도 스크린 리더는 아무것도 읽지 않는다">
        <SubSection title="상황: 디자인 시안 그대로 만든 가입 폼">
          <p>
            이메일과 비밀번호를 입력하는 가입 폼입니다. 시안에는 입력 필드 위에 label이 없고, 필드 안의 회색 글자(
            <code>placeholder</code>)만 있습니다. 잘못 입력하면 필드 테두리가 빨개지고 아래에 빨간 오류 메시지가 나옵니다.
            저장에 성공하면 버튼 옆에 &quot;저장했습니다&quot;가 2초 동안 보입니다. 눈으로 보면 충분해 보입니다.
          </p>
          <p>
            아래 데모의 오른쪽 기록은 스크린 리더가 읽었을 문장입니다. 포커스가 간 요소를 읽은 문장과,{" "}
            <Term description="aria-live 속성이나 role=&quot;status&quot;·&quot;alert&quot;가 붙은 영역(live region). 이 안의 글자가 바뀌면 포커스가 다른 곳에 있어도 스크린 리더가 읽습니다.">
              라이브 영역
            </Term>
            의 글자가 바뀌어 읽은 문장이 쌓입니다. 라이브 영역은 글자가 바뀌면 포커스와 상관없이 스크린 리더가 읽는
            영역입니다.
          </p>
          <SignupFormDemo variant="broken" />
        </SubSection>

        <SubSection title="스크린 리더에 빠진 정보 네 가지">
          <ul className="list-disc pl-5">
            <li>
              <strong>입력 필드에 이름이 없습니다.</strong> 이름(accessible name)은 스크린 리더가 필드를 가리킬 때 읽는
              글자입니다. <code>placeholder</code>는 이름이 없을 때 마지막으로 쓰이는 값이라, 브라우저와 스크린 리더마다
              읽기도 하고 안 읽기도 합니다. 데모처럼 &quot;(이름 없음), 편집창&quot;으로 읽히기도 합니다. 글자를 입력하면
              화면에서도 사라집니다.
            </li>
            <li>
              <strong>오류를 색으로만 표시합니다.</strong> 빨간 테두리는 접근성 트리에 아무 정보도 남기지 않습니다. 오류
              메시지도 입력 필드와 연결되지 않은 글자일 뿐이라, 필드에 포커스가 가도 함께 읽히지 않습니다.
            </li>
            <li>
              <strong>제출에 실패해도 포커스가 버튼에 남습니다.</strong> 스크린 리더 사용자는 버튼을 누른 뒤 아무것도 듣지
              못합니다. 폼 위쪽으로 돌아가 필드를 하나씩 다시 확인해야 무엇이 틀렸는지 압니다.
            </li>
            <li>
              <strong>저장 완료 메시지를 읽지 않습니다.</strong> 포커스가 없는 곳에서 글자가 나타났다 사라지면, 그 글자가
              라이브 영역 안에 있지 않은 한 스크린 리더는 읽지 않습니다.
            </li>
          </ul>
          <p>
            흔한 문제입니다. WebAIM은 해마다 상위 100만 개 홈페이지를 검사하는{" "}
            <a href="https://webaim.org/projects/million/" className={link}>
              WebAIM Million
            </a>
            를 발표합니다. 여기서 label 없는 입력 필드는 낮은 명암비, 대체 텍스트 누락과 함께 늘 가장 많이 나오는 오류에
            듭니다.
          </p>
        </SubSection>

        <SubSection title="코드로 보기">
          <p>
            아래는 문제가 있는 폼의 마크업입니다. <code>error</code>는 그 필드의 오류 메시지(없으면 빈 값)이고,{" "}
            <code>status</code>는 저장에 성공했을 때 넣었다가 2초 뒤 비우는 알림 메시지입니다. 둘 다 컴포넌트의 state입니다.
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

      <Section label="해결" title="label과 ARIA 속성, 포커스 이동, 라이브 영역으로 알린다">
        <SubSection title="1. 입력 필드마다 보이는 label을 둔다">
          <p>
            <code>{"<label htmlFor>"}</code>는 입력 필드의 이름이 되고, label을 누르면 필드로 포커스가 갑니다. 글자를
            입력해도 사라지지 않으므로 눈으로 보는 사용자에게도 낫습니다. 시안에 label이 없다면 디자이너와 먼저
            이야기하세요. 화면에서 숨긴 label은 마지막 수단입니다.
          </p>
        </SubSection>

        <SubSection title="2. 오류 상태는 aria-invalid, 오류 메시지는 aria-describedby">
          <p>
            <code>aria-invalid=&quot;true&quot;</code>는 &quot;값이 잘못됐다&quot;는 상태를 접근성 트리에 남깁니다. 오류
            메시지에 <code>id</code>를 주고 입력 필드의 <code>aria-describedby</code>로 가리키면, 필드에 포커스가 갈 때 이름
            → 역할 → 상태 → 설명 순서로 함께 읽힙니다.
          </p>
          <p>
            빨간 테두리도 <code>aria-invalid</code>에 맞춰 그립니다. 오류용 클래스 이름을 따로 두지 않고{" "}
            <code>aria-invalid</code> 속성 선택자로 스타일을 정하는 방식입니다. FEConf 2025 발표 「중요하지만 긴급하지 않은
            일, 그럼에도 계획해야 하는 웹 접근성」(김무훈)에서 소개했습니다. 이렇게 하면 화면에 빨간 테두리가 보일 때는 항상
            스크린 리더도 &quot;잘못된 값&quot;을 읽습니다. Tailwind에는 <code>aria-invalid</code>용 기본 variant가 없어서{" "}
            <code>aria-[invalid=true]:</code>처럼 대괄호로 씁니다.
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
            <code>emailId</code>와 <code>errorId</code>는 <code>useId()</code>로 만든 고유 id입니다.{" "}
            <code>emailRef</code>는 다음 단계에서 포커스를 옮길 때 쓰는 입력 필드의 ref입니다. 오류 메시지 앞에는
            &quot;오류:&quot;를 붙였습니다. 색을 볼 수 없는 사용자도 이 글자가 오류라는 것을 알 수 있게 하기 위해서입니다.
          </p>
        </SubSection>

        <SubSection title="3. 제출에 실패하면 첫 번째 오류 필드로 포커스를 옮긴다">
          <p>
            포커스를 옮기면 스크린 리더는 옮겨 간 입력 필드를 바로 읽습니다. 사용자는 무엇이 틀렸는지 듣고 그 자리에서
            고칩니다. 이때 순서가 중요합니다. 오류 상태가 DOM에 들어가기 전에 포커스를 옮기면, &quot;잘못된 값&quot;과 오류
            메시지 없이 필드 이름만 읽힙니다. 그래서 <code>flushSync</code>로 오류를 먼저 DOM에 반영한 뒤 포커스를 옮깁니다.
          </p>
          <p>
            아래 코드의 <code>values</code>는 두 필드의 입력값입니다. <code>setErrors</code>와 <code>setStatus</code>는 앞
            블록의 <code>error</code>와 <code>status</code>를 담은 state의 setter입니다.
          </p>
          <CodeBlock title="a11y/form-feedback/_components/signup-form-demo.tsx">{`
const onSubmit = (e: FormEvent) => {
  e.preventDefault();
  // validate는 필드별 오류 메시지를 담은 객체를 돌려준다. 예: { email: "이메일 형식이 아닙니다." }
  const errors = validate(values);
  const firstError = (["email", "password"] as const).find((field) => errors[field]);
  if (!firstError) {
    setStatus("가입 신청을 저장했습니다.");
    return;
  }
  // aria-invalid와 오류 메시지를 먼저 DOM에 반영한다
  flushSync(() => setErrors(errors));
  // 그다음 옮겨야 오류가 함께 읽힌다
  inputRefs.current[firstError]?.focus(); // [!code highlight]
};
`}</CodeBlock>
          <p>
            <code>inputRefs.current</code>는 필드 이름(<code>email</code>, <code>password</code>)마다 입력 요소를 담아 둔
            객체입니다. 버튼을 비활성(<code>disabled</code>)으로 막아 두는 방식은 쓰지 않았습니다. 네이버 널리의{" "}
            <a href="https://nuli.navercorp.com/community/article/1133239" className={link}>
              「스크린 리더를 위한 올바른 상태 정보 적용하기」
            </a>
            도 같은 이유로 이 방식을 권하지 않습니다. 비활성 버튼은 왜 누를 수 없는지 알려 주지 못하므로, 누를 수 있게 둔 뒤
            알림과 포커스 이동으로 이유를 알리라고 합니다.
          </p>
        </SubSection>

        <SubSection title={'4. 포커스를 옮기지 않을 변화는 role="status"로 알린다'}>
          <p>
            저장 완료처럼 사용자가 하던 일을 끊을 필요가 없는 메시지는 포커스를 옮기지 않고 라이브 영역으로 알립니다.{" "}
            <code>role=&quot;status&quot;</code>는 <code>aria-live=&quot;polite&quot;</code>와 같아서, 스크린 리더가 지금 읽던
            문장을 다 읽은 뒤에 알립니다. 결제 실패처럼 바로 알아야 하는 것에만 <code>role=&quot;alert&quot;</code>(
            <code>assertive</code>)를 씁니다. assertive는 읽던 문장을 끊으므로, 많이 쓰면 사용자가 어떤 문장도 끝까지 듣지
            못합니다.
          </p>
          <CodeBlock title="a11y/form-feedback/_components/signup-form-demo.tsx" highlightLines={[2]}>{`
{/* 영역은 처음부터 DOM에 두고, 알릴 때 글자만 바꾼다 */}
<div role="status">{status}</div>
`}</CodeBlock>
          <p>
            라이브 영역은 <strong>이미 DOM에 있던 영역 안의 글자가 바뀔 때</strong> 읽힙니다. 알릴 때 영역을 통째로 새로
            추가하면, 스크린 리더가 그 영역을 아직 감시하지 않아 읽지 못하는 경우가 많습니다. 토스의{" "}
            <a href="https://toss.tech/article/38743" className={link}>
              「귀로 듣는 챗봇의 탄생」
            </a>
            도 두 방법을 나눠 썼습니다. 사용자가 답해야 하는 새 선택지에는 포커스를 옮겼습니다. 상담원이 입력 중이라는
            상태는 <code>aria-live=&quot;polite&quot;</code>로 알렸습니다.
          </p>
        </SubSection>

        <SignupFormDemo variant="fixed" />
        <p>
          빈 채로 누르면 포커스가 이메일 필드로 옮겨 가고 &quot;이메일, 편집창, 잘못된 값, 필수, 오류: 이메일 형식이
          아닙니다…&quot;가 읽힙니다. 올바르게 채워 누르면 포커스는 버튼에 그대로 있고, &quot;가입 신청을
          저장했습니다&quot;가 알림으로 읽힙니다.
        </p>
      </Section>

      <Section label="성과" title="스크린 리더가 오류와 저장 완료를 읽는다">
        <OutcomeTable
          columns={["placeholder와 빨간 테두리", "label·aria-invalid·role=status"]}
          rows={[
            {
              action: "이메일 필드에 포커스를 둔다",
              results: ["이름이 없거나 placeholder로 읽힙니다. 입력하면 placeholder는 화면에서도 사라집니다", "“이메일, 편집창, 필수”로 읽힙니다"],
            },
            {
              action: "빈 채로 가입하기를 누른다",
              results: [
                "테두리만 빨개집니다. 포커스는 버튼에 남고 아무것도 읽히지 않습니다",
                "첫 번째 오류 필드로 포커스가 옮겨 가고, “잘못된 값”과 오류 메시지가 함께 읽힙니다",
              ],
            },
            {
              action: "올바르게 채워 저장한다",
              results: ["“저장했습니다”가 보였다 사라지지만 읽히지 않습니다", "포커스는 그대로 두고 저장 완료 메시지가 읽힙니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              오른쪽 기록은 실제 스크린 리더의 출력이 아닙니다. 포커스 이동과 라이브 영역의 글자 변화를 데모가 문장으로
              바꿔 보여 줍니다. 라이브 영역을 언제 읽고 읽던 문장을 끊는지는 VoiceOver, NVDA, TalkBack, 센스리더마다 다릅니다.
              실제 스크린 리더로 확인하세요.
            </li>
            <li>
              입력할 때마다 오류를 바로 보여 주는 실시간 검사는 다루지 않았습니다. 글자 하나마다 오류를 읽으면 오히려
              방해가 됩니다. 그래서 보통은 필드를 벗어날 때(<code>blur</code>)나 제출할 때 알립니다.
            </li>
            <li>
              오류가 여러 개인 긴 폼에는 폼 위에 오류 요약 목록을 두고, 각 필드로 가는 링크를 다는 방식이 더 낫습니다. 이
              데모는 필드가 두 개라 첫 번째 오류 필드로 포커스를 옮기는 것으로 충분했습니다.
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
