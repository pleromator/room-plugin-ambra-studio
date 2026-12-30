import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_CONFIG,
  activeThemeName,
  bootCssVars,
  configFromValues,
  formatPreset,
  formatReport,
  matrixCssVars,
  parsePreset,
  themeLeaf,
} from "../shared/format.ts";

test("configFromValues fills defaults and clamps values", () => {
  assert.deepEqual(configFromValues(undefined), DEFAULT_CONFIG);
  assert.deepEqual(configFromValues({ scanlines: false, bootDurationMs: "nope" }), {
    ...DEFAULT_CONFIG,
    scanlines: false,
  });

  const clamped = configFromValues({
    bootDurationMs: 99_999,
    matrixOpacity: -12,
    bootEnabled: false,
    matrixRain: false,
  });
  assert.equal(clamped.bootDurationMs, 5000);
  assert.equal(clamped.matrixOpacity, 0);
  assert.equal(clamped.bootEnabled, false);
  assert.equal(clamped.matrixRain, false);
});

test("boot timing scales from the 2000ms baseline", () => {
  const base = bootCssVars(2000);
  assert.equal(base["--hx-boot-bloom-dur"], "900ms");
  assert.equal(base["--hx-boot-bloom-delay"], "200ms");
  assert.equal(base["--hx-boot-brand-dur"], "1500ms");
  assert.equal(base["--hx-boot-crt-delay"], "200ms");

  const fast = bootCssVars(1000);
  assert.equal(fast["--hx-boot-bloom-dur"], "450ms");
  assert.equal(fast["--hx-boot-rail-dur"], "650ms");
  assert.equal(fast["--hx-boot-brand-dur"], "750ms");

  assert.equal(bootCssVars(1)["--hx-boot-line-dur"], "125ms");
  assert.equal(bootCssVars(99_999)["--hx-boot-line-dur"], "1250ms");
});

test("matrix opacity keeps the lighter light-mode variant", () => {
  assert.deepEqual(matrixCssVars(17), {
    "--hx-matrix-opacity": "0.17",
    "--hx-matrix-opacity-light": "0.1",
  });
  assert.equal(matrixCssVars(40)["--hx-matrix-opacity"], "0.4");
  assert.equal(matrixCssVars(999)["--hx-matrix-opacity"], "0.4");
});

test("presets round-trip and reject broken input", () => {
  const preset = formatPreset({ ...DEFAULT_CONFIG, scanlines: false, bootDurationMs: 1200 });
  const parsed = parsePreset(preset);
  assert.equal(parsed.scanlines, false);
  assert.equal(parsed.bootDurationMs, 1200);

  assert.throws(() => parsePreset("{nope"), /JSON/);
  assert.throws(() => parsePreset("[]"), /oggetto JSON/);
  assert.throws(() => parsePreset("{}"), /nessuna chiave/);
  assert.throws(() => parsePreset('{"scanlines":"yes"}'), /true o false/);
  assert.throws(() => parsePreset('{"bootDurationMs":"fast"}'), /numero/);
});

test("theme helpers read plugin theme ids", () => {
  assert.equal(themeLeaf("plugin:ambra-studio:amber-crt"), "amber-crt");
  assert.equal(themeLeaf("matrix"), "matrix");
  assert.equal(activeThemeName("plugin:ambra-studio:amber-crt"), "Ambra CRT");
  assert.equal(activeThemeName("plugin:ambra-studio:matrix"), "Matrix");
  assert.equal(activeThemeName("dracula"), "dracula");

  const report = formatReport(DEFAULT_CONFIG, "plugin:ambra-studio:amber-crt");
  assert.match(report, /Ambra CRT/);
  assert.match(report, /2000 ms/);
  assert.match(report, /matrix on 17%/);
});
