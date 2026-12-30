# Portfolio site

Keith Setiadharma's portfolio, live at https://keithsetiadharma.com. Its job is to help Keith land a Summer 2027 software co-op. Judge every change against that.

## Current state

Plain HTML and CSS. No build step, no dependencies. Only `study/` uses JavaScript.

- `index.html`: home page, with the project case studies on the same page
- `resume.html`: web resume, and the source for `resume.pdf`
- `style.css`: styles for `index.html` (`resume.html` has its own). It's linked as `style.css?v=N`. Raise N whenever it changes, or returning visitors see the new page with old styles.
- `images/`: Keith's photo and project thumbnails, once he adds them
- `favicon.svg`: the browser icon, a white K on dark blue
- `study/`: the gothic study version, at `/study/` (see below). The home page links to it in the footer.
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

The photo and thumbnails are still dashed placeholder frames. A comment above each one in `index.html` has the `<img>` tag to swap in. Photo: 800 x 1000. Thumbnails: 1600 x 1000.

**A plain list of projects always exists.** However themed the site gets, all projects stay reachable as a simple, skimmable list.

**Accessible.** Everything works by keyboard with a visible focus outline. Images have alt text, or empty alt text if decorative. Text has strong contrast. Motion is turned off under `prefers-reduced-motion`. Keep the skip link.

**Works on phones.** Check at 360px wide. No sideways scrolling.

**Fast.** Compress images and lazy-load any below the first screen.

**Original art only.** Art, fonts and sounds are original or properly licensed. Real text stays real text, never baked into an image.

## Look

- Modern and plain: dark blue (`--blue`) with shades of white. The colours are variables at the top of `style.css`. Don't add other accent colours.
- One light theme on purpose. The page looks the same when a device is in dark mode.
- Red Hat Display for headings, Red Hat Text for everything else.
- Keep it clean. A project shows only its thumbnail and name, and the details sit in a dropdown.
- Don't use Moegotchi art as the site's branding.

## The study

A second front end with the same facts. The plain site stays the home page and the plain list of projects.

- Desktop: a rendered room, with a newspaper that scrolls up over it and works as the menu. The bookcase opens a close-up of the shelf, where books slide out and open. The desk lamp switches off.
- Phones (under 760px): only the newspaper. They must never download the room pictures.
- `study/index.html` holds all the text, so it works without JavaScript. `study.js` adds the shelf, the books and the lamp. Raise `?v=N` on `study.css` and `study.js` when they change.
- The look: moonlit dark wood and black leather, grey newsprint, blackletter only for Keith's name. One chair. No yellow. Moegotchi art appears only for the Moegotchi project.
- The pictures are renders of an original 3D scene, which isn't in this repo. Positions in `study.css` (`.case`, `.route`, `.lamp`, `.portrait`) and in `PLACE` in `study.js` are percentages of those pictures, so they must change if the camera does.
- An opened book is text over a render of a real open book (`img/open-*.webp`), sized with the picture. Under 1000px wide or 600px tall it becomes a single page. Keep the text short enough to fit both pages.
- To add a book: an `<article class="book">` in `#pages` with its own open-book picture, a line in the contents list and a link in `#spines` with four pull-out pictures.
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
