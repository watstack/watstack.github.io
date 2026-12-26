// Showreel demo chrome: a banner, a "Start the draw" button (in the real app this sat in the admin page), and links kept inside the demo.
(() => {
  const css = document.createElement('style');
  css.textContent = `.demo-bar{position:relative;z-index:60;display:flex;gap:2px 10px;flex-wrap:wrap;align-items:center;justify-content:center;background:#000;color:#fff;font:600 12px/1.4 system-ui,sans-serif;padding:9px 12px;border-bottom:1px solid #ff9ad5}
  .demo-bar a,.demo-bar button{color:#ff9ad5!important;background:none!important;border:0!important;box-shadow:none!important;text-transform:none!important;letter-spacing:0!important;font:inherit!important;text-decoration:underline;cursor:pointer;padding:4px}
  .demo-go{display:block;margin:0 auto 22px}#ovBackLink,#promoCarousel,#sortCustom,.share-box,.share-box+*{display:none}`;
  document.head.append(css);
  const betting = /betting/.test(location.pathname);
  const bar = document.createElement('div');
  bar.className = 'demo-bar';
  bar.innerHTML = '<span>Demo, made-up players and odds</span>' + (betting ? '<a href="sweepstake.html?code=DEMO26">The draw</a>' : '<a href="betting.html?code=DEMO26">Betting</a>') + '<button type="button">Start over</button>';
  bar.querySelector('button').onclick = () => { demoReset(); location.href = 'sweepstake.html?code=DEMO26'; };
  document.body.prepend(bar);
  if (betting) return;
  const run = window.handleStartDraw || (typeof handleStartDraw === 'function' && handleStartDraw);
  const msg = document.querySelector('#stateWaiting .card');
  const share = document.getElementById('waitShareUrl');
  if (share) share.closest('.share-box').parentElement.style.display = 'none';
  if (msg && run) {
    const b = document.createElement('button');
    b.className = 'btn demo-go'; b.textContent = '▶ Start the draw';
    b.onclick = async () => { b.disabled = true; demoSpeed(4); try { await run(); } finally { setTimeout(() => demoSpeed(1), 3200); } };
    msg.before(b);
  }
})();
