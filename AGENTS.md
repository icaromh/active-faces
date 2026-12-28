# AGENTS.md — Amazfit Active 3 Watchface Development Guide

This repository contains custom watch faces for the **Amazfit Active 3 (Active 3 Premium)** running **Zepp OS 5.0 (API Level 4.2)**.

Read this file before creating or modifying any watch face.

## Target Hardware & Runtime Constraints

- **Screen:** Round AMOLED, **466 × 466 px** (`designWidth: 466`, center at `(233, 233)`, radius `233`).
- **Circular Safe Area:** Pixels outside the circle `(x - 233)^2 + (y - 233)^2 <= 233^2` are clipped by the round bezel. Keep interactive/important elements inside a `~420 px` diameter safe zone (`margin >= 23 px` from edges).
- **OS / API Level:** Zepp OS 5.0 / API Level 4.2 (`configVersion: "v3"`, `runtime.apiVersion`: `minVersion: "4.0.0"`, `target: "4.2.0"`).
- **Device Source IDs (`deviceSource`):** `10944768`, `10944769`, `10944771`, `10948867`.
- **Preview Icon:** `assets/active3/icon.png` must be **314 × 314 px** PNG.
- **JS Engine:** QuickJS (ES6+ subset compiled to bytecode by `QJSC`). Avoid Node.js built-ins, DOM APIs, or heavy third-party npm packages. Use official `@zos/*` modules only.
- **TypeScript Types:** Full API definitions for `@zos/*` are installed in `node_modules/@zeppos/device-types/dist/index.d.ts` — consult it when checking exact widget properties or sensor methods.

## Repository Layout & Conventions

- Each watch face lives in its own directory under `faces/<face-name>/`.
- Start new watch faces by copying `faces/starter-digital/` and updating:
  - `app.json`: unique `app.appId` (increment from existing faces), `app.appName`, `app.description`, `i18n.en-US.appName`.
  - `watchface/index.js`: watch face UI and sensor logic.
  - `assets/active3/`: all images (PNG format; `zeus build` automatically converts PNG → TGA).
- Never commit `dist/`, `*.zab`, `*.zpk`, `downloads/`, or `*.dmg`.

## Coding Rules for Zepp OS Watchfaces

1. **Entry Point:** Always wrap the watch face in `WatchFace({ build() { ... } })` inside `watchface/index.js`, and keep `app.js` with `App({ globalData: {}, onCreate() {}, onDestroy() {} })`.
2. **Use `@zos/*` APIs (v3+):**
   - App Scene: `import { getScene, SCENE_AOD, SCENE_WATCHFACE } from '@zos/app'`
   - UI: `import { createWidget, widget, align, prop } from '@zos/ui'` *(Note: `show_level` is NOT exported from `@zos/ui` — never import `show_level` from `@zos/ui`!)*
   - Sensors: `import { Time, Battery, Step, HeartRate, Calorie, Distance, Weather } from '@zos/sensor'` (declare required `data:user.hd.*` permissions in `app.json`).
3. **Always Support AOD (Always-On Display):**
   - Branch on `getScene() === SCENE_AOD` inside `WatchFace({ build() { ... } })` to render a minimal, low-pixel-lit AOD scene separately from the normal watchface scene.
   - Keep AOD pixel coverage low (< 10–15% lit pixels) and avoid pure white large fills to prevent AMOLED burn-in and preserve battery.
   - Do **not** run high-frequency timers or second-hand updates in AOD mode.
4. **Lifecycle & Refresh:**
   - Use `time.onPerMinute(...)` for minute updates and `createWidget(widget.WIDGET_DELEGATE, { resume_call: () => { ... }, pause_call: () => { ... } })` to refresh data when the wrist wakes.
   - Prefer native watchface widgets (`widget.IMG_TIME`, `widget.TIME_POINTER`, `widget.TEXT_IMG`, `widget.ARC_PROGRESS`) over manual `setInterval` loops whenever possible for much better battery life.
5. **Assets:**
   - Place target-specific assets under `assets/active3/` and reference them relative to that directory (e.g., `src: 'bg.png'`).
   - Keep PNG dimensions exact to avoid unnecessary runtime scaling.

## Verification Checklist (Mandatory Before Finishing a Face)

After creating or editing any watch face under `faces/<face-name>/`, always run:

```bash
cd faces/<face-name> && zeus build
```

Verify:
- `[ROLLUP]` bundles without errors.
- `[PNG2TGA]` converts all PNG assets without errors.
- `[QJSC]` compiles all JS files without syntax/runtime-import errors.
- A `.zab` file is produced in `faces/<face-name>/dist/`.

## Reference Docs

- [docs/active-3-specs.md](docs/active-3-specs.md) — Hardware & `app.json` spec
- [docs/watchface-development.md](docs/watchface-development.md) — Full Zepp OS watchface API & tooling guide
- `node_modules/@zeppos/device-types/dist/index.d.ts` — Authoritative `@zos/*` TypeScript definitions
