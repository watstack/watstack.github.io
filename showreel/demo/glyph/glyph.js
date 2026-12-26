// Glyph Sky preview: a JavaScript port of the app's own drawing code (WeatherIcons, DigitFont, FlightIcons, ToySequence).
// Sprites and fonts are extracted from the Kotlin source at github.com/watstack/Glyph.
(() => {
const D = {"S":{"sun":[".###.","#####","#####","#####",".###."],"moon":["..####",".###..","###...","###...","###...",".###..","..####"],"smallMoon":["..###",".##..","##...","##...",".##..","..###"],"cloud":["......##...","..##.####..",".#########.","###########",".#########."],"smallCloud":["....##..",".##.###.","########",".######."],"bolt":["..#.",".#..","####","..#.",".#..","#..."]},"P":{"north":["...#...","...#...","..###..","#######","...#...","...#...","..###.."],"northEast":["..#...#","...#.#.","....#..","...#.#.","#.#...#",".#.....","..#...."]},"L":{"0":[".###.","#...#","#..##","#.#.#","##..#","#...#",".###."],"1":["..#..",".##..","..#..","..#..","..#..","..#..",".###."],"2":[".###.","#...#","....#","...#.","..#..",".#...","#####"],"3":["####.","....#","....#",".###.","....#","....#","####."],"4":["...#.","..##.",".#.#.","#..#.","#####","...#.","...#."],"5":["#####","#....","####.","....#","....#","#...#",".###."],"6":[".###.","#....","#....","####.","#...#","#...#",".###."],"7":["#####","....#","...#.","..#..",".#...",".#...",".#..."],"8":[".###.","#...#","#...#",".###.","#...#","#...#",".###."],"9":[".###.","#...#","#...#",".####","....#","....#",".###."],"-":[".....",".....",".....","#####",".....",".....","....."],"°":["##","##","..","..","..","..",".."]},"F":{"0":["###","#.#","#.#","#.#","###"],"1":[".#.","##.",".#.",".#.","###"],"2":["###","..#","###","#..","###"],"3":["###","..#",".##","..#","###"],"4":["#.#","#.#","###","..#","..#"],"5":["###","#..","###","..#","###"],"6":["###","#..","###","#.#","###"],"7":["###","..#",".#.",".#.",".#."],"8":["###","#.#","###","#.#","###"],"9":["###","#.#","###","..#","###"],"-":["...","...","###","...","..."],"°":["##","##","..","..",".."],"A":[".#.","#.#","###","#.#","#.#"],"B":["##.","#.#","##.","#.#","##."],"C":[".##","#..","#..","#..",".##"],"D":["##.","#.#","#.#","#.#","##."],"E":["###","#..","##.","#..","###"],"F":["###","#..","##.","#..","#.."],"G":[".##","#..","#.#","#.#",".##"],"H":["#.#","#.#","###","#.#","#.#"],"I":["###",".#.",".#.",".#.","###"],"J":["..#","..#","..#","#.#",".#."],"K":["#.#","#.#","##.","#.#","#.#"],"L":["#..","#..","#..","#..","###"],"M":["#.#","###","###","#.#","#.#"],"N":["###","#.#","#.#","#.#","#.#"],"O":[".#.","#.#","#.#","#.#",".#."],"P":["##.","#.#","##.","#..","#.."],"Q":[".#.","#.#","#.#","##.",".##"],"R":["##.","#.#","##.","#.#","#.#"],"S":[".##","#..",".#.","..#","##."],"T":["###",".#.",".#.",".#.",".#."],"U":["#.#","#.#","#.#","#.#","###"],"V":["#.#","#.#","#.#","#.#",".#."],"W":["#.#","#.#","###","###","#.#"],"X":["#.#","#.#",".#.","#.#","#.#"],"Y":["#.#","#.#",".#.",".#.",".#."],"Z":["###","..#",".#.","#..","###"],">":["#..",".#.","..#",".#.","#.."],"/":["..#","..#",".#.","#..","#.."]," ":["..","..","..","..",".."]}};
const N = 13, FULL = 255, MID = 150, DIM = 90, TRAIL = 70;
const hasLed = (x, y) => (x - 6) ** 2 + (y - 6) ** 2 <= 42.25;
const blank = () => new Array(N * N).fill(0);
const put = (px, x, y, v) => { if (x >= 0 && x < N && y >= 0 && y < N && hasLed(x, y)) px[y * N + x] = v; };
const lit = (r, fn) => r.forEach((s, y) => [...s].forEach((c, x) => c === '#' && fn(x, y)));

// WeatherIcons.kt
function icon(cond, f) {
  const px = blank(), set = (x, y, v) => put(px, x, y, v), S = D.S;
  const sprite = (r, x, y, v, ko) => { if (ko) lit(r, (a, b) => { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) set(x + a + i, y + b + j, 0); }); lit(r, (a, b) => set(x + a, y + b, v)); };
  const hline = (a, b, y, v) => { for (let x = a; x <= b; x++) set(x, y, v); };
  const drift = f >= 3 && f <= 8 ? 1 : 0, half = Math.floor(f / 3) % 2;
  const storm = () => sprite(S.cloud, 1, 1, DIM);
  const fall = (xs, off, sp, len) => xs.forEach((x, i) => { const h = 7 + (f * sp + off[i]) % 6; for (let k = 0; k < len; k++) if (h - k >= 7) set(x, h - k, FULL); });
  const snow = (xs, off) => xs.forEach((x, i) => { const s = Math.floor(f / 2) + off[i]; set(x + s % 2, 7 + s % 6, FULL); });
  const ray = (dx, dy, n, long) => { set(6 + dx * n, 6 + dy * n, FULL); if (long) set(6 + dx * (n + 1), 6 + dy * (n + 1), FULL); };
  const a = half === 0;
  switch (cond) {
    case 'clear-day': sprite(S.sun, 4, 4, FULL); [[0,-1],[0,1],[-1,0],[1,0]].forEach(d => ray(d[0], d[1], 4, a)); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(d => ray(d[0], d[1], 3, !a)); break;
    case 'clear-night': sprite(S.moon, 2, 3, FULL); [[10,2],[9,6],[11,9]].forEach((s, i) => set(s[0], s[1], (Math.floor(f / 2) + i * 2) % 6 < 4 ? FULL : DIM)); break;
    case 'partly-day': sprite(S.sun, 2, 2, FULL); set(4, 0, a ? FULL : MID); set(0, 4, a ? MID : FULL); set(7, 1, a ? MID : FULL); set(1, 7, a ? FULL : MID); sprite(S.cloud, 1 + drift, 6, FULL, true); break;
    case 'partly-night': sprite(S.smallMoon, 1, 1, FULL); set(9, 2, a ? FULL : DIM); sprite(S.cloud, 1 + drift, 6, FULL, true); break;
    case 'cloudy': sprite(S.smallCloud, 4 - drift, 2, MID); sprite(S.cloud, drift, 5, FULL, true); break;
    case 'fog': hline(2 + half, 9 + half, 3, FULL); hline(3 - half, 11 - half, 5, MID); hline(1 + half, 9 + half, 7, FULL); hline(3 - half, 10 - half, 9, MID); break;
    case 'drizzle': storm(); fall([3,6,9], [0,4,2], 1, 1); break;
    case 'rain': storm(); fall([3,6,9], [0,4,2], 2, 2); break;
    case 'heavy-rain': storm(); fall([2,4,6,8,10], [0,3,1,4,2], 2, 3); break;
    case 'sleet': storm(); fall([3,9], [0,3], 2, 2); snow([6], [2]); break;
    case 'snow': storm(); snow([3,6,9], [0,3,1]); break;
    case 'thunder': { const fl = (f >= 1 && f <= 2) || (f >= 4 && f <= 7); sprite(S.cloud, 1, 1, fl ? MID : DIM); if (fl) sprite(S.bolt, 5, 6, FULL); fall([2,10], [0,3], 2, 2); }
  }
  return px;
}

// DigitFont.kt
const width = (t, F) => [...t].reduce((s, c) => s + (F[c] ? F[c][0].length : 0), 0) + Math.max(0, t.length - 1);
function draw(t, F, top) {
  const h = F['0'].length, w = width(t, F); if (top == null) top = Math.floor((N - h) / 2);
  if (w > N) return null;
  const out = blank(); let x = Math.floor((N - w) / 2);
  for (const c of t) { const g = F[c]; if (!g) continue; lit(g, (a, b) => out[(top + b) * N + x + a] = FULL); x += g[0].length + 1; }
  return out;
}
function temperature(v) {
  const t = String(Math.round(v));
  for (const [s, F] of [[t + '°', D.L], [t, D.L], [t + '°', D.F], [t, D.F]]) { const p = draw(s, F); if (p && p.every((q, i) => !q || hasLed(i % N, Math.floor(i / N)))) return p; }
  return draw(t, D.F) || blank();
}
function uvScreen(v) { const a = draw('UV', D.F, 1), b = draw(String(v), D.F, 7); return a.map((p, i) => p || b[i]); }
const scrollSteps = t => width(t, D.F) + N;
function scroll(t, step) { const px = blank(); let x = N - step; for (const c of t) { const g = D.F[c]; if (!g) continue; lit(g, (a, b) => put(px, x + a, 4 + b, FULL)); x += g[0].length + 1; } return px; }

// FlightIcons.kt
const DIR = [[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
const rot = r => r.map((_, y) => r.map((_, x) => r[r.length - 1 - x][y]).join(''));
function crossing(track, f) {
  const px = blank(), o = Math.round((((track % 360) + 360) % 360) / 45) % 8, [dx, dy] = DIR[o];
  let s = o % 2 ? D.P.northEast : D.P.north; for (let i = 0; i < Math.floor(o / 2); i++) s = rot(s);
  const along = -11 + Math.trunc(22 * f / 15), cx = 6 + dx * along, cy = 6 + dy * along;
  for (let k = 4; k <= 7; k++) put(px, cx - dx * k, cy - dy * k, TRAIL);
  lit(s, (a, b) => put(px, cx - 3 + a, cy - 3 + b, FULL));
  return px;
}
window.GlyphSky = { icon, temperature, uvScreen, scroll, scrollSteps, crossing, hasLed, N };

// The page widget. Same order and timings as ToySequence.kt, with the app preview's 3-second temperature screen
// and one pass of the flight text instead of four.
const root = document.getElementById('glyph'); if (!root) return;
const canvas = root.querySelector('canvas'), ctx = canvas.getContext('2d'), say = root.querySelector('.say');
const sel = root.querySelector('select'), range = root.querySelector('input'), out = root.querySelector('output'), fly = root.querySelector('.fly');
const PLANES = [
  { text: 'QF401  -  MEL>SYD  -  B738  -  QANTAS  -  830 KM/H', alt: '35K', track: 45, name: 'QF401, Melbourne to Sydney' },
  { text: 'SQ237  -  SIN>MEL  -  A359  -  SINGAPORE AIRLINES  -  460 KM/H', alt: '6K', track: 135, name: 'SQ237, Singapore to Melbourne' },
  { text: 'NZ123  -  AKL>MEL  -  A320  -  AIR NEW ZEALAND  -  510 KM/H', alt: '9K', track: 270, name: 'NZ123, Auckland to Melbourne' } ];
let steps = [], i = 0, timer, plane = null, nextPlane = 0;
function weather() {
  const c = sel.value, t = +range.value, s = [];
  for (let f = 0; f < 12; f++) s.push([icon(c, f), 250, sel.selectedOptions[0].text]);
  if (c === 'clear-day' || c === 'partly-day') s.push([uvScreen(c === 'clear-day' ? 9 : 5), 3000, 'UV index']);
  s.push([temperature(t), 3000, 'Temperature']);
  return s;
}
function planeSteps(p) {
  const s = [];
  for (let r = 0; r < 2; r++) for (let f = 0; f < 16; f++) s.push([crossing(p.track, f), 100, 'Plane overhead: ' + p.name]);
  for (let k = 0, n = scrollSteps(p.text); k < n; k++) s.push([scroll(p.text, k), 80, p.name]);
  s.push([draw(p.alt, D.F), 3000, 'Altitude: ' + p.alt.replace('K', ',000 ft')]);
  return s;
}
function paint(px) {
  const W = canvas.width, c = W / N;
  ctx.clearRect(0, 0, W, W);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!hasLed(x, y)) continue;
    const v = px[y * N + x];
    ctx.beginPath(); ctx.arc((x + .5) * c, (y + .5) * c, c * .4, 0, 7);
    ctx.shadowBlur = v > 200 ? c * .5 : 0; ctx.shadowColor = 'rgba(255,255,255,.55)';
    ctx.fillStyle = v ? `rgb(${v},${v},${v})` : '#222226'; ctx.fill();
  }
  ctx.shadowBlur = 0;
}
function tick() {
  const [px, ms, label] = steps[i];
  paint(px); if (say.textContent !== label) say.textContent = label;
  timer = setTimeout(() => { if (++i >= steps.length) { i = 0; if (plane) { plane = null; fly.disabled = false; } steps = weather(); } tick(); }, ms);
}
function start(s) { clearTimeout(timer); steps = s; i = 0; tick(); }
sel.onchange = () => { plane = null; fly.disabled = false; start(weather()); };
range.oninput = () => { out.textContent = range.value + '°'; if (!plane) { clearTimeout(timer); steps = weather(); i = steps.length - 1; tick(); } };
fly.onclick = () => { plane = PLANES[nextPlane++ % PLANES.length]; fly.disabled = true; start(planeSteps(plane)); };
start(weather());
})();
