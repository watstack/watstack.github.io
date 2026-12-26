// On a wide screen the demo opens in place. On a phone the link opens it full screen, so it doesn't fight the page for scrolling.
document.querySelectorAll('.demo>a').forEach(a => a.addEventListener('click', e => {
  if (innerWidth < 760 || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = a.href; f.title = a.getAttribute('aria-label'); f.allow = 'fullscreen';
  a.replaceWith(f); f.focus();
}));
