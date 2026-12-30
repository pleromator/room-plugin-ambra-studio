// Ambra Studio — backend: impostazioni estetiche, RPC, realtime, temi e CLI.
import { defineRpcContract, type RoomPluginApi } from "@cloudroom-dev/plugin-sdk";
import { z } from "zod";
import {
  CONFIG_CHANNEL,
  CONFIG_KEYS,
  DEFAULT_CONFIG,
  THEME_IDS,
  THEME_META,
  configFromValues,
  formatReport,
  isAmbraThemeId,
  themeLeaf,
  type AmbraConfig,
  type AmbraThemeId,
} from "./shared/format";

export const configSchema: z.ZodType<AmbraConfig> = z.object({
  bootEnabled: z.boolean(),
  bootDurationMs: z.number().int().min(500).max(5000),
  bootWordmark: z.boolean(),
  shellEnabled: z.boolean(),
  scanlines: z.boolean(),
  flicker: z.boolean(),
  vignette: z.boolean(),
  matrixRain: z.boolean(),
  matrixOpacity: z.number().min(0).max(40),
});

const configPatchSchema = z.object({
  bootEnabled: z.boolean().optional(),
  bootDurationMs: z.number().int().min(500).max(5000).optional(),
  bootWordmark: z.boolean().optional(),
  shellEnabled: z.boolean().optional(),
  scanlines: z.boolean().optional(),
  flicker: z.boolean().optional(),
  vignette: z.boolean().optional(),
  matrixRain: z.boolean().optional(),
  matrixOpacity: z.number().min(0).max(40).optional(),
});

const themeInfoSchema = z.object({
  id: z.enum(THEME_IDS),
  name: z.string(),
  description: z.string(),
  active: z.boolean(),
});

export const rpcContract = defineRpcContract({
  ambra_get: {
    input: z.object({}),
    output: z.object({
      config: configSchema,
      activeTheme: z.string(),
      themes: z.array(themeInfoSchema),
    }),
  },
  ambra_set: {
    input: configPatchSchema,
    output: configSchema,
  },
  ambra_theme: {
    input: z.object({ id: z.enum(THEME_IDS) }),
    output: z.object({ activeTheme: z.string() }),
  },
});

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export default async function plugin(room: RoomPluginApi) {
  room.log.info("Ambra Studio si è acceso");

  const settings = room.settings.define({
    bootEnabled: {
      type: "boolean",
      label: "Animazione di avvio",
      description: "Mostra la sequenza CRT → Rail → Bloom con wordmark all'apertura della finestra.",
      default: DEFAULT_CONFIG.bootEnabled,
    },
    bootDurationMs: {
      type: "number",
      label: "Durata avvio (ms)",
      description: "Durata totale della sequenza di avvio, da 500 a 5000 ms (default 2000).",
      default: DEFAULT_CONFIG.bootDurationMs,
    },
    bootWordmark: {
      type: "boolean",
      label: "Wordmark AMBRA CRT_",
      description: "Mostra la scritta AMBRA CRT_ al centro durante il boot.",
      default: DEFAULT_CONFIG.bootWordmark,
    },
    shellEnabled: {
      type: "boolean",
      label: "Shell restyle",
      description: "Applica lo stile shell Ambra CRT: sidebar densa, chat a registro, composer terminale, overlay squadrati e sfondo animato.",
      default: DEFAULT_CONFIG.shellEnabled,
    },
    scanlines: {
      type: "boolean",
      label: "Scanline CRT",
      description: "Mostra le scanline orizzontali sopra l'app.",
      default: DEFAULT_CONFIG.scanlines,
    },
    flicker: {
      type: "boolean",
      label: "Flicker CRT",
      description: "Sfarfallio leggero delle scanline.",
      default: DEFAULT_CONFIG.flicker,
    },
    vignette: {
      type: "boolean",
      label: "Vignette CRT",
      description: "Scurisce i bordi dello schermo per l'effetto tubo catodico.",
      default: DEFAULT_CONFIG.vignette,
    },
    matrixRain: {
      type: "boolean",
      label: "Matrix rain",
      description: "Sfondo animato a colonne di glifi ambra dietro l'app.",
      default: DEFAULT_CONFIG.matrixRain,
    },
    matrixOpacity: {
      type: "number",
      label: "Intensità matrix (%)",
      description: "Opacità dello sfondo matrix, da 0 a 40 (default 17).",
      default: DEFAULT_CONFIG.matrixOpacity,
    },
  });

  const getConfig = async (): Promise<AmbraConfig> => configFromValues(await settings.get());

  const applyConfig = async (patch: Partial<AmbraConfig>): Promise<AmbraConfig> => {
    const checked = configPatchSchema.parse(patch);
    const next = await settings.experimental_set(checked);
    return configFromValues(next);
  };

  const getActiveTheme = async (): Promise<string> => {
    try {
      return (await room.sdk.theme.get()).themeId;
    } catch (error) {
      room.log.warn(`Tema attivo non letto: ${errorMessage(error)}`);
      return "";
    }
  };

  const resolveThemeId = async (leaf: AmbraThemeId): Promise<string> => {
    const fallback = `plugin:${room.pluginId}:${leaf}`;
    try {
      const catalog = await room.sdk.theme.catalog();
      const own = catalog.plugins.find(
        (entry) => entry.pluginId === room.pluginId && (entry.id === fallback || entry.id.endsWith(`:${leaf}`)),
      );
      return own?.id ?? fallback;
    } catch (error) {
      room.log.warn(`Catalogo temi non letto: ${errorMessage(error)}`);
      return fallback;
    }
  };

  const setTheme = async (leaf: AmbraThemeId): Promise<string> => {
    const themeId = await resolveThemeId(leaf);
    await room.sdk.theme.set(themeId);
    return getActiveTheme();
  };

  const themesFor = async (activeTheme: string) => {
    const activeLeaf = themeLeaf(activeTheme);
    return THEME_IDS.map((id) => ({
      id,
      name: THEME_META[id].name,
      description: THEME_META[id].description,
      active: isAmbraThemeId(activeLeaf) && activeLeaf === id,
    }));
  };

  settings.onChange((next) => {
    room.realtime.publish(CONFIG_CHANNEL, configFromValues(next));
  });

  room.rpc.register(rpcContract, {
    ambra_get: async () => {
      const activeTheme = await getActiveTheme();
      return {
        config: await getConfig(),
        activeTheme,
        themes: await themesFor(activeTheme),
      };
    },
    ambra_set: (patch) => applyConfig(patch),
    ambra_theme: async ({ id }) => ({ activeTheme: await setTheme(id) }),
  });

  const help = [
    "Ambra Studio — centro unico dell'estetica Cloudroom",
    "",
    "Uso:",
    "  room-cli ambra status [--json]",
    "  room-cli ambra theme [amber-crt|matrix]",
    "  room-cli ambra set <chiave> <valore>",
    "  room-cli ambra reset",
    "",
    `Chiavi: ${CONFIG_KEYS.join(", ")}`,
    "Esempi: room-cli ambra set bootDurationMs 1500",
    "        room-cli ambra set scanlines off",
    "        room-cli ambra theme matrix",
  ].join("\n");

  const parseBool = (raw: string): boolean | null => {
    const value = raw.toLowerCase();
    if (["on", "true", "1", "yes"].includes(value)) return true;
    if (["off", "false", "0", "no"].includes(value)) return false;
    return null;
  };

  room.cli.register({
    name: "ambra",
    summary: "Ambra Studio: temi, boot, effetti e shell restyle di Cloudroom",
    commands: [
      { name: "status", summary: "Stampa configurazione estetica e tema attivo", usage: "room-cli ambra status [--json]" },
      { name: "theme", summary: "Leggi o cambia il tema Ambra Studio", usage: "room-cli ambra theme [amber-crt|matrix]" },
      { name: "set", summary: "Imposta una chiave estetica", usage: "room-cli ambra set <chiave> <valore>" },
      { name: "reset", summary: "Ripristina la configurazione predefinita", usage: "room-cli ambra reset" },
    ],
    async run(argv) {
      const wantsJson = argv.includes("--json");
      const fail = (message: string) => ({
        exitCode: 1,
        ...(wantsJson
          ? { stdout: JSON.stringify({ ok: false, error: { code: "invalid_value", message } }, null, 2) }
          : {}),
        stderr: `${message}\n`,
      });
      const ok = (payload: unknown, text: string) => ({
        exitCode: 0,
        stdout: wantsJson ? JSON.stringify(payload, null, 2) : text,
      });
      try {
        const [subcommand, ...rest] = argv;
        if (!subcommand || subcommand === "help" || subcommand === "--help" || subcommand === "-h") {
          return { exitCode: 0, stdout: help };
        }
        if (subcommand === "status") {
          for (const token of rest) if (token !== "--json") return fail(`Opzione sconosciuta: ${token}`);
          const activeTheme = await getActiveTheme();
          const config = await getConfig();
          const payload = { config, activeTheme, themes: await themesFor(activeTheme) };
          return ok(payload, formatReport(config, activeTheme));
        }
        if (subcommand === "theme") {
          const raw = (rest[0] ?? "").trim();
          if (!raw) {
            const activeTheme = await getActiveTheme();
            return ok({ activeTheme }, `tema: ${activeTheme || "—"}`);
          }
          if (!isAmbraThemeId(raw)) return fail(`Tema sconosciuto: ${raw}. Usa amber-crt o matrix.`);
          const activeTheme = await setTheme(raw);
          return ok({ activeTheme }, `tema: ${activeTheme}`);
        }
        if (subcommand === "set") {
          const key = rest[0] as keyof AmbraConfig | undefined;
          const raw = rest[1];
          if (!key || raw === undefined) return fail("Uso: room-cli ambra set <chiave> <valore>");
          if (!(CONFIG_KEYS as readonly string[]).includes(key)) {
            return fail(`Chiave sconosciuta: ${key}. Chiavi: ${CONFIG_KEYS.join(", ")}`);
          }
          let value: boolean | number;
          if (key === "bootDurationMs" || key === "matrixOpacity") {
            const parsed = Number(raw);
            if (!Number.isFinite(parsed)) return fail(`Valore non numerico per ${key}: ${raw}`);
            value = parsed;
          } else {
            const parsed = parseBool(raw);
            if (parsed === null) return fail(`Valore non booleano per ${key}: ${raw}. Usa on/off.`);
            value = parsed;
          }
          const config = await applyConfig({ [key]: value } as Partial<AmbraConfig>);
          return ok(config, `${key}: ${String(config[key])}`);
        }
        if (subcommand === "reset") {
          const config = await applyConfig(DEFAULT_CONFIG);
          return ok(config, formatReport(config, await getActiveTheme()));
        }
        return fail(`Sottocomando sconosciuto: ${subcommand}. Prova: room-cli ambra help`);
      } catch (error) {
        return fail(errorMessage(error));
      }
    },
  });

  room.onDispose(() => {
    room.log.info("Ambra Studio in standby");
  });
}
