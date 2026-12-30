// Plays the showcase at the top of the home page, one project after the other.
const reel = document.querySelector('.reel');
const scenes = [...reel.querySelectorAll('.scene')];
const videos = scenes.map((s) => s.querySelector('video'));
const bar = reel.querySelector('.tabs');
const pause = bar.querySelector('.pause');
const tabs = [...bar.querySelectorAll('button:not(.pause)')];
let now = 0;
// Stay still for people who ask for less motion or less data. They can still press Play.
let wanted = !matchMedia('(prefers-reduced-motion:reduce)').matches && !navigator.connection?.saveData;
let seen = false;

function sync() {
  pause.textContent = wanted ? 'Pause' : 'Play';
  videos.forEach((v, i) => {
    if (i === now && wanted && seen) {
      v.play().catch((e) => {
        // Refused by the browser, for example in low power mode
        if (e.name === 'NotAllowedError') { wanted = false; pause.textContent = 'Play'; }
      });
    } else v.pause();
  });
}

function show(i) {
  scenes.forEach((s, n) => {
    s.classList.toggle('on', n === i);
    s.classList.toggle('gone', n < i);
    s.inert = n !== i;
  });
  tabs.forEach((t, n) => {
    t.classList.toggle('now', n === i);
    t.setAttribute('aria-current', n === i);
    t.style.setProperty('--p', 0);
  });
  now = i;
  videos[i].currentTime = 0;
  videos[(i + 1) % videos.length].preload = 'auto';
  sync();
}

videos.forEach((v, i) => v.addEventListener('ended', () => i === now && show((i + 1) % videos.length)));
tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));
pause.addEventListener('click', () => { wanted = !wanted; sync(); });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: 0.15 }).observe(reel);
(function tick() {
  const v = videos[now];
  if (!v.paused && v.duration) tabs[now].style.setProperty('--p', v.currentTime / v.duration);
  requestAnimationFrame(tick);
})();
bar.hidden = false;
show(0);

// Links to a project, such as #moegotchi, also open it.
const openProject = () => {
  const d = location.hash && document.getElementById(location.hash.slice(1));
  if (d && d.matches('details')) d.open = true;
};
addEventListener('hashchange', openProject);
document.querySelector('.award').addEventListener('click', () => { document.getElementById('moegotchi').open = true; });
openProject();
