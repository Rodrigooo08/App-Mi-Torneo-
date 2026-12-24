import { useEffect, useState } from 'react';
import { computeStandings, type Standing } from './core/standings';
import { getMatches } from './data/getMatches';
import { getTeams } from './data/getTeams';
import { StandingsTable } from './features/StandingsTable';

const CATEGORY_ID = 'm1';

export default function App() {
  const [standings, setStandings] = useState<Standing[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    Promise.all([getTeams(), getMatches()])
      .then(([teams, matches]) => {
        setStandings(
          computeStandings(
            teams.filter((team) => team.category_id === CATEGORY_ID),
            matches.filter((match) => match.category_id === CATEGORY_ID && match.phase === 'league'),
          ),
        );
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  if (status === 'loading') return <p className="p-4">Cargando…</p>;
  if (status === 'error') return <p className="p-4">No se pudo cargar la tabla.</p>;
  if (standings.length === 0) return <p className="p-4">Todavía no hay equipos.</p>;

  return (
    <main className="p-3">
      <h1 className="mb-3 text-2xl font-bold">Masculino A</h1>
      <StandingsTable standings={standings} />
    </main>
  );
}

// import { useEffect, useState } from 'react';
// import { getTeams, type Team } from './data/getTeams';

// export default function App() {
//   const [teams, setTeams] = useState<Team[]>([]);
//   const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

//   useEffect(() => {
//     getTeams()
//       .then((data) => {
//         setTeams(data);
//         setStatus('ready');
//       })
//       .catch(() => setStatus('error'));
//   }, []);

//   if (status === 'loading') return <p className="p-4">Cargando…</p>;
//   if (status === 'error') return <p className="p-4">No se pudieron cargar los equipos.</p>;
//   if (teams.length === 0) return <p className="p-4">Todavía no hay equipos.</p>;

//   return (
//     <main className="p-4">
//       <h1 className="mb-4 text-2xl font-bold">Equipos</h1>
//       <ul className="space-y-2">
//         {teams.map((team) => (
//           <li
//             key={team.id}
//             className="rounded-lg border border-l-8 p-3"
//             style={{ borderLeftColor: team.color }}
//           >
//             {team.name}
//           </li>
//         ))}
//       </ul>
//     </main>
//   );
// }