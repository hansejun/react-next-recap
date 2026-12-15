const CSS_DELAY_MS = 600;

/**
 * 위젯 스타일시트 API (학습용). 600ms 늦게 CSS를 돌려준다.
 * 위젯이 자기 스타일 파일을 따로 가진 상황(서드파티 위젯, 나중에 불러오는 기능의 CSS)을 흉내 낸다.
 */
export async function GET() {
  await new Promise((resolve) => setTimeout(resolve, CSS_DELAY_MS));
  const css = `
.coupon-card { --styled: 1; display: flex; align-items: center; gap: 16px; padding: 16px 20px; border-radius: 12px; background: #292524; color: #fafaf9; }
.coupon-card__rate { font-size: 32px; font-weight: 800; line-height: 1; }
.coupon-card__body { display: flex; flex-direction: column; gap: 2px; font-size: 13px; }
.coupon-card__title { font-weight: 700; font-size: 15px; }
.coupon-card__hint { color: #a8a29e; font-size: 12px; }
.coupon-card__button { margin-left: auto; padding: 6px 12px; border: 0; border-radius: 9999px; background: #fafaf9; color: #292524; font-size: 12px; font-weight: 700; }
`;
  return new Response(css, { headers: { "Content-Type": "text/css", "Cache-Control": "public, max-age=3600" } });
}
