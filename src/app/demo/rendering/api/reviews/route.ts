import { connection } from "next/server";
import { getReviews } from "../../_lib/data";

// CSR 데모가 브라우저에서 호출하는 API. 요청마다 새로 조회한다.
export async function GET() {
  await connection();
  return Response.json(await getReviews());
}
