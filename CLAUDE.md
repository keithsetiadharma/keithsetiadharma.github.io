# Portfolio site

Keith Setiadharma's portfolio, live at https://keithsetiadharma.com. Its job is to help Keith land a Summer 2027 software co-op. Judge every change against that.

## Current state

Plain HTML and CSS. No build step, no dependencies, no JavaScript.

- `index.html`: home page, with the project case studies on the same page
- `resume.html`: web resume, and the source for `resume.pdf`
- `style.css`: styles for `index.html` (`resume.html` has its own)
- `sprites/`: Moegotchi pixel art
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

The photo isn't on the site yet. A comment in `index.html` marks where it goes.

**A plain list of projects always exists.** However themed the site gets, all projects stay reachable as a simple, skimmable list.

**Accessible.** Everything works by keyboard with a visible focus outline. Images have alt text, or empty alt text if decorative. Text has strong contrast in light and dark mode. Motion is turned off under `prefers-reduced-motion`. Keep the skip link.

**Works on phones.** Check at 360px wide. No sideways scrolling.

**Fast.** Compress images and lazy-load any below the first screen.

**Original art only.** Art, fonts and sounds are original or properly licensed. Real text stays real text, never baked into an image.

## Content

- Never invent facts, numbers, quotes or results. If something is missing, ask Keith.
- Case studies cover the problem, how it works, the challenges and what's next. The award or event, Keith's role, the stack and the links come first.
- Say what Keith did and what teammates did. Desire Path was a team of 4, and he worked on the backend.
- Write in first person, in plain and specific words. Body lines stay under 80 characters.
- If a fact appears in both `index.html` and the resume, change both.

## Where it's going

The next version is a candlelit gothic study. A newspaper on the desk is the front page, books on the shelves are projects, and frames on the wall hold highlights. The plan is a static Next.js export with TypeScript, Tailwind CSS and Framer Motion, with one data file per project and one template for every project page.

Don't start the theme or the move to Next.js unless Keith asks. The art style, pixel art or layered illustration, isn't decided yet. If the theme and the 30-second test conflict, the test wins.
