"use client";

import { useState } from "react";
import { Term } from "@/components/term";
import { FILES, countMetrics, edgeStatus, featureImporters, type FileNode, type Structure } from "./manifest";
import { METRIC } from "./metrics";

type Mode = "modify" | "delete" | null;

const TITLE: Record<Structure, string> = {
  bad: "타입 기준 폴더",
  good: "Feature-Sliced Design",
};

const button =
  "rounded border px-2 py-1 text-xs hover:bg-neutral-100 dark:hover:bg-neutral-900";
const buttonOff = "border-neutral-300 dark:border-neutral-700";
const buttonOn = "border-foreground bg-foreground text-background hover:bg-foreground";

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
      <dt className="text-xs text-neutral-500">
        <Term description={description}>{label}</Term>
      </dt>
      <dd data-stat={id} className={`font-mono tabular-nums ${danger ? "text-rose-600 dark:text-rose-400" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

/** 폴더 트리를 나란히 그리고, 기능 수정·삭제 시 건드리는 파일과 import 규칙 위반을 보여 준다 */
export function FsdViewer({ structures }: { structures: Structure[] }) {
  const [mode, setMode] = useState<Mode>(null);
  const [showImports, setShowImports] = useState(false);

  const toggleMode = (next: Exclude<Mode, null>) => setMode((current) => (current === next ? null : next));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          data-action="fsd-modify"
          onClick={() => toggleMode("modify")}
          className={`${button} ${mode === "modify" ? buttonOn : buttonOff}`}
        >
          장바구니 담기 수정
        </button>
        <button
          type="button"
          data-action="fsd-delete"
          onClick={() => toggleMode("delete")}
          className={`${button} ${mode === "delete" ? buttonOn : buttonOff}`}
        >
          장바구니 담기 삭제
        </button>
        <button
          type="button"
          data-action="fsd-imports"
          onClick={() => setShowImports((current) => !current)}
          className={`${button} ${showImports ? buttonOn : buttonOff}`}
        >
          import 화살표 보기
        </button>
      </div>

      <div className={`grid gap-3 ${structures.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {structures.map((structure) => {
          const counts = countMetrics(structure);
          const importers = new Set(featureImporters(structure).map((file) => file.path));
          const tree = buildTree(FILES[structure]);
          const showCount = (active: boolean, value: number) => (active ? `${value}개` : "-");
          return (
            <div key={structure} className="space-y-3 rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
              <p className="font-mono text-xs text-neutral-500">{TITLE[structure]}</p>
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
      <p className="text-[11px] text-neutral-400">
        노란 칸 = 기능(add-to-cart) 파일 · 파란 칸 = 삭제 시 함께 고쳐야 하는 바깥 파일 · 초록 화살표 = 허용 · 분홍 화살표 = 규칙 위반
      </p>
    </div>
  );
}
