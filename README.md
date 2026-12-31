# Ambra Studio

Centro unico dell'estetica di Cloudroom: temi, boot CRT, effetti e shell restyle in un solo plugin. Otto e Credit Scope restano plugin separati e non vengono toccati.

## Cosa gestisce

- **Temi**: **Ambra CRT** (palette ambra su nero + shell + effetti) e **Matrix** (monocromo ambra Pip-Boy / Fallout, solo palette). Si attivano dal pannello o con `room-cli ambra theme matrix`.
- **Boot**: sequenza CRT → Rail → Bloom con wordmark `AMBRA CRT_`, durata regolabile 500–5000 ms (default 2000 ms), interruttori per animazione e wordmark. Il boot parte al primo paint dal CSS del tema.
- **Shell & effetti**: master switch shell restyle (sidebar densa, chat a registro, composer terminale, overlay squadrati, command palette, empty state), scanline CRT, flicker, vignette, matrix rain e intensità matrix (0–40%).
- **Preset**: esporta/copia la configurazione in JSON, incollala e applicala; reset ai default con un click.
- **CLI**: `room-cli ambra status`, `theme`, `set`, `reset`.

## File

- `server.ts` — impostazioni, RPC (`ambra_get`, `ambra_set`, `ambra_theme`), realtime e CLI.
- `app.tsx` — pannello **Ambra Studio** + runtime overlay che sincronizza la configurazione con il content script.
- `shell-theme.ts` — content script shell Ambra CRT (stile DOM, scanline, vignette, matrix rain).
- `themes/amber-crt.css` — tema Ambra CRT con palette, token semantici e boot animato (wordmark in Silkscreen Bold incorporato, OFL in `themes/Silkscreen-OFL.txt`).
- `themes/matrix.css` — tema Matrix monocromo.
- `shared/ui.tsx` — Hacker UI Kit condiviso.
- `shared/format.ts` — configurazione, preset, variabili CSS del boot/matrix, report.
- `test/format.test.ts` — test unitari (`node --test`).

## Build

```bash
npm install
npm run typecheck
npm test
room-cli plugin build .
room-cli plugin install . --yes
room-cli plugin reload ambra-studio
```

Richiede Cloudroom con SDK plugin `>= 0.6.67`.
