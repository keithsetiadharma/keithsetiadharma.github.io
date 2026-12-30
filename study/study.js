// The page works without this file. It adds the shelf, the books that slide out and the lamp.
const $ = (id) => document.getElementById(id);
const room = $("room"), shelf = $("shelf"), read = $("read"), note = $("note"), lamp = $("lamp");
const phone = matchMedia("(max-width:759px)");
const still = matchMedia("(prefers-reduced-motion:reduce)");

// Where each book sits on the shelf picture, in percent: left, top, width, height.
// "label" has five positions, from pushed in to fully pulled out. They come from the 3D scene.
const PLACE = {
  moe: { picture: [18.28, 15.92, 18.54, 74.42], label: [[26.07, 26.1, 5.85, 47.94], [25.43, 26.98, 6.01, 49.22], [24.75, 27.91, 6.17, 50.57], [24.04, 28.89, 6.35, 52.0], [23.28, 29.93, 6.53, 53.52]] },
  dp: { picture: [25.0, 20.08, 17.97, 70.33], label: [[32.09, 29.79, 5.32, 44.25], [31.61, 30.77, 5.46, 45.44], [31.11, 31.8, 5.61, 46.68], [30.57, 32.9, 5.77, 48.0], [30.01, 34.05, 5.94, 49.4]] },
  st: { picture: [31.15, 18.0, 16.35, 72.42], label: [[37.59, 27.95, 3.9, 46.09], [37.26, 28.88, 4.0, 47.33], [36.91, 29.86, 4.11, 48.63], [36.54, 30.89, 4.23, 50.0], [36.15, 31.99, 4.35, 51.46]] },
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
// Fetch the close-up as soon as someone heads for it
for (const a of document.querySelectorAll('a[href="#projects"]')) {
  for (const e of ["pointerenter", "focus"]) a.addEventListener(e, () => phone.matches || loadShelf(), { once: true });
}

/* ---- What's open follows the address, so Back and shared links work ---- */
const pages = $("pages");
const contents = $("projects");
contents.id = "contents"; // so #projects opens the shelf instead of jumping down the page

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const open = (d) => d.open || d.showModal();
let shown = null, opener = null, turn = 0;

function putBack() {
  if (shown) pages.append(shown);
  shown = null;
}
async function route(first) {
  const mine = ++turn; // a newer click cancels an older one that is still waiting
  const hash = location.hash.slice(1);
  const page = hash && [...document.querySelectorAll(".book")].find((b) => b.id === hash);

  if (page) {
    if (!read.open) opener = document.activeElement;
    putBack();
    shown = page;
    read.append(page);
    page.querySelector(".shut").textContent = shelf.open ? "Back to the shelf" : "Close";
    page.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
    open(read);
    read.scrollTop = 0;
    page.querySelector("h2").focus({ preventScroll: true });
    return;
  }
  const wasReading = read.open;
  if (wasReading) {
    read.close();
    putBack();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }
  if (hash === "projects") {
    if (phone.matches) return contents.scrollIntoView();
    if (shelf.open) return;
    const zoom = !first && !still.matches && !wasReading && scrollY < innerHeight / 2;
    if (zoom) room.classList.add("near");
    await Promise.all([loadShelf(), zoom && wait(520)]);
    if (mine !== turn) return room.classList.remove("near");
    open(shelf);
    $("back").focus({ preventScroll: true });
    return;
  }
  room.classList.remove("near");
  if (shelf.open) { shelf.close(); tidy(); }
}
function go(hash) {
  try {
    history.pushState(null, "", hash || location.pathname + location.search);
  } catch {
    location.hash = hash; // some embedded previews don't allow pushState
  }
  route();
}
const shutBook = () => go(shelf.open ? "#projects" : "");
const shutShelf = () => go("");

addEventListener("hashchange", () => route());
addEventListener("popstate", () => route());
read.addEventListener("cancel", (e) => { e.preventDefault(); shutBook(); });
shelf.addEventListener("cancel", (e) => { e.preventDefault(); shutShelf(); });
// Browsers can close a dialog themselves on a second Escape, so keep the address in step
read.addEventListener("close", () => { if (shown && !read.open) shutBook(); });
shelf.addEventListener("close", () => { if (location.hash === "#projects" && !shelf.open && !phone.matches) shutShelf(); });
read.addEventListener("click", (e) => { if (e.target === read || e.target.closest(".shut")) shutBook(); });
$("back").addEventListener("click", shutShelf);
phone.addEventListener("change", () => { if (phone.matches && shelf.open) read.open ? shelf.close() : shutShelf(); });

/* ---- Lamp: swaps in a picture of the same room, lit only by the moon ---- */
const unlit = $("unlit");
const loadDark = () => {
  if (!unlit.src) unlit.src = devicePixelRatio * innerWidth > 1500 ? "img/unlit-2560.webp" : "img/unlit-1280.webp";
};
lamp.addEventListener("pointerenter", loadDark);
lamp.addEventListener("focus", loadDark);
lamp.addEventListener("click", async () => {
  loadDark();
  const on = lamp.getAttribute("aria-pressed") !== "true";
  lamp.setAttribute("aria-pressed", on);
  await unlit.decode().catch(() => {});
  room.classList.toggle("off", lamp.getAttribute("aria-pressed") === "false");
});

/* ---- The room darkens as the newspaper covers it ---- */
const dim = () => ($("dim").style.opacity = Math.min(0.62, (scrollY / innerHeight) * 0.75));
addEventListener("scroll", dim, { passive: true });
dim();
route(true);
