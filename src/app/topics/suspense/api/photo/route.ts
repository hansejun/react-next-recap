import type { NextRequest } from "next/server";

const PHOTO_DELAY_MS = 700;

const PHOTOS: Record<string, { from: string; to: string; label: string }> = {
  "1": { from: "#78716c", to: "#d6d3d1", label: "원두 선별" },
  "2": { from: "#57534e", to: "#a8a29e", label: "로스팅" },
  "3": { from: "#44403c", to: "#e7e5e4", label: "분쇄" },
  "4": { from: "#292524", to: "#a8a29e", label: "추출" },
};

/**
 * 사진 API (학습용). 700ms 늦게 SVG 이미지를 돌려준다. 네트워크가 느린 환경에서 큰 사진을 받는 상황을 흉내 낸다.
 * - ?id=1~4   사진 번호
 * - ?v=...    캐시를 피하기 위한 값 (데모를 처음부터 다시 할 때 바꾼다)
 */
export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") ?? "1";
  const photo = PHOTOS[id] ?? PHOTOS["1"];
  await new Promise((resolve) => setTimeout(resolve, PHOTO_DELAY_MS));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${photo.from}"/><stop offset="1" stop-color="${photo.to}"/></linearGradient></defs>
  <rect width="640" height="360" fill="url(#g)"/>
  <text x="320" y="196" font-family="sans-serif" font-size="44" font-weight="700" fill="#fff" text-anchor="middle">${id}. ${photo.label}</text>
</svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600" },
  });
}
