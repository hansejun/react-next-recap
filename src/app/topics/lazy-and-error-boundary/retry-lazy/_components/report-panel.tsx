// 버튼을 누른 뒤에 받는 코드. lazy는 default export를 컴포넌트로 쓴다.

const ROWS = [
  { room: "남산", count: 18 },
  { room: "한강", count: 11 },
];

export default function ReportPanel() {
  return (
    <div data-stat="report">
      <p className="mb-1 font-semibold">이번 달 예약 통계</p>
      <ul>
        {ROWS.map((row) => (
          <li key={row.room}>
            {row.room}: {row.count}건
          </li>
        ))}
      </ul>
    </div>
  );
}
