// Showreel demo: an in-memory stand-in for the Supabase client, covering only the calls Kickoff's pages make.
// Players, odds and bets are made up. State lives in sessionStorage so the draw carries over to the betting page.
(() => {
  const CODE = 'DEMO26', KEY = 'kickoff-demo-v1', TID = 't1', ME = 'a0000000-0000-4000-8000-000000000001';
  const pid = i => 'a0000000-0000-4000-8000-' + String(i).padStart(12, '0');
  const MATES = [['You', 1], ['Deco', 5], ['Nutmeg Nina', 3], ['Big Trev', 8], ['Sal', 10], ['The Gaffer', 6], ['Priya', 2], ['Row Z', 4]];
  // Rough strengths used only to generate believable-looking demo odds.
  const TOP = { ARG: 9, FRA: 9, ESP: 9, ENG: 8.6, BRA: 8.6, POR: 8.3, GER: 8, NED: 8, BEL: 7.3, CRO: 7, URU: 7, COL: 7, MAR: 7, USA: 6.5, MEX: 6.5, SUI: 6.5, JPN: 6.6, SEN: 6.6, NOR: 6.8, ECU: 6.4, AUT: 6.3, TUR: 6.4, KOR: 6, AUS: 5.8, CAN: 6, SWE: 6.3, CIV: 6, EGY: 5.9, ALG: 5.9, SCO: 5.8, PAR: 5.8, CZE: 5.9, BIH: 5.5, GHA: 5.6, TUN: 5.3, IRN: 5.6 };
  const str = c => TOP[c] || 4.4;
  const r2 = n => Math.max(1.04, Math.round(n * 100) / 100);
  function odds(h, a) {
    const d = str(h) - str(a) + .25, e = 1 / (1 + Math.pow(10, -d / 4.2)), dr = .28 - Math.abs(e - .5) * .3;
    const ph = e * (1 - dr), pa = (1 - e) * (1 - dr), m = 1.06;
    return { mr: { home: r2(1 / ph / m), draw: r2(1 / dr / m), away: r2(1 / pa / m) },
             dc: { '1x': r2(1 / (ph + dr) / m), x2: r2(1 / (pa + dr) / m), '12': r2(1 / (ph + pa) / m) } };
  }
  const nameOf = c => (typeof getFlagColors === 'function' && getFlagColors(c).name) || c;
  const fixtures = () => window.WC2026_FIXTURES || (typeof WC2026_FIXTURES !== 'undefined' ? WC2026_FIXTURES : []);
  const stamp = (n) => new Date(Date.UTC(2026, 5, 8, 9, n)).toISOString();

  function seed() {
    const db = {
      tournaments: [{ id: TID, code: CODE, name: 'Demo Cup', status: 'open', teams_per_person: 6 }],
      participants: MATES.map(([nickname, avatar_type], i) => ({ id: pid(i + 1), tournament_id: TID, nickname, avatar_type, team_slots: 6, coin_balance: 1000, cans_owed: 0, is_admin: false, created_at: stamp(i) })),
      allocations: [], bets: [], parlay_bets: [], parlay_bet_legs: [], bet_requests: [], wc_matches: [], bet_markets: [],
    };
    return db;
  }
  function addMarkets() {
    for (const f of fixtures()) {
      const h = f.home.code, a = f.away.code;
      if (!h || !a) continue;
      const o = odds(h, a), common = { tournament_id: TID, match_no: f.match_no, match_name: `${nameOf(h)} vs ${nameOf(a)}`, home_code: h, away_code: a, status: 'open', locked: false, result: null, close_time: f.kickoff_utc, kickoff_time: f.kickoff_utc };
      db.bet_markets.push({ ...common, id: `mr${f.match_no}`, market_type: 'match_result', odds_json: o.mr });
      db.bet_markets.push({ ...common, id: `dc${f.match_no}`, market_type: 'double_chance', odds_json: o.dc });
      db.bet_markets.push({ ...common, id: `cs${f.match_no}`, market_type: 'correct_score', odds_json: {} });
    }
    // A few open bets from the other players, so the board and leaderboard aren't blank.
    [[2, 'mr1', 'home', 150], [3, 'cs2', '2-1', 60], [4, 'mr7', 'draw', 200], [5, 'cs1', '3-1', 40], [6, 'mr8', 'away', 320], [7, 'mr13', 'home', 90], [8, 'cs7', '0-0', 75]].forEach(([p, m, s, st], i) => {
      const mk = db.bet_markets.find(x => x.id === m); if (!mk) return;
      const od = mk.market_type === 'correct_score' ? ({ '2-1': 8, '3-1': 16, '0-0': 8 })[s] : mk.odds_json[s];
      put(pid(p), m, s, st, od, stamp(600 + i));
    });
  }
  let n = 0;
  function put(p, market, selection, stake, od, at) {
    const row = { id: 'b' + (++n) + '-' + Math.random().toString(36).slice(2, 7), tournament_id: TID, participant_id: p, market_id: market, selection, stake, odds: od, potential_payout: Math.floor(stake * od), status: 'pending', placed_at: at };
    db.bets.push(row); db.participants.find(x => x.id === p).coin_balance -= stake; return row;
  }
  let db;
  try { db = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  if (!db) db = seed();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  const ready = () => { if (!db.bet_markets.length && fixtures().length) { addMarkets(); save(); } };
  try { localStorage.setItem('wc26_' + CODE, ME); localStorage.setItem('wc26_admin_' + CODE, 'demo'); localStorage.removeItem('wc26_groups'); } catch (e) {}

  window.demoMatches = () => fixtures().filter(f => f.home.code && f.away.code).map(f => ({ id: f.match_no, status: 'TIMED', utc_date: f.kickoff_utc, stage: 'GROUP_STAGE', group_name: 'GROUP_' + f.group, home_id: f.home.code, home_tla: f.home.code, home_name: nameOf(f.home.code), away_id: f.away.code, away_tla: f.away.code, away_name: nameOf(f.away.code), home_score: null, away_score: null, goals: [] }));
  window.demoReset = () => { try { sessionStorage.removeItem(KEY); } catch (e) {} };

  const subs = [];
  const emit = (event, table, row) => subs.slice().forEach(s => s.event === event && s.table === table && s.cb({ new: row, old: row }));
  const join = row => ({ ...row,
    participants: db.participants.find(p => p.id === row.participant_id) || null,
    bet_markets: db.bet_markets.find(m => m.id === row.market_id) || null,
    parlay_bet_legs: db.parlay_bet_legs.filter(l => l.parlay_id === row.id).map(l => ({ ...l, bet_markets: db.bet_markets.find(m => m.id === l.market_id) })) });

  class Q {
    constructor(t) { this.t = t; this.f = []; this.op = 'select'; }
    select() { return this; }
    insert(r) { this.op = 'insert'; this.r = r; return this; }
    update(r) { this.op = 'update'; this.r = r; return this; }
    eq(k, v) { this.f.push(x => x[k] === v); return this; }
    neq(k, v) { this.f.push(x => x[k] !== v); return this; }
    in(k, v) { this.f.push(x => v.includes(x[k])); return this; }
    order(k, o) { this.o = [k, !o || o.ascending !== false]; return this; }
    gte(k, v) { this.f.push(x => x[k] >= v); return this; }
    limit(x) { this.l = x; return this; }
    single() { this.one = true; return this; }
    maybeSingle() { this.one = true; return this; }
    run() {
      ready();
      const T = db[this.t] || (db[this.t] = []);
      if (this.op === 'insert') {
        const row = { id: this.t[0] + (++n) + Math.random().toString(36).slice(2, 7), created_at: new Date().toISOString(), ...this.r };
        T.push(row); save(); emit('INSERT', this.t, row);
        return { data: this.one ? row : [row], error: null };
      }
      let rows = T.filter(x => this.f.every(g => g(x)));
      if (this.op === 'update') { rows.forEach(x => Object.assign(x, this.r)); save(); }
      if (this.o) { const [k, up] = this.o; rows = rows.slice().sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * (up ? 1 : -1)); }
      if (this.l) rows = rows.slice(0, this.l);
      rows = JSON.parse(JSON.stringify(rows.map(join)));
      if (this.one) return rows[0] ? { data: rows[0], error: null } : { data: null, error: { message: 'Not found' } };
      return { data: rows, error: null };
    }
    then(a, b) { return Promise.resolve().then(() => this.run()).then(a, b); }
  }

  const me = id => db.participants.find(p => p.id === id);
  const RPC = {
    start_draw() { db.tournaments[0].status = 'drawing'; db.allocations = []; emit('UPDATE', 'tournaments', { ...db.tournaments[0] }); return true; },
    complete_draw() { db.tournaments[0].status = 'live'; emit('UPDATE', 'tournaments', { ...db.tournaments[0] }); return true; },
    reopen_tournament() { db.tournaments[0].status = 'open'; db.allocations = []; return true; },
    update_participant_slots(a) { me(a.p_participant_id).team_slots = a.p_new_slots; return true; },
    remove_participant(a) { db.participants = db.participants.filter(p => p.id !== a.p_participant_id); return true; },
    place_bet(a) {
      const p = me(a.p_participant_id);
      if (a.p_stake > p.coin_balance) throw { message: 'insufficient_balance' };
      const row = put(p.id, a.p_market_id, a.p_selection, a.p_stake, a.p_odds, new Date().toISOString());
      emit('UPDATE', 'participants', { ...p }); return row;
    },
    place_parlay(a) {
      const p = me(a.p_participant_id);
      if (a.p_stake > p.coin_balance) throw { message: 'insufficient_balance' };
      const id = 'p' + (++n) + Math.random().toString(36).slice(2, 7);
      const row = { id, tournament_id: TID, participant_id: p.id, stake: a.p_stake, total_odds: a.p_total_odds, potential_payout: Math.floor(a.p_stake * a.p_total_odds), status: 'pending', placed_at: new Date().toISOString() };
      db.parlay_bets.push(row);
      a.p_legs.forEach((l, i) => db.parlay_bet_legs.push({ id: id + i, parlay_id: id, market_id: l.market_id, selection: l.selection, odds: l.odds, status: 'pending' }));
      p.coin_balance -= a.p_stake; emit('UPDATE', 'participants', { ...p }); return row;
    },
  };
  const client = {
    from: t => new Q(t),
    rpc: (name, args) => Promise.resolve().then(() => {
      ready();
      if (!RPC[name]) return { data: null, error: { message: 'Not part of this demo' } };
      try { const data = RPC[name](args || {}); save(); return { data, error: null }; } catch (error) { return { data: null, error }; }
    }),
    channel: () => { const mine = []; const c = { on(_, o, cb) { const s = { event: o.event, table: o.table, cb }; mine.push(s); return c; }, subscribe() { subs.push(...mine); return c; }, unsubscribe() { mine.forEach(s => { const i = subs.indexOf(s); if (i >= 0) subs.splice(i, 1); }); } }; return c; },
    removeChannel: c => c && c.unsubscribe && c.unsubscribe(),
  };
  window.supabase = { createClient: () => client };
})();
