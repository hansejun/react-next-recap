import Link from "next/link";
import { Callout, CodeBlock, PostHeader, Section, SubSection } from "@/components/post";
import { KnowledgeFlowDiagram } from "./_components/knowledge-flow-diagram";
import { ProductCardDemo } from "./_components/product-card-demo";

const link = "underline underline-offset-4";
const thead = "border-b border-neutral-300 text-xs text-neutral-500 dark:border-neutral-700";
const tbody = "divide-y divide-neutral-200 dark:divide-neutral-800";

const SHIFTS: { company: string; before: string; after: string }[] = [
  { company: "올리브영", before: "매장에 들어올 수 있는 손님 수에 한계가 있었습니다", after: "온라인에서는 세일 때 몰리는 트래픽을 처리해야 했습니다" },
  { company: "토스", before: "중복을 없애려고 상품 카드를 공통 컴포넌트로 묶었습니다", after: "작은 변경에도 모든 사용처를 확인해야 했습니다" },
  { company: "네이버", before: "전시 화면에서는 개발자끼리 쓰는 말로 충분했습니다", after: "물류로 옮기자 용어부터 새로 배워야 했습니다" },
];

const AI_CHANGES: { easier: string; harder: string; response: string }[] = [
  { easier: "가설을 코드로 확인하는 시간이 줄었습니다", harder: "코드가 쌓이는 속도도 빨라졌습니다", response: "PR을 작게 나누고, 린트 규칙과 AI 리뷰를 거친 뒤 사람이 승인합니다" },
  { easier: "3D나 시각화처럼 품이 많이 들던 작업을 시도하기 쉽습니다", harder: "취약점 대응으로 라이브러리 버전을 올리는 일이 늘었습니다", response: "늘어난 업무로 받아들이고 적응하는 중이라고 했습니다" },
  { easier: "누구나 필요한 도구를 직접 만듭니다", harder: "비슷한 도구가 여러 개 생기고 하나로 모이지 않습니다", response: "뚜렷한 해결책은 나오지 않았습니다" },
];

const GROWTH: { company: string; role: string; practice: string }[] = [
  { company: "네이버", role: "문제를 정의하고 프로덕션 수준까지 해결하는 사람", practice: "새 기술을 먼저 써 보고 팀과 나눕니다" },
  { company: "올리브영", role: "협업을 이끌고 큰 흐름을 보는 사람", practice: "팀에 맞는 기술을 골라 동료에게 권합니다" },
  { company: "토스", role: "설계 방향을 정하고 AI의 답을 판단하는 사람", practice: "맡은 일만 하지 않고 프로젝트를 직접 정의합니다" },
];

export default function ExpandingScopePage() {
  return (
    <article className="space-y-12">
      <PostHeader
        eyebrow="프론트엔드 엔지니어링 · 서비스와 역할이 넓어질 때의 프론트엔드"
        title="서비스와 역할이 넓어질 때의 프론트엔드: 공통 코드, 낯선 도메인, AI"
        summary="서비스가 커지면 중복을 줄이려고 만든 공통 코드가 변경을 어렵게 하고, 새 도메인에서는 용어부터 막힙니다. AI를 쓰면 코드는 빨리 늘지만 무엇을 남길지 고르는 일이 어려워집니다. 올리브영·네이버·토스 개발자가 패널 토론에서 나눈 경험을 정리하고, 공통 상품 카드 사례는 데모로 재현했습니다."
      />

      <Section title="왜 필요한가">
        <p>
          세 회사는 출발점이 다릅니다. 올리브영은 매장에서 온라인으로, 네이버와 토스는 온라인에서 커머스와 오프라인 연결로
          넓혀 왔습니다. 그런데 패널은 모두 잘 통하던 방식이 어느 순간 통하지 않는 경험을 했습니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">회사</th>
                <th className="py-2 pr-4 font-medium">전에는</th>
                <th className="py-2 font-medium">넓어진 뒤에는</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {SHIFTS.map((row) => (
                <tr key={row.company}>
                  <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.company}</td>
                  <td className="py-3 pr-4 align-top">{row.before}</td>
                  <td className="py-3 align-top">{row.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="공통 컴포넌트가 변경을 어렵게 만든다">
        <SubSection title="토스의 상품 카드 사례">
          <p>
            토스는 코드 중복을 공통 라이브러리로, 디자인 불일치를 디자인 시스템으로 해결해 왔습니다. 하지만 공통화가 기술 부채가
            되기도 했습니다. 커머스의 상품 카드는 여러 화면이 함께 쓰는데, 화면마다 요구사항이 계속 늘었습니다. 그래서 작은 변경에도
            모든 사용처를 확인해야 했습니다.
          </p>
          <p>
            아래 데모는 이 상황을 단순하게 재현했습니다. 요청한 화면은 장보기 하나입니다. 그런데 상품 API는 도착 시간을 모든 화면에
            내려줍니다.
          </p>
          <ProductCardDemo />
        </SubSection>
        <SubSection title="표현을 작게 나누고 화면에서 조합한다">
          <p>
            토스 패널은 UI 표현과 비즈니스 로직을 분리하고, 작은 컴포넌트를 조합하는 구조로 바꾸고 있다고 했습니다. 아래는 그 방향을
            옮겨 본 예입니다. <code>Card</code>, <code>Name</code>, <code>Price</code>, <code>Arrival</code>은 받은 값을 그리기만 합니다. <code>Product</code>는 상품 이름, 가격, 도착 시간을 담은 타입입니다. 무엇을 보여 줄지는 각 화면이 정합니다.
          </p>
          <CodeBlock title="사용 예: 화면마다 필요한 것만 조합">{`
// 장보기 화면: 도착 시간을 보여 준다
function GroceryCard({ product }: { product: Product }) {
  return (
    <Card>
      <Name>{product.name}</Name>
      <Price value={product.price} />
      <Arrival>{product.arrival}</Arrival>
    </Card>
  );
}

// 주문 내역 화면: 이미 받은 상품이므로 도착 시간이 없다
function OrderCard({ product }: { product: Product }) {
  return (
    <Card>
      <Name>{product.name}</Name>
      <Price value={product.price} />
    </Card>
  );
}
`}</CodeBlock>
          <p>
            공통 카드에 <code>showArrival</code> 같은 prop을 더해도 다른 화면은 바뀌지 않습니다. 다만 요구사항마다 prop이 늘고, 그
            조합이 맞는지 다시 모든 화면에서 확인해야 합니다. 조합하는 구조에도 대가가 있습니다. 모든 카드에 같은 변경이 필요하면
            화면마다 고쳐야 합니다. 조합하는 방법은{" "}
            <Link href="/topics/patterns/compound-components" className={link}>
              컴파운드 컴포넌트
            </Link>
            에서 더 다룹니다.
          </p>
        </SubSection>
        <SubSection title="버전을 올리는 비용도 공통 코드의 일부이다">
          <p>
            네이버 패널은 여러 화면이 쓰는 공통 모듈을 관리하던 동료의 어려움을 전했습니다. 화면마다 쓰는 버전이 달랐고, 새 버전을
            적용해 달라고 해도 제때 바뀌지 않았습니다. 토스의 플랫폼 팀은 이 비용을 도구로 줄였습니다. 라이브러리 버전을 올릴 때
            개발자가 바뀐 점을 직접 찾는 대신, 다음 버전으로 옮겨 주는 도구를 실행하게 했습니다.
          </p>
        </SubSection>
      </Section>

      <Section title="낯선 도메인은 확인된 지식부터 쌓는다">
        <SubSection title="비즈니스를 먼저 보고 데이터로 확인한다">
          <p>
            올리브영 패널은 물류를 맡으면서 현장이 어떻게 돌아가는지 먼저 파악했습니다. 물류센터에서 작업자를 인터뷰하고, 시험용
            버전을 보여 주며 의견을 받았습니다. 그다음 시스템에 저장된 데이터를 봤습니다. 데이터를 어떻게 저장하고 나누는지 알면
            현장의 일과 시스템을 연결할 수 있기 때문입니다.
          </p>
        </SubSection>
        <SubSection title="AI의 설명은 담당자가 확인한 뒤 문서에 남긴다">
          <p>
            AI에게 물으면 빨리 배울 수 있지만, 없는 내용을 지어내기도 합니다. 네이버 패널의 조직에는 도메인 지식이 맞는지 확인하는
            사람이 있습니다. 이전 작업자나 도메인 담당자가 맞다고 해야 SSOT(Single Source of Truth)에 넣습니다. SSOT는 팀이 기준으로
            삼는 하나의 원본입니다.
          </p>
          <p>
            토스는 노션과 슬랙에 흩어진 자료를 문서 관리 시스템 한곳에 모으고 AI를 연결했습니다. AI는 이 문서를 확인해 답하고, 문서에
            없는 내용이면 아는 사람이 채웁니다. 두 방식을 이으면 아래와 같은 순서가 됩니다.
          </p>
          <KnowledgeFlowDiagram />
          <p>
            문서에 무엇을 남기고 AI가 어떻게 찾게 할지는{" "}
            <Link href="/topics/ai-architecture/discoverable" className={link}>
              14.1
            </Link>
            에서 다룹니다.
          </p>
        </SubSection>
      </Section>

      <Section title="AI로 만들기는 쉬워졌고 고르기는 어려워졌다">
        <p>
          네이버 패널은 올해의 변화를 &quot;발산과 수렴&quot;으로 설명했습니다. 아이디어를 만들어 보는 일은 쉬워졌지만, 여러 결과 중
          무엇을 함께 쓸지 정하는 일은 어려워졌다는 뜻입니다. 주변에서는 &quot;1인 1 대시보드&quot;라는 말이 나올 만큼 각자 도구를
          만든다고 합니다. 아래는 세 패널이 말한 변화입니다.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className={thead}>
              <tr>
                <th className="py-2 pr-4 font-medium">쉬워진 일</th>
                <th className="py-2 pr-4 font-medium">어려워진 일</th>
                <th className="py-2 font-medium">대응</th>
              </tr>
            </thead>
            <tbody className={tbody}>
              {AI_CHANGES.map((row) => (
                <tr key={row.easier}>
                  <td className="w-1/3 py-3 pr-4 align-top">{row.easier}</td>
                  <td className="w-1/3 py-3 pr-4 align-top">{row.harder}</td>
                  <td className="py-3 align-top">{row.response}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          토스의 리뷰 순서는 구체적입니다. AI가 먼저 기초적인 부분을 리뷰하고, 사람이 승인해야 머지할 수 있습니다. 한 PR에 코드가 많으면
          사람이 읽기 어려우므로 PR을 작게 유지합니다. 린트와 AI 리뷰를 나누는 기준은{" "}
          <Link href="/topics/ai-architecture/guardrails" className={link}>
            14.2
          </Link>
          에서 다룹니다.
        </p>
      </Section>

      <Section title="개발자에게 남는 일">
        <SubSection title="문제를 정하고 결과를 책임진다">
          <p>
            &quot;AI가 해 주는데 왜 공부해야 하나&quot;라는 질문에 패널의 답은 비슷했습니다. AI의 답이 맞는지는 쓰는 사람이 판단하고
            책임도 집니다. 그래서 아는 것이 깊을수록 AI를 더 잘 쓸 수 있다고 했습니다.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className={thead}>
                <tr>
                  <th className="py-2 pr-4 font-medium">회사</th>
                  <th className="py-2 pr-4 font-medium">앞으로 필요한 개발자</th>
                  <th className="py-2 font-medium">요즘 하는 노력</th>
                </tr>
              </thead>
              <tbody className={tbody}>
                {GROWTH.map((row) => (
                  <tr key={row.company}>
                    <td className="py-3 pr-4 align-top font-medium whitespace-nowrap text-foreground">{row.company}</td>
                    <td className="py-3 pr-4 align-top">{row.role}</td>
                    <td className="py-3 align-top">{row.practice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SubSection>
        <SubSection title="직무의 경계가 흐려지는 것에는 의견이 갈렸다">
          <p>
            올리브영 패널은 어차피 경계가 흐려진다면 옆 직무의 역량을 먼저 익히는 편이 유리하다고 봤습니다. 네이버 패널은 사업팀이 AI로
            만든 도구를 직접 운영하는 사례를 들었습니다. 그리고 개발자가 기획·사업 담당자와 작은 그룹을 이뤄 문제를 함께 푸는 방법을
            제안했습니다. 토스 패널은 비개발자가 기여할 수는 있어도 대체하는 수준은 아니라고 했습니다. 같은 AI를 써도 개발자가 만든
            코드와 품질 차이가 크다는 이유입니다.
          </p>
        </SubSection>
        <SubSection title="넓히기 전에 깊은 영역을 하나 만든다">
          <p>
            프론트엔드도 벅찬데 백엔드와 인프라까지 배워야 하는지 묻는 질문이 있었습니다. 토스 패널은 깊은 영역을 하나 만들라고 했습니다. 얕고 넓게만 알면 그 분야를 모르는 사람이 AI를 쓰는 것과 차이가 작기 때문입니다. 네이버와 올리브영 패널은 서비스를 오래
            운영하면 결국 백엔드와 인프라를 만난다고 했습니다. 그때 AI의 도움을 받으며 천천히 넓혀도 된다는 의견입니다.
          </p>
        </SubSection>
      </Section>

      <Section title="주의할 점">
        <Callout title="개인의 경험이고 측정한 결과는 아니다">
          패널 토론에서 나온 의견이라 회사의 공식 입장이나 전체 조직의 방식으로 읽으면 안 됩니다. 효과를 보여 주는 수치도 나오지
          않았습니다.
        </Callout>
        <Callout title="공통화를 하지 말라는 뜻은 아니다">
          토스의 사례는 디자인 시스템을 없앤 이야기가 아닙니다. 표현만 맡는 작은 컴포넌트는 계속 함께 쓰고, 화면마다 달라지는 로직을 분리하는 방향입니다.
        </Callout>
        <Callout title="출처">
          올리브영이 연 온라인 행사의 패널 토론입니다. 올리브영, 네이버, 토스에서 일하는 개발자 세 명이 참여했습니다. 음성 녹음만 듣고
          정리해서 화면 자료는 확인하지 못했고, 패널의 이름은 적지 않았습니다. 상품 카드의 코드와 데모는 새로 만들었습니다.
        </Callout>
      </Section>
    </article>
  );
}
