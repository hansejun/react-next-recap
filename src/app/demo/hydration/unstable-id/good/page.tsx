import { Suspense } from "react";
import { connection } from "next/server";
import { GoodField, GoodIcon } from "../_components/good-widgets";
import { IdAudit } from "../_components/id-audit";

// 요청마다 서버에서 렌더되도록 한다. 모듈 카운터가 요청을 거치며 계속 커지는 상황을 만든다.
async function FormContent() {
  await connection();
  return (
    // 스트리밍으로 도착한 내용 자체를 측정 영역으로 둔다 (fallback이 교체되는 것은 버림이 아니다)
    <div data-probe="form" className="space-y-3">
      <div className="flex gap-2">
        <GoodIcon from="#6366f1" to="#ec4899" />
        <GoodIcon from="#10b981" to="#f59e0b" />
      </div>
      <GoodField label="이름" hint="실명을 입력하세요" />
      <GoodField label="이메일" hint="로그인에 사용합니다" />
      <GoodField label="비밀번호" hint="8자 이상" />
      <IdAudit />
    </div>
  );
}

export default function UnstableIdGoodPage() {
  return (
    <div className="space-y-3">
      <div data-probe="article">
        <p className="text-xs text-neutral-500">가입 폼 (id가 필요한 라벨·aria·SVG 참조)</p>
      </div>
      <div>
        <Suspense fallback={<p className="text-xs text-neutral-400">불러오는 중</p>}>
          <FormContent />
        </Suspense>
      </div>
    </div>
  );
}
