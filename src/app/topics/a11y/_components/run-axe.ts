// 브라우저에서 axe-core를 돌려 한 영역의 접근성 위반을 찾는다. 12.7, 12.8 데모가 함께 쓴다.
// axe-core는 약 500KB라 데모를 실행할 때만 동적 import로 내려받는다.

export type AxeImpact = "minor" | "moderate" | "serious" | "critical";

export interface AxeFinding {
  /** 규칙 id (예: "button-name") */
  id: string;
  /** 무엇을 지켜야 하는지 한 줄 (axe의 help 문구, 영어) */
  help: string;
  helpUrl: string;
  impact: AxeImpact | null;
  /** 규칙에 붙은 WCAG 성공 기준 태그 (예: "wcag412") */
  wcag: string[];
  /** 걸린 요소의 HTML 조각 */
  nodes: string[];
}

export interface AxeSummary {
  /** 규칙을 어겼다고 확신한 항목 */
  violations: AxeFinding[];
  /** 판단을 내리지 못해 사람에게 넘긴 항목 */
  incomplete: AxeFinding[];
  /** 통과한 규칙 수 */
  passes: number;
}

function toFinding(result: import("axe-core").Result): AxeFinding {
  return {
    id: result.id,
    help: result.help,
    helpUrl: result.helpUrl,
    impact: (result.impact as AxeImpact | undefined) ?? null,
    wcag: result.tags.filter((tag) => /^wcag\d{3,}$/.test(tag)),
    nodes: result.nodes.map((node) => node.html),
  };
}

// axe.run은 동시에 두 번 돌 수 없다. 앞의 검사가 끝날 때까지 기다리게 줄을 세운다.
let queue: Promise<unknown> = Promise.resolve();

/** element 안만 검사한다. 페이지 전체 규칙(랜드마크, 페이지 제목 등)은 데모와 무관하므로 끈다. */
export function runAxe(element: Element): Promise<AxeSummary> {
  const task = queue.then(async () => {
    const { default: axe } = await import("axe-core");
    const results = await axe.run(element, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
      rules: {
        region: { enabled: false },
        "page-has-heading-one": { enabled: false },
        "landmark-one-main": { enabled: false },
      },
    });
    return {
      violations: results.violations.map(toFinding),
      incomplete: results.incomplete.map(toFinding),
      passes: results.passes.length,
    };
  });
  queue = task.catch(() => undefined);
  return task;
}
