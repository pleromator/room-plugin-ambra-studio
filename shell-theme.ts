// Shell Ambra CRT — stile e decorazioni DOM per l'intera app Cloudroom.
// Registrato come content script da Ambra Studio, attivo solo con il tema
// plugin:ambra-studio:amber-crt selezionato (--theme-id = amber-crt).
import {
  CONFIG_EVENT,
  CONFIG_STORAGE_KEY,
  DEFAULT_CONFIG,
  bootCssVars,
  configFromValues,
  matrixCssVars,
  type AmbraConfig,
} from "./shared/format";

const CSS = `
html[data-hx-shell="amber-crt"] {
  --hx-faint: var(--subtle-foreground);
  --hx-line: var(--border);
  --hx-line-soft: var(--border-seam);
  --hx-radius: 0px;
}

/* ---------------------------------------------------------------- shell */
html[data-hx-shell="amber-crt"] body {
  background:
    radial-gradient(1100px 600px at 15% -10%, rgba(255, 189, 69, 0.10), transparent 60%),
    radial-gradient(900px 600px at 95% 10%, rgba(255, 149, 25, 0.08), transparent 60%),
    radial-gradient(800px 500px at 50% 120%, rgba(255, 189, 69, 0.06), transparent 60%),
    var(--canvas);
  color: var(--foreground);
}

/* Sfondo animato in stile NEXUS//WATCH, in palette Ambra CRT. */
html[data-hx-shell="amber-crt"] #root,
html[data-hx-shell="amber-crt"] [data-testid="app-layout-root"] {
  position: relative;
  z-index: 1;
}

html[data-hx-shell="amber-crt"] #root,
html[data-hx-shell="amber-crt"] [data-testid="app-layout-root"],
html[data-hx-shell="amber-crt"] [data-sidebar="inset"],
html[data-hx-shell="amber-crt"] [data-testid="app-layout-content-shell"] {
  background: transparent !important;
}

/* Mobile: la sidebar chiusa resta sotto l'inset. Se l'inset è trasparente
   si vede attraverso e sembra sempre aperta: su schermo stretto ridipinge
   lo stesso sfondo del body, così copre il pannello chiuso. */
@media (max-width: 767px) {
  html[data-hx-shell="amber-crt"] [data-sidebar="inset"] {
    background:
      radial-gradient(1100px 600px at 15% -10%, rgba(255, 189, 69, 0.10), transparent 60%),
      radial-gradient(900px 600px at 95% 10%, rgba(255, 149, 25, 0.08), transparent 60%),
      radial-gradient(800px 500px at 50% 120%, rgba(255, 189, 69, 0.06), transparent 60%),
      var(--background, var(--canvas, #070803)) !important;
  }
}

@media (hover: none), (max-width: 767px) {
  html[data-hx-shell="amber-crt"] header:has([data-testid="app-page-header-content-row"]) .room-thread-title,
  html[data-hx-shell="amber-crt"] header .room-thread-title {
    opacity: 1 !important;
  }
}

@media (max-width: 767px) and (pointer: coarse) {
  html[data-hx-shell="amber-crt"] .room-sidebar-hover-actions-row {
    height: var(--room-sidebar-row-height-coarse, 2.5rem) !important;
    min-height: var(--room-sidebar-row-height-coarse, 2.5rem) !important;
  }
}

.hx-bg-matrix,
.hx-bg-scanlines,
.hx-bg-vignette {
  position: fixed;
  inset: 0;
  display: none;
  pointer-events: none;
}

.hx-bg-matrix {
  z-index: 0;
  width: 100%;
  height: 100%;
  opacity: var(--hx-matrix-opacity, 0.17);
}

html[data-hx-shell="amber-crt"]:not([data-hx-matrix="off"]) .hx-bg-matrix {
  display: block;
}

html:not(.dark)[data-hx-shell="amber-crt"]:not([data-hx-matrix="off"]) .hx-bg-matrix {
  opacity: var(--hx-matrix-opacity-light, 0.10);
}

.hx-bg-vignette {
  z-index: 2147482999;
  background: radial-gradient(ellipse at center, transparent 58%, rgba(0, 0, 0, 0.46) 100%);
}

html[data-hx-shell="amber-crt"]:not([data-hx-vignette="off"]) .hx-bg-vignette {
  display: block;
}

.hx-bg-scanlines {
  z-index: 2147483000;
  background: repeating-linear-gradient(to bottom, rgba(0, 0, 0, 0) 0 2px, rgba(0, 0, 0, 0.16) 2px 3px);
  mix-blend-mode: multiply;
  animation: hx-bg-flicker 6s infinite steps(60);
}

html[data-hx-shell="amber-crt"]:not([data-hx-scanlines="off"]) .hx-bg-scanlines {
  display: block;
}

html[data-hx-shell="amber-crt"][data-hx-flicker="off"] .hx-bg-scanlines {
  animation: none;
}

@keyframes hx-bg-flicker {
  0%, 100% { opacity: 1; }
  48% { opacity: 1; }
  49% { opacity: 0.82; }
  50% { opacity: 1; }
  77% { opacity: 0.9; }
}

html[data-hx-shell="amber-crt"] ::selection {
  background: color-mix(in oklab, var(--primary) 28%, transparent);
  color: var(--foreground);
}

html[data-hx-shell="amber-crt"] :is(
  [data-sidebar="panel"] *,
  header:has([data-testid="app-page-header-content-row"]) *,
  [data-timeline-row-list] *,
  [data-app-composer] *,
  [role="dialog"] *,
  [role="menu"] *,
  [data-testid="command-palette"] *,
  [data-radix-popper-content-wrapper] *,
  [data-sonner-toast] *
) {
  border-radius: 0 !important;
}

html[data-hx-shell="amber-crt"] :is(
  [data-sidebar="panel"] *,
  header:has([data-testid="app-page-header-content-row"]) *,
  [data-timeline-row-list] *,
  [data-app-composer] *,
  [role="dialog"] *,
  [role="menu"] *,
  [data-testid="command-palette"] *,
  [data-radix-popper-content-wrapper] *,
  [data-sonner-toast] *
) {
  box-shadow: none !important;
}

html[data-hx-shell="amber-crt"] [data-sidebar="panel"] {
  background: color-mix(in oklab, var(--sidebar) 86%, transparent);
  border-right: 1px solid var(--border-seam-vertical);
}

html[data-hx-shell="amber-crt"] [data-sidebar="sidebar"],
html[data-hx-shell="amber-crt"] [data-sidebar="content"] {
  background: transparent;
}

/* Top bar Cloudroom: solo utility, niente titolo duplicato dalla sidebar. */
html[data-hx-shell="amber-crt"] header:has([data-testid="app-page-header-content-row"]) {
  background: transparent;
  border-bottom: 0;
}

html[data-hx-shell="amber-crt"] [data-testid="app-page-header-content-row"] {
  min-height: 28px;
  font-size: 11px;
}

html[data-hx-shell="amber-crt"] [data-testid="app-page-header-content-row"] .room-thread-title,
html[data-hx-shell="amber-crt"] header .room-thread-title {
  color: var(--muted-foreground) !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  letter-spacing: 0.01em;
  text-transform: none;
}

html[data-hx-shell="amber-crt"] header:has([data-testid="app-page-header-content-row"]) .room-thread-title {
  opacity: 0;
  transition: opacity 120ms linear;
}

html[data-hx-shell="amber-crt"] header:has([data-testid="app-page-header-content-row"]):hover .room-thread-title,
html[data-hx-shell="amber-crt"] header:has([data-testid="app-page-header-content-row"]):focus-within .room-thread-title {
  opacity: 1;
}

html[data-hx-shell="amber-crt"] :is(
  [data-thread-header-workflow-actions],
  [data-thread-header-pane-actions],
  [data-testid="thread-detail-header-actions-menu"],
  [data-app-page-header-actions]
) button {
  min-width: 24px;
  min-height: 24px;
  height: 24px;
  font-size: 11px !important;
}

html[data-hx-shell="amber-crt"] :is(
  [data-thread-header-workflow-actions],
  [data-thread-header-pane-actions],
  [data-testid="thread-detail-header-actions-menu"],
  [data-app-page-header-actions]
) [data-icon-root] {
  width: 14px;
  height: 14px;
}

/* -------------------------------------------------------------- sidebar */
html[data-hx-shell="amber-crt"] [data-sidebar="content"] {
  gap: 0 !important;
}

html[data-hx-shell="amber-crt"] [data-sidebar-sticky-stack] {
  gap: 1px;
}

html[data-hx-shell="amber-crt"] [data-sidebar="group-label"] {
  margin-top: 4px;
  padding: 8px 6px 4px !important;
  border-top: 1px solid var(--border-seam);
  background: var(--sidebar) !important;
  color: var(--subtle-foreground) !important;
  font-size: 9px !important;
  line-height: 1.2 !important;
  font-weight: 600 !important;
  letter-spacing: 0.16em !important;
  text-transform: uppercase;
}

html[data-hx-shell="amber-crt"] [data-sidebar="group-label"] [data-icon-root] {
  width: 12px;
  height: 12px;
}

html[data-hx-shell="amber-crt"] .room-sidebar-hover-actions-row {
  height: var(--room-sidebar-row-height, 1.625rem) !important;
  min-height: var(--room-sidebar-row-height, 1.625rem) !important;
  transition: background-color 120ms linear, color 120ms linear !important;
}

html[data-hx-shell="amber-crt"] .room-sidebar-hover-actions-row:hover {
  background: var(--state-hover) !important;
}

html[data-hx-shell="amber-crt"] .room-sidebar-hover-actions-row.bb-sidebar-selected-row {
  background: var(--surface-selected) !important;
  box-shadow: inset 2px 0 0 var(--primary) !important;
}

/* LED di selezione: statico. Solo i thread live pulsano (già gestito dall'app). */
html[data-hx-shell="amber-crt"] .room-sidebar-hover-actions-row.bb-sidebar-selected-row::after {
  content: "";
  position: absolute;
  top: 50%;
  right: 6px;
  z-index: 5;
  width: 4px;
  height: 4px;
  margin-top: -2px;
  background: var(--primary);
  pointer-events: none;
  transition: opacity 120ms linear;
}

html[data-hx-shell="amber-crt"] .room-sidebar-hover-actions-row.bb-sidebar-selected-row:hover::after {
  opacity: 0;
}

html[data-hx-shell="amber-crt"] .room-thread-title,
html[data-hx-shell="amber-crt"] .room-thread-title * {
  color: var(--foreground) !important;
  font-size: 11px !important;
  line-height: 1.25 !important;
}

html[data-hx-shell="amber-crt"] .room-sidebar-hover-actions-row [data-icon-root] {
  width: 13px;
  height: 13px;
}

html[data-hx-shell="amber-crt"] [data-sidebar="menu-button"] {
  height: 26px;
  gap: 6px;
  padding: 4px 6px !important;
  font-size: 11px !important;
  transition: background-color 120ms linear, color 120ms linear !important;
}

html[data-hx-shell="amber-crt"] [data-sidebar="menu-button"] [data-icon-root] {
  width: 14px;
  height: 14px;
}

html[data-hx-shell="amber-crt"] [data-sidebar="footer"] {
  padding: 6px !important;
  border-top: 1px solid var(--border-seam);
}

html[data-hx-shell="amber-crt"] [data-sidebar-sticky-section] [data-hx-empty] {
  margin: 2px 0;
  padding: 4px 6px !important;
  border-left-width: 1px;
}

/* --------------------------------------------------------------- chat */
html[data-hx-shell="amber-crt"] [data-timeline-row-list] {
  font-size: 14px;
}

html[data-hx-shell="amber-crt"] [data-message-column] {
  margin: 0;
}

html[data-hx-shell="amber-crt"] [data-message-column] [class~="group/message"] {
  max-width: 100% !important;
  width: 100% !important;
  color: var(--foreground);
  font-size: 14px !important;
  line-height: 1.55 !important;
}

/* Utente: registro a sinistra, non bolla a destra. */
html[data-hx-shell="amber-crt"] [data-message-column]:has([data-user-message-bubble]) [class~="group/message"] {
  align-items: flex-start !important;
  margin-left: 0 !important;
}

html[data-hx-shell="amber-crt"] [data-user-message-bubble] {
  width: 100% !important;
  max-width: 100% !important;
  padding: 8px 12px !important;
  border: 1px solid var(--border-seam) !important;
  border-left: 2px solid var(--primary) !important;
  background: color-mix(in oklab, var(--primary) 4%, transparent) !important;
  color: var(--foreground) !important;
  font-size: 14px !important;
  line-height: 1.55 !important;
}

html[data-hx-shell="amber-crt"] [data-user-message-bubble]::before {
  content: "UTENTE";
  display: block;
  margin-bottom: 4px;
  color: var(--subtle-foreground);
  font-size: 9px;
  line-height: 1;
  letter-spacing: 0.16em;
}

/* Assistente: etichetta + riga verticale. */
html[data-hx-shell="amber-crt"] [data-message-column] [class~="group/message"]:not(:has([data-user-message-bubble])) {
  margin-left: 0 !important;
  padding-left: 12px;
  border-left: 1px solid var(--border);
}

html[data-hx-shell="amber-crt"] [data-message-column] [class~="group/message"]:not(:has([data-user-message-bubble]))::before {
  content: "ASSISTENTE";
  display: block;
  margin-bottom: 4px;
  color: var(--subtle-foreground);
  font-size: 9px;
  line-height: 1;
  letter-spacing: 0.16em;
}

html[data-hx-shell="amber-crt"] [data-timeline-row-list] h1 {
  margin: 12px 0 6px;
  color: var(--foreground);
  font-size: 30px !important;
  font-weight: 600 !important;
  line-height: 1.12 !important;
  letter-spacing: -0.01em;
}

html[data-hx-shell="amber-crt"] [data-timeline-row-list] h2 {
  margin: 10px 0 4px;
  color: var(--primary);
  font-size: 14px !important;
  font-weight: 600 !important;
  line-height: 1.35 !important;
  letter-spacing: 0.04em;
}

html[data-hx-shell="amber-crt"] [data-timeline-row-list] h3 {
  margin: 8px 0 3px;
  color: var(--foreground);
  font-size: 11px !important;
  font-weight: 600 !important;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

html[data-hx-shell="amber-crt"] [data-timeline-row-list] p {
  margin-block: 0.45em;
}

/* Tool row in stile terminale: [OK] [tool] */
html[data-hx-shell="amber-crt"] [data-hx-tool] {
  gap: 6px !important;
  padding: 2px 0 !important;
  color: var(--muted-foreground) !important;
  font-size: 11px !important;
  line-height: 1.45 !important;
}

html[data-hx-shell="amber-crt"] [data-hx-tool]::before {
  flex: 0 0 auto;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
}

html[data-hx-shell="amber-crt"] [data-hx-tool="ok"]::before {
  content: "[OK]";
  color: var(--success);
}

html[data-hx-shell="amber-crt"] [data-hx-tool="run"]::before {
  content: "[RUN]";
  color: var(--warning);
}

html[data-hx-shell="amber-crt"] [data-hx-tool="err"]::before {
  content: "[ERR]";
  color: var(--destructive);
}

html[data-hx-shell="amber-crt"] [data-hx-tool="intr"]::before {
  content: "[INT]";
  color: var(--attention);
}

html[data-hx-shell="amber-crt"] [data-hx-tool] .text-xs {
  font-size: 9px !important;
}

/* Code block header. */
html[data-hx-shell="amber-crt"] [data-markdown-code-block] {
  margin: 8px 0 !important;
  border: 1px solid var(--border) !important;
  background: var(--surface-recessed-solid) !important;
}

html[data-hx-shell="amber-crt"] [data-hx-code-header] {
  position: relative !important;
  display: flex !important;
  align-items: center !important;
  height: 24px !important;
  margin: 0 !important;
  padding: 0 32px 0 8px !important;
  border-bottom: 1px solid var(--border-seam);
  background: var(--surface-raised-solid);
}

html[data-hx-shell="amber-crt"] [data-hx-code-header]::before {
  content: attr(data-hx-lang);
  color: var(--subtle-foreground);
  font-size: 9px;
  line-height: 1;
  letter-spacing: 0.16em;
}

html[data-hx-shell="amber-crt"] [data-hx-code-header]::after {
  content: "COPIA";
  position: absolute;
  top: 8px;
  right: 30px;
  color: var(--subtle-foreground);
  font-size: 9px;
  line-height: 1;
  letter-spacing: 0.14em;
  opacity: 0.75;
  pointer-events: none;
}

html[data-hx-shell="amber-crt"] [data-code-copy] {
  position: absolute !important;
  top: 1px !important;
  right: 2px !important;
  width: 22px !important;
  height: 22px !important;
  border-left: 1px solid var(--border-seam);
  background: transparent !important;
  color: var(--muted-foreground) !important;
}

html[data-hx-shell="amber-crt"] [data-markdown-code-block] pre {
  margin: 0 !important;
  padding: 10px 12px !important;
  background: transparent !important;
  font-size: 11px !important;
  line-height: 1.55 !important;
}

html[data-hx-shell="amber-crt"] [data-markdown-code-block] code {
  font-size: 11px !important;
}

/* ------------------------------------------------------------ composer */
html[data-hx-shell="amber-crt"] [data-app-composer] {
  background: color-mix(in oklab, var(--canvas) 84%, transparent);
}

html[data-hx-shell="amber-crt"] [data-promptbox] {
  border: 1px solid var(--border) !important;
  background: var(--card) !important;
  box-shadow: none !important;
  transition: border-color 120ms linear, outline-color 120ms linear !important;
}

html[data-hx-shell="amber-crt"] [data-promptbox]:focus-within {
  border-color: var(--primary) !important;
  outline: 1px solid color-mix(in oklab, var(--primary) 38%, transparent);
  outline-offset: -2px;
}

html[data-hx-shell="amber-crt"] [data-promptbox-editor-scroll] {
  padding-left: 24px !important;
}

html[data-hx-shell="amber-crt"] [data-promptbox-editor-scroll]::before {
  content: ">";
  position: absolute;
  top: 12px;
  left: 10px;
  color: var(--primary);
  font-size: 14px;
  font-weight: 700;
  line-height: 1.7;
  pointer-events: none;
}

html[data-hx-shell="amber-crt"] [data-promptbox-editor-content],
html[data-hx-shell="amber-crt"] [data-promptbox-editor-content] .ProseMirror {
  font-size: 14px !important;
  line-height: 1.7 !important;
}

html[data-hx-shell="amber-crt"] [data-promptbox-submit-action] {
  min-width: 28px !important;
  width: 28px !important;
  height: 28px !important;
  padding: 0 !important;
  border: 1px solid var(--primary) !important;
  background: var(--primary) !important;
  color: var(--primary-foreground) !important;
}

html[data-hx-shell="amber-crt"] [data-promptbox-submit-action]:disabled {
  border-color: var(--border) !important;
  background: var(--muted) !important;
  color: var(--subtle-foreground) !important;
}

html[data-hx-shell="amber-crt"] [data-promptbox-submit-action] [data-icon-root] {
  width: 14px;
  height: 14px;
}

html[data-hx-shell="amber-crt"] [data-promptbox-action-row] {
  font-size: 11px !important;
}

html[data-hx-shell="amber-crt"] [data-promptbox-action-row] button {
  font-size: 11px !important;
}

html[data-hx-shell="amber-crt"] [data-promptbox-action-row]::after {
  content: "↵ invia";
  margin-left: 6px;
  color: var(--subtle-foreground);
  font-size: 9px;
  line-height: 1;
  letter-spacing: 0.1em;
  white-space: nowrap;
}

html[data-hx-shell="amber-crt"] [data-follow-up-composer] [data-promptbox-action-row]::after {
  content: none;
}

html[data-hx-shell="amber-crt"] [data-follow-up-composer-footer]::after {
  content: "↵ invia";
  margin-left: auto;
  color: var(--subtle-foreground);
  font-size: 9px;
  line-height: 1;
  letter-spacing: 0.1em;
  white-space: nowrap;
}

html[data-hx-shell="amber-crt"] [data-follow-up-composer-footer] {
  font-size: 11px !important;
}

@media (max-width: 720px) {
  html[data-hx-shell="amber-crt"] [data-promptbox-action-row]::after,
  html[data-hx-shell="amber-crt"] [data-follow-up-composer-footer]::after {
    content: none;
  }
}

/* --------------------------------------------------- overlay / palette */
html[data-hx-shell="amber-crt"] :is(
  [role="dialog"],
  [role="menu"],
  [role="listbox"],
  [role="tooltip"],
  [data-testid="command-palette"],
  [data-slot="popover-content"],
  [data-radix-popper-content-wrapper] > *,
  [data-sonner-toast]
) {
  border: 1px solid var(--border) !important;
  background: var(--popover) !important;
  color: var(--foreground) !important;
  box-shadow: none !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-hx-shell="amber-crt"] :is([role="menu"], [role="listbox"], [role="tooltip"]) {
  padding: 4px !important;
  font-size: 11px !important;
}

html[data-hx-shell="amber-crt"] :is([role="menu"], [role="listbox"]) [role="menuitem"],
html[data-hx-shell="amber-crt"] :is([role="menu"], [role="listbox"]) [role="option"] {
  min-height: 26px;
  padding: 5px 8px !important;
  border-left: 2px solid transparent;
  font-size: 11px !important;
  line-height: 1.35 !important;
}

html[data-hx-shell="amber-crt"] :is([role="menu"], [role="listbox"]) :is([role="menuitem"], [role="option"]):is(:hover, [data-highlighted], [aria-selected="true"]) {
  background: var(--surface-selected) !important;
  border-left-color: var(--primary);
  color: var(--foreground) !important;
}

html[data-hx-shell="amber-crt"] [data-testid="command-palette"] {
  overflow: hidden;
  border-color: var(--border) !important;
}

html[data-hx-shell="amber-crt"] [data-testid="command-palette"] input[role="combobox"] {
  font-family: var(--font-mono);
  font-size: 14px !important;
}

html[data-hx-shell="amber-crt"] [data-testid="command-palette"] [class*="border-b"] {
  border-color: var(--border) !important;
  background: var(--surface-recessed-solid) !important;
}

html[data-hx-shell="amber-crt"] [data-testid="command-palette"] [role="listbox"] {
  border: 0 !important;
  background: transparent !important;
  padding: 4px !important;
}

html[data-hx-shell="amber-crt"] [data-testid="command-palette"] [role="option"] {
  min-height: 28px;
  padding: 6px 8px !important;
  border-left: 2px solid transparent;
  font-size: 11px !important;
}

html[data-hx-shell="amber-crt"] [data-testid="command-palette"] [role="option"][aria-selected="true"],
html[data-hx-shell="amber-crt"] [data-testid="command-palette"] [role="option"]:hover {
  background: var(--surface-selected) !important;
  border-left-color: var(--primary);
  color: var(--foreground) !important;
}

html[data-hx-shell="amber-crt"] [class*="backdrop-blur"] {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}

html[data-hx-shell="amber-crt"] [data-sonner-toast] {
  border-left: 2px solid var(--primary) !important;
  font-size: 11px !important;
}

/* --------------------------------------------------- empty / onboarding */
html[data-hx-shell="amber-crt"] [data-hx-empty] {
  display: block !important;
  margin: 4px 0 !important;
  padding: 8px 10px !important;
  border: 1px solid var(--border-seam) !important;
  border-left: 2px solid var(--primary) !important;
  background: color-mix(in oklab, var(--primary) 4%, transparent) !important;
  color: var(--muted-foreground) !important;
  font-family: var(--font-mono) !important;
  font-size: 11px !important;
  line-height: 1.5 !important;
  white-space: normal;
}

html[data-hx-shell="amber-crt"] [data-hx-empty]::before {
  content: "> ";
  color: var(--primary);
  font-weight: 700;
}

html[data-hx-shell="amber-crt"] [role="dialog"][aria-label="Set up Cloudroom"] {
  --ob-bg: #fbf6e4 !important;
  --ob-rail: #f3ecd4 !important;
  --ob-card: #fffdf5 !important;
  --ob-line: #d5c8a2 !important;
  --ob-dash: #c2b68f !important;
  --ob-slot: #6e6030 !important;
  --ob-ink: #2a220e !important;
  --ob-muted: #6b5c2a !important;
  --ob-lime: #9a5b00 !important;
  --ob-ok: #3f6b16 !important;
  --ob-green: #3f6b16 !important;
  --ob-error: #b93a1e !important;
  --ob-mark: transparent !important;
  --ob-mark-ink: #9a5b00 !important;
  --ob-edge: #2a220e !important;
  --ob-shadow: transparent !important;
  --ob-strong: #6b5c2a !important;
  --ob-btn-shadow: transparent !important;
  background: var(--canvas) !important;
  border: 1px solid var(--border) !important;
}

html.dark[data-hx-shell="amber-crt"] [role="dialog"][aria-label="Set up Cloudroom"] {
  --ob-bg: #070803 !important;
  --ob-rail: #090a04 !important;
  --ob-card: #0d0e07 !important;
  --ob-line: #3b2f12 !important;
  --ob-dash: #332a10 !important;
  --ob-slot: #8a8145 !important;
  --ob-ink: #ffbd45 !important;
  --ob-muted: #a09545 !important;
  --ob-lime: #ffbd45 !important;
  --ob-ok: #a6d96a !important;
  --ob-green: #a6d96a !important;
  --ob-error: #ff6b4a !important;
  --ob-mark: transparent !important;
  --ob-mark-ink: #ffbd45 !important;
  --ob-edge: #ffbd45 !important;
  --ob-shadow: transparent !important;
  --ob-strong: #a09545 !important;
  --ob-btn-shadow: transparent !important;
  background: var(--canvas) !important;
}

html[data-hx-shell="amber-crt"] [role="dialog"][aria-label="Set up Cloudroom"] :is(h1, h2, h3) {
  font-weight: 600;
  letter-spacing: 0.02em;
}

html[data-hx-shell="amber-crt"] [role="dialog"][aria-label="Set up Cloudroom"] button {
  border-radius: 0 !important;
  box-shadow: none !important;
}

/* --------------------------------------------------------------- motion */
@media (prefers-reduced-motion: reduce) {
  html[data-hx-shell="amber-crt"] *,
  html[data-hx-shell="amber-crt"] *::before,
  html[data-hx-shell="amber-crt"] *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
`;

type ContentScriptContext = { signal: AbortSignal };

function readStoredConfig(): AmbraConfig {
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return configFromValues(JSON.parse(raw));
  } catch {
    return DEFAULT_CONFIG;
  }
}

const LANG_MAP: Record<string, string> = {
  typescript: "TS",
  ts: "TS",
  tsx: "TSX",
  javascript: "JS",
  js: "JS",
  jsx: "JSX",
  json: "JSON",
  jsonc: "JSON",
  bash: "SH",
  sh: "SH",
  shell: "SH",
  zsh: "SH",
  python: "PY",
  py: "PY",
  rust: "RS",
  rs: "RS",
  go: "GO",
  css: "CSS",
  scss: "SCSS",
  html: "HTML",
  xml: "XML",
  markdown: "MD",
  md: "MD",
  sql: "SQL",
  yaml: "YAML",
  yml: "YAML",
  toml: "TOML",
  diff: "DIFF",
  text: "TXT",
  txt: "TXT",
};

function languageOf(block: Element): string {
  const code = block.querySelector("pre code");
  const className = code instanceof HTMLElement ? code.className : "";
  const match = /language-([a-z0-9+#_-]+)/i.exec(className);
  const raw = match?.[1]?.toLowerCase() ?? "";
  if (!raw) return "CODE";
  return LANG_MAP[raw] ?? raw.slice(0, 12).toUpperCase();
}

function decorateCodeBlock(block: Element): void {
  if (!(block instanceof HTMLElement)) return;
  const lang = languageOf(block);
  if (block.dataset.hxLang !== lang) block.dataset.hxLang = lang;
  const header = Array.from(block.children).find((child) => child.querySelector("[data-code-copy]"));
  if (header instanceof HTMLElement) {
    if (!header.hasAttribute("data-hx-code-header")) header.setAttribute("data-hx-code-header", "");
    if (header.dataset.hxLang !== lang) header.dataset.hxLang = lang;
  }
}

function decorateToolRow(row: Element): void {
  if (!(row instanceof HTMLElement)) return;
  if (row.closest("[data-computer-use-chapter]")) return;
  if (row.querySelector("[data-message-column], [data-user-message-bubble], [data-assistant-final-message]")) return;
  const button = row.querySelector(":scope > div > button[aria-expanded]");
  if (!(button instanceof HTMLButtonElement) || !button.classList.contains("group")) return;
  const text = (button.textContent ?? "").toLowerCase();
  let status = "ok";
  if (/\berror\b/.test(text)) status = "err";
  else if (/\binterrupted\b/.test(text)) status = "intr";
  else if (button.querySelector('svg[class*="bb-sidebar-computer-use-laptop"], svg[class*="animate-spin"]')) status = "run";
  if (button.dataset.hxTool !== status) button.dataset.hxTool = status;
}

const EMPTY_RE = /^(?:no threads(?: match\.?| yet)?|threads unavailable|no projects(?: found| yet\.?)?(?:\s.*)?|no results(?:\s.*)?|no matching[^.]*\.?|nothing matches[^.]*\.?)$/i;

function decorateEmpty(node: Element): void {
  if (!(node instanceof HTMLElement)) return;
  if (node.hasAttribute("data-hx-empty")) return;
  if (node.querySelector("[data-hx-empty]")) return;
  if (node.childElementCount > 1) return;
  const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
  if (text.length < 4 || text.length > 120) return;
  if (!EMPTY_RE.test(text)) return;
  node.setAttribute("data-hx-empty", "");
}

function decorateSubtree(scope: ParentNode): void {
  if (scope instanceof Element) {
    if (scope.matches("[data-markdown-code-block]")) decorateCodeBlock(scope);
    if (scope.matches("[data-timeline-row-id]")) decorateToolRow(scope);
    if (scope.matches("p, div, span")) decorateEmpty(scope);
  }
  scope.querySelectorAll?.("[data-markdown-code-block]").forEach(decorateCodeBlock);
  scope.querySelectorAll?.("[data-timeline-row-id]").forEach(decorateToolRow);
  scope.querySelectorAll?.("[data-timeline-row-id] > div > button[aria-expanded]").forEach((button) => {
    const row = button.closest("[data-timeline-row-id]");
    if (row) decorateToolRow(row);
  });
  scope.querySelectorAll?.("p, [data-sidebar-sticky-section] div, [data-sidebar-sticky-section] span").forEach(decorateEmpty);
}

export function mountShellTheme(context: ContentScriptContext): () => void {
  const root = document.documentElement;
  const style = document.createElement("style");
  style.setAttribute("data-hx-shell-style", "");
  style.textContent = CSS;
  document.head.append(style);

  let raf = 0;
  let disposed = false;
  let currentConfig = readStoredConfig();
  const pending = new Set<Element>();

  // Sfondo animato: matrix rain + scanline + vignetta, tutto in palette ambra.
  const bgCanvas = document.createElement("canvas");
  bgCanvas.className = "hx-bg-matrix";
  bgCanvas.setAttribute("aria-hidden", "true");
  const bgVignette = document.createElement("div");
  bgVignette.className = "hx-bg-vignette";
  bgVignette.setAttribute("aria-hidden", "true");
  const bgScanlines = document.createElement("div");
  bgScanlines.className = "hx-bg-scanlines";
  bgScanlines.setAttribute("aria-hidden", "true");
  const bgHost = document.body ?? root;
  bgHost.append(bgCanvas, bgVignette, bgScanlines);

  const matrixGlyphs = "アカサタナ01ｱｲｳｴｵ<>/{}[]#$%&*+=";
  const matrixFontSize = 15;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let matrixCtx: CanvasRenderingContext2D | null = null;
  let matrixCols = 0;
  let matrixDrops: number[] = [];
  let matrixTimer: number | undefined;
  let matrixActive = false;

  const resizeMatrix = () => {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    bgCanvas.width = width;
    bgCanvas.height = height;
    matrixCtx = bgCanvas.getContext("2d");
    matrixCols = Math.floor(width / matrixFontSize);
    matrixDrops = Array.from({ length: matrixCols }, () =>
      Math.floor(Math.random() * (height / matrixFontSize)),
    );
  };

  const drawMatrix = () => {
    if (disposed || !matrixCtx) return;
    const ctx = matrixCtx;
    const width = bgCanvas.width;
    const height = bgCanvas.height;
    ctx.fillStyle = "rgba(7, 8, 3, 0.16)";
    ctx.fillRect(0, 0, width, height);
    ctx.font = `${matrixFontSize}px "JetBrains Mono", "Cascadia Mono", monospace`;
    for (let i = 0; i < matrixCols; i++) {
      const glyph = matrixGlyphs[Math.floor(Math.random() * matrixGlyphs.length)] ?? "0";
      const y = (matrixDrops[i] ?? 0) * matrixFontSize;
      const roll = Math.random();
      ctx.fillStyle = roll > 0.975 ? "#ffe3a3" : roll > 0.55 ? "#ffbd45" : "#b9781c";
      ctx.fillText(glyph, i * matrixFontSize, y);
      if (y > height && Math.random() > 0.975) matrixDrops[i] = 0;
      matrixDrops[i] = (matrixDrops[i] ?? 0) + 1;
    }
  };

  const stopMatrixTimer = () => {
    if (matrixTimer !== undefined) {
      window.clearInterval(matrixTimer);
      matrixTimer = undefined;
    }
  };

  const startMatrixTimer = () => {
    stopMatrixTimer();
    if (reduceMotion.matches) {
      drawMatrix();
      return;
    }
    matrixTimer = window.setInterval(drawMatrix, 70);
  };

  const onMatrixResize = () => {
    if (disposed || !matrixActive) return;
    resizeMatrix();
    if (reduceMotion.matches) drawMatrix();
  };

  const onMotionChange = () => {
    if (disposed || !matrixActive) return;
    startMatrixTimer();
  };

  const syncMatrix = (active: boolean) => {
    if (disposed) return;
    if (active) {
      if (!bgCanvas.isConnected) bgHost.append(bgCanvas, bgVignette, bgScanlines);
      if (!matrixActive) {
        matrixActive = true;
        resizeMatrix();
        startMatrixTimer();
      }
    } else if (matrixActive) {
      matrixActive = false;
      stopMatrixTimer();
    }
  };

  window.addEventListener("resize", onMatrixResize);
  reduceMotion.addEventListener("change", onMotionChange);

  const syncTheme = () => {
    if (disposed) return;
    const themeId = getComputedStyle(root).getPropertyValue("--theme-id").trim();
    if (themeId === "amber-crt" && currentConfig.shellEnabled) {
      if (root.getAttribute("data-hx-shell") !== "amber-crt") root.setAttribute("data-hx-shell", "amber-crt");
      syncMatrix(currentConfig.matrixRain);
    } else {
      root.removeAttribute("data-hx-shell");
      syncMatrix(false);
    }
  };

  const applyConfigToRoot = (config: AmbraConfig) => {
    if (disposed) return;
    currentConfig = config;
    const vars = {
      ...bootCssVars(config.bootDurationMs),
      ...matrixCssVars(config.matrixOpacity),
    };
    for (const [key, value] of Object.entries(vars)) root.style.setProperty(key, value);
    root.dataset.hxBoot = config.bootEnabled ? "on" : "off";
    root.dataset.hxBootWordmark = config.bootWordmark ? "on" : "off";
    root.dataset.hxScanlines = config.scanlines ? "on" : "off";
    root.dataset.hxFlicker = config.flicker ? "on" : "off";
    root.dataset.hxVignette = config.vignette ? "on" : "off";
    root.dataset.hxMatrix = config.matrixRain ? "on" : "off";
    syncTheme();
  };

  const onConfigEvent = (event: Event) => {
    applyConfigToRoot(configFromValues((event as CustomEvent<unknown>).detail));
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== CONFIG_STORAGE_KEY) return;
    applyConfigToRoot(readStoredConfig());
  };
  window.addEventListener(CONFIG_EVENT, onConfigEvent);
  window.addEventListener("storage", onStorage);

  const flush = () => {
    raf = 0;
    if (disposed) return;
    syncTheme();
    for (const node of pending) decorateSubtree(node);
    pending.clear();
  };

  const schedule = (node?: Element) => {
    if (disposed) return;
    if (node) pending.add(node);
    if (!raf) raf = window.requestAnimationFrame(flush);
  };

  const queueAdded = (node: Node) => {
    if (!(node instanceof Element)) return;
    if (
      node.matches(
        "[data-markdown-code-block], [data-timeline-row-id], [data-timeline-row-id] > div > button[aria-expanded], p, [data-sidebar-sticky-section] div, [data-sidebar-sticky-section] span",
      ) ||
      node.querySelector("[data-markdown-code-block], [data-timeline-row-id], p, [data-sidebar-sticky-section]")
    ) {
      pending.add(node);
    }
  };

  const observer = new MutationObserver((mutations) => {
    if (disposed) return;
    let themeDirty = false;
    for (const mutation of mutations) {
      if (mutation.type === "childList") {
        for (const node of mutation.addedNodes) queueAdded(node);
        if (mutation.target === document.head || mutation.target === root) themeDirty = true;
      } else if (mutation.type === "attributes") {
        const target = mutation.target;
        if (target === root || target === document.body) {
          themeDirty = true;
        } else if (target instanceof Element) {
          const row = target.closest("[data-timeline-row-id]");
          if (row) pending.add(row);
          const button = target.closest("[data-timeline-row-id] > div > button[aria-expanded]");
          if (button) pending.add(button.closest("[data-timeline-row-id]") ?? button);
        }
      } else if (mutation.type === "characterData") {
        const parent = mutation.target.parentElement;
        const row = parent?.closest("[data-timeline-row-id]");
        if (row) pending.add(row);
      }
    }
    if (themeDirty) syncTheme();
    if (pending.size > 0) schedule();
  });

  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["class", "style", "data-theme"],
    characterData: true,
  });

  context.signal.addEventListener(
    "abort",
    () => {
      disposed = true;
      observer.disconnect();
      if (raf) window.cancelAnimationFrame(raf);
      stopMatrixTimer();
      window.removeEventListener("resize", onMatrixResize);
      window.removeEventListener(CONFIG_EVENT, onConfigEvent);
      window.removeEventListener("storage", onStorage);
      reduceMotion.removeEventListener("change", onMotionChange);
      bgCanvas.remove();
      bgVignette.remove();
      bgScanlines.remove();
      root.removeAttribute("data-hx-shell");
      for (const attr of ["hxBoot", "hxBootWordmark", "hxScanlines", "hxFlicker", "hxVignette", "hxMatrix"]) {
        delete (root.dataset as Record<string, string | undefined>)[attr];
      }
      for (const key of Object.keys({ ...bootCssVars(DEFAULT_CONFIG.bootDurationMs), ...matrixCssVars(DEFAULT_CONFIG.matrixOpacity) })) {
        root.style.removeProperty(key);
      }
      style.remove();
      for (const attr of ["data-hx-lang", "data-hx-code-header", "data-hx-tool", "data-hx-empty"]) {
        document.querySelectorAll(`[${attr}]`).forEach((el) => el.removeAttribute(attr));
      }
    },
    { once: true },
  );

  applyConfigToRoot(currentConfig);
  decorateSubtree(document);

  return () => {
    if (disposed) return;
    context.signal.dispatchEvent(new Event("abort"));
  };
}
