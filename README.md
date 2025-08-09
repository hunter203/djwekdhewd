# GAAP Agent — Netlify (Functions-enabled)

React + Netlify Functions starter that answers GAAP questions.

## Deploy (GitHub → Netlify)
1. Push this folder to a new GitHub repo.
2. In Netlify, **New site from Git** → connect the repo.
3. Build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Environment variables (Site settings → Environment):
   - `OPENAI_API_KEY` = your key
   - (Optional) `NODE_VERSION` = `20`
5. Deploy. The function runs at `/.netlify/functions/chat`.

## Local dev
```bash
npm i
npm run dev
```
Then POST to the function locally via Netlify CLI if desired.

## Customize
- Replace `/public/logo.png` with your logo.
- Edit the prompt/behavior in `netlify/functions/chat.js`.
- Add more entries to `data/gaap.json`.
