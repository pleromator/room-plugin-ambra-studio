// Ambra Studio — configurazione condivisa, preset e helper puri.

export const THEME_IDS = ["amber-crt", "matrix"] as const;
export type AmbraThemeId = (typeof THEME_IDS)[number];

export const THEME_META: Record<AmbraThemeId, { name: string; description: string }> = {
  "amber-crt": {
    name: "Ambra CRT",
    description: "Terminale ambra su nero: palette, shell, boot, scanline e matrix rain.",
  },
  matrix: {
    name: "Matrix",
    description: "Monocromo ambra Pip-Boy / Fallout CRT: solo palette, senza shell restyle.",
  },
};

export interface AmbraConfig {
  bootEnabled: boolean;
  bootDurationMs: number;
  bootWordmark: boolean;
  shellEnabled: boolean;
  scanlines: boolean;
  flicker: boolean;
  vignette: boolean;
  matrixRain: boolean;
  matrixOpacity: number;
}

export const DEFAULT_CONFIG: AmbraConfig = {
  bootEnabled: true,
  bootDurationMs: 2000,
  bootWordmark: true,
  shellEnabled: true,
  scanlines: true,
  flicker: true,
  vignette: true,
  matrixRain: true,
  matrixOpacity: 17,
};

export const CONFIG_KEYS: readonly (keyof AmbraConfig)[] = [
  "bootEnabled",
  "bootDurationMs",
  "bootWordmark",
  "shellEnabled",
  "scanlines",
  "flicker",
  "vignette",
  "matrixRain",
  "matrixOpacity",
];

export const CONFIG_STORAGE_KEY = "ambra-studio:config:v1";
export const CONFIG_CHANNEL = "ambra:config";
export const CONFIG_EVENT = "ambra:config";

export const BOOT_MIN_MS = 500;
export const BOOT_MAX_MS = 5000;
export const MATRIX_OPACITY_MIN = 0;
export const MATRIX_OPACITY_MAX = 40;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function boolValue(source: Record<string, unknown>, key: keyof AmbraConfig, fallback: boolean): boolean {
  const value = source[key];
  return typeof value === "boolean" ? value : fallback;
}

function numberValue(
  source: Record<string, unknown>,
  key: keyof AmbraConfig,
  fallback: number,
  min: number,
  max: number,
): number {
  const raw = source[key];
  if (typeof raw !== "number" || !Number.isFinite(raw)) return fallback;
  return clamp(Math.round(raw), min, max);
}

/** Normalizza valori grezzi (settings, KV, preset) nella configurazione completa. */
export function configFromValues(values: unknown): AmbraConfig {
  const source =
    values && typeof values === "object" && !Array.isArray(values)
      ? (values as Record<string, unknown>)
      : {};
  return {
    bootEnabled: boolValue(source, "bootEnabled", DEFAULT_CONFIG.bootEnabled),
    bootDurationMs: numberValue(source, "bootDurationMs", DEFAULT_CONFIG.bootDurationMs, BOOT_MIN_MS, BOOT_MAX_MS),
    bootWordmark: boolValue(source, "bootWordmark", DEFAULT_CONFIG.bootWordmark),
    shellEnabled: boolValue(source, "shellEnabled", DEFAULT_CONFIG.shellEnabled),
    scanlines: boolValue(source, "scanlines", DEFAULT_CONFIG.scanlines),
    flicker: boolValue(source, "flicker", DEFAULT_CONFIG.flicker),
    vignette: boolValue(source, "vignette", DEFAULT_CONFIG.vignette),
    matrixRain: boolValue(source, "matrixRain", DEFAULT_CONFIG.matrixRain),
    matrixOpacity: numberValue(
      source,
      "matrixOpacity",
      DEFAULT_CONFIG.matrixOpacity,
      MATRIX_OPACITY_MIN,
      MATRIX_OPACITY_MAX,
    ),
  };
}

/** Variabili CSS del boot Ambra CRT, scalate sulla durata scelta (2000 ms = tempi originali). */
export function bootCssVars(durationMs: number): Record<string, string> {
  const safe = clamp(Math.round(Number.isFinite(durationMs) ? durationMs : DEFAULT_CONFIG.bootDurationMs), BOOT_MIN_MS, BOOT_MAX_MS);
  const scale = safe / 2000;
  const ms = (base: number) => `${Math.round(base * scale)}ms`;
  return {
    "--hx-boot-bloom-dur": ms(900),
    "--hx-boot-bloom-delay": ms(200),
    "--hx-boot-line-dur": ms(500),
    "--hx-boot-rail-dur": ms(1300),
    "--hx-boot-rail-delay": ms(200),
    "--hx-boot-fill-dur": ms(770),
    "--hx-boot-fill-delay": ms(500),
    "--hx-boot-brand-dur": ms(1500),
    "--hx-boot-brand-delay": ms(100),
    "--hx-boot-wipe-dur": ms(560),
    "--hx-boot-wipe-delay": ms(150),
    "--hx-boot-crt-dur": ms(600),
    "--hx-boot-crt-delay": ms(200),
  };
}

/** Opacità del canvas matrix, con la variante chiara più tenue come nel tema originale. */
export function matrixCssVars(opacity: number): Record<string, string> {
  const value = clamp(Number.isFinite(opacity) ? opacity : DEFAULT_CONFIG.matrixOpacity, MATRIX_OPACITY_MIN, MATRIX_OPACITY_MAX);
  const dark = value / 100;
  const light = Number((dark * 0.59).toFixed(3));
  return {
    "--hx-matrix-opacity": String(dark),
    "--hx-matrix-opacity-light": String(light),
  };
}

export function isAmbraThemeId(value: string): value is AmbraThemeId {
  return (THEME_IDS as readonly string[]).includes(value);
}

export function formatPreset(config: AmbraConfig): string {
  return JSON.stringify(config, null, 2);
}

/** Legge un preset JSON incollato dall'utente. Lancia un errore leggibile se non è valido. */
export function parsePreset(raw: string): AmbraConfig {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Preset non valido: JSON non leggibile.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Preset non valido: serve un oggetto JSON.");
  }
  const source = parsed as Record<string, unknown>;
  const present = CONFIG_KEYS.filter((key) => key in source);
  if (present.length === 0) {
    throw new Error("Preset non valido: nessuna chiave Ambra Studio.");
  }
  for (const key of present) {
    const value = source[key];
    if (key === "bootDurationMs" || key === "matrixOpacity") {
      if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(`Preset non valido: ${key} deve essere un numero.`);
      }
    } else if (typeof value !== "boolean") {
      throw new Error(`Preset non valido: ${key} deve essere true o false.`);
    }
  }
  return configFromValues(source);
}

export function themeLeaf(activeTheme: string): string {
  const parts = activeTheme.split(":");
  return parts[parts.length - 1] ?? activeTheme;
}

export function activeThemeName(activeTheme: string): string {
  const leaf = themeLeaf(activeTheme);
  if (isAmbraThemeId(leaf)) return THEME_META[leaf].name;
  return activeTheme || "—";
}

export function formatReport(config: AmbraConfig, activeTheme: string): string {
  const onOff = (value: boolean) => (value ? "on" : "off");
  return [
    "AMBRA STUDIO",
    "",
    `TEMA ATTIVO   ${activeTheme || "—"} (${activeThemeName(activeTheme)})`,
    `BOOT          ${onOff(config.bootEnabled)} · ${config.bootDurationMs} ms · wordmark ${onOff(config.bootWordmark)}`,
    `SHELL         ${onOff(config.shellEnabled)}`,
    `EFFETTI       scanline ${onOff(config.scanlines)} · flicker ${onOff(config.flicker)} · vignette ${onOff(config.vignette)} · matrix ${onOff(config.matrixRain)} ${config.matrixOpacity}%`,
    "",
    `preset: ${formatPreset(config)}`,
  ].join("\n");
}
