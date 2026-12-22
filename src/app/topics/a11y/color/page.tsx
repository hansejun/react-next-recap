import Link from "next/link";
import { Callout, CodeBlock, OutcomeTable, PostFooter, PostHeader, Section, SubSection } from "@/components/post";
import { Term } from "@/components/term";
import { ContrastChecker } from "./_components/contrast-checker";
import { OrderStatusDemo } from "./_components/order-status-demo";

const link = "underline underline-offset-4";

export default function ColorPage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="웹 접근성 · 12.6"
        title="색 대비와 색에 기대지 않는 표시"
        summary="연한 회색 보조 글자와 초록·빨강 점으로만 나눈 상태는 디자인 시안에서는 깔끔해 보입니다. 하지만 저시력·색각이상 사용자나 햇빛 아래의 휴대폰에서는 글자와 상태를 읽을 수 없습니다. 명암비를 계산해 기준을 맞추고, 색과 함께 글자와 모양으로도 같은 정보를 전합니다."
      />

      <Section label="문제" title="회색 글자는 흐리고, 색 점은 구분되지 않는다">
        <SubSection title="상황: 색 점으로 상태를 보여 주는 주문 목록">
          <p>
            주문 목록의 날짜와 가격은 덜 중요하니 연한 회색(<code>#a3a3a3</code>)으로 낮췄습니다. 배송 상태는 자리를 아끼려고
            초록(완료)·빨강(실패)·주황(배송 중) 점 하나로 표시했습니다. 아래 데모에서 시뮬레이션을 켜고 배송에 실패한 주문을
            찾아보세요.
          </p>
          <OrderStatusDemo variant="color-only" />
        </SubSection>

        <SubSection title="무엇이 문제인가">
          <ul className="list-disc pl-5">
            <li>
              <strong>보조 글자가 배경에 묻힙니다.</strong> 흰 배경 위 <code>#a3a3a3</code>의 명암비는 약 2.5:1입니다. 본문
              글자에 필요한 4.5:1의 절반 남짓입니다.
            </li>
            <li>
              <strong>상태를 색으로만 구분합니다.</strong> 적록 색각이상이 있으면 초록과 빨강이 비슷한 갈색으로 보입니다. 점
              자체도 흰 배경과의 명암비가 2.2~3.8:1이라 저시력 사용자에게는 잘 보이지 않습니다.
            </li>
            <li>
              <strong>스크린 리더에는 상태 정보가 전달되지 않습니다.</strong> 점은 글자가 없는 <code>span</code>이라 스크린
              리더가 읽을 내용이 없습니다(
              <Link href="/topics/a11y/semantic" className={link}>
                12.1
              </Link>
              ).
            </li>
          </ul>
          <p>
            흔한 실수입니다. WebAIM이 상위 100만 개 사이트의 홈페이지를 자동 검사한{" "}
            <a href="https://webaim.org/projects/million/" className={link}>
              2026년 보고서
            </a>
            에서 가장 많이 검출된 문제는 낮은 명암비의 글자입니다. 83.9%의 홈페이지에서 나왔습니다.
          </p>
        </SubSection>
      </Section>

      <Section label="해결" title="명암비 기준을 맞추고, 색 말고도 글자와 모양으로 알린다">
        <SubSection title="1. 명암비를 계산한다">
          <p>
            WCAG는 글자와 배경의 밝기 차이를{" "}
            <Term description="두 색의 상대 휘도 중 밝은 쪽 L1과 어두운 쪽 L2로 (L1 + 0.05) / (L2 + 0.05)를 구한 값. 같은 색이면 1:1, 검정과 흰색이면 21:1입니다.">
              명암비
            </Term>
            로 잽니다. 먼저 색의 R·G·B 값을 빛의 세기로 되돌립니다. 그런 다음 사람 눈이 밝게 느끼는 정도(초록이 가장
            큽니다)를 곱해 더하면{" "}
            <Term description="색이 내는 빛의 세기를 0(검정)부터 1(흰색)까지로 나타낸 값. 사람 눈의 민감도에 맞춰 R·G·B에 서로 다른 가중치를 줍니다.">
              상대 휘도
            </Term>
            가 나옵니다. 아래는 이 계산을 옮긴 코드입니다.
          </p>
          <CodeBlock title="a11y/color/_components/contrast.ts">{`
/** 화면의 sRGB 값(0~1)을 빛의 세기에 비례하는 선형 값으로 되돌린다 */
function toLinear(channel: number) {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

/** 상대 휘도. parseHex는 "#rrggbb"를 0~1 범위의 [r, g, b]로 바꾼다 */
export function luminance(hex: string) {
  const [r, g, b] = parseHex(hex).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 1(같은 색)부터 21(검정과 흰색)까지 */
export function contrastRatio(foreground: string, background: string) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05); // [!code highlight]
}
`}</CodeBlock>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700">
                <tr>
                  <th className="py-2 pr-4 font-medium">대상</th>
                  <th className="py-2 pr-4 font-medium">AA 기준</th>
                  <th className="py-2 font-medium">WCAG 성공 기준</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                <tr>
                  <td className="py-3 pr-4">본문 글자</td>
                  <td className="py-3 pr-4 font-mono">4.5:1</td>
                  <td className="py-3">1.4.3 명암비(최소)</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">큰 글자 (24px 이상, 굵게 약 18.7px 이상)</td>
                  <td className="py-3 pr-4 font-mono">3:1</td>
                  <td className="py-3">1.4.3 명암비(최소)</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4">아이콘, 입력창 테두리, 포커스 표시</td>
                  <td className="py-3 pr-4 font-mono">3:1</td>
                  <td className="py-3">1.4.11 비텍스트 명암비</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            AA 기준은 위 표와 같습니다. 국내 기준인 한국형 웹 콘텐츠 접근성 지침(KWCAG 2.2)의 &quot;텍스트 콘텐츠의 명도
            대비&quot; 항목도 같은 4.5:1과 3:1을 씁니다. 아래 계산기에서 회색을 바꿔 보세요. <code>#737373</code>이 흰
            배경에서 4.5:1을 겨우 넘는 값입니다.
          </p>
          <ContrastChecker />
        </SubSection>

        <SubSection title="2. 색은 보조 수단으로만 쓴다">
          <p>
            WCAG 1.4.1 &quot;색의 사용&quot;은 색을 정보를 전하는 <em>유일한</em> 수단으로 쓰지 말라고 합니다. 색은 그대로
            두고, 같은 정보를 글자나 모양으로도 전합니다. 상태 점 대신 아이콘과 상태 이름을 쓰면 색을 구분하지 못해도 읽을
            수 있고, 스크린 리더도 글자를 읽습니다. 글자색은 흰 배경에서 4.5:1이 넘는 진한 색으로 바꿨습니다.
          </p>
          <CodeBlock title="a11y/color/_components/order-status-demo.tsx" highlightLines={[10, 11]}>{`
// 상태마다 색, 아이콘 모양, 이름을 함께 정한다 (text는 흰 배경에서 4.9~6.5:1)
const STATUS = {
  done: { label: "배송 완료", text: "#15803d", Icon: Check },
  failed: { label: "배송 실패", text: "#b91c1c", Icon: X },
  pending: { label: "배송 중", text: "#a16207", Icon: Clock },
};

// 고치기 전에는 색 점 하나였다: <span style={{ background: status.dot }} />
<span style={{ color: status.text }}>
  <status.Icon aria-hidden />
  {status.label}
</span>
`}</CodeBlock>
          <OrderStatusDemo variant="labeled" />
          <p>
            LINE은{" "}
            <a href="https://engineering.linecorp.com/ko/blog/tech-verse2022-web-a11y" className={link}>
              Tech-Verse 2022 웹 사이트
            </a>
            를 만들며 같은 문제를 같은 방식으로 풀었습니다. 색으로만 구분하던 세션 카테고리에 텍스트 label을 붙이고, 색은 WCAG
            AA 명암비에 맞췄습니다.
          </p>
        </SubSection>

        <Callout title="움직임도 같은 원리: prefers-reduced-motion">
          전정 기관 장애가 있으면 크게 움직이는 애니메이션에 어지러움을 느낍니다. 운영체제에서 &quot;동작 줄이기&quot;를 켠
          사용자는 CSS 미디어 쿼리 <code>prefers-reduced-motion: reduce</code>로 알 수 있습니다. Tailwind에서는{" "}
          <code>motion-safe:</code>를 쓰면 그 설정이 꺼져 있을 때만 애니메이션이 적용됩니다. 이 사이트의 데모 버튼도 색
          전환에 <code>motion-safe:transition-colors</code>를 썼습니다. LINE도 첫 화면 애니메이션을 5초 뒤에 멈추게 했습니다.
        </Callout>
      </Section>

      <Section label="성과" title="색을 구분하지 못해도, 화면이 흐려도 상태를 읽을 수 있다">
        <OutcomeTable
          columns={["색 점과 #a3a3a3", "아이콘·글자와 #525252"]}
          rows={[
            {
              action: "적록 색각 시뮬레이션으로 실패한 주문 찾기",
              results: ["초록과 빨강 점이 비슷한 갈색으로 보여 위치로 짐작해야 합니다", "“배송 실패” 글자와 ✕ 모양으로 바로 찾습니다"],
            },
            {
              action: "날짜·가격 글자의 명암비",
              results: ["약 2.5:1로 어떤 기준도 통과하지 못합니다", "약 7.8:1로 AAA(7:1)까지 통과합니다"],
            },
            {
              action: "상태 표시의 명암비",
              results: ["점 색이 2.2~3.8:1로 일부는 아이콘 기준 3:1에도 못 미칩니다", "글자색이 4.9~6.5:1로 본문 기준 4.5:1을 넘습니다"],
            },
            {
              action: "스크린 리더로 목록 듣기",
              results: ["상품명과 날짜만 읽고 상태는 읽지 않습니다", "“배송 실패”까지 함께 읽습니다"],
            },
          ]}
        />
        <Callout title="개선되지 않은 것">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              명암비 공식은 밝기 차이만 봅니다. 얇은 글꼴, 작은 글자, 글자 위 사진 배경처럼 공식이 반영하지 못하는 읽기
              어려움이 남습니다. 차기 기준 후보인 APCA는 글자 굵기와 크기까지 함께 따지지만 아직 WCAG 정식 기준이 아닙니다.
            </li>
            <li>
              시뮬레이션은 적록 색각 한 종류를 근사합니다. 색각이상의 종류와 정도는 다양하므로, 디자인 단계에서 여러
              시뮬레이터와 실제 사용자로 확인하세요.
            </li>
            <li>
              다크 모드는 색 조합이 따로 있으므로 명암비도 따로 계산해야 합니다. 이 데모는 비교를 위해 두 모드 모두 흰
              배경으로 고정했습니다.
            </li>
          </ul>
        </Callout>
      </Section>

      <PostFooter>
        <Link href="/topics/a11y/form-feedback" className={link}>
          ← 12.5 폼 오류와 동적 알림
        </Link>
        <Link href="/topics/a11y/testing" className={link}>
          12.7 접근성 테스트 자동화 →
        </Link>
      </PostFooter>
    </article>
  );
}
