// 댓글 트리의 전체 개수 세기 (학습용). 답글에 답글이 이어지면 트리는 아주 깊어질 수 있다.

export interface CommentNode {
  id: number;
  replies: CommentNode[];
}

/** 답글이 한 줄로 depth단계 이어진 트리 (가장 깊은 모양) */
export function buildThread(depth: number): CommentNode {
  let node: CommentNode = { id: depth, replies: [] };
  for (let id = depth - 1; id >= 1; id--) node = { id, replies: [node] };
  return node;
}

/* ---------------- 흔한 구현: 재귀 ---------------- */

/** 깊이만큼 함수 호출이 콜 스택에 쌓인다. 스택 한도를 넘으면 RangeError. */
export function countRecursive(node: CommentNode): number {
  let total = 1;
  for (const reply of node.replies) total += countRecursive(reply);
  return total;
}

/* ---------------- 트램펄린: 재귀 호출 대신 "이걸 계산해 줘"를 yield한다 ---------------- */

/**
 * 재귀와 모양은 같다. 다만 자식을 직접 호출하지 않고 yield로 넘기고, 결과를 yield의 반환값으로 받는다.
 * 호출은 아래 trampoline이 대신한다.
 */
export function* countStep(node: CommentNode): Generator<CommentNode, number, number> {
  let total = 1;
  for (const reply of node.replies) total += yield reply;
  return total;
}

/**
 * 트램펄린: 제너레이터들을 콜 스택 대신 배열(힙)에 쌓아 두고 반복문으로 하나씩 진행한다.
 * 콜 스택 깊이는 항상 일정하므로 트리가 아무리 깊어도 RangeError가 나지 않는다.
 */
export function trampoline<T, R>(input: T, step: (input: T) => Generator<T, R, R>): R {
  const stack: Generator<T, R, R>[] = [step(input)];
  let result: R | undefined;
  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    // 직전에 끝난 하위 계산의 결과를 yield 자리로 돌려준다
    const next = current.next(result as R);
    if (next.done) {
      // 이 단계가 끝났다: 결과를 들고 한 칸 위로
      stack.pop();
      result = next.value;
    } else {
      // 하위 계산 요청: 호출하는 대신 스택(배열)에 쌓는다
      stack.push(step(next.value));
      result = undefined;
    }
  }
  return result as R;
}

export const countTrampoline = (node: CommentNode) => trampoline(node, countStep);
