# DomainFinder — frontend

React + Vite single-page app for [DomainFinder](https://github.com/mansuri-sabit/Domain_names):
a domain search box, the **Genie** AI name generator, and a results table showing
`.com`/`.in` availability. Talks to the DomainFinder backend API — see that repo
for the FastAPI service this calls.

## Local development

```bash
npm install
cp .env.example .env   # VITE_API_BASE_URL — defaults to http://localhost:8000/api/v1
npm run dev
```

Open the printed local URL (default http://localhost:5173). Requires the backend
running (locally or deployed) at the URL configured in `.env`.

## Build

```bash
npm run build   # outputs to dist/
```

## Docker

```bash
docker build -t domainfinder-frontend --build-arg VITE_API_BASE_URL=/api/v1 .
```

The image serves the built app via nginx (`nginx.conf`), proxying `/api/*` to a
`backend` host on the same Docker network — see the main repo's
`docker-compose.yml` for how this is wired together locally.

## Deploy to Render

This deploys as a standalone **static site**. Since Vite bakes `VITE_API_BASE_URL`
in at build time, it stays relative (`/api/v1`), and a rewrite rule proxies
`/api/*` to the backend's deployed URL — same trick as the local nginx setup,
so the browser's requests stay same-origin (no CORS needed). The backend is
currently live at `https://domain-names.onrender.com` — if it's ever
redeployed under a different URL, update the rewrite destination below (and
in `render.yaml`) to match.

### Option A — Blueprint (reads `render.yaml` automatically)

1. Push this repo to GitHub (already done if you're reading this from there).
2. Render dashboard → **New → Blueprint** → point it at this repo.
3. Deploy.

### Option B — New Static Site (manual)

1. Render dashboard → **New → Static Site** → point it at this repo.
2. **Root Directory**: leave blank.
3. **Build Command**: `npm ci && npm run build`
4. **Publish Directory**: `dist`
5. **Environment Variables**: add `VITE_API_BASE_URL` = `/api/v1`
6. After creation, go to the site's **Redirects/Rewrites** tab and add, in this
   order (order matters — first match wins):
   - Source `/api/*` → Destination `https://domain-names.onrender.com/api/*` → Action **Rewrite**
   - Source `/*` → Destination `/index.html` → Action **Rewrite**
