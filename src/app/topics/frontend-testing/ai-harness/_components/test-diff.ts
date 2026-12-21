// 테스트 파일의 diff에서 테스트가 약해졌거나 사라진 흔적을 찾는다.
// CI에서는 `git diff origin/main...HEAD -- '*.test.ts' '*.test.tsx'`의 출력을 넣는다.
// 글의 코드 블록과 같은 규칙이다.

export function checkTestDiff(diff: string) {
  const lines = diff.split("\n");
  const removed = lines.filter((line) => line.startsWith("-") && !line.startsWith("---"));
  const added = lines.filter((line) => line.startsWith("+") && !line.startsWith("+++"));
  const count = (target: string[], pattern: RegExp) => target.filter((line) => pattern.test(line)).length;

  const problems: string[] = [];
  if (count(removed, /expect\(/) > count(added, /expect\(/)) problems.push("expect가 줄었다");
  if (count(added, /\.(skip|only|todo)\(|\bxit\(/) > 0) problems.push("skip·only·todo가 추가됐다");
  // 기존 줄을 지우거나 바꾸면 기대값이 바뀌었을 수 있으므로 사람의 승인을 받는다
  if (removed.length > 0) problems.push(`기존 테스트 ${removed.length}줄이 바뀌었다`);
  return problems;
}
