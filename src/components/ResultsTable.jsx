import StatusBadge from './StatusBadge'

export default function ResultsTable({ rows }) {
  if (!rows.length) return null

  return (
    <table className="results-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Domain</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) =>
          Object.entries(row.domains).map(([fqdn, status], i) => (
            <tr key={`${rowIndex}-${fqdn}`}>
              {i === 0 && (
                <td className="name-cell" rowSpan={Object.keys(row.domains).length}>
                  {row.name}
                </td>
              )}
              <td>{fqdn}</td>
              <td>
                <StatusBadge status={status} />
              </td>
            </tr>
          )),
        )}
      </tbody>
    </table>
  )
}
