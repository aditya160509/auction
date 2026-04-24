import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import playersData from './data/players.json';
import initialTeamsData from './data/teams.json';

const BASE_PRICE = 1500000;
const STORAGE_KEY = 'auction_master_v7';

gsap.registerPlugin(ScrollTrigger);

type View = 'landing' | 'auction' | 'teams' | 'board';

interface Player {
  id?: string;
  initials: string;
  name: string;
  role: string;
  team?: string;
  basePrice: number;
  points: number;
  price?: number;
}

interface Team {
  id: string;
  name: string;
  budget: number;
  points: number;
  players: Player[];
}

interface SoldRecord {
  player: Player;
  teamId: string;
  teamName: string;
  price: number;
  stamp: number;
}

interface ReleaseEvent {
  teamName: string;
  playerName: string;
}

const RELEASE_EVENTS: ReleaseEvent[] = [
  { teamName: 'OMEGIAN ‘ Darsh', playerName: 'Zakary Foulkes' },
  { teamName: 'Royal CHAMPIONS Bengaluru', playerName: 'Kartik Sharma' },
  { teamName: 'Royal CHAMPIONS Bengaluru', playerName: 'Kamindu Mendis' },
  { teamName: 'Royal CHAMPIONS Bengaluru', playerName: 'Prashant Veer' },
  { teamName: 'Royal CHAMPIONS Bengaluru', playerName: 'Auqib Nabi Dar' },
  { teamName: 'Royal CHAMPIONS Bengaluru', playerName: 'Nicholas Pooran' },
  { teamName: 'Royal CHAMPIONS Bengaluru', playerName: 'Vipraj Nigam' },
  { teamName: 'Mumbai Malkans', playerName: 'Jasprit Bumrah' },
  { teamName: 'Regal Competitors Blossom', playerName: 'Jitesh Sharma' },
  { teamName: 'Premiumest team', playerName: 'Manish Pandey' },
];

const roleWeight: Record<string, number> = {
  Wicketkeeper: 1,
  WK: 1,
  Batsman: 2,
  BAT: 2,
  'All-Rounder': 3,
  AR: 3,
  Bowler: 4,
  BOWL: 4,
};

const formatCurrency = (amount: number = 0) => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(0)} L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(0)} K`;
  return `₹${amount}`;
};

const normalizePlayer = (player: Partial<Player>): Player => {
  const name = player.name?.trim() || 'Unknown Player';
  return {
    id: player.id,
    name,
    initials:
      player.initials?.toUpperCase() ||
      name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
    role: player.role || 'Batsman',
    team: player.team,
    basePrice: BASE_PRICE,
    points: Number(player.points || 0),
    price: player.price,
  };
};

const normalizeTeamPlayer = (player: Partial<Player>): Player => ({
  ...normalizePlayer(player),
  basePrice: BASE_PRICE,
  price: Number(player.price || BASE_PRICE),
});

const initializeAuctionPool = () =>
  [...playersData]
    .map((entry) => normalizePlayer(entry as Partial<Player>))
    .sort(() => Math.random() - 0.5);

const initializeTeams = (): Team[] =>
  (initialTeamsData as Team[]).map((team) => ({
    ...team,
    budget: Math.round(team.budget || 0),
    points: Number(team.points || 0),
    players: (team.players || []).map((player) => normalizeTeamPlayer(player)),
  }));

const sortPlayersByRoleAndName = (players: Player[]) =>
  [...players].sort((a, b) => {
    const first = roleWeight[a.role] || 99;
    const second = roleWeight[b.role] || 99;
    if (first !== second) return first - second;
    return a.name.localeCompare(b.name);
  });

const applyReleaseAdjustments = (
  teams: Team[],
  players: Player[],
  history: SoldRecord[],
  currentPlayer: Player | null,
) => {
  const nextTeams = teams.map((team) => ({ ...team, players: [...team.players] }));
  const nextPlayers = [...players];

  const soldNames = new Set(history.map((entry) => entry.player.name));
  const queuedNames = new Set(nextPlayers.map((entry) => entry.name));
  const liveName = currentPlayer?.name;

  for (const release of RELEASE_EVENTS) {
    const team = nextTeams.find((entry) => entry.name === release.teamName);
    if (!team) continue;

    const index = team.players.findIndex((player) => player.name === release.playerName);
    if (index < 0) continue;

    const released = team.players[index];
    team.players.splice(index, 1);
    team.budget = Math.round(team.budget + Math.round((released.price || 0) / 2));
    team.points = Math.round(team.points - released.points);

    if (!soldNames.has(released.name) && !queuedNames.has(released.name) && liveName !== released.name) {
      nextPlayers.unshift({
        ...normalizePlayer(released),
        team: released.team || release.teamName,
        basePrice: BASE_PRICE,
        price: undefined,
      });
      queuedNames.add(released.name);
    }
  }

  return { teams: nextTeams, players: nextPlayers };
};

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<View>('landing');

  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [history, setHistory] = useState<SoldRecord[]>([]);

  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [currentBid, setCurrentBid] = useState(BASE_PRICE);
  const [bidInput, setBidInput] = useState('');
  const [showTeamPicker, setShowTeamPicker] = useState(false);
  const [registryQuery, setRegistryQuery] = useState('');
  const [dataReady, setDataReady] = useState(false);

  const landingRef = useRef<HTMLElement | null>(null);

  const sortedTeams = useMemo(() => [...teams].sort((a, b) => b.points - a.points), [teams]);

  const soldSet = useMemo(() => new Set(history.map((entry) => entry.player.name)), [history]);

  const registry = useMemo(() => {
    const queuedSet = new Set(players.map((player) => player.name));
    const liveName = currentPlayer?.name;

    return [...playersData]
      .map((entry) => normalizePlayer(entry as Partial<Player>))
      .sort((a, b) => {
        const teamSort = (a.team || '').localeCompare(b.team || '');
        if (teamSort !== 0) return teamSort;
        const roleSort = (roleWeight[a.role] || 99) - (roleWeight[b.role] || 99);
        if (roleSort !== 0) return roleSort;
        return a.name.localeCompare(b.name);
      })
      .map((entry) => {
        let state: 'LIVE' | 'QUEUED' | 'SOLD' = 'QUEUED';
        if (soldSet.has(entry.name)) state = 'SOLD';
        if (liveName === entry.name) state = 'LIVE';
        if (!queuedSet.has(entry.name) && state === 'QUEUED' && liveName !== entry.name) state = 'SOLD';
        return { ...entry, state };
      });
  }, [players, soldSet, currentPlayer]);

  const filteredRegistry = useMemo(() => {
    const search = registryQuery.trim().toLowerCase();
    if (!search) return registry;
    return registry.filter((entry) => `${entry.name} ${entry.role} ${entry.team || ''}`.toLowerCase().includes(search));
  }, [registry, registryQuery]);

  const queuePreview = useMemo(() => players.slice(0, 12), [players]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      try {
        const parsed = JSON.parse(saved);

        const normalizedHistory = (parsed.history || []).map((entry: SoldRecord) => ({
          ...entry,
          player: normalizeTeamPlayer(entry.player),
        }));
        const normalizedCurrent = parsed.currentPlayer ? normalizePlayer(parsed.currentPlayer) : null;
        const normalizedPlayers = (parsed.players || []).map((entry: Partial<Player>) => normalizePlayer(entry));
        const normalizedTeams = (parsed.teams || []).map((entry: Team) => ({
          ...entry,
          budget: Math.round(entry.budget),
          players: (entry.players || []).map((player) => normalizeTeamPlayer(player)),
        }));

        const adjusted = applyReleaseAdjustments(normalizedTeams, normalizedPlayers, normalizedHistory, normalizedCurrent);

        setPlayers(adjusted.players);
        setTeams(adjusted.teams);
        setHistory(normalizedHistory);
        setCurrentPlayer(normalizedCurrent);
        setCurrentBid(Number(parsed.currentBid || BASE_PRICE));
      } catch {
        const pool = initializeAuctionPool();
        const teams = initializeTeams();
        const adjusted = applyReleaseAdjustments(teams, pool, [], null);
        setPlayers(adjusted.players);
        setTeams(adjusted.teams);
      }
    } else {
      const pool = initializeAuctionPool();
      const teams = initializeTeams();
      const adjusted = applyReleaseAdjustments(teams, pool, [], null);
      setPlayers(adjusted.players);
      setTeams(adjusted.teams);
    }

    setDataReady(true);
  }, []);

  useEffect(() => {
    if (!dataReady) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        players,
        teams,
        history,
        currentPlayer,
        currentBid,
      }),
    );
  }, [dataReady, players, teams, history, currentPlayer, currentBid]);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true });

    let frameId = 0;
    const frame = (time: number) => {
      lenis.raf(time);
      frameId = requestAnimationFrame(frame);
    };

    frameId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(frameId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (isLoading) return;

    gsap.fromTo(
      '.headline-reveal',
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'power3.out' },
    );
  }, [isLoading]);

  useEffect(() => {
    if (isLoading || view !== 'landing') return;

    const cards = gsap.utils.toArray<HTMLElement>('.lens-card');
    const ctx = gsap.context(() => {
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 80, opacity: 0.1, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 78%',
              end: 'top 42%',
              scrub: true,
            },
          },
        );
      });
    }, landingRef);

    return () => ctx.revert();
  }, [isLoading, view]);

  useEffect(() => {
    const timeout = window.setTimeout(() => setIsLoading(false), 1700);
    return () => window.clearTimeout(timeout);
  }, []);

  const openNextLot = () => {
    if (currentPlayer || players.length === 0) return;

    const [next, ...rest] = players;
    setPlayers(rest);
    setCurrentPlayer(next);
    setCurrentBid(BASE_PRICE);
    setBidInput(String(BASE_PRICE));
  };

  const passCurrentLot = () => {
    if (!currentPlayer) return;

    setPlayers((previous) => [...previous, currentPlayer]);
    setCurrentPlayer(null);
    setCurrentBid(BASE_PRICE);
    setBidInput('');
    setShowTeamPicker(false);
  };

  const raiseBid = (amount: number) => {
    if (!currentPlayer) return;

    const next = currentBid + amount;
    setCurrentBid(next);
    setBidInput(String(next));
  };

  const setManualBid = () => {
    if (!currentPlayer) return;

    const parsed = Number(bidInput);
    if (Number.isNaN(parsed)) return;

    const corrected = Math.max(BASE_PRICE, Math.round(parsed));
    setCurrentBid(corrected);
    setBidInput(String(corrected));
  };

  const sellToTeam = (teamId: string) => {
    if (!currentPlayer) return;

    const selectedTeam = teams.find((team) => team.id === teamId);
    if (!selectedTeam || selectedTeam.budget < currentBid) return;

    const soldPlayer: Player = {
      ...currentPlayer,
      basePrice: BASE_PRICE,
      price: currentBid,
    };

    setTeams((previous) =>
      previous.map((team) => {
        if (team.id !== teamId) return team;
        return {
          ...team,
          budget: Math.max(0, Math.round(team.budget - currentBid)),
          points: team.points + soldPlayer.points,
          players: [soldPlayer, ...team.players],
        };
      }),
    );

    setHistory((previous) => [
      {
        player: soldPlayer,
        teamId,
        teamName: selectedTeam.name,
        price: currentBid,
        stamp: Date.now(),
      },
      ...previous,
    ]);

    confetti({
      particleCount: 130,
      spread: 62,
      origin: { y: 0.62 },
      colors: ['#111111', '#f5f5f5', '#d4a017'],
    });

    setCurrentPlayer(null);
    setCurrentBid(BASE_PRICE);
    setBidInput('');
    setShowTeamPicker(false);
  };

  const resetAuction = () => {
    if (!window.confirm('Reset all auction data?')) return;

    localStorage.removeItem(STORAGE_KEY);
    setPlayers(initializeAuctionPool());
    setTeams(initializeTeams());
    setHistory([]);
    setCurrentPlayer(null);
    setCurrentBid(BASE_PRICE);
    setBidInput('');
    setShowTeamPicker(false);
    setView('landing');
  };

  const totalSold = history.length;
  const totalSpend = history.reduce((sum, entry) => sum + entry.price, 0);

  return (
    <div className="site-shell">
      <AnimatePresence>
        {isLoading && (
          <motion.div className="loader-screen" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.45 } }}>
            <div className="loader-inner">
              <p>AUCTION MASTER</p>
              <h2>Calibrating Board</h2>
              <div className="loader-track">
                <motion.div
                  className="loader-fill"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.45, ease: 'easeInOut' }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="sticky-nav">
        <div className="nav-core">
          {[
            { id: 'landing' as View, label: 'Arena' },
            { id: 'auction' as View, label: 'Live Auction' },
            { id: 'teams' as View, label: 'Squads' },
            { id: 'board' as View, label: 'Board' },
          ].map((entry) => (
            <button
              key={entry.id}
              className={`nav-item ${entry.id === view ? 'active' : ''}`}
              onClick={() => setView(entry.id)}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </header>

      <button className="reset-control" onClick={resetAuction}>
        Reset
      </button>

      <main className="main-wrap">
        <AnimatePresence mode="wait">
          {view === 'landing' && (
            <motion.section key="landing" className="landing-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <section ref={landingRef} className="home-hero">
                <video className="home-video" autoPlay muted loop playsInline>
                  <source src="/auction_highlights.mp4" type="video/mp4" />
                </video>
                <div className="home-overlay" />

                <div className="home-content">
                  <p className="home-label headline-reveal">Draft Night Platform</p>
                  <h1 className="headline-reveal">Auction Control Room</h1>
                  <p className="headline-reveal">
                    Base price is fixed at {formatCurrency(BASE_PRICE)}. Random queue, live bidding, and automatic team budget updates.
                  </p>
                  <div className="hero-actions headline-reveal">
                    <button onClick={() => setView('auction')}>Start Auction</button>
                    <button onClick={() => setView('teams')}>Review Teams</button>
                  </div>
                </div>
              </section>

              <section className="home-terminal">
                <header>
                  <p>Host Terminal</p>
                  <span>Session: Live Draft</span>
                </header>
                <div className="terminal-line-row">
                  <p>{'>'} Base lot price set to {formatCurrency(BASE_PRICE)}</p>
                  <p>{'>'} Queue randomized and ready</p>
                  <p>{'>'} Budget guard active across all teams</p>
                </div>
                <div className="home-strip">
                  <article>
                    <p>Teams</p>
                    <h3>{teams.length}</h3>
                  </article>
                  <article>
                    <p>Available Players</p>
                    <h3>{players.length + (currentPlayer ? 1 : 0)}</h3>
                  </article>
                  <article>
                    <p>Sold</p>
                    <h3>{totalSold}</h3>
                  </article>
                  <article>
                    <p>Total Spend</p>
                    <h3>{formatCurrency(totalSpend)}</h3>
                  </article>
                </div>
              </section>

              <section className="home-flow-grid">
                <article>
                  <p>01</p>
                  <h3>Open Lot</h3>
                  <span>Randomized lot appears with base fixed at {formatCurrency(BASE_PRICE)}.</span>
                </article>
                <article>
                  <p>02</p>
                  <h3>Run Bidding</h3>
                  <span>Incremental controls + manual bid set with budget guardrails.</span>
                </article>
                <article>
                  <p>03</p>
                  <h3>Sell & Update</h3>
                  <span>Team budget drops instantly and score table recalculates in real time.</span>
                </article>
              </section>

              <section className="home-lens-stack">
                <article className="lens-card">
                  <img src="/bg-hero.png" alt="Signature hero visual" loading="lazy" />
                  <div>
                    <p>Lens Pass 01</p>
                    <h3>Signature Moment</h3>
                  </div>
                </article>
                <article className="lens-card">
                  <img src="/bg-arena.png" alt="Auction rivalry visual" loading="lazy" />
                  <div>
                    <p>Lens Pass 02</p>
                    <h3>Auction Battle</h3>
                  </div>
                </article>
                <article className="lens-card">
                  <img src="/bg-squad.png" alt="Black hole identity visual" loading="lazy" />
                  <div>
                    <p>Lens Pass 03</p>
                    <h3>Squad Identity</h3>
                  </div>
                </article>
              </section>
            </motion.section>
          )}

          {view === 'auction' && (
            <motion.section
              key="auction"
              className="auction-view"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
            >
              <aside className="panel leaderboard-panel">
                <h3>Live Rank</h3>
                <div className="scroll-area rank-scroll">
                  {sortedTeams.map((team, index) => (
                    <article key={team.id}>
                      <div>
                        <span>#{index + 1}</span>
                        <h4>{team.name}</h4>
                      </div>
                      <strong>{team.points}</strong>
                    </article>
                  ))}
                </div>
              </aside>

              <section className="panel stage-panel">
                <div className="stage-header">
                  <p>Active Lot</p>
                  <h2>{currentPlayer ? currentPlayer.name : 'No Player On Stage'}</h2>
                  <span>{currentPlayer ? `${currentPlayer.role} • ${currentPlayer.team || 'Unknown'}` : 'Open next lot to begin bidding.'}</span>
                </div>

                {currentPlayer ? (
                  <>
                    <div className="stage-metrics">
                      <article>
                        <p>Base</p>
                        <h4>{formatCurrency(BASE_PRICE)}</h4>
                      </article>
                      <article className="focus">
                        <p>Current Bid</p>
                        <h4>{formatCurrency(currentBid)}</h4>
                      </article>
                      <article>
                        <p>Queue Left</p>
                        <h4>{players.length}</h4>
                      </article>
                    </div>

                    <div className="bid-grid">
                      {[100000, 200000, 500000, 1000000, 2500000].map((step) => (
                        <button key={step} onClick={() => raiseBid(step)}>
                          +{formatCurrency(step).replace('₹', '')}
                        </button>
                      ))}
                    </div>

                    <div className="manual-row">
                      <input
                        value={bidInput}
                        onChange={(event) => setBidInput(event.target.value.replace(/[^0-9]/g, ''))}
                        placeholder="Exact bid amount"
                        inputMode="numeric"
                      />
                      <button onClick={setManualBid}>Set</button>
                    </div>

                    <div className="action-row">
                      <button onClick={passCurrentLot}>Pass</button>
                      <button className="sell" onClick={() => setShowTeamPicker(true)}>
                        Sold
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="empty-state">
                    <p>Auction podium is ready for the next lot.</p>
                    <button onClick={openNextLot}>Open Next Lot</button>
                  </div>
                )}
              </section>

              <aside className="panel queue-panel">
                <div className="queue-head">
                  <h3>Queue</h3>
                  <button onClick={openNextLot}>Open Next Lot</button>
                </div>

                <div className="scroll-area queue-scroll">
                  {queuePreview.map((player) => (
                    <article key={player.id || player.name}>
                      <div>
                        <h4>{player.name}</h4>
                        <span>
                          {player.role} • {player.team}
                        </span>
                      </div>
                      <strong>{formatCurrency(BASE_PRICE)}</strong>
                    </article>
                  ))}
                </div>

                <h3 className="sold-heading">Latest Sold</h3>
                <div className="scroll-area sold-scroll">
                  {history.slice(0, 8).map((entry) => (
                    <article key={`${entry.player.name}-${entry.stamp}`}>
                      <div>
                        <h4>{entry.player.name}</h4>
                        <span>{entry.teamName}</span>
                      </div>
                      <strong>{formatCurrency(entry.price)}</strong>
                    </article>
                  ))}
                </div>
              </aside>
            </motion.section>
          )}

          {view === 'teams' && (
            <motion.section key="teams" className="teams-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <header>
                <h2>Squad Ledger</h2>
                <p>All teams, budgets, points, and players sorted by role.</p>
              </header>

              <div className="team-grid">
                {sortedTeams.map((team, index) => (
                  <article key={team.id} className="team-card">
                    <div className="card-top">
                      <div>
                        <span>Rank #{index + 1}</span>
                        <h3>{team.name}</h3>
                      </div>
                      <div className="budget-pill">{formatCurrency(team.budget)}</div>
                    </div>

                    <div className="meta-line">
                      <span>{team.points} points</span>
                      <span>{team.players.length} players</span>
                    </div>

                    <div className="scroll-area roster-scroll">
                      {sortPlayersByRoleAndName(team.players).map((player) => (
                        <article key={`${team.id}-${player.name}`}>
                          <div>
                            <span>{player.role}</span>
                            <h4>{player.name}</h4>
                          </div>
                          <strong>{formatCurrency(player.price || BASE_PRICE)}</strong>
                        </article>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </motion.section>
          )}

          {view === 'board' && (
            <motion.section key="board" className="board-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <header>
                <h2>Board Intelligence</h2>
                <p>Team ranking on the left, full player registry on the right.</p>
              </header>

              <div className="board-grid">
                <section className="panel board-rank">
                  <div className="scroll-area board-rank-scroll">
                    {sortedTeams.map((team, index) => {
                      const ratio = Math.max(8, Math.round((team.points / (sortedTeams[0]?.points || 1)) * 100));
                      return (
                        <article key={team.id}>
                          <div className="row-top">
                            <div>
                              <span>#{index + 1}</span>
                              <h4>{team.name}</h4>
                            </div>
                            <div className="row-metrics">
                              <strong>{team.points}</strong>
                              <span>{formatCurrency(team.budget)}</span>
                            </div>
                          </div>
                          <div className="bar-track">
                            <div className="bar-fill" style={{ width: `${ratio}%` }} />
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>

                <section className="panel board-registry">
                  <div className="registry-top">
                    <h3>Player Registry</h3>
                    <input
                      value={registryQuery}
                      onChange={(event) => setRegistryQuery(event.target.value)}
                      placeholder="Search player, role or team"
                    />
                  </div>

                  <div className="scroll-area registry-scroll">
                    {filteredRegistry.map((entry) => (
                      <article key={entry.id || entry.name}>
                        <div>
                          <h4>{entry.name}</h4>
                          <span>
                            {entry.team} • {entry.role}
                          </span>
                        </div>
                        <p className={`state state-${entry.state.toLowerCase()}`}>{entry.state}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {showTeamPicker && currentPlayer && (
          <motion.div className="modal-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button className="modal-backdrop" onClick={() => setShowTeamPicker(false)} aria-label="Close team selector" />

            <motion.section
              className="modal-card"
              initial={{ opacity: 0, scale: 0.98, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 30 }}
            >
              <header>
                <p>Confirm Sale</p>
                <h3>
                  {currentPlayer.name} for {formatCurrency(currentBid)}
                </h3>
                <button onClick={() => setShowTeamPicker(false)}>Close</button>
              </header>

              <div className="team-choice-grid">
                {teams.map((team) => {
                  const affordable = team.budget >= currentBid;
                  return (
                    <button
                      key={team.id}
                      className={`team-choice ${affordable ? '' : 'blocked'}`}
                      disabled={!affordable}
                      onClick={() => sellToTeam(team.id)}
                    >
                      <h4>{team.name}</h4>
                      <span>
                        {formatCurrency(team.budget)} to {formatCurrency(team.budget - currentBid)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
