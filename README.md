# Quelm — Stochastic Decision Engine

A static site (`index.html` is the entire frontend — pre-compiled, self-contained,
zero CDN dependency) plus one Vercel serverless function (`api/simulate.js`)
that relays requests to Google's Gemini API, keeping your API key off the client.

## Why the serverless function exists

Gemini's API does not support being called directly from browser JavaScript —
the browser blocks it as a CORS failure ("Failed to fetch"). The frontend calls
`/api/simulate` on the same domain; that function holds the real key server-side
and forwards the request to Gemini. This is not optional — without it, the
Engine page cannot work as a plain static site.

## Important: no vercel.json

This project deploys correctly with **no `vercel.json` file**. Vercel's
zero-config detection handles a plain `index.html` + `api/` folder automatically.
Adding a `vercel.json` with `outputDirectory` (meant for projects with a build
step) breaks routing to `/` here, since there is no build step — don't add one.

## 1. Push to GitHub

```bash
git init
git add .
git commit -m "Quelm - initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## 2. Deploy to Vercel

**Recommended: via the Vercel dashboard + GitHub integration**
1. Go to [vercel.com/new](https://vercel.com/new)
2. Import the GitHub repo you just pushed
3. Leave all build settings as default (no framework, no build command — Vercel
   will detect this automatically)
4. Before the first deploy finishes, or right after, add an environment variable:
   - **Name:** `GEMINI_API_KEY`
   - **Value:** your key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
5. Deploy. Every future `git push` to `main` auto-deploys from now on.

**Alternative: via CLI**
```bash
npm install -g vercel
vercel login
vercel --prod
vercel env add GEMINI_API_KEY
# paste your key, select "Production"
vercel --prod   # redeploy so the env var takes effect
```

## Project structure

```
quelm/
├── api/
│   └── simulate.js   ← serverless function, calls Gemini, hides the key
├── index.html         ← the entire frontend (React + ReactDOM inlined)
├── package.json
└── .gitignore
```

## Local testing

```bash
vercel dev
```

This runs the static file and the serverless function together locally.
Create a `.env.local` file with `GEMINI_API_KEY=...` for local testing.
