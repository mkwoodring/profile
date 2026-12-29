const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// A. Boot sequence: plays once per session, ends on its own or on any key/click.
function endBoot() {
  if (!('boot' in root.dataset)) return;
  delete root.dataset.boot;
  try { sessionStorage.setItem('booted', '1'); } catch (_) {}
}
if ('boot' in root.dataset) {
  const timer = setTimeout(endBoot, 1900);
  const skip = () => { clearTimeout(timer); endBoot(); };
  addEventListener('keydown', skip, { once: true });
  addEventListener('pointerdown', skip, { once: true });
}

// C. Theme switch with a View Transition wipe from the toggle.
const toggle = document.getElementById('theme-toggle');
function labelToggle() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  toggle.setAttribute('aria-label', `Switch to ${next} theme`);
}
function applyTheme(theme) {
  root.dataset.theme = theme;
  try { localStorage.setItem('theme', theme); } catch (_) {}
  labelToggle();
}
labelToggle();
toggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (!document.startViewTransition || reduceMotion.matches) return applyTheme(next);
  const box = toggle.getBoundingClientRect();
  root.style.setProperty('--vt-x', `${box.left + box.width / 2}px`);
  root.style.setProperty('--vt-y', `${box.top + box.height / 2}px`);
  document.startViewTransition(() => applyTheme(next));
});

// B. Stage readout and current-section marker.
const links = [...document.querySelectorAll('.stages a')];
const readout = document.getElementById('stage-readout');
const stages = links.map((a) => document.querySelector(a.hash));
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const index = stages.indexOf(entry.target);
    links.forEach((a, i) => a.setAttribute('aria-current', i === index ? 'true' : 'false'));
    readout.textContent = `STAGE ${String(index + 1).padStart(2, '0')} / ${String(stages.length).padStart(2, '0')}`;
  }
}, { rootMargin: '-35% 0px -55% 0px' });
stages.forEach((el) => observer.observe(el));
