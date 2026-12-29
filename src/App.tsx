import { useEffect, useState } from 'react';
import crest from './assets/crest.png';
import cupsIcon from './assets/icon-cups.svg';
import fairPlayIcon from './assets/icon-fair-play-menu.svg';
import fixtureIcon from './assets/icon-fixture.svg';
import newsIcon from './assets/icon-news.svg';
import scorersIcon from './assets/icon-scorers.svg';
import standingsIcon from './assets/icon-standings.svg';
import type { Card } from './core/fairPlay';
import { getDates, type FixtureMatch } from './core/fixture';
import type { Player } from './core/players';
import { computeScorers, type Goal } from './core/scorers';
import { computeGroupStandings, type Team } from './core/standings';
import { getCards } from './data/getCards';
import { getCategories, type Category } from './data/getCategories';
import { getGoals } from './data/getGoals';
import { getMatches } from './data/getMatches';
import { getPlayers } from './data/getPlayers';
import { getTeams } from './data/getTeams';
import { CupsView } from './features/CupsView';
import { FairPlayView } from './features/FairPlayView';
import { FixtureView } from './features/FixtureView';
import { InstallCard } from './features/InstallCard';
import { NewsView } from './features/NewsView';
import { ScorersView } from './features/ScorersView';
import { StandingsView } from './features/StandingsView';
import { Tab } from './features/Tab';

type Data = {
  categories: Category[];
  teams: Team[];
  matches: FixtureMatch[];
  players: Player[] | null; // null when the sheet could not be read
  goals: Goal[] | null;
  cards: Card[] | null;
};

const SCREENS = [
  { id: 'fixture', name: 'Fixture', icon: fixtureIcon },
  { id: 'standings', name: 'Posiciones', icon: standingsIcon },
  { id: 'cups', name: 'Copas', icon: cupsIcon },
  { id: 'scorers', name: 'Goleadores', icon: scorersIcon },
  { id: 'fair-play', name: 'Juego limpio', icon: fairPlayIcon },
  { id: 'news', name: 'Noticias', icon: newsIcon },
] as const;

const REFRESH_MS = 60_000;

type Screen = (typeof SCREENS)[number]['id'];

async function loadData(): Promise<Data> {
  // Without players, goals or cards the fixture and the standings still work.
  const [teams, matches, players, goals, cards] = await Promise.all([
    getTeams(),
    getMatches(),
    getPlayers().catch(() => null),
    getGoals().catch(() => null),
    getCards().catch(() => null),
  ]);
  return { teams, matches, players, goals, cards, categories: await getCategories(teams) };
}

export default function App() {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [screen, setScreen] = useState<Screen>('fixture');
  const [chosenCategory, setChosenCategory] = useState<string | null>(null);

  useEffect(() => {
    const refresh = () => {
      if (document.hidden) return;
      loadData()
        .then((loaded) => {
          // A tab that failed this time keeps what is already on screen.
          setData((shown) => ({
            ...loaded,
            players: loaded.players ?? shown?.players ?? null,
            goals: loaded.goals ?? shown?.goals ?? null,
            cards: loaded.cards ?? shown?.cards ?? null,
          }));
          setFailed(false);
        })
        .catch(() => setFailed(true));
    };
    refresh();
    // The installed app has no reload button, so it refreshes when reopened.
    document.addEventListener('visibilitychange', refresh);
    const timer = setInterval(refresh, REFRESH_MS); // live matches change while the app is open
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      clearInterval(timer);
    };
  }, []);

  const categoryId = chosenCategory ?? data?.categories[0]?.id;
  const teams = data?.teams.filter((team) => team.category_id === categoryId) ?? [];
  const matches = data?.matches.filter((match) => match.category_id === categoryId) ?? [];
  const categoryName = data?.categories.find((category) => category.id === categoryId)?.name ?? '';
  const screenName = SCREENS.find((item) => item.id === screen)!.name;

  const teamsById = new Map(teams.map((team) => [team.id, team]));

  const renderContent = () => {
    // The news come from the club's site, so they do not depend on the sheet.
    if (screen === 'news') return <NewsView />;
    if (failed && !data) return <p role="alert">No se pudieron cargar los datos. Revisá tu conexión y volvé a abrir la página.</p>;
    if (!data) return <p role="status">Cargando…</p>;
    if (screen === 'fixture') {
      return <FixtureView matches={matches} teams={teamsById} />;
    }
    if (screen === 'scorers') {
      if (!data.players || !data.goals) {
        return <p role="alert">No se pudieron cargar los goleadores. Probá de nuevo en unos minutos.</p>;
      }
      return (
        <ScorersView
          categoryName={categoryName}
          scorers={computeScorers(teams, data.players, data.goals)}
          firstDate={getDates(matches)[0] ?? null}
        />
      );
    }
    if (teams.length === 0) return <p>Todavía no hay equipos.</p>;
    if (screen === 'cups') return <CupsView categoryName={categoryName} matches={matches} teams={teamsById} />;
    if (screen === 'fair-play') {
      return (
        <FairPlayView
          categoryName={categoryName}
          teams={teams}
          matches={matches}
          players={data.players ?? []}
          cards={data.cards}
        />
      );
    }
    const league = matches.filter((match) => match.phase === 'league');
    return <StandingsView groups={computeGroupStandings(teams, league)} />;
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col">
      <header className="flex items-center gap-[9px] border-b border-line px-[18px] py-2">
        <img src={crest} alt="Escudo del Club Atlético Villa Jardín de Reyes" className="size-[33px]" />
        <div>
          <p className="text-xs leading-4 font-bold tracking-wider text-accent">COPA DE VERANO 2027</p>
          <h1 className="text-[21px] leading-7 font-bold">{screenName}</h1>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-3 px-4 py-3.5">
        {screen !== 'news' && data && data.categories.length > 0 && (
          <div role="group" aria-label="Categoría" className="flex shrink-0 gap-1.5 overflow-x-auto">
            {data.categories.map((category) => (
              <Tab
                key={category.id}
                selected={category.id === categoryId}
                onClick={() => setChosenCategory(category.id)}
              >
                {category.name}
              </Tab>
            ))}
          </div>
        )}
        {renderContent()}
      </main>

      <nav
        aria-label="Pantallas"
        className="sticky bottom-0 flex bg-bar p-[5px] pb-[max(5px,env(safe-area-inset-bottom))]"
      >
        {SCREENS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={item.id === screen ? 'page' : undefined}
            onClick={() => setScreen(item.id)}
            className={`flex min-h-12 flex-auto flex-col items-center justify-center gap-[3px] rounded-[9px] text-[11px] whitespace-nowrap min-[360px]:min-w-11 min-[360px]:text-xs ${
              item.id === screen ? 'bg-brand font-bold text-white' : 'font-medium text-soft'
            }`}
          >
            <span
              aria-hidden="true"
              className={`size-[18px] ${item.id === screen ? 'bg-accent' : 'bg-soft'}`}
              style={{ mask: `url("${item.icon}")` }}
            />
            {item.name}
          </button>
        ))}
      </nav>
      <InstallCard />
    </div>
  );
}
