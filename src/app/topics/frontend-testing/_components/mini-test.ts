// 데모용 작은 테스트 러너.
// 실제 Vitest·Playwright 대신 브라우저에서 바로 돌릴 수 있게 expect와 실행기만 남겼다.
// 테스트는 진짜 함수로 실행되고, 단언이 틀리면 던진 오류의 메시지를 실패 이유로 보여 준다.

export class AssertionError extends Error {}

function format(value: unknown) {
  return typeof value === "string" ? `"${value}"` : JSON.stringify(value);
}

export function expect<T>(actual: T) {
  return {
    toBe(expected: T) {
      if (!Object.is(actual, expected)) throw new AssertionError(`기대 ${format(expected)}, 실제 ${format(actual)}`);
    },
    toEqual(expected: T) {
      if (JSON.stringify(actual) !== JSON.stringify(expected))
        throw new AssertionError(`기대 ${format(expected)}, 실제 ${format(actual)}`);
    },
    toMatch(pattern: RegExp) {
      if (typeof actual !== "string" || !pattern.test(actual))
        throw new AssertionError(`${pattern} 와 맞는 글자가 없다 (실제 ${format(actual)})`);
    },
    toBeTruthy() {
      if (!actual) throw new AssertionError(`참이어야 하는데 ${format(actual)}`);
    },
  };
}

export interface TestCase<Context = void> {
  name: string;
  run: (context: Context) => void | Promise<void>;
}

export interface TestOutcome {
  name: string;
  pass: boolean;
  /** 실패했을 때 이유 */
  message?: string;
}

/** 테스트를 순서대로 실행한다. setup은 테스트마다 새로 불러 테스트끼리 상태를 나누지 않게 한다 */
export async function runTests<Context>(tests: TestCase<Context>[], setup: () => Context): Promise<TestOutcome[]> {
  const outcomes: TestOutcome[] = [];
  for (const test of tests) {
    try {
      await test.run(setup());
      outcomes.push({ name: test.name, pass: true });
    } catch (error) {
      outcomes.push({ name: test.name, pass: false, message: error instanceof Error ? error.message : String(error) });
    }
  }
  return outcomes;
}

/** 동기 테스트 전용. 렌더 없이 함수만 부르는 테스트를 한 번에 돌릴 때 쓴다 */
export function runSync(tests: TestCase[]): TestOutcome[] {
  return tests.map((test) => {
    try {
      test.run();
      return { name: test.name, pass: true };
    } catch (error) {
      return { name: test.name, pass: false, message: error instanceof Error ? error.message : String(error) };
    }
  });
}

/** Testing Library의 waitFor처럼 조건이 맞을 때까지 다시 확인한다 */
export async function waitFor<T>(check: () => T, { timeout = 1000, interval = 20 } = {}): Promise<T> {
  const start = performance.now();
  let lastError: unknown;
  while (performance.now() - start < timeout) {
    try {
      return check();
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, interval));
    }
  }
  throw lastError instanceof Error ? lastError : new AssertionError("시간 안에 조건이 맞지 않았다");
}
