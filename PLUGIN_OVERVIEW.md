# Ambra Studio — panoramica

Plugin Cloudroom che concentra tutta l'estetica in un unico posto: temi **Ambra CRT** e **Matrix**, boot, effetti CRT e shell restyle.

## Confini con gli altri plugin

- **Ambra Studio**: temi, boot, effetti, shell restyle, preset estetici.
- **Otto** (`room-plugin-mascot`): companion e studio, plugin separato.
- **Credit Scope** (`room-plugin-scope`): overlay crediti e skin Scope/Serbatoio/Sentinella, plugin separato.
- **Cockpit**: NOC live in stile terminale; non contribuisce più temi né shell.
- **Black Box**: storico eventi dei thread.
- **Arsenal**: inventario plugin/provider.
- **Recon**: ricognizione repository/workspace.

## Registrazioni

- **Nav panel** `ambra-studio` (`path: "ambra-studio"`, icona `Palette`): pannello di controllo.
- **Temi**: `amber-crt` (`themes/amber-crt.css`, codeTheme `github-dark`/`github-light`) e `matrix` (`themes/matrix.css`).
- **Content script** `amber-crt-shell`: stile DOM shell + scanline/vignette/matrix rain; attivo solo con tema `amber-crt` e `shellEnabled`.
- **App overlay** `ambra-runtime`: legge la configurazione, la salva in `localStorage` e la invia al content script via evento `ambra:config`.
- **RPC**: `ambra_get`, `ambra_set`, `ambra_theme`.
- **Realtime**: canale `ambra:config` pubblica la configurazione completa a ogni modifica.
- **CLI**: `room-cli ambra status|theme|set|reset`.

## Impostazioni

Tutte in Cloudroom plugin settings, con default che riproducono il look Ambra CRT originale:

- `bootEnabled` (true), `bootDurationMs` (2000, 500–5000), `bootWordmark` (true)
- `shellEnabled` (true)
- `scanlines`, `flicker`, `vignette`, `matrixRain` (true)
- `matrixOpacity` (17, 0–40)

## Flusso configurazione

1. Il pannello o la CLI salvano via `settings.experimental_set`; il server valida con zod e pubblica su `ambra:config`.
2. `AmbraRuntime` riceve il realtime, scrive `ambra-studio:config:v1` in `localStorage` e lancia l'evento finestra `ambra:config`.
3. `shell-theme.ts` applica subito gli attributi su `<html>` (`data-hx-boot`, `data-hx-boot-wordmark`, `data-hx-scanlines`, `data-hx-flicker`, `data-hx-vignette`, `data-hx-matrix`), le variabili CSS del boot/matrix e aggiorna `data-hx-shell`.
4. Al caricamento successivo il content script legge la configurazione da `localStorage` prima di montare la shell, così il boot e gli effetti partono subito.

## File

- `server.ts` — backend: settings, RPC, tema via `room.sdk.theme`, realtime, CLI.
- `app.tsx` — pannello Ambra Studio + runtime overlay.
- `shell-theme.ts` — content script shell.
- `themes/amber-crt.css` — palette + boot parametrico + spegnimento boot/wordmark; wordmark `AMBRA CRT_` in Silkscreen Bold (WOFF2 incorporato in base64, licenza OFL in `themes/Silkscreen-OFL.txt`).
- `themes/matrix.css` — tema Matrix.
- `shared/format.ts` — config, preset, variabili CSS, report.
- `shared/ui.tsx` — Hacker UI Kit condiviso.
- `test/format.test.ts` — test unitari.

## Test

```bash
npm run typecheck
npm test
```
