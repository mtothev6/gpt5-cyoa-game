# GPT‑5 Choose‑Your‑Own‑Adventure (Vercel-ready)

A tiny Next.js app that lets you generate and branch a story using GPT‑5. Perfect for a quick demo.

## One‑time Setup
1) Create an OpenAI API key and copy it.
2) On Vercel, create a new project from this repo and add an environment variable:
   - `OPENAI_API_KEY` = your key

## Local (optional)
```bash
npm install
npm run dev
```
Open http://localhost:3000

## Deploy (Vercel)
- Push to GitHub → Import on Vercel → Add `OPENAI_API_KEY` → Deploy
- You’ll get a shareable URL immediately.
