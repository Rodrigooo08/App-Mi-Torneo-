import { BarChart3, CalendarDays, ListOrdered, Newspaper, ShieldCheck, Trophy, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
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
import { SPONSORS } from './data/sponsors';
import { AdSlot } from './features/AdSlot';
import { AppHeader } from './features/AppHeader';
import { CupsView } from './features/CupsView';
import { EmptyState } from './features/EmptyState';
import { FairPlayView } from './features/FairPlayView';
import { FixtureView } from './features/FixtureView';
import { InstallCard } from './features/InstallCard';
import { Message } from './features/Message';
import { NewsView } from './features/NewsView';
import { ScorersView } from './features/ScorersView';
import { Segments } from './features/Segments';
import { StandingsView } from './features/StandingsView';
import { Tab } from './features/Tab';
import { TournamentView } from './features/TournamentView';

type Data = {
  categories: Category[];
  teams: Team[];
  matches: FixtureMatch[];
  players: Player[] | null; // null when the sheet could not be read
  goals: Goal[] | null;
  cards: Card[] | null;
};

const SCREENS = [
  { id: 'standings', name: 'Posiciones', icon: ListOrdered },
  { id: 'scorers', name: 'Goleadores', icon: BarChart3 },
  { id: 'fixture', name: 'Fixture', icon: CalendarDays },
  { id: 'cups', name: 'Copas', icon: Trophy },
  { id: 'fair-play', name: 'Juego limpio', icon: ShieldCheck },
  { id: 'news', name: 'Noticias', icon: Newspaper },
] as const;

const NEWS_SECTIONS = [
  { id: 'news', name: 'Noticias' },
  { id: 'tournament', name: 'El torneo' },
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
  const [screen, setScreen] = useState<Screen>('Posiciones');
  const [direction, setDirection] = useState<'forward' | 'back' | null>(null); // null until the first change
  const [newsSection, setNewsSection] = useState<(typeof NEWS_SECTIONS)[number]['id']>('news');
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
  const screenIndex = SCREENS.findIndex((item) => item.id === screen);
  const screenName = SCREENS[screenIndex].name;

  const teamsById = new Map(teams.map((team) => [team.id, team]));

  const goTo = (next: Screen) => {
    if (next === screen) return;
    setDirection(SCREENS.findIndex((item) => item.id === next) > screenIndex ? 'forward' : 'back');
    setScreen(next);
  };

  const showFixture = () => goTo('fixture');
  const showNews = { label: 'Ver noticias', onClick: () => goTo('news') };

  const renderContent = () => {
    // The news come from the club's site, so they do not depend on the sheet.
    if (screen === 'news') {
      return (
        <>
          <Segments label="Sección" options={NEWS_SECTIONS} selected={newsSection} onSelect={setNewsSection} />
          {newsSection === 'news' ? <NewsView /> : <TournamentView />}
        </>
      );
    }
    if (failed && !data) {
      return <Message role="alert">No se pudieron cargar los datos. Revisá tu conexión y volvé a abrir la página.</Message>;
    }
    if (!data) return <Message role="status">Cargando…</Message>;
    if (screen === 'fixture') {
      return <FixtureView matches={matches} teams={teamsById} emptyAction={showNews} />;
    }
    if (screen === 'scorers') {
      if (!data.players || !data.goals) {
        return <Message role="alert">No se pudieron cargar los goleadores. Probá de nuevo en unos minutos.</Message>;
      }
      return (
        <ScorersView
          categoryName={categoryName}
          scorers={computeScorers(teams, data.players, data.goals)}
          firstDate={getDates(matches)[0] ?? null}
          onShowFixture={showFixture}
        />
      );
    }
    if (teams.length === 0) {
      return <EmptyState icon={Users} title="Todavía no hay equipos." action={showNews} />;
    }
    if (screen === 'cups') return <CupsView categoryName={categoryName} matches={matches} teams={teamsById} />;
    if (screen === 'fair-play') {
      return (
        <FairPlayView
          categoryName={categoryName}
          teams={teams}
          matches={matches}
          players={data.players ?? []}
          cards={data.cards}
          onShowFixture={showFixture}
        />
      );
    }
    const league = matches.filter((match) => match.phase === 'league');
    return <StandingsView categoryName={categoryName} groups={computeGroupStandings(teams, league)} />;
  };

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <AppHeader screenName={screenName} />

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-4 py-4">
        {screen !== 'news' && data && data.categories.length > 0 && (
          <div
            role="group"
            aria-label="Categoría"
            className="no-scrollbar -mx-4 -my-2 flex shrink-0 gap-2 overflow-x-auto px-4 py-2"
          >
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
        <div
          key={screen}
          data-direction={direction}
          className={`flex flex-col gap-4 ${direction ? 'motion-slide' : ''}`}
        >
          {renderContent()}
        </div>
        <AdSlot key={`ad-${screen}`} sponsor={SPONSORS[screenIndex % SPONSORS.length]} />
      </main>

      <nav
        aria-label="Pantallas"
        className="sticky bottom-0 z-20 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgb(0_0_0/0.06)]"
      >
        <div className="mx-auto flex max-w-xl p-1.5">
          {SCREENS.map(({ id, name, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-current={id === screen ? 'page' : undefined}
              onClick={() => goTo(id)}
              className={`flex min-h-13 flex-auto flex-col items-center justify-center gap-1 rounded-2xl text-[11px] whitespace-nowrap min-[360px]:min-w-11 min-[360px]:text-xs ${
                id === screen ? 'bg-brand font-semibold text-white' : 'font-medium text-soft'
              }`}
            >
              <Icon aria-hidden="true" className="size-5" />
              {name}
            </button>
          ))}
        </div>
      </nav>
      <InstallCard />
    </div>
  );
}
