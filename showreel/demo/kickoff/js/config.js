// Showreel demo: replaces the real config. No backend, no keys. See ../README.md
const CONFIG = { SUPABASE_URL: 'https://demo.invalid', SUPABASE_ANON_KEY: 'demo', FOOTBALL_API_TOKEN: '', API_BASE: '' };

(() => {
  // The clock starts the day before the 2026 World Cup, so every market is open and there are no results to fake.
  // During the draw it runs faster than real time, so 48 teams take well under a minute.
  const RealDate = Date, start = RealDate.now(), base = RealDate.UTC(2026, 5, 10, 6, 0, 0);
  let speed = 1, anchorReal = start, anchorFake = base;
  const now = () => anchorFake + (RealDate.now() - anchorReal) * speed;
  class DemoDate extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(now()); }
    static now() { return now(); }
  }
  window.Date = DemoDate;
  const st = window.setTimeout.bind(window);
  window.setTimeout = (f, ms, ...a) => st(f, (ms || 0) / speed, ...a);
  window.demoSpeed = s => { anchorFake = now(); anchorReal = RealDate.now(); speed = s; };

  // Only same-origin API calls and the fake database host are intercepted.
  const rf = window.fetch.bind(window);
  window.fetch = (u, o) => {
    const url = String(u && u.url || u);
    if (url.startsWith('/api/') || url.startsWith(CONFIG.SUPABASE_URL)) {
      const body = url.includes('/wc_matches') ? window.demoMatches() : { ok: true };
      return Promise.resolve(new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } }));
    }
    return rf(u, o);
  };
})();
