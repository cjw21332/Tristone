# Tri-Stone — Company website

Public portfolio and inquiry site for Tri-Stone Construction Services: recent work, services, and a project inquiry form that saves to the Flask/MongoDB backend.

![Website](../docs/screenshots/website/01-home-hero.jpg)

## Run

```bash
cd website
npm install
npm run dev -- --port 5174     # http://localhost:5174
npm run build                  # production build in dist/
```

Optional contact API (`backend/`, needs Python 3 and MongoDB):

```powershell
cd website/backend
./setup.ps1 -RunBackend
```

Copy `backend/.env.example` → `backend/.env` and set `MONGO_URI`, `ALLOWED_ORIGINS` (the site's URL) and a long random `ADMIN_TOKEN`. The site reads the API address from `VITE_API_URL` (see `.env.example`). If the API is unreachable, the form says so and offers a prefilled email instead.

## Before launch

- **Replace placeholder contact details** in `src/data/site.js` (email, phone, address, map link). They were carried over from the original site.
- **Project photos are ~500 px wide.** Swap in higher-resolution originals in `public/images/projects/` for a sharper hero.
- **Captions only describe what each photo shows.** Add real project names, locations and years in `src/data/site.js` where you have them.

## Structure

```
public/brand              logo (dark / light), favicon
public/images/projects    portfolio photos
src/data/site.js          all copy, contact details, services, projects
src/lib/api.js            inquiry submission, local-date helper
src/components            Header, Hero, Work, Lightbox, Services, Contact, Footer
src/components/ui         focus-cards (adapted from Aceternity UI)
src/index.css             design tokens + transitions.dev menu / modal motion
backend/app.py            Flask API: POST /api/contacts (public), admin routes need X-Admin-Token
```

## Design notes

Built as a builder's site board: concrete-grey paper, charcoal steel, and the logo's safety orange used only for actions. Headings use condensed Archivo, like site signage, and body text uses regular Archivo. Corners are square and dividers are hairline rules, with the real photos shown large. There are no invented stats, testimonials or awards.
