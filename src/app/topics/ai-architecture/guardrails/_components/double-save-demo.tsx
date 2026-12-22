"use client";

import { useState } from "react";
import { DEMO_TONE, DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { guardRemoved, original, type CreateEditor } from "./store-editor";

const VERSIONS: { id: string; name: string; createEditor: CreateEditor }[] = [
  { id: "before", name: "처음 만든 화면", createEditor: original },
  { id: "after", name: "유효성 검사를 추가한 화면", createEditor: guardRemoved },
];

/** 응답이 오기 전에 저장을 두 번 부르고, 서버로 나간 요청 수를 센다 */
async function saveTwice(createEditor: CreateEditor) {
  let requests = 0;
  const editor = createEditor("10:00-22:00", async () => {
    requests += 1;
    await new Promise((resolve) => setTimeout(resolve, 300));
  });
  await Promise.all([editor.save(), editor.save()]);
  return requests;
}

export function DoubleSaveDemo() {
  const [counts, setCounts] = useState<number[] | null>(null);
  const [saving, setSaving] = useState(false);

  const run = async () => {
    setSaving(true);
    setCounts(await Promise.all(VERSIONS.map((version) => saveTwice(version.createEditor))));
    setSaving(false);
  };

  return (
    <LiveDemo
      title="겉모습이 같은 영업시간 수정 화면"
      task="두 화면에서 저장을 빠르게 두 번 누른 것처럼 실행하고, 서버로 나간 요청 수를 비교하세요."
    >
      <DemoButton variant="primary" onClick={run} disabled={saving} data-action="save-twice">
        저장 두 번 누르기
      </DemoButton>
      <div className="grid gap-3 sm:grid-cols-2">
        {VERSIONS.map((version, index) => {
          const count = counts?.[index];
          return (
            <div key={version.id} className={`rounded-md border p-3 text-sm ${DEMO_TONE.neutral.card}`}>
              <p className="font-semibold">{version.name}</p>
              <dl className="mt-3 flex justify-between border-b border-neutral-200 pb-2 dark:border-neutral-800">
                <dt className="text-neutral-500">영업시간</dt>
                <dd className="font-mono">10:00-22:00</dd>
              </dl>
              <p className="mt-2 flex h-6 items-center justify-between">
                <span className="text-neutral-500">서버로 나간 요청</span>
                <span
                  data-stat={`saves-${version.id}`}
                  className={`rounded px-1.5 text-xs leading-6 font-semibold ${DEMO_TONE[count === undefined ? "neutral" : count === 1 ? "good" : "bad"].pill}`}
                >
                  {count === undefined ? "실행 전" : `${count}번`}
                </span>
              </p>
            </div>
          );
        })}
      </div>
      <DemoResult className="min-h-28 sm:min-h-20">
        {counts
          ? `처음 만든 화면은 요청을 ${counts[0]}번 보냈고, 유효성 검사를 추가한 화면은 ${counts[1]}번 보냈습니다. 화면만 봐서는 이 차이를 알 수 없습니다.`
          : "“저장 두 번 누르기”를 누르면 두 화면이 보낸 요청 수가 나옵니다."}
      </DemoResult>
    </LiveDemo>
  );
}
