"use client";

import { useState } from "react";
import { DemoButton, DemoResult, LiveDemo } from "@/components/live-demo";
import { Term } from "@/components/term";
import { FILES, countMetrics, edgeStatus, featureImporters, type FileNode, type Structure } from "./manifest";
import { METRIC } from "./metrics";

type Mode = "modify" | "delete" | null;

const TITLE: Record<Structure, string> = {
  bad: "종류별 폴더",
  good: "Feature-Sliced Design",
};

interface TreeNode {
  name: string;
  children: Map<string, TreeNode>;
  file?: FileNode;
}

function buildTree(files: FileNode[]): TreeNode {
  const root: TreeNode = { name: "src", children: new Map() };
  for (const file of files) {
    let current = root;
    for (const part of file.path.split("/")) {
      if (!current.children.has(part)) current.children.set(part, { name: part, children: new Map() });
      current = current.children.get(part)!;
    }
    current.file = file;
  }
  return root;
}

function FileRow({
  structure,
  file,
  mode,
  showImports,
  importers,
}: {
  structure: Structure;
  file: FileNode;
  mode: Mode;
  showImports: boolean;
  importers: Set<string>;
}) {
  const isFeature = file.feature && mode !== null;
  const isImporter = mode === "delete" && importers.has(file.path);
  return (
    <div>
      <p
        data-file={`${structure}-${file.path}`}
        className={`rounded px-1.5 py-0.5 font-mono text-xs ${
          isFeature
            ? "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
            : isImporter
              ? "bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200"
              : "text-neutral-600 dark:text-neutral-400"
        }`}
      >
        {file.path.split("/").at(-1)}
        {file.publicApi && <span className="ml-1 text-emerald-600 dark:text-emerald-400">(공개 API)</span>}
      </p>
      {showImports &&
        file.imports.map((target) => {
          const status = edgeStatus(structure, file, target);
          const bad = status.reverse || status.deep;
          return (
            <p
              key={target}
              className={`ml-3 break-all font-mono text-[10px] ${
                bad ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              → {target}
              {status.reverse && " · 역방향"}
              {status.deep && " · 공개 API 우회"}
            </p>
          );
        })}
    </div>
  );
}

function Branch({
  node,
  depth,
  ...rest
}: {
  node: TreeNode;
  depth: number;
  structure: Structure;
  mode: Mode;
  showImports: boolean;
  importers: Set<string>;
}) {
  if (node.file) return <FileRow file={node.file} {...rest} />;
  return (
    <div>
      {depth > 0 && <p className="font-mono text-xs font-medium">{node.name}/</p>}
      <div className={depth > 0 ? "ml-3 space-y-0.5 border-l border-neutral-200 pl-2 dark:border-neutral-800" : "space-y-0.5"}>
        {[...node.children.values()].map((child) => (
          <Branch key={child.name} node={child} depth={depth + 1} {...rest} />
        ))}
      </div>
    </div>
  );
}

function Stat({ id, label, description, value, danger }: { id: string; label: string; description: string; value: string; danger?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-neutral-600 dark:text-neutral-400">
        <Term description={description}>{label}</Term>
      </dt>
      <dd data-stat={id} className={`font-mono text-base font-semibold tabular-nums ${danger ? "text-rose-600 dark:text-rose-400" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

type Action = "modify" | "delete" | "imports";

/** 지금 켜진 조작에 대한 결과를 구조마다 한 줄로 알린다. 조작 전에는 무엇을 하면 되는지 알린다. */
function FsdResult({ structures, action }: { structures: Structure[]; action: Action | null }) {
  return (
    <DemoResult className="min-h-[6.5rem]">
      {action === null ? (
        <p>
          위 버튼을 누르면 구조마다 몇 곳을 건드려야 하는지, 규칙을 어긴 import가 몇 개인지 여기에 한 줄씩 알려 줍니다.
        </p>
      ) : (
        <ul className="space-y-1">
          {structures.map((structure) => {
            const c = countMetrics(structure);
            return (
              <li key={structure}>
                <strong>{TITLE[structure]}</strong>:{" "}
                {action === "modify" && (
                  <>장바구니 담기를 고치려면 폴더 {c.touchedFolders}곳을 건드려야 합니다.</>
                )}
                {action === "delete" && (
                  <>장바구니 담기를 지우려면 {c.deleteLocations}곳을 찾아 지워야 합니다.</>
                )}
                {action === "imports" && (
                  <>
                    역방향 import {c.reverseImports}개, 공개 API를 우회한 import {c.deepImports}개입니다.
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </DemoResult>
  );
}

/** 폴더 트리를 나란히 그리고, 기능 수정·삭제 시 건드리는 파일과 import 규칙 위반을 보여 준다 */
export function FsdViewer({ structures }: { structures: Structure[] }) {
  const [mode, setMode] = useState<Mode>(null);
  const [showImports, setShowImports] = useState(false);
  const [last, setLast] = useState<Action | null>(null);

  const toggleMode = (next: Exclude<Mode, null>) => {
    setMode((current) => (current === next ? null : next));
    setLast(next);
  };

  // 마지막으로 누른 조작이 아직 켜져 있으면 그것을, 꺼졌으면 켜진 다른 조작을 보여 준다
  const on = (a: Action) => (a === "imports" ? showImports : mode === a);
  const action: Action | null = last && on(last) ? last : mode ?? (showImports ? "imports" : null);
  const pressed = (a: Action) => on(a);

  const compare = structures.length > 1;
  return (
    <LiveDemo
      title={compare ? "같은 앱을 두 구조로 비교" : "종류별 폴더에서 기능 하나 다루기"}
      task={
        <>
          <strong>장바구니 담기 수정</strong>을 눌러, 기능 하나를 고칠 때 건드려야 하는 파일이 어떻게 흩어져 있는지 보세요.
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <DemoButton
          variant={action === null ? "primary" : "outline"}
          data-action="fsd-modify"
          aria-pressed={pressed("modify")}
          onClick={() => toggleMode("modify")}
          className={pressed("modify") ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
        >
          장바구니 담기 수정
        </DemoButton>
        <DemoButton
          data-action="fsd-delete"
          aria-pressed={pressed("delete")}
          onClick={() => toggleMode("delete")}
          className={pressed("delete") ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
        >
          장바구니 담기 삭제
        </DemoButton>
        <DemoButton
          data-action="fsd-imports"
          aria-pressed={pressed("imports")}
          onClick={() => {
            setShowImports((current) => !current);
            setLast("imports");
          }}
          className={pressed("imports") ? "border-foreground bg-neutral-100 dark:bg-neutral-800" : ""}
        >
          import 화살표 보기
        </DemoButton>
      </div>

      <FsdResult structures={structures} action={action} />

      <div className={`grid gap-3 ${compare ? "lg:grid-cols-2" : ""}`}>
        {structures.map((structure) => {
          const counts = countMetrics(structure);
          const importers = new Set(featureImporters(structure).map((file) => file.path));
          const tree = buildTree(FILES[structure]);
          const showCount = (active: boolean, value: number) => (active ? `${value}개` : "-");
          return (
            <div key={structure} className="space-y-3 rounded-md border border-neutral-300 p-3 dark:border-neutral-700">
              <p className="text-sm font-semibold">{TITLE[structure]}</p>
              <Branch node={tree} depth={0} structure={structure} mode={mode} showImports={showImports} importers={importers} />
              <dl className="grid grid-cols-2 gap-2 border-t border-neutral-200 pt-2 dark:border-neutral-800">
                <Stat
                  id={`fsd-${structure}-touched`}
                  label="건드리는 폴더"
                  description={METRIC.touchedFolders.description}
                  value={showCount(mode === "modify", counts.touchedFolders)}
                />
                <Stat
                  id={`fsd-${structure}-delete`}
                  label="삭제 시 지울 위치"
                  description={METRIC.deleteLocations.description}
                  value={showCount(mode === "delete", counts.deleteLocations)}
                />
                <Stat
                  id={`fsd-${structure}-reverse`}
                  label="역방향 import"
                  description={METRIC.reverseImports.description}
                  value={showCount(showImports, counts.reverseImports)}
                  danger={showImports && counts.reverseImports > 0}
                />
                <Stat
                  id={`fsd-${structure}-deep`}
                  label="공개 API 우회"
                  description={METRIC.deepImports.description}
                  value={showCount(showImports, counts.deepImports)}
                  danger={showImports && counts.deepImports > 0}
                />
              </dl>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-neutral-600 dark:text-neutral-400">
        노란 박스는 기능(add-to-cart) 파일이고, 파란 박스는 삭제할 때 함께 고쳐야 하는 바깥 파일입니다. import 화살표는 초록이 허용, 분홍이 규칙
        위반입니다.
      </p>
    </LiveDemo>
  );
}
