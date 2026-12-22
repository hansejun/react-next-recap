import { expect, type TestCase } from "../../../frontend-testing/_components/mini-test";

// 매장 영업시간을 저장하는 함수. 화면 없이 저장 동작만 담아 테스트가 바로 부를 수 있다.

export interface StoreEditor {
  hours: string;
  save: () => Promise<{ status: "saved" | "failed" | "ignored" | "invalid" }>;
}

type SendRequest = (hours: string) => Promise<void>;
export type CreateEditor = (hours: string, sendRequest: SendRequest) => StoreEditor;

const isValid = (hours: string) => /^\d{2}:\d{2}-\d{2}:\d{2}$/.test(hours);

/** 처음 만든 코드. 응답을 기다리는 동안 다시 저장하면 무시한다 */
export const original: CreateEditor = (hours, sendRequest) => {
  let pending = false;
  return {
    hours,
    async save() {
      if (pending) return { status: "ignored" };
      pending = true;
      try {
        await sendRequest(this.hours);
        return { status: "saved" };
      } catch {
        return { status: "failed" };
      } finally {
        pending = false;
      }
    },
  };
};

/** 유효성 검사를 추가하면서 중복 요청 방지 조건을 지운 코드 */
export const guardRemoved: CreateEditor = (hours, sendRequest) => ({
  hours,
  async save() {
    if (!isValid(this.hours)) return { status: "invalid" };
    try {
      await sendRequest(this.hours);
      return { status: "saved" };
    } catch {
      return { status: "failed" };
    }
  },
});

/** 유효성 검사를 추가하고 중복 요청 방지 조건도 남긴 코드 */
export const guardKept: CreateEditor = (hours, sendRequest) => {
  const editor = original(hours, sendRequest);
  return {
    hours,
    async save() {
      if (!isValid(this.hours)) return { status: "invalid" };
      editor.hours = this.hours;
      return editor.save();
    },
  };
};

/** 처음 기능을 만들 때 말로 설명한 요구사항을 옮긴 테스트. 유효성 검사를 추가할 때는 고치지 않는다 */
export const TESTS: TestCase<CreateEditor>[] = [
  {
    name: "응답이 오기 전에 다시 저장해도 요청은 한 번만 나간다",
    run: async (createEditor) => {
      let requestCount = 0;
      let respond = () => {};
      // 요청이 몇 번 나가든 같은 응답을 기다리게 한다. 요청마다 따로 만들면 먼저 보낸 요청이 끝나지 않는다
      const response = new Promise<void>((resolve) => (respond = resolve));
      const editor = createEditor("10:00-22:00", () => {
        requestCount += 1;
        return response;
      });
      const first = editor.save();
      const second = editor.save();
      respond();
      await Promise.all([first, second]);
      expect(requestCount).toBe(1);
    },
  },
  {
    name: "응답이 온 뒤에는 다시 저장할 수 있다",
    run: async (createEditor) => {
      let requestCount = 0;
      const editor = createEditor("10:00-22:00", async () => void (requestCount += 1));
      await editor.save();
      await editor.save();
      expect(requestCount).toBe(2);
    },
  },
  {
    name: "저장에 실패해도 입력값이 남는다",
    run: async (createEditor) => {
      const editor = createEditor("10:00-22:00", () => Promise.reject(new Error("HTTP 500")));
      const result = await editor.save();
      expect(result.status).toBe("failed");
      expect(editor.hours).toBe("10:00-22:00");
    },
  },
];
