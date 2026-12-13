import { ClientOnlyProduct } from "../_components/client-only";

// 일반적인 CSR: 서버는 빈 껍데기만 보내고, 화면은 전부 브라우저의 JS가 만든다.
export default function CsrPage() {
  return <ClientOnlyProduct />;
}
