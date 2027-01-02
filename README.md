# active-faces

Custom watch faces for the **Amazfit Active 3 (Active 3 Premium)** built on **Zepp OS 5.0 (API Level 4.2)**.

## Watch Faces

### 1. Dungeon Crawler (`faces/dungeon-crawler`)

![Dungeon Crawler Preview](faces/dungeon-crawler/assets/active3/icon.png)

A **Dungeon Crawler Carl**-inspired pixel-RPG HUD watch face (`466 × 466`) on pure AMOLED black:

- **Pixel-Art Dungeon Chamber & Princess Donut:** Curved purple stone archway, glowing wall torches casting warm firelight, **Princess Donut** (tortoiseshell Persian with golden crown & pink sunglasses) perched above the chamfered `CRAWLER` banner, and ornate dungeon footer divider.
- **On-Watch Field Customizer:** Double-tap **Princess Donut** or the **`CRAWLER` banner** to open the interactive Edit Mode directly on the watch (with haptic feedback and `localStorage` persistence). Swap or hide any of the 7 data slots (`TOP LEFT`, `TOP RIGHT`, `LEFT BAR`, `RIGHT BAR`, `WIDE BAR` including `XP` ↔ `WEATHER`, `BOT LEFT`, `BOT RIGHT`), toggle RPG labels (`HP`/`MP`/`XP`), toggle the top crest (`DONUT` / `DIAMOND` / `OFF`), or reset defaults.
- **Hero Pixel Clock & Lean AOD:** Chunky `56 × 82 px` 24-hour retro pixel clock (`HH:MM`) + `DAY DD MON` date, with a low-pixel warm-amber AOD mode (`< 10%` lit pixels).

Regenerate PNG assets after editing [faces/dungeon-crawler/scripts/generate-assets.js](faces/dungeon-crawler/scripts/generate-assets.js):

```bash
NODE_PATH="$(npm root -g)/@zeppos/zeus-cli/node_modules" node faces/dungeon-crawler/scripts/generate-assets.js
```

### 2. Cartographer Pocket — *Cartógrafo de Bolso* (`faces/cartographer-pocket`)

![Cartographer Pocket Preview](faces/cartographer-pocket/assets/active3/icon.png)

A warm, tactile "Pocket Cartographer" circular watch face (`466 × 466`) preserving the full-screen data hierarchy with an organic non-neon palette:

- **Palette & Surfaces:** Warm graphite outer dial (`#1E1D1A`), warm parchment LCD (`#F1EEE3`), moss-green structural bezel (`#324B39`) with double antique-gold hairline trim (`#C79B44`), and serif cartography headers (`VITALS` / `ACTIVITY`) with fine segmented dividers.
- **Circular Cat Medallions:** 2× supersampled anti-aliased circular coins with distinct metallic rims — thin copper/bronze rim (`coin_normal.png`) for the Siamese and milled antique-gold rim (`coin_rare.png`) for the mixed-breed cat.
- **Dynamic Weekday Pill:** Moss-green pill with thin gold border (`day_pill.png`) that tracks the current day across `MO`–`SU`, paired with full weekday name, `DD-MM` date, giant `62 × 100 px` 24-hour clock, live seconds, Battery % + organic `L / N / H` gauge, `DISTANCE KM`, and `STEPCOUNT`.
- **Lean AOD Mode:** Pure black AMOLED background (`#000000`), dimmed antique-parchment `62 × 100 px` clock (`#9E9378`) + date (`< 10%` lit pixels, no seconds timer).

Regenerate PNG assets after editing [faces/cartographer-pocket/scripts/generate-assets.js](faces/cartographer-pocket/scripts/generate-assets.js):

```bash
NODE_PATH="$(npm root -g)/@zeppos/zeus-cli/node_modules" node faces/cartographer-pocket/scripts/generate-assets.js
```

### 3. Casio Retro LCD (`faces/casio-retro`)

![Casio Retro LCD Preview](faces/casio-retro/assets/active3/icon.png)

A full-screen (`466 × 466`) retro Casio-inspired tactical watch face with a pure black AMOLED border:

- **Center LCD (`354 × 194 px`):** Olive-sage Casio LCD with subtle ghost segments, giant **`62 × 100 px` 24-hour clock** (`HH:MM`), live seconds (`SS`), full weekday name (`MONDAY`–`SUNDAY`), `DD-MM` date box, and full-width `MO TU WE TH FR SA SU` indicator strip.
- **Top (`VITALS`):** 3-digit 7-segment **Battery %**, 3-level **Battery Gauge (`L / N / H`)**, and two customizable framed miniature photo badges (`assets-src/siames.png` & `assets-src/viralata.png`).
- **Bottom (`ACTIVITY`):** 7-segment **Distance (`KM`)** (`XX.XX`) and 5-digit **Step Count**.
- **AOD Mode:** Pure black AMOLED background with dimmed olive-sage `62 × 100 px` 24-hour time and `WEEKDAY DD-MM` date (`< 10%` lit pixels, no seconds timer in AOD).

Regenerate PNG assets after editing [faces/casio-retro/scripts/generate-assets.js](faces/casio-retro/scripts/generate-assets.js):

```bash
NODE_PATH="$(npm root -g)/@zeppos/zeus-cli/node_modules" node faces/casio-retro/scripts/generate-assets.js
```

### 4. Starter Digital (`faces/starter-digital`)

Minimal starter template configured for Amazfit Active 3 (`466 × 466`, API Level 4.2) to copy when starting a new watch face.

---

## Quick Specs (Amazfit Active 3)

| Property | Value |
| :--- | :--- |
| **Display** | 1.32" Round AMOLED, **466 × 466 px** (353 PPI) |
| **OS / API** | Zepp OS 5.0 / **API Level 4.2** |
| **Preview Icon** | **314 × 314 px** PNG |
| **Device Source IDs** | `10944768`, `10944769`, `10944771`, `10948867` |
| **Physical Keys** | 4 |

See [docs/active-3-specs.md](docs/active-3-specs.md) for full target configuration details.

## Repository Structure

```text
active-faces/
├── AGENTS.md                   # Operating guide for AI coding agents
├── README.md                   # This file
├── package.json                # Workspace dev dependencies (@zeppos/device-types)
├── docs/
│   ├── active-3-specs.md       # Amazfit Active 3 specs & app.json reference
│   └── watchface-development.md# Full Zepp OS watchface development & deployment guide
├── downloads/                  # Local simulator installers (gitignored)
└── faces/
    ├── dungeon-crawler/        # Dungeon Crawler Carl inspired pixel-RPG HUD watchface
    ├── cartographer-pocket/    # "Cartógrafo de Bolso" watchface (warm graphite, parchment, moss & gold)
    ├── casio-retro/            # Full-screen retro Casio LCD watchface (24h, AOD, custom badges)
    └── starter-digital/        # Minimal starter template for Active 3
```

## Installed Dev Kit & Prerequisites

1. **Node.js** `>= 22.0.0` and **npm** `>= 9.0.0`
2. **Zeus CLI** (`@zeppos/zeus-cli`, official Zepp OS build & preview CLI):
   ```bash
   npm install -g @zeppos/zeus-cli --allow-scripts=esbuild,sharp,core-js
   zeus --version
   ```
3. **Zepp OS Simulator (macOS Apple Silicon):**
   - Download from [docs.zepp.com/docs/guides/tools/simulator/download](https://docs.zepp.com/docs/guides/tools/simulator/download) (local `.dmg` files go in `downloads/`, which is gitignored).
   - Sign in with your Zepp Developer account, download the **Active 3** device image, and enable **Developer Bridge**.
4. **Zepp Developer Account:**
   - Register/sign in at [console.zepp.com](https://console.zepp.com/) (required for Simulator login and `zeus preview` QR code generation).

## Quickstart

### Build a Watch Face

```bash
cd faces/casio-retro
zeus build
```

This compiles JS via Rollup + QuickJS (`QJSC`), converts PNG assets to TGA, and outputs a `.zab` package in `dist/`.

### Run Live Preview in the Simulator

1. Launch **Zepp OS Simulator** and enable **Developer Bridge**.
2. Run:
   ```bash
   cd faces/casio-retro
   zeus dev --target "Amazfit Active 3 Premium"
   ```

### Install on Your Physical Amazfit Active 3

1. In the **Zepp App** on your phone: **Profile → Settings → About**, then tap the **Zepp logo 7 times** to enable **Developer Mode**.
2. Log in to Zeus CLI once: `zeus login`
3. Start a local Wi-Fi preview QR code (phone and Mac on the same Wi-Fi):
   ```bash
   cd faces/casio-retro
   zeus preview --local --target "Amazfit Active 3 Premium"
   ```
4. In the **Zepp App**: **Profile → Active 3 → Developer Mode → Scan icon (top right)**, scan the QR code, and tap **Install**.

## Documentation

- [AGENTS.md](AGENTS.md) — Rules, patterns, and checklists for agents building watch faces here.
- [docs/active-3-specs.md](docs/active-3-specs.md) — Device specs, `deviceSource` codes, and `app.json` template.
- [docs/watchface-development.md](docs/watchface-development.md) — Complete development, UI widget, sensor, AOD, and deployment reference.
