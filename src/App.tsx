import { useEffect, useState } from 'react';
import { getTeams, type Team } from './data/getTeams';

export default function App() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    getTeams()
      .then((data) => {
        setTeams(data);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
  }, []);

  if (status === 'loading') return <p className="p-4">Cargando…</p>;
  if (status === 'error') return <p className="p-4">No se pudieron cargar los equipos.</p>;
  if (teams.length === 0) return <p className="p-4">Todavía no hay equipos.</p>;

  return (
    <main className="p-4">
      <h1 className="mb-4 text-2xl font-bold">Equipos</h1>
      <ul className="space-y-2">
        {teams.map((team) => (
          <li
            key={team.id}
            className="rounded-lg border border-l-8 p-3"
            style={{ borderLeftColor: team.color }}
          >
            {team.name}
          </li>
        ))}
      </ul>
    </main>
  );
}