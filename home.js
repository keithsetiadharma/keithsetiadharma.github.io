// Plays the two project videos while they are on screen.
const stage = document.querySelector('.stage');
const videos = [...stage.querySelectorAll('video')];
const button = stage.querySelector('.pause');
// Stay still for people who ask for less motion or less data. They can still press Play.
let wanted = !matchMedia('(prefers-reduced-motion:reduce)').matches && !navigator.connection?.saveData;
const seen = new Set();

function sync() {
  button.textContent = wanted ? 'Pause' : 'Play';
  for (const v of videos) {
    if (wanted && seen.has(v)) {
      v.play().catch((e) => {
        // Refused by the browser, for example in low power mode
        if (e.name === 'NotAllowedError' && wanted) { wanted = false; sync(); }
      });
    } else v.pause();
  }
}

const watch = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting ? seen.add(e.target) : seen.delete(e.target);
  sync();
}, { threshold: 0.15 });
videos.forEach((v) => watch.observe(v));
button.addEventListener('click', () => { wanted = !wanted; sync(); });
button.hidden = false;
sync();

// Links to a project, such as #moegotchi, also open its details.
const openProject = () => {
  const details = location.hash && document.querySelector(`#${CSS.escape(location.hash.slice(1))} > details`);
  if (details) details.open = true;
};
addEventListener('hashchange', openProject);
openProject();
