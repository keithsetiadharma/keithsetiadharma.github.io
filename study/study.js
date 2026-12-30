// The page works without this file. It adds the living room, the paper you pick up, the shelf and the books.
const $ = (id) => document.getElementById(id);
const html = document.documentElement;
const room = $("room"), shelf = $("shelf"), read = $("read"), note = $("note"), lamp = $("lamp");
const small = matchMedia("(max-width:999px),(max-height:559px)"); // newspaper only
const still = matchMedia("(prefers-reduced-motion:reduce)");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const picture = (src) => {
  const img = new Image();
  img.src = src;
  return img;
};
const ready = (img) => img.decode().catch(() => {});

// Where each book sits on the shelf picture, in percent: left, top, width, height.
// "label" has five positions, from pushed in to fully pulled out. They come from the 3D scene.
const PLACE = {
  moe: { picture: [18.28, 15.92, 18.54, 74.42], label: [[26.07, 26.1, 5.85, 47.94], [25.43, 26.98, 6.01, 49.22], [24.75, 27.91, 6.17, 50.57], [24.04, 28.89, 6.35, 52.0], [23.28, 29.93, 6.53, 53.52]] },
  dp: { picture: [25.0, 20.08, 17.97, 70.33], label: [[32.09, 29.79, 5.32, 44.25], [31.61, 30.77, 5.46, 45.44], [31.11, 31.8, 5.61, 46.68], [30.57, 32.9, 5.77, 48.0], [30.01, 34.05, 5.94, 49.4]] },
  st: { picture: [31.15, 16.58, 19.9, 73.83], label: [[37.59, 26.67, 7.09, 47.37], [37.26, 27.57, 7.28, 48.64], [36.91, 28.51, 7.48, 49.98], [36.54, 29.51, 7.69, 51.39], [36.15, 30.57, 7.92, 52.88]] },
};
const place = (el, [x, y, w, h]) =>
  Object.assign(el.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });

/* ---- Shelf: each book has four pictures of it being pulled out ---- */
const IDLE = "<b>My projects</b>Point at a book, then open it.";
note.innerHTML = IDLE;

const books = [...$("spines").querySelectorAll("a")].map((link) => {
  const { key, note: line } = link.dataset;
  let at = 0, goal = 0, timer = 0, frames = [];
  const show = () => {
    frames.forEach((f, i) => f.classList.toggle("on", i === at - 1));
    place(link, PLACE[key].label[at]);
  };
  const step = () => {
    timer = 0;
    if (at === goal) return;
    at += Math.sign(goal - at);
    show();
    timer = setTimeout(step, 42);
  };
  const book = {
    link,
    load() {
      frames = [1, 2, 3, 4].map((n) => {
        const img = new Image();
        img.alt = "";
        img.src = `img/${key}${n}.webp`;
        place(img, PLACE[key].picture);
        return img;
      });
      link.before(...frames);
      show();
    },
    pull(out) {
      goal = out ? 4 : 0;
      if (still.matches) { at = goal; show(); }
      else if (!timer) step();
    },
  };
  const point = () => {
    books.forEach((b) => b.pull(b === book));
    note.innerHTML = `<b>${link.textContent}</b>${line}`;
  };
  link.addEventListener("pointerenter", point);
  link.addEventListener("focus", point);
  show();
  return book;
});
const tidy = () => {
  books.forEach((b) => b.pull(false));
  note.innerHTML = IDLE;
};
$("spines").addEventListener("pointerleave", () => {
  const focused = books.find((b) => b.link === document.activeElement);
  if (!focused || !focused.link.matches(":focus-visible")) tidy();
});

let shelfReady;
function loadShelf() {
  return (shelfReady ??= (() => {
    const img = shelf.querySelector("[data-src]");
    img.src = img.dataset.src;
    books.forEach((b) => b.load());
    return img.decode().catch(() => {});
  })());
}

/* ---- Books: a picture of a real one opens, and its pages turn ---- */
// Where the corners of the cover and of the turning page are in each picture, in percent of the
// canvas: top left, top right, bottom right, bottom left. They come from the 3D scene.
const COVER = [
  [[50.0, 9.72], [89.79, 9.72], [89.79, 90.28], [50.0, 90.28]],
  [[49.6, 9.72], [89.77, 9.25], [89.77, 90.75], [49.6, 90.28]],
  [[48.51, 9.75], [88.87, 7.94], [88.87, 92.06], [48.51, 90.25]],
  [[46.97, 9.86], [85.01, 6.0], [85.01, 94.0], [46.97, 90.14]],
  [[45.36, 10.1], [75.89, 3.89], [75.89, 96.11], [45.36, 89.9]],
  [[44.15, 10.46], [60.79, 2.38], [60.79, 97.62], [44.15, 89.54]],
  [[43.74, 10.9], [42.36, 2.23], [42.36, 97.77], [43.74, 89.1]],
  [[44.28, 11.34], [25.76, 3.63], [25.76, 96.37], [44.28, 88.66]],
  [[45.54, 11.68], [15.04, 5.98], [15.04, 94.02], [45.54, 88.32]],
  [[47.13, 11.89], [10.65, 8.43], [10.65, 91.57], [47.13, 88.11]],
  [[48.6, 11.99], [10.46, 10.38], [10.46, 89.62], [48.6, 88.01]],
  [[49.62, 12.02], [11.76, 11.6], [11.76, 88.4], [49.62, 87.98]],
];
const LEAF = [
  [[50.0, 13.77], [85.46, 13.17], [85.39, 86.87], [50.0, 86.23]],
  [[50.0, 13.77], [85.3, 12.27], [84.77, 88.35], [50.0, 86.23]],
  [[50.0, 13.77], [83.64, 10.93], [80.93, 90.11], [50.0, 86.23]],
  [[50.0, 13.77], [79.48, 9.49], [73.46, 91.69], [50.0, 86.23]],
  [[50.0, 13.77], [72.85, 8.22], [64.24, 92.72], [50.0, 86.23]],
  [[50.0, 13.77], [64.81, 7.32], [55.46, 93.22], [50.0, 86.23]],
  [[50.0, 13.77], [56.71, 6.82], [47.74, 93.34], [50.0, 86.23]],
  [[50.0, 13.77], [49.12, 6.66], [40.46, 93.13], [50.0, 86.23]],
  [[50.0, 13.77], [41.63, 6.82], [33.05, 92.58], [50.0, 86.23]],
  [[50.0, 13.77], [33.57, 7.37], [25.88, 91.66], [50.0, 86.23]],
  [[50.0, 13.77], [25.33, 8.44], [19.96, 90.41], [50.0, 86.23]],
  [[50.0, 13.77], [18.66, 9.98], [16.2, 89.01], [50.0, 86.23]],
  [[50.0, 13.77], [15.17, 11.69], [14.68, 87.71], [50.0, 86.23]],
  [[50.0, 13.77], [14.61, 13.14], [14.54, 86.83], [50.0, 86.23]],
];
const PAGE = { front: [50, 13, 35.2, 74], back: [14.8, 13, 35.2, 74] };

// The CSS matrix that lays a w by h box onto four corners
function lay(w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const d = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (dx3 * dy2 - dx2 * dy3) / d, k = (dx1 * dy3 - dx3 * dy1) / d;
  return `matrix3d(${[
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h,
    0, 0, 1, 0, x0, y0, 0, 1].map((n) => +n.toFixed(8)).join()})`;
}
const two = (n) => String(n).padStart(2, "0");
const art = {};
function loadBook(key) {
  art.turn ??= LEAF.map((_, i) => picture(`img/turn-${two(i + 1)}.webp`));
  return (art[key] ??= {
    open: picture(`img/open-${key}.webp`),
    swing: COVER.map((_, i) => picture(`img/${key}-${two(i)}.webp`)),
  });
}
// Runs fn with 0 to 1 over some milliseconds
const play = (ms, fn) => new Promise((done) => {
  const start = performance.now();
  const tick = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    fn(t);
    t < 1 ? requestAnimationFrame(tick) : done();
  };
  requestAnimationFrame(tick);
});

function makeBook(el) {
  const key = el.dataset.key, sheets = [...el.querySelectorAll(".page")];
  const last = Math.ceil(sheets.length / 2) - 1;
  const prev = el.querySelector(".prev"), next = el.querySelector(".next");
  const under = document.createElement("canvas"), over = document.createElement("canvas");
  const cover = Object.assign(document.createElement("div"), { className: "cover", hidden: true });
  cover.setAttribute("aria-hidden", "true");
  cover.textContent = el.querySelector("h2").textContent;
  el.prepend(under);
  el.querySelector(".turn").before(over, cover);
  let at = 0, busy = false;

  const draw = (canvas, img) => {
    const w = Math.round(Math.min(2000, el.clientWidth * Math.min(devicePixelRatio, 2)));
    if (canvas.width !== w) Object.assign(canvas, { width: w, height: Math.round((w * 2) / 3) });
    const c = canvas.getContext("2d");
    c.clearRect(0, 0, canvas.width, canvas.height);
    if (img?.naturalWidth) c.drawImage(img, 0, 0, canvas.width, canvas.height);
  };
  const quad = (points) => points.map(([x, y]) => [(x / 100) * el.clientWidth, (y / 100) * el.clientHeight]);
  const setBusy = (b) => { busy = b; el.classList.toggle("busy", b); };
  const rest = () => {
    sheets.forEach((s, i) => { s.hidden = i >> 1 !== at; s.removeAttribute("style"); });
    prev.disabled = at === 0;
    next.disabled = at === last;
  };
  // Lays a page's text on the sheet as it turns. side is "front" on the way up, "back" on the way down.
  const bend = (sheet, side, corners) => {
    const [x, y, w, h] = PAGE[side];
    const W = el.clientWidth, H = el.clientHeight;
    const [a, b, c, d] = quad(corners).map(([px, py]) => [px - (x / 100) * W, py - (y / 100) * H]);
    sheet.style.zIndex = 3;
    sheet.style.transform = lay((w / 100) * W, (h / 100) * H, side === "front" ? [a, b, c, d] : [b, a, d, c]);
  };
  const book = {
    el,
    flat() { // everything at once, for small screens
      sheets.forEach((s) => { s.hidden = false; s.removeAttribute("style"); });
      cover.hidden = true;
      setBusy(false);
    },
    async turnTo(to) {
      if (busy || to === at || to < 0 || to > last) return;
      const from = at, forward = to > from;
      if (still.matches || small.matches) { at = to; rest(); return; }
      setBusy(true);
      await Promise.all(art.turn.map(ready));
      // The sheet that moves has one spread's right page on its front and the next one's left page on its back
      const front = sheets[(forward ? from : to) * 2 + 1], back = sheets[(forward ? to : from) * 2];
      const stay = [sheets[(forward ? from : to) * 2], sheets[(forward ? to : from) * 2 + 1]];
      stay.forEach((s) => s && (s.hidden = false));
      const n = art.turn.length;
      await play(780, (t) => {
        const f = Math.min(n - 1, Math.floor(t * n)), i = forward ? f : n - 1 - f;
        draw(over, art.turn[i]);
        const [a, b] = LEAF[i], up = b[0] > a[0] + 6, down = b[0] < a[0] - 6;
        if (front) { front.hidden = !up; if (up) bend(front, "front", LEAF[i]); }
        if (back) { back.hidden = !down; if (down) bend(back, "back", LEAF[i]); }
      });
      draw(over);
      at = to;
      rest();
      setBusy(false);
      const head = sheets[at * 2].querySelector("h2,h3");
      head.tabIndex = -1;
      head.focus({ preventScroll: true });
    },
    // Where the closed book starts from or goes back to: its place on the shelf, or below the window
    away(spine) {
      const r = el.getBoundingClientRect(), x = r.left + r.width * 0.699, y = r.top + r.height / 2;
      if (!spine) return `translate(${innerWidth / 2 - x}px,${innerHeight * 1.05}px) perspective(1600px) rotateX(40deg) scale(.8)`;
      const s = spine.getBoundingClientRect(), k = s.height / (r.height * 0.806);
      return `translate(${s.left + s.width / 2 - x}px,${s.top + s.height / 2 - y}px) perspective(1600px) scale(${k}) rotateY(78deg)`;
    },
    swing(t) {
      const i = Math.min(COVER.length, Math.round(t * COVER.length));
      draw(over, i === COVER.length ? art[key].open : art[key].swing[i]);
      const seen = i < COVER.length && COVER[i][1][0] > COVER[i][0][0] + 5;
      cover.hidden = !seen;
      if (!seen) return;
      const q = quad(COVER[i]), x = 0.5 * el.clientWidth, y = 0.097 * el.clientHeight;
      cover.style.transform = lay(0.398 * el.clientWidth, 0.806 * el.clientHeight, q.map(([a, b]) => [a - x, b - y]));
    },
    async open(spine) {
      at = 0;
      sheets.forEach((s) => (s.hidden = true));
      setBusy(true);
      const mine = loadBook(key);
      await ready(mine.open);
      if (!still.matches) {
        await Promise.all(mine.swing.map(ready));
        draw(under);
        book.swing(0);
        el.style.transformOrigin = "69.9% 50%";
        const middle = "translate(-19.9%,0) perspective(1600px) rotateY(0deg)";
        const fly = el.animate([{ transform: book.away(spine) }, { transform: middle }], { duration: 720, easing: "cubic-bezier(.3,.8,.3,1)", fill: "both" });
        await fly.finished.catch(() => {});
        el.animate([{ transform: middle }, { transform: "none" }], { duration: 760, easing: "cubic-bezier(.45,0,.25,1)" });
        fly.cancel();
        await play(760, book.swing);
      }
      cover.hidden = true;
      draw(under, mine.open);
      draw(over);
      rest();
      sheets.slice(0, 2).forEach((s) => still.matches || s.animate([{ opacity: 0 }, { opacity: 1 }], 260));
      setBusy(false);
    },
    async close(spine) {
      if (still.matches || small.matches) return;
      setBusy(true);
      sheets.forEach((s) => (s.hidden = true));
      draw(under);
      const middle = "translate(-19.9%,0) perspective(1600px) rotateY(0deg)";
      const slide = el.animate([{ transform: "none" }, { transform: middle }], { duration: 420, easing: "ease-in", fill: "both" });
      await play(420, (t) => book.swing(1 - t));
      const fly = el.animate([{ transform: middle }, { transform: book.away(spine) }], { duration: 380, easing: "cubic-bezier(.6,0,.8,.4)", fill: "both" });
      await fly.finished.catch(() => {});
      draw(over);
      cover.hidden = true;
      setTimeout(() => { slide.cancel(); fly.cancel(); });
    },
    redraw() { if (!busy && !small.matches) { draw(under, art[key]?.open); draw(over); } },
  };
  prev.addEventListener("click", () => book.turnTo(at - 1));
  next.addEventListener("click", () => book.turnTo(at + 1));
  el.addEventListener("click", (e) => {
    const link = e.target.closest("[data-spread]");
    if (!link) return;
    e.preventDefault();
    if (small.matches) $(link.hash.slice(1)).scrollIntoView({ behavior: still.matches ? "auto" : "smooth" });
    else book.turnTo(+link.dataset.spread);
  });
  book.keys = (e) => {
    if (small.matches) return;
    if (e.key === "ArrowRight") book.turnTo(at + 1);
    if (e.key === "ArrowLeft") book.turnTo(at - 1);
  };
  return book;
}
const volumes = Object.fromEntries([...document.querySelectorAll(".book")].map((el) => [el.id, makeBook(el)]));

/* ---- The flight from the desk to the shelf is a short film of the same room ---- */
const fly = $("fly");
const film = (name) => (fly.canPlayType('video/webm; codecs="vp9"') ? `img/${name}.webm` : `img/${name}.mp4`);
const films = {};
const fetchFilm = (name) => (films[name] ??= fetch(film(name)).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => URL.createObjectURL(b)).catch(() => film(name)));
async function flight(name) {
  const src = await Promise.race([fetchFilm(name), wait(2500)]);
  if (!src) return;
  fly.src = src;
  try {
    await fly.play();
    room.classList.add("flying");
    fly.classList.add("on");
    await Promise.race([new Promise((r) => fly.addEventListener("ended", r, { once: true })), wait(3500)]);
  } catch { /* no film, so just cut to the shelf */ }
}
const land = () => { fly.classList.remove("on"); room.classList.remove("flying"); };

/* ---- What's open follows the address, so Back and shared links work ---- */
const pages = $("pages");
const contents = $("projects");
contents.id = "contents"; // so #projects opens the shelf instead of jumping down the page
const front = $("front");
front.id = "paper";
front.tabIndex = -1;
const skip = document.querySelector(".skip");
skip.hash = "#paper";
skip.addEventListener("click", (e) => {
  e.preventDefault();
  small.matches ? front.focus() : go("#front");
});

function paper(state) {
  html.classList.remove("low", "up", "away");
  html.classList.add(state);
  front.inert = state !== "up" && !small.matches;
}
paper("low");

const open = (d) => d.open || d.showModal();
let shown = null, opener = null, from = "", routed = null, turn = 0;
const spineOf = (book) => shelf.open && $("spines").querySelector(`[href="#${book.el.id}"]`);

async function putBack(quick) {
  if (!shown) return;
  const book = shown;
  shown = null;
  if (!quick) await book.close(spineOf(book));
  if (shown === book) return;
  pages.append(book.el);
}
async function route(first) {
  const mine = ++turn; // a newer click cancels an older one that is still waiting
  const stale = () => mine !== turn;
  routed = location.hash;
  const hash = location.hash.slice(1);
  const book = Object.hasOwn(volumes, hash) && volumes[hash];

  if (book) {
    if (shown === book) return;
    if (!read.open) { opener = document.activeElement; from = shelf.open ? "#projects" : html.classList.contains("up") ? "#front" : ""; }
    if (shown) await putBack(small.matches);
    if (stale()) return;
    shown = book;
    read.append(book.el);
    book.el.querySelector(".shut").textContent = shelf.open ? "Back to the shelf" : "Close the book";
    book.el.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
    open(read);
    read.scrollTop = 0;
    if (small.matches) book.flat();
    else {
      if (!shelf.open) paper("away");
      await book.open(spineOf(book));
      if (stale()) return;
    }
    book.el.querySelector("h2").focus({ preventScroll: true });
    return;
  }
  const wasReading = read.open;
  if (wasReading) {
    await putBack();
    if (stale()) return;
    read.close();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }
  if (hash === "projects") {
    if (small.matches) return contents.scrollIntoView();
    if (shelf.open) return;
    const film = !first && !still.matches && !wasReading;
    const held = html.classList.contains("up");
    paper("away");
    const near = loadShelf();
    if (film) {
      await wait(held ? 380 : 120);
      if (stale()) return;
      await flight("fly");
    }
    await near;
    if (stale()) return land();
    open(shelf);
    $("back").focus({ preventScroll: true });
    setTimeout(land, 450);
    return;
  }
  if (shelf.open) {
    tidy();
    if (!still.matches && !small.matches) {
      flight("back").then(() => { land(); if (!stale()) paper(hash === "front" ? "up" : "low"); });
      await wait(60);
      shelf.close();
      return;
    }
    shelf.close();
  }
  land();
  paper(hash === "front" ? "up" : "low");
  if (hash === "front" && !small.matches && !wasReading && !first) front.focus({ preventScroll: true });
}
function go(hash) {
  try {
    history.pushState(null, "", hash || location.pathname + location.search);
  } catch {
    location.hash = hash; // some embedded previews don't allow pushState
  }
  route();
}
const shutBook = () => go(shelf.open ? "#projects" : from);
const shutShelf = () => go("");
const putDown = () => { go(""); $("lift").focus({ preventScroll: true }); };

// Following a link fires both of these, so only act on the first
for (const e of ["hashchange", "popstate"]) addEventListener(e, () => location.hash === routed || route());
$("lift").addEventListener("click", () => go("#front"));
$("putdown").addEventListener("click", putDown);
$("hold").addEventListener("click", (e) => { if (e.target === $("hold") && html.classList.contains("up")) putDown(); });
addEventListener("keydown", (e) => {
  if (read.open) return shown?.keys(e);
  if (e.key === "Escape" && !shelf.open && html.classList.contains("up")) putDown();
});
// Scrolling is the first thing people try, so it picks the paper up
addEventListener("wheel", (e) => {
  if (e.deltaY > 8 && html.classList.contains("low") && !shelf.open && !read.open && !small.matches) go("#front");
}, { passive: true });
read.addEventListener("cancel", (e) => { e.preventDefault(); shutBook(); });
shelf.addEventListener("cancel", (e) => { e.preventDefault(); shutShelf(); });
// Browsers can close a dialog themselves on a second Escape, so keep the address in step
read.addEventListener("close", () => { if (shown && !read.open) shutBook(); });
shelf.addEventListener("close", () => { if (location.hash === "#projects" && !shelf.open && !small.matches) shutShelf(); });
read.addEventListener("click", (e) => { if (e.target === read || e.target.closest(".shut")) shutBook(); });
$("back").addEventListener("click", shutShelf);
small.addEventListener("change", () => {
  if (small.matches && shelf.open) shelf.close();
  if (small.matches) { shown?.flat(); front.inert = false; } else { route(); shown?.open(); live(); }
});
addEventListener("resize", () => shown?.redraw());
// Fetch what comes next as soon as someone heads for it
for (const a of document.querySelectorAll('a[href^="#"]')) {
  const get = () => {
    if (small.matches || still.matches) return;
    const id = a.hash.slice(1);
    if (id === "projects") { loadShelf(); fetchFilm("fly").then(() => fetchFilm("back")); }
    else if (volumes[id]) loadBook(volumes[id].el.dataset.key);
  };
  for (const e of ["pointerenter", "focus"]) a.addEventListener(e, get, { once: true });
}

/* ---- Glowing motes drifting in the air ---- */
const awake = [];
function motes(canvas, count, busy) {
  const c = canvas.getContext("2d");
  const glow = document.createElement("canvas");
  glow.width = glow.height = 64;
  const g = glow.getContext("2d"), fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  fade.addColorStop(0, "rgba(255,244,214,1)");
  fade.addColorStop(0.12, "rgba(255,214,140,.75)");
  fade.addColorStop(0.4, "rgba(255,180,90,.14)");
  fade.addColorStop(1, "rgba(255,170,80,0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  const r = Math.random;
  const all = Array.from({ length: count }, () => ({ x: r(), y: r(), z: 0.35 + r() * r() * 1.3, a: r() * 7, b: 0.4 + r() * 0.8, v: 0.004 + r() * 0.008 }));
  awake.push((t, dt) => {
    if (!busy()) return;
    const w = Math.round(canvas.clientWidth), h = Math.round(canvas.clientHeight);
    if (canvas.width !== w) Object.assign(canvas, { width: w, height: h });
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    for (const m of all) {
      m.y -= m.v * dt;
      if (m.y < -0.03) { m.y = 1.03; m.x = r(); }
      const x = m.x + 0.018 * Math.sin(t * 0.23 * m.b + m.a) + 0.007 * Math.sin(t * 0.9 * m.b + m.a * 3) + look.x * 0.006 * m.z;
      const s = m.z * w * 0.0062;
      c.globalAlpha = 0.62 * (0.35 + 0.65 * Math.sin(t * m.b * 0.8 + m.a * 5) ** 2) * Math.min(1, 8 * Math.min(m.y + 0.03, 1.03 - m.y));
      c.drawImage(glow, x * w - s, (m.y + look.y * 0.004 * m.z) * h - s, s * 2, s * 2);
    }
  });
}

/* ---- The living room: each light was rendered by itself, so they can flicker one by one ---- */
const look = { x: 0, y: 0, gx: 0, gy: 0 };
addEventListener("pointermove", (e) => {
  look.gx = (e.clientX / innerWidth - 0.5) * 2;
  look.gy = (e.clientY / innerHeight - 0.5) * 2;
}, { passive: true });

// Each flame: which group it belongs to, where its wick is (percent of the picture), and its size
const FLAMES = [
  ["B", 43.628, 7.343, 0.00428, 0.432],
  ["B", 44.089, 8.137, 0.00397, 0.374],
  ["B", 47.206, 4.27, 0.00454, 0.479],
  ["B", 47.671, 10.485, 0.00378, 0.338],
  ["B", 52.329, 9.964, 0.00378, 0.338],
  ["B", 52.794, 4.896, 0.00454, 0.479],
  ["B", 55.911, 9.599, 0.00397, 0.374],
  ["B", 56.372, 5.766, 0.00428, 0.432],
  ["D", 45.616, 50.807, 0.00448, 0.469],
  ["D", 76.893, 43.492, 0.00311, 0.215],
  ["D", 77.922, 42.489, 0.00311, 0.215],
  ["D", 78.951, 43.492, 0.00311, 0.215],
];
const LIGHTS = ["moon", "chandelier", "lamp", "candles", "beam", "depth"];
const RANGE = [1.0791, 0.5415, 2.0117, 0.3022, 0.066];

const VERT = `attribute vec2 p;uniform vec4 box;varying vec2 v;void main(){v=p;gl_Position=vec4(box.xy+(p*2.-1.)*box.zw,0,1);}`;
const NOISE = `
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;
const ROOM = `precision highp float;varying vec2 v;uniform sampler2D t0,t1,t2,t3,t4,t5;uniform vec4 on;uniform float beam,range[5],T;uniform vec2 look;${NOISE}
vec3 g(sampler2D t,vec2 u,float r){return pow(texture2D(t,u).rgb,vec3(2.4))*r;}
void main(){
vec2 u=vec2(v.x,1.-v.y);
float d=texture2D(t5,u).r;u+=look*(d-.45)*.007;d=texture2D(t5,u).r;u=vec2(v.x,1.-v.y)+look*(d-.45)*.007;u=clamp(u,.001,.999);
vec2 q=vec2(u.x*1.6+u.y*.55,u.y*.5);
float mist=.45+.75*n(q*5.+vec2(T*.05,-T*.03))+.35*n(q*13.+vec2(-T*.07,T*.04));
vec3 c=g(t0,u,range[0])*on.x+g(t1,u,range[1])*on.y+g(t2,u,range[2])*on.z+g(t3,u,range[3])*on.w+g(t4,u,range[4])*beam*mist;
c*=1.9725;
c=mat3(.842479,.0423283,.0423757,.0784336,.8784686,.0784336,.0792237,.0791661,.879143)*c;
c=clamp((log2(max(c,1e-10))+12.47393)/16.499999,0.,1.);
vec3 a=c*c,b=a*a;c=15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
c=mat3(1.196879,-.0528969,-.0529716,-.0980209,1.1519031,-.0980435,-.0990297,-.0989612,1.1510737)*c;
c=clamp(c,0.,1.);float l=dot(c,vec3(.2126,.7152,.0722));c=clamp(l+(c-l)*1.12,0.,1.);
c=pow(c,vec3(1.06))+(h(v*917.+fract(T))-.5)/255.;
gl_FragColor=vec4(c,1);}`;
const FLAME = `precision highp float;varying vec2 v;uniform float T,seed,on;${NOISE}
void main(){
vec2 p=vec2((v.x-.5)*6.,v.y*6.-2.);
float y=clamp(p.y,0.,2.4);
float sway=(n(vec2(T*1.7+seed*9.,y*.7-T*2.2))-.5)*.62*y+(n(vec2(T*.6,seed*7.))-.5)*.5*y;
float tall=1.55+.55*n(vec2(T*3.1,seed*31.));
float t=p.y/tall;
float w=.36*sqrt(clamp(t+.10,0.,1.))*pow(clamp(1.-t,0.,1.),.62)*1.55;
float e=abs(p.x-sway*.6)/max(w,.001);
float body=smoothstep(1.,.35,e)*step(-.1,t)*step(t,1.);
float core=smoothstep(.75,0.,e)*smoothstep(1.,.25,t);
float r=length(p-vec2(sway*.3,.7));
float halo=.26*exp(-r*1.5)+.05*exp(-r*.75)-.012;
halo=max(halo,0.)*smoothstep(3.,1.8,length((v-.5)*6.));
vec3 c=body*mix(vec3(1.,.42,.08),vec3(1.,.80,.42),core)+core*vec3(.35,.32,.28)+halo*vec3(1.,.56,.22);
c+=vec3(.05,.10,.30)*smoothstep(.22,0.,abs(t+.0))*smoothstep(1.,.3,e);
gl_FragColor=vec4(c*on,1);}`;

let started;
function live() {
  if (started || small.matches) return;
  started = true;
  const canvas = $("live");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return;
  const make = (frag) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    const seen = {};
    return { p, ok: gl.getProgramParameter(p, gl.LINK_STATUS), u: (k) => (seen[k] ??= gl.getUniformLocation(p, k)) };
  };
  const base = make(ROOM), fire = make(FLAME);
  if (!base.ok || !fire.ok) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const size = devicePixelRatio * innerWidth > 1500 ? "" : "-s";
  const maps = LIGHTS.map((name) => picture(`img/light-${name}${name === "depth" || name === "beam" ? "" : size}.webp`));
  Promise.all(maps.map((m) => m.decode())).then(() => {
    maps.forEach((m, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m);
      for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    });
    gl.useProgram(base.p);
    maps.forEach((_, i) => gl.uniform1i(base.u(`t${i}`), i));
    gl.uniform1fv(base.u("range"), RANGE);
    lamp.classList.add("on");
    let bulb = 1, born = 0;
    // Smooth random flicker, different for every seed
    const noise = (x) => { const i = Math.floor(x), f = x - i, r = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }; return r(i) + (r(i + 1) - r(i)) * f * f * (3 - 2 * f); };
    const flicker = (t, seed) => 0.8 + 0.24 * noise(t * 2.3 + seed * 50) + 0.18 * noise(t * 7.1 + seed * 90) - 0.24 * Math.max(0, noise(t * 0.9 + seed * 20) - 0.72) * 3;
    const paint = (t) => {
      born ||= t;
      const w = Math.min(2048, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.5))), h = Math.round(w / 1.6);
      if (canvas.width !== w) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      // The candles light one after another when the page opens
      const lit = FLAMES.map((_, i) => (still.matches ? 1 : Math.min(1, Math.max(0, (t - born - 0.5 - i * 0.13) / 0.35))));
      const group = (g) => { const f = lit.filter((_, i) => FLAMES[i][0] === g); return f.reduce((a, b) => a + b, 0) / f.length; };
      bulb += ((lamp.getAttribute("aria-pressed") === "true" ? 1 : 0) - bulb) * 0.12;
      if (still.matches) bulb = Math.round(bulb + (lamp.getAttribute("aria-pressed") === "true" ? 0.4 : -0.4));
      gl.disable(gl.BLEND);
      gl.useProgram(base.p);
      gl.uniform4f(base.u("box"), 0, 0, 1, 1);
      gl.uniform4f(base.u("on"), 0.8, group("B") * flicker(t, 1), 1.2 * bulb, group("D") * flicker(t, 2));
      gl.uniform1f(base.u("beam"), 0.8 * (0.72 + 0.4 * noise(t * 0.13)));
      gl.uniform1f(base.u("T"), t % 1000);
      gl.uniform2f(base.u("look"), look.x, look.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      gl.useProgram(fire.p);
      FLAMES.forEach(([, x, y, k, d], i) => {
        const bw = k * 6, bh = bw * 1.6; // a box six flame-widths across, with the wick a third of the way up
        const px = x / 50 - 1 - look.x * (d - 0.45) * 0.014, py = 1 - y / 50 + look.y * (d - 0.45) * 0.014;
        gl.uniform4f(fire.u("box"), px, py + bh * (0.5 - 1 / 3) * 2, bw, bh);
        gl.uniform1f(fire.u("T"), still.matches ? 3 : t % 1000);
        gl.uniform1f(fire.u("seed"), i * 0.37 + 0.1);
        gl.uniform1f(fire.u("on"), lit[i] * (0.8 + 0.25 * flicker(t, i + 3)));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
      canvas.classList.add("on");
    };
    let lost = false;
    canvas.addEventListener("webglcontextlost", () => { lost = true; canvas.classList.remove("on"); });
    if (still.matches) {
      paint(1);
      lamp.addEventListener("click", () => setTimeout(() => paint(1)));
      addEventListener("resize", () => paint(1));
    } else awake.push((t) => { if (!lost && !shelf.open && !room.classList.contains("flying")) paint(t); });
  }).catch(() => {}); // the plain picture stays

  if (!still.matches) {
    motes($("motes"), 46, () => !shelf.open);
    motes($("dust"), 26, () => shelf.open);
    let before = 0;
    const loop = (ms) => {
      requestAnimationFrame(loop);
      const t = ms / 1000, dt = Math.min(0.1, t - before);
      before = t;
      if (small.matches) return;
      look.x += (look.gx - look.x) * 0.05;
      look.y += (look.gy - look.y) * 0.05;
      awake.forEach((f) => f(t, dt));
    };
    requestAnimationFrame(loop);
  }
}
lamp.addEventListener("click", () => lamp.setAttribute("aria-pressed", lamp.getAttribute("aria-pressed") !== "true"));
live();
route(true);
// Once everything visible has loaded, quietly fetch the flight to the shelf
addEventListener("load", () => setTimeout(() => {
  if (!small.matches && !still.matches && !navigator.connection?.saveData) { fetchFilm("fly"); loadShelf(); }
}, 1500));
