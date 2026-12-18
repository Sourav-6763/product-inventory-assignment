
export function Message({ loading, error, empty }) {
  if (loading) return <p className="state">Loading…</p>;
  if (error) return <p className="state error-text">{error}</p>;
  if (empty) return <p className="state">{empty}</p>;
  return null;
}

export function Badge({ value }) {
  return <span className={`badge ${value}`}>{value}</span>;
}

export function Table({ head, children }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
