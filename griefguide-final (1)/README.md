# GriefGuide

A post-demise administrative assistant for Indian families, helping navigate banking, government, insurance, and property processes after a death.

## Stack

- **Frontend:** React 19 + TypeScript + Tailwind CSS (Vite)
- **Backend:** Express.js (TypeScript)
- **AI:** Gemini (death certificate parsing, plan summaries, letter drafting)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
# Fill in your GEMINI_API_KEY
```

### 3. Run locally

```bash
npm run dev
```

App runs at `http://localhost:3000`.

## Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Gemini API key for AI features. If unset, app falls back to simulated responses. |

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm start` | Run production build |
