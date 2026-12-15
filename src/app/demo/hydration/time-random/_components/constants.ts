// 고정된 시각(UTC). Date.now()가 아니라서 Suspense 없이도 빌드되지만, 어떻게 보여 줄지는 시간대·로케일에 달려 있다.
export const POSTED_ISO = "2026-06-15T18:00:00Z";

// 모든 방식이 같은 표시 옵션을 쓴다. 다른 것은 로케일·시간대를 누가 정하느냐뿐이다.
export const DATE_OPTIONS: Intl.DateTimeFormatOptions = { dateStyle: "medium", timeStyle: "short" };
