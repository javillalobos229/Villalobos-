# Código Secreto — Base44 Setup

## Overview
Single-page React + Vite + TypeScript app. A social deduction party game (Assassin/Doctor/Detective/Citizens) designed for one device, fully offline.

## Tech
- **Vite 6** dev server on port 5173 (mapped to host 3000), React 18, TypeScript.
- No backend, no external APIs, no cloud. All state in `localStorage`.
- Narrator uses the browser **Web Speech API** (`speechSynthesis`) — prefers `es-MX`/`es-CO` voices.
- Suspense sounds generated with the **Web Audio API** (no audio files needed).

## Running
```bash
docker compose -f docker-compose.base44.yml up -d --build
```
The compose installs deps and runs `npm run dev` with bind-mounted source + live reload.

## Structure
- `src/types.ts` — types, `NIGHT_STEPS` sequence, `ROLE_INFO` metadata.
- `src/store.ts` — `useSyncExternalStore` store with localStorage persistence; all game actions.
- `src/tts.ts` — narrator (TTS) + Web Audio sound effects.
- `src/components/` — screen components per game phase.
- `src/styles.css` — dark mysterious theme, mobile-first vertical layout.

## Verify
- `curl -sf http://localhost:3000/` returns the app HTML.
- The app loads on the Home screen; you can add players, configure roles, and start a game.
