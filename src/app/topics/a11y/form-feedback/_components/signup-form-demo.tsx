"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { DemoButton, LiveDemo } from "@/components/live-demo";
import { announce, readAccessibilityTree } from "../../_components/accessibility-tree";
import { ToneResult, type Outcome } from "../../_components/tone-result";

// 같은 가입 폼을 두 가지로 만든다.
// broken: placeholder만 있고, 오류는 빨간 테두리와 떨어진 문구로만 보이며, 저장 표시는 평범한 div다.
// fixed: label, aria-invalid, aria-describedby를 쓰고, 실패하면 첫 오류 칸으로 포커스를 옮기며, 저장 알림은 role="status"다.
// 오른쪽 기록은 포커스가 간 요소와 라이브 영역의 변화를 스크린 리더가 읽었을 문장으로 보여 준다.

type Variant = "broken" | "fixed";
type Field = "email" | "password";
type Errors = Partial<Record<Field, string>>;

function validate(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) errors.email = "이메일 형식이 아닙니다. 예: name@example.com";
  if (values.password.length < 8) errors.password = "비밀번호는 8자 이상이어야 합니다.";
  return errors;
}

const IDLE: Outcome = {
  tone: "neutral",
  label: "해 볼 일",
  text: "아무것도 입력하지 않고 “가입하기”를 눌러 보세요. 그다음 올바르게 채워 다시 눌러 보세요.",
};

const RESULT: Record<Variant, { invalid: Outcome; saved: Outcome }> = {
  broken: {
    invalid: {
      tone: "bad",
      label: "문제",
      text: "빨간 테두리는 생겼지만 포커스는 버튼에 그대로이고, 스크린 리더는 아무것도 읽지 않았습니다.",
    },
    saved: { tone: "bad", label: "문제", text: "“저장됨” 표시가 떴다 사라졌지만 스크린 리더 기록에는 아무것도 없습니다." },
  },
  fixed: {
    invalid: {
      tone: "good",
      label: "통과",
      text: "포커스가 첫 오류 칸으로 옮겨 가고, 칸 이름과 “잘못된 값”, 오류 문구가 함께 읽혔습니다.",
    },
    saved: { tone: "good", label: "통과", text: "포커스를 옮기지 않고도 저장 알림이 상태 메시지로 읽혔습니다." },
  },
};

export function SignupFormDemo({ variant }: { variant: Variant }) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRefs = useRef<Record<Field, HTMLInputElement | null>>({ email: null, password: null });
  const [values, setValues] = useState<Record<Field, string>>({ email: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [outcome, setOutcome] = useState<Outcome>(IDLE);

  const push = (line: string) => setLog((prev) => [...prev, line].slice(-5));

  // 스크린 리더처럼 듣는다: 포커스가 간 요소를 읽고, 라이브 영역의 글자가 바뀌면 읽는다
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onFocusIn = (e: FocusEvent) => {
      const node = readAccessibilityTree(root).find((n) => n.element === e.target);
      if (node) push(`포커스 → “${announce(node)}”`);
    };
    const observer = new MutationObserver((mutations) => {
      const regions = new Set<Element>();
      for (const m of mutations) {
        const el = m.target instanceof Element ? m.target : m.target.parentElement;
        const region = el?.closest("[aria-live], [role=status], [role=alert]");
        if (region && region.getAttribute("aria-live") !== "off") regions.add(region);
      }
      for (const region of regions) {
        const text = region.textContent?.trim();
        const urgent = region.getAttribute("role") === "alert" || region.getAttribute("aria-live") === "assertive";
        if (text) push(`알림(${urgent ? "assertive" : "polite"}) → “${text}”`);
      }
    });
    root.addEventListener("focusin", onFocusIn);
    observer.observe(root, { subtree: true, childList: true, characterData: true });
    return () => {
      root.removeEventListener("focusin", onFocusIn);
      observer.disconnect();
    };
  }, []);

  // 저장 표시는 2초 뒤에 사라진다
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = validate(values);
    const firstError = (["email", "password"] as const).find((field) => next[field]);
    if (!firstError) {
      setErrors({});
      setStatus("가입 신청을 저장했습니다.");
      setOutcome(RESULT[variant].saved);
      return;
    }
    if (variant === "fixed") {
      // aria-invalid와 오류 문구가 DOM에 들어간 뒤에 포커스를 옮겨야, 옮겨 간 칸에서 오류가 함께 읽힌다
      flushSync(() => setErrors(next));
      inputRefs.current[firstError]?.focus();
    } else {
      setErrors(next);
    }
    setStatus("");
    setOutcome(RESULT[variant].invalid);
  };

  const reset = () => {
    setValues({ email: "", password: "" });
    setErrors({});
    setStatus("");
    setLog([]);
    setOutcome(IDLE);
  };

  const fields: { field: Field; label: string; type: string; placeholder: string }[] = [
    { field: "email", label: "이메일", type: "email", placeholder: "이메일" },
    { field: "password", label: "비밀번호", type: "password", placeholder: "비밀번호 (8자 이상)" },
  ];

  const inputBase =
    "h-9 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm dark:border-neutral-700 dark:bg-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground";

  return (
    <LiveDemo
      title={variant === "broken" ? "placeholder와 빨간 테두리로만 알리는 폼" : "label·aria-invalid·role=status를 쓴 폼"}
      task="빈 채로 가입하기를 눌러, 오른쪽 기록에 스크린 리더가 무엇을 읽었는지 확인하세요."
      action={
        <DemoButton variant="quiet" onClick={reset}>
          초기화
        </DemoButton>
      }
    >
      <div className="grid gap-4 md:grid-cols-2" ref={rootRef}>
        <form noValidate onSubmit={onSubmit} className="space-y-3">
          {fields.map(({ field, label, type, placeholder }) => {
            const error = errors[field];
            const errorId = `${id}-${field}-error`;
            return (
              <div key={field} className="space-y-1">
                {variant === "fixed" && (
                  <label htmlFor={`${id}-${field}`} className="block text-sm font-medium">
                    {label}
                  </label>
                )}
                <input
                  ref={(el) => {
                    inputRefs.current[field] = el;
                  }}
                  id={`${id}-${field}`}
                  type={type}
                  value={values[field]}
                  onChange={(e) => setValues((v) => ({ ...v, [field]: e.target.value }))}
                  {...(variant === "broken"
                    ? {
                        placeholder,
                        // 오류를 테두리 색으로만 표시한다
                        className: `${inputBase} ${error ? "border-rose-600 dark:border-rose-500" : ""}`,
                      }
                    : {
                        required: true,
                        "aria-invalid": error ? true : undefined,
                        "aria-describedby": error ? errorId : undefined,
                        // 오류 스타일을 aria-invalid 속성에서 바로 건다. 상태와 모양이 어긋날 수 없다
                        className: `${inputBase} aria-[invalid=true]:border-rose-600 dark:aria-[invalid=true]:border-rose-500`,
                      })}
                />
                <p
                  id={variant === "fixed" ? errorId : undefined}
                  className="min-h-5 text-xs text-rose-700 dark:text-rose-400"
                >
                  {error && (variant === "fixed" ? `오류: ${error}` : error)}
                </p>
              </div>
            );
          })}
          <div className="flex items-center gap-3">
            <DemoButton variant="primary" type="submit" data-action={`submit-${variant}`}>
              가입하기
            </DemoButton>
            {/* broken: 평범한 div. fixed: 처음부터 DOM에 있는 role="status" 영역에 글자만 넣는다 */}
            <div
              role={variant === "fixed" ? "status" : undefined}
              className="min-h-5 text-sm text-emerald-700 dark:text-emerald-400"
            >
              {status}
            </div>
          </div>
        </form>
        <div className="rounded-md border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900" data-ax-ignore>
          <p className="border-b border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-500 dark:border-neutral-800">
            스크린 리더가 읽었을 문장 (최근 5개)
          </p>
          <ol className="min-h-36 space-y-1 px-3 py-2 font-mono text-xs leading-5 text-neutral-700 dark:text-neutral-300">
            {log.length === 0 && <li className="text-neutral-500">아직 읽은 문장 없음</li>}
            {log.map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ol>
        </div>
      </div>
      <ToneResult outcome={outcome} />
    </LiveDemo>
  );
}
