# Portfolio site

Keith Setiadharma's portfolio, live at https://keithsetiadharma.com. Its job is to help Keith land a Summer 2027 software co-op. Judge every change against that.

## Current state

Plain HTML and CSS. No build step, no dependencies. JavaScript is only in `home.js` and `study/`.

- `index.html`: home page, with the project case studies on the same page
- `resume.html`: web resume, and the source for `resume.pdf`
- `style.css`: styles for `index.html` (`resume.html` has its own). It's linked as `style.css?v=N`. Raise N whenever it changes, or returning visitors see the new page with old styles.
- `home.js`: plays the two videos at the top and opens a project when a link points to it. Linked as `home.js?v=N`, same rule. Without it, the page still shows and links to everything.
- `video/`: muted recordings of the projects running, for the showcase. Keep each under about 500 KB.
- `images/`: project pictures, and Keith's photo once he adds it
- `favicon.svg`: the browser icon, a white K on dark blue
- `study/`: the gothic study version, at `/study/` (see below). The home page has one "Enter the study" button, in the top bar.
- `CNAME`: the custom domain. Don't delete or edit it.
- `.nojekyll`: makes GitHub Pages serve the files as they are

## Commands

- Preview: `python3 -m http.server 8000`, then open http://localhost:8000
- After editing `resume.html`, print it to PDF from Chrome (Letter, headers and footers off), save it as `resume.pdf`, and check it still fits on one page.

## Git and deploying

- **Pushing to `main` publishes the site.** GitHub Pages deploys it within a minute or two.
- Make each change on its own branch. Merge or push to `main` only when Keith says to.
- Run `git pull` before starting. Changes can also come from elsewhere.
- Keep commits small, with messages that say what changed for a visitor.
- The repo is public. Never commit keys, phone numbers, home addresses or private notes.

## Rules that must always hold

**The 30-second test.** On a laptop or a phone, a first-time visitor gets:

- With no clicks: Keith's name, photo, bio and what he is looking for
- With no clicks: links to his resume, email, GitHub and LinkedIn
- With no clicks: that Moegotchi won Best Solo Hack at Fall Hacks 26
- Within two clicks: any project's case study

The photo is still a dashed placeholder frame. A comment above it in `index.html` has the `<img>` tag to swap in. Photo: 800 x 1000.

**A plain list of projects always exists.** However themed the site gets, all projects stay reachable as a simple, skimmable list.

**Accessible.** Everything works by keyboard with a visible focus outline. Images have alt text, or empty alt text if decorative. Text has strong contrast. Motion is turned off under `prefers-reduced-motion`. Keep the skip link.

**Works on phones.** Check at 360px wide. No sideways scrolling.

**Fast.** Compress images and lazy-load any below the first screen.

**Original art only.** Art, fonts and sounds are original or properly licensed. Real text stays real text, never baked into an image.

## Look

- Modern and plain: dark blue (`--blue`) with shades of white. The colours are variables at the top of `style.css`. Don't add other accent colours.
- One light theme on purpose. The page looks the same when a device is in dark mode.
- Host Grotesk, in weights 400 and 500 only. The resume still uses Red Hat.
- Keep it clean. A project shows only its pictures and name, and the details sit in a dropdown.
- It must not look AI-made. Avoid pill buttons, tinted boxes, big rounded cards, soft shadows, heavy tight headlines, taglines under every title, and icons in circles. Use plain text links, real screenshots and white space.
- Don't use Moegotchi art as the site's branding.

## The home page

- Clean, minimal and fluid. Order: links, a short introduction with the photo beside it, both projects running, the pictures for each project, footer.
- "Enter the study" is the only button style on the page. Every other link is plain underlined text.
- The two videos play side by side on a flat dark blue band. They stop when off screen, have a Pause button, and don't start by themselves under `prefers-reduced-motion`.
- A project's pictures are all visible at once. Never make visitors scroll sideways. They rise into place as you scroll, which with the phone's slight drift is the only scroll motion.
- Don't repeat a link further down the page.
- Keith's brother has a site too. Follow its restraint, never its layout or words.
- `video/moegotchi.mp4` is the real extension in its mock mode, on made-up pages. `video/desire-path.mp4` is the real frontend in its demo mode, with its built-in sample routes and a sped-up run.
- To add a project: an `<article>` with a `.shots` row of pictures, its name and a `<details>`.

## The study

A second front end with the same facts. The plain site stays the home page and the plain list of projects.

- Laptop and up (1000 x 560 or larger): a rendered room with candles, moonbeams and motes. A small newspaper floats at the bottom and is picked up to read. "Projects" puts it down and flies the camera to the bookshelf, where books slide out, open, and turn their pages. The resume is a book too, titled just "Resume", with the PDF link on its first page.
- Anything smaller: only the newspaper, and books read straight down. Phones must never download the room pictures or films.
- `study/index.html` holds all the text, so it works without JavaScript. `study.js` adds everything that moves. Raise `?v=N` on `study.css` and `study.js` when they change.
- The look: moonlit dark wood, candlelight, black leather, grey newsprint, blackletter only for Keith's name. One chair. Moegotchi art appears only for the Moegotchi project.
- Words you can press have no box. They light up like gilt when you point at them (`.lit`).
- The pictures are renders of an original 3D scene, which isn't in this repo. Positions in `study.css` (`.case`, `.route`, `.lamp`, `.portrait`) and in `PLACE`, `COVER`, `LEAF` and `FLAMES` in `study.js` come from that scene, so they must change if the camera does.
- The living room is WebGL without a library. Each light was rendered alone (`img/light-*.webp`) and `study.js` adds them up, so each can flicker. `room-*` is the still picture shown first, and kept if WebGL is missing.
- `img/fly` and `img/back` (.webm, .mp4) are the flight to the shelf and back.
- A book is `<article class="book">` in `#pages`: one `<section class="page">` for each page, two to a spread. `data-key` names its pictures: `open-KEY`, `KEY-00` to `KEY-11` for the cover opening, `KEY1` to `KEY4` for sliding out of the shelf. All books share `turn-*`. A new book also needs a line in the contents list and a link in `#spines`.
- Keep each page short enough to fit above the buttons at 1000 x 560.
- Under `prefers-reduced-motion` nothing flickers, floats, flies or turns.
- `img/moegotchi.webp` is the real extension in its mock mode, on a made-up video page.
- When a fact changes on the plain site, change it here too.

## Content

- Never invent facts, numbers, quotes or results. If something is missing, ask Keith.
- As little text as possible. A dropdown holds one sentence on what the project is, the award or event, Keith's role, the stack, the code link and one or two short points.
- Say what Keith did and what teammates did. Desire Path was a team of 4, and he worked on the backend.
- Write in first person, in plain and specific words. Body lines stay under 80 characters.
- If a fact appears in both `index.html` and the resume, change both.

## Where it's going

The plain site is the main site. The study is live at `/study/` as an extra, by Keith's choice. Don't move to Next.js unless Keith asks.
