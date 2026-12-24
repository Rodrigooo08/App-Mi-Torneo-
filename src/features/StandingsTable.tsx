import type { Standing } from '../core/standings';

export function StandingsTable({ standings }: { standings: Standing[] }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b text-center">
          <th>#</th>
          <th className="py-2 text-left">Equipo</th>
          <th>PJ</th>
          <th>G</th>
          <th>E</th>
          <th>P</th>
          <th>DG</th>
          <th>Pts</th>
        </tr>
      </thead>
      <tbody>
        {standings.map((row, index) => (
          <tr key={row.team.id} className={`border-b text-center ${index === 3 ? 'border-b-4' : ''}`}>
            <td>{index + 1}</td>
            <td className="py-2 text-left">
              <span className="border-l-4 pl-2" style={{ borderColor: row.team.color }}>
                {row.team.name}
              </span>
              <span className="block pl-3 text-xs opacity-70">{index < 4 ? 'Copa de Oro' : 'Copa de Plata'}</span>
            </td>
            <td>{row.played}</td>
            <td>{row.won}</td>
            <td>{row.drawn}</td>
            <td>{row.lost}</td>
            <td>{row.goalDifference}</td>
            <td className="font-bold">{row.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
