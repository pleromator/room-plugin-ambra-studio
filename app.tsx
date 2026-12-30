// Ambra Studio — pannello di controllo estetico + runtime che sincronizza il content script.
import { useCallback, useEffect, useState } from "react";
import {
  definePluginApp,
  experimental_copyToClipboard,
  useRealtime,
  useRealtimeConnectionState,
  useRpc,
} from "@cloudroom-dev/plugin-sdk/app";
import type { rpcContract } from "./server";
import {
  CONFIG_CHANNEL,
  CONFIG_EVENT,
  CONFIG_STORAGE_KEY,
  DEFAULT_CONFIG,
  THEME_META,
  activeThemeName,
  clamp,
  configFromValues,
  formatPreset,
  parsePreset,
  themeLeaf,
  type AmbraConfig,
  type AmbraThemeId,
} from "./shared/format";
import {
  UI,
  UI_CSS,
  Banner,
  Chip,
  ErrorBox,
  LoadLine,
  PanelHeader,
  PluginHeader,
  ShortcutHelp,
  StatusStrip,
  TermButton,
  useBootOnce,
  useHotkeys,
} from "./shared/ui";
import { mountShellTheme } from "./shell-theme";

type ThemeInfo = {
  id: AmbraThemeId;
  name: string;
  description: string;
  active: boolean;
};

type StudioPayload = {
  config: AmbraConfig;
  activeTheme: string;
  themes: ThemeInfo[];
};

const STUDIO_CSS = `
.as-card { display: flex; flex-direction: column; gap: 10px; min-height: 148px; border: 1px solid ${UI.line}; background: linear-gradient(180deg, rgba(255,189,69,.045), transparent 55%), ${UI.panel}; padding: 13px 14px; }
.as-card[data-active="true"] { border-color: ${UI.ink}; box-shadow: inset 2px 0 0 ${UI.ink}; }
.as-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; width: 100%; padding: 10px 0; border: 0; border-bottom: 1px solid ${UI.lineSoft}; background: transparent; color: inherit; text-align: left; cursor: pointer; }
.as-row:disabled { cursor: default; opacity: .45; }
.as-row:hover:not(:disabled) .as-row-label { color: ${UI.accent}; }
.as-row-label { color: ${UI.ink}; font-size: 11px; letter-spacing: .04em; }
.as-row-hint { margin-top: 3px; color: ${UI.dim}; font-size: 9px; line-height: 1.45; letter-spacing: .04em; }
.as-switch { display: inline-flex; align-items: center; gap: 6px; flex-shrink: 0; margin-top: 1px; border: 1px solid ${UI.line}; padding: 3px 7px; color: ${UI.faint}; font-size: 9px; letter-spacing: .14em; text-transform: uppercase; }
.as-switch[data-on="true"] { border-color: ${UI.ok}; color: ${UI.ok}; background: rgba(166,217,106,.08); }
.as-slider-row { padding: 11px 0 12px; border-bottom: 1px solid ${UI.lineSoft}; }
.as-slider-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.as-slider-value { color: ${UI.ink}; font-size: 11px; font-variant-numeric: tabular-nums; letter-spacing: .08em; }
.as-slider-controls { display: flex; align-items: center; gap: 10px; margin-top: 9px; }
.as-slider { flex: 1; min-width: 0; accent-color: ${UI.ink}; height: 14px; }
.as-number { width: 76px; flex-shrink: 0; border: 1px solid ${UI.line}; background: ${UI.panel2}; color: ${UI.ink}; padding: 4px 6px; font-size: 11px; font-variant-numeric: tabular-nums; text-align: right; }
.as-number:disabled, .as-slider:disabled { opacity: .45; }
.as-preset { width: 100%; min-height: 190px; resize: vertical; border: 1px solid ${UI.line}; background: ${UI.panel2}; color: ${UI.ink}; padding: 10px 11px; font-family: var(--font-mono, monospace); font-size: 10px; line-height: 1.55; }
.as-preset:focus { outline: none; border-color: ${UI.ink}; box-shadow: 0 0 0 1px rgba(255,189,69,.25); }
.as-hint { margin-top: 9px; color: ${UI.faint}; font-size: 9px; letter-spacing: .06em; line-height: 1.5; }
`;

function useClock(): string {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now.toLocaleTimeString("it-IT", { hour12: false });
}

function useAmbraStudio() {
  const rpc = useRpc<typeof rpcContract>();
  const [config, setConfig] = useState<AmbraConfig | null>(null);
  const [activeTheme, setActiveTheme] = useState("");
  const [themes, setThemes] = useState<ThemeInfo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const applyPayload = (payload: StudioPayload) => {
    setConfig(configFromValues(payload.config));
    setActiveTheme(payload.activeTheme ?? "");
    setThemes(Array.isArray(payload.themes) ? payload.themes : []);
  };

  const refresh = useCallback(async () => {
    try {
      const payload = await rpc.call("ambra_get", {});
      applyPayload(payload);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [rpc]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useRealtime(CONFIG_CHANNEL, (payload) => setConfig(configFromValues(payload)));

  const save = useCallback(
    async (patch: Partial<AmbraConfig>) => {
      setSaving(true);
      try {
        const next = await rpc.call("ambra_set", patch);
        const normalized = configFromValues(next);
        setConfig(normalized);
        setError(null);
        return normalized;
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [rpc],
  );

  const switchTheme = useCallback(
    async (id: AmbraThemeId) => {
      setSaving(true);
      try {
        const result = await rpc.call("ambra_theme", { id });
        setActiveTheme(result.activeTheme);
        await refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setSaving(false);
      }
    },
    [rpc, refresh],
  );

  return { config, activeTheme, themes, error, loading, saving, refresh, save, switchTheme };
}

function ToggleRow({
  label,
  hint,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className="as-row"
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="min-w-0">
        <span className="as-row-label block">{label}</span>
        <span className="as-row-hint block">{hint}</span>
      </span>
      <span className="as-switch" data-on={checked ? "true" : "false"}>
        <span className="hx-dot" style={{ background: checked ? UI.ok : UI.faint, boxShadow: checked ? `0 0 7px ${UI.ok}` : "none" }} />
        {checked ? "on" : "off"}
      </span>
    </button>
  );
}

function NumberSlider({
  label,
  hint,
  value,
  min,
  max,
  step,
  unit,
  disabled = false,
  onCommit,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  disabled?: boolean;
  onCommit: (value: number) => void;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = (raw: number) => {
    if (!Number.isFinite(raw)) return;
    const next = clamp(Math.round(raw), min, max);
    setDraft(next);
    if (next !== value) onCommit(next);
  };
  return (
    <div className="as-slider-row">
      <div className="as-slider-head">
        <span className="min-w-0">
          <span className="as-row-label block">{label}</span>
          <span className="as-row-hint block">{hint}</span>
        </span>
        <span className="as-slider-value">
          {draft}
          {unit}
        </span>
      </div>
      <div className="as-slider-controls">
        <input
          type="range"
          className="as-slider"
          min={min}
          max={max}
          step={step}
          value={draft}
          disabled={disabled}
          aria-label={label}
          onChange={(event) => setDraft(Number(event.target.value))}
          onPointerUp={() => commit(draft)}
          onKeyUp={() => commit(draft)}
          onBlur={() => commit(draft)}
        />
        <input
          type="number"
          className="as-number"
          min={min}
          max={max}
          step={step}
          value={draft}
          disabled={disabled}
          aria-label={`${label} valore esatto`}
          onChange={(event) => setDraft(Number(event.target.value))}
          onBlur={() => commit(draft)}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit(draft);
          }}
        />
      </div>
    </div>
  );
}

function AmbraStudioPage() {
  const { config, activeTheme, themes, error, loading, saving, refresh, save, switchTheme } = useAmbraStudio();
  const clock = useClock();
  const boot = useBootOnce("hx-boot-ambra-studio");
  const [flash, setFlash] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [presetText, setPresetText] = useState("");
  const [localError, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (config) setPresetText(formatPreset(config));
  }, [config]);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 3200);
    return () => window.clearTimeout(timer);
  }, [flash]);

  useHotkeys(
    {
      onRefresh: () => void doRefresh(),
      onHelp: () => setShowHelp((value) => !value),
      onEscape: () => setShowHelp(false),
    },
    true,
  );

  async function doRefresh() {
    setRefreshing(true);
    setErrorText(null);
    try {
      await refresh();
      setFlash("Configurazione ricaricata.");
    } finally {
      setRefreshing(false);
    }
  }

  async function apply(patch: Partial<AmbraConfig>, message?: string) {
    setErrorText(null);
    try {
      await save(patch);
      if (message) setFlash(message);
    } catch {
      // l'errore è già nel banner
    }
  }

  async function activate(id: AmbraThemeId) {
    setErrorText(null);
    await switchTheme(id);
    setFlash(`Tema attivato: ${THEME_META[id].name}.`);
  }

  async function copyPreset() {
    if (!config) return;
    const ok = await experimental_copyToClipboard({ text: formatPreset(config) });
    setFlash(ok ? "Preset copiato negli appunti." : "Copia preset non riuscita.");
  }

  async function applyPreset() {
    try {
      const next = parsePreset(presetText);
      await save(next);
      setFlash("Preset applicato.");
    } catch (err) {
      setFlash(null);
      setErrorText(err instanceof Error ? err.message : String(err));
    }
  }

  const shownError = localError ?? error;

  const isManagedTheme = activeTheme.startsWith("plugin:ambra-studio:");
  const effectsOn = config
    ? [config.scanlines, config.flicker, config.vignette, config.matrixRain].filter(Boolean).length
    : 0;
  const statusColor = shownError ? UI.error : loading ? UI.warn : isManagedTheme ? UI.ok : UI.warn;
  const statusLabel = shownError ? "errore" : loading ? "boot" : isManagedTheme ? "live" : "tema esterno";

  return (
    <div className="hx-root h-full min-h-0 flex-1 overflow-y-auto font-mono" style={{ background: UI.bg, color: UI.ink }}>
      <style>{UI_CSS}{STUDIO_CSS}</style>
      <div className={`${boot ? "hx-boot " : ""}mx-auto w-full max-w-5xl px-4 pb-12 pt-4 md:px-6`}>
        <PluginHeader
          eyebrow="// cloudroom aesthetic · terminal 00"
          title="Ambra Studio"
          subtitle="Centro unico dell'estetica: temi, boot CRT, effetti e shell restyle. Otto e Credit Scope restano plugin separati."
          clock={clock}
          statusColor={statusColor}
          statusPulse={!loading && !shownError}
          statusLabel={statusLabel}
          statusMeta={`tema ${activeThemeName(activeTheme)}`}
          actions={
            <>
              <TermButton onClick={() => void doRefresh()} disabled={refreshing}>{refreshing ? "Aggiorno…" : "Aggiorna"}</TermButton>
              <TermButton
                onClick={() => void apply(DEFAULT_CONFIG, "Configurazione predefinita ripristinata.")}
                disabled={saving || !config}
              >
                Reset
              </TermButton>
              <TermButton onClick={() => setShowHelp((value) => !value)}>?</TermButton>
            </>
          }
        />
        <StatusStrip
          items={[
            `tema ${activeThemeName(activeTheme)}`,
            config ? `boot ${config.bootEnabled ? "on" : "off"} · ${config.bootDurationMs} ms` : "boot —",
            config ? `shell ${config.shellEnabled ? "on" : "off"}` : "shell —",
            config ? `effetti ${effectsOn}/4 · matrix ${config.matrixOpacity}%` : "effetti —",
          ]}
          warnings={0}
          busy={saving ? "salvo…" : null}
        />
        <ShortcutHelp open={showHelp} items={["r aggiorna", "? help", "esc chiudi"]} />

        {shownError ? (
          <ErrorBox
            title="Ambra Studio non risponde"
            detail={shownError}
            actions={<TermButton onClick={() => { setErrorText(null); void doRefresh(); }}>Riprova</TermButton>}
          />
        ) : null}
        {flash ? <Banner tone="ok" className="mt-4">{flash}</Banner> : null}
        {config && !isManagedTheme ? (
          <Banner tone="warn" className="mt-4">
            Il tema attivo è <strong>{activeTheme || "nessuno"}</strong>: scegli un tema Ambra Studio qui sotto per attivare palette, shell ed effetti.
          </Banner>
        ) : null}

        {loading || !config ? (
          <div className="mt-6">
            <LoadLine label="lettura configurazione estetica…" />
          </div>
        ) : (
          <>
            <section aria-label="Temi" className="mt-5">
              <PanelHeader
                title="temi"
                count={`${themes.filter((theme) => theme.active).length}/${themes.length} attivo`}
                action={<span className="text-[9px] uppercase tracking-[0.14em]" style={{ color: UI.faint }}>theme.set live</span>}
              />
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {themes.map((theme) => (
                  <article key={theme.id} className="as-card" data-active={theme.active ? "true" : "false"}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[9px] uppercase tracking-[0.2em]" style={{ color: UI.faint }}>
                          plugin:ambra-studio
                        </p>
                        <h3 className="mt-1 text-[14px] font-bold uppercase tracking-[0.14em]" style={{ color: UI.ink }}>
                          {theme.name}
                        </h3>
                      </div>
                      {theme.active ? <Chip label="attivo" color={UI.ok} /> : <Chip label="pronto" color={UI.dim} />}
                    </div>
                    <p className="text-[11px] leading-relaxed" style={{ color: UI.dim }}>{theme.description}</p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-1">
                      <span className="text-[9px] uppercase tracking-[0.14em]" style={{ color: UI.faint }}>
                        {themeLeaf(activeTheme) === theme.id && isManagedTheme ? "in uso" : "selezionabile"}
                      </span>
                      <TermButton onClick={() => void activate(theme.id)} disabled={theme.active || saving}>
                        {theme.active ? "Attivo" : "Attiva"}
                      </TermButton>
                    </div>
                  </article>
                ))}
              </div>
              <p className="as-hint">
                Ambra CRT include palette + shell + effetti. Matrix è la variante monocroma Pip-Boy: solo palette, senza shell restyle.
              </p>
            </section>

            <section aria-label="Avvio" className="hx-section mt-6">
              <PanelHeader title="boot" count={`${config.bootDurationMs} ms`} />
              <div className="mt-1">
                <ToggleRow
                  label="Animazione di avvio"
                  hint="CRT → Rail → Bloom + wordmark all'apertura della finestra."
                  checked={config.bootEnabled}
                  disabled={saving}
                  onChange={(value) => void apply({ bootEnabled: value })}
                />
                <ToggleRow
                  label="Wordmark AMBRA CRT_"
                  hint="Scritta centrale in fosfori ambra durante la sequenza di boot."
                  checked={config.bootWordmark}
                  disabled={saving || !config.bootEnabled}
                  onChange={(value) => void apply({ bootWordmark: value })}
                />
                <NumberSlider
                  label="Durata boot"
                  hint="500–5000 ms · 2000 ms = tempi originali della sequenza."
                  value={config.bootDurationMs}
                  min={500}
                  max={5000}
                  step={100}
                  unit="ms"
                  disabled={saving || !config.bootEnabled}
                  onCommit={(value) => void apply({ bootDurationMs: value }, `Durata boot: ${value} ms.`)}
                />
              </div>
            </section>

            <section aria-label="Shell ed effetti" className="hx-section mt-6">
              <PanelHeader title="shell & effetti" count={config.shellEnabled ? "attivo" : "spento"} />
              <div className="mt-1">
                <ToggleRow
                  label="Shell restyle"
                  hint="Master switch: sidebar densa, chat a registro, composer terminale, overlay squadrati e sfondo ambra. Spegnendolo resta solo la palette del tema."
                  checked={config.shellEnabled}
                  disabled={saving}
                  onChange={(value) => void apply({ shellEnabled: value })}
                />
                <ToggleRow
                  label="Scanline CRT"
                  hint="Righe orizzontali sottili sopra l'app."
                  checked={config.scanlines}
                  disabled={saving || !config.shellEnabled}
                  onChange={(value) => void apply({ scanlines: value })}
                />
                <ToggleRow
                  label="Flicker CRT"
                  hint="Sfarfallio leggero delle scanline (rispetta prefers-reduced-motion)."
                  checked={config.flicker}
                  disabled={saving || !config.shellEnabled || !config.scanlines}
                  onChange={(value) => void apply({ flicker: value })}
                />
                <ToggleRow
                  label="Vignette CRT"
                  hint="Scurisce i bordi dello schermo per l'effetto tubo catodico."
                  checked={config.vignette}
                  disabled={saving || !config.shellEnabled}
                  onChange={(value) => void apply({ vignette: value })}
                />
                <ToggleRow
                  label="Matrix rain"
                  hint="Sfondo animato a colonne di glifi ambra dietro l'app."
                  checked={config.matrixRain}
                  disabled={saving || !config.shellEnabled}
                  onChange={(value) => void apply({ matrixRain: value })}
                />
                <NumberSlider
                  label="Intensità matrix"
                  hint="Opacità del canvas matrix, da 0 a 40%."
                  value={config.matrixOpacity}
                  min={0}
                  max={40}
                  step={1}
                  unit="%"
                  disabled={saving || !config.shellEnabled || !config.matrixRain}
                  onCommit={(value) => void apply({ matrixOpacity: value }, `Intensità matrix: ${value}%.`)}
                />
              </div>
            </section>

            <section aria-label="Preset" className="hx-section mt-6">
              <PanelHeader
                title="preset"
                count="JSON"
                action={
                  <div className="flex flex-wrap gap-1.5">
                    <TermButton onClick={() => void copyPreset()}>Copia preset</TermButton>
                    <TermButton onClick={() => void applyPreset()} disabled={saving}>Applica preset</TermButton>
                  </div>
                }
              />
              <textarea
                className="as-preset mt-3"
                aria-label="Preset Ambra Studio JSON"
                spellCheck={false}
                value={presetText}
                onChange={(event) => setPresetText(event.target.value)}
              />
              <p className="as-hint">
                Incolla un preset JSON e premi Applica preset. CLI: <span style={{ color: UI.ink }}>room-cli ambra status</span> ·{" "}
                <span style={{ color: UI.ink }}>room-cli ambra theme matrix</span> ·{" "}
                <span style={{ color: UI.ink }}>room-cli ambra set scanlines off</span>
              </p>
            </section>
          </>
        )}

        <footer
          className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[9px] uppercase tracking-[0.16em]"
          style={{ borderColor: UI.lineSoft, color: UI.faint }}
        >
          <span>Ambra Studio · plugin:ambra-studio</span>
          <span>Otto e Credit Scope restano plugin separati</span>
        </footer>
      </div>
    </div>
  );
}

function AmbraRuntime() {
  const rpc = useRpc<typeof rpcContract>();
  const connection = useRealtimeConnectionState();

  const publishToShell = useCallback((config: AmbraConfig) => {
    try {
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // localStorage può essere disabilitato: il content script usa i default
    }
    window.dispatchEvent(new CustomEvent(CONFIG_EVENT, { detail: config }));
  }, []);

  const load = useCallback(async () => {
    try {
      const payload = await rpc.call("ambra_get", {});
      publishToShell(configFromValues(payload.config));
    } catch {
      // il content script usa la configurazione locale o i default
    }
  }, [rpc, publishToShell]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (connection === "connected") void load();
  }, [connection, load]);

  useRealtime(CONFIG_CHANNEL, (payload) => publishToShell(configFromValues(payload)));

  return null;
}

export default definePluginApp((app) => {
  app.slots.navPanel({
    id: "ambra-studio",
    title: "Ambra Studio",
    icon: "Palette",
    path: "ambra-studio",
    component: AmbraStudioPage,
  });
  app.slots.experimental_appOverlay({
    id: "ambra-runtime",
    component: AmbraRuntime,
  });
  app.contentScripts.register({
    id: "amber-crt-shell",
    mount: mountShellTheme,
  });
});
