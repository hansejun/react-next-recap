"use server";

import { updateTag } from "next/cache";

/** 온디맨드 재검증: 가격을 수정한 직후처럼, 시간을 기다리지 않고 캐시를 즉시 무효화한다 */
export async function revalidateProduct() {
  updateTag("rendering-demo-product");
}
