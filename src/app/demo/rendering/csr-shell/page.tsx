import { ClientProduct } from "../_components/client-product";

// 보완한 CSR: 같은 클라이언트 컴포넌트를 서버에서 한 번 프리렌더한다.
// 데이터가 없는 초기 상태(헤더 + 스켈레톤)가 HTML에 담겨 JS보다 먼저 도착한다.
export default function CsrShellPage() {
  return <ClientProduct />;
}
