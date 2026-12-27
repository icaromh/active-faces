# Zepp OS Watchface Development Guide

This guide covers everything required to design, code, simulate, and deploy custom watch faces for the **Amazfit Active 3** using Amazfit / Zepp Health's official developer toolkit.

---

## 1. Two Official Ways to Build Watch Faces

| Approach | Tool | Best For |
| :--- | :--- | :--- |
| **Code-Based SDK (Recommended here)** | **Zeus CLI** (`@zeppos/zeus-cli`) + **Zepp OS Simulator** | Full JavaScript control, custom logic, dynamic layouts, Git version control, AI-agent-assisted development |
| **Visual Web Editor** | **Zepp Watch Face Maker** ([watchface.zepp.com](https://watchface.zepp.com/)) | Drag-and-drop image layers, analog hands, and standard widgets without writing code |

This repository uses the **Code-Based SDK** workflow (`@zeppos/zeus-cli` + `@zos/*` APIs).

---

## 2. Official Dev Kit Components

1. **Zepp Developer Account** — [console.zepp.com](https://console.zepp.com/)
   - Required to sign in to the Zepp OS Simulator, generate real-device QR codes via `zeus preview`, or publish watch faces to the Zepp App Store.
2. **Zeus CLI (`@zeppos/zeus-cli`)** — installed globally via npm:
   ```bash
   npm install -g @zeppos/zeus-cli --allow-scripts=esbuild,sharp,core-js
   ```
   - Requires Node.js `>= 22.0.0` and npm `>= 9.0.0`.
   - Core commands:
     - `zeus login` / `zeus logout` / `zeus status` — manage Zepp account & simulator connection
     - `zeus cache update` — refresh local device definitions
     - `zeus dev` — live-compile and push to the local Zepp OS Simulator
     - `zeus build` — compile production `.zab` bundle in `dist/`
     - `zeus preview` — build and display a QR code to install directly on your watch via the Zepp App
     - `zeus prune --ip` — strip intermediate products if you only want device-specific binaries
3. **Zepp OS Simulator (v2.1.3+)**
   - Official docs & downloads: [docs.zepp.com/docs/guides/tools/simulator/download](https://docs.zepp.com/docs/guides/tools/simulator/download)
   - macOS Apple Silicon (arm64) installer is already downloaded in `downloads/simulator-2.1.3-macos-arm64.dmg`.
   - Inside the Simulator:
     1. Sign in with your Zepp developer account.
     2. Open the device manager and download the **Active 3** device image.
     3. Enable **Developer Bridge** so `zeus dev` can hot-reload your watch face.
     4. Use the simulator's sensor control panel to test time, steps, heart rate, battery, and AOD transitions.
4. **TypeScript Definitions (`@zeppos/device-types`)**
   - Installed in the repo root (`node_modules/@zeppos/device-types/dist/index.d.ts`) for IDE autocomplete and API lookup.

---

## 3. Project Structure of a Watchface

```text
faces/<my-face>/
├── app.json                 # Config v3, appType: "watchface", Active 3 deviceSource IDs
├── app.js                   # Minimal App({}) lifecycle entry
├── watchface/
│   └── index.js             # WatchFace({ build() { ... } }) entry point
└── assets/
    └── active3/
        ├── icon.png         # Required 314x314 preview image
        └── ...              # Custom PNGs (auto-converted to TGA by zeus build)
```

---

## 4. Core Watchface APIs (Zepp OS API Level 4.0 / 4.2)

### UI Widgets (`@zos/ui`)

```javascript
import { createWidget, widget, align, prop, show_level } from '@zos/ui'
```

Common watchface widgets:
- `widget.FILL_RECT` / `widget.STROKE_RECT` — solid or outlined rectangles (use `#000000` for AMOLED background)
- `widget.CIRCLE` / `widget.ARC` — decorative rings and gauges
- `widget.ARC_PROGRESS` — circular progress arcs (battery, steps, goal completion)
- `widget.TEXT` — system-font text rendering
- `widget.IMG` — static PNG/TGA image
- `widget.IMG_TIME` — hardware-optimized digital clock using digit image sprites (`0.png`–`9.png`)
- `widget.TIME_POINTER` — hardware-optimized analog hands (hour, minute, second pointers)
- `widget.IMG_STATUS` — status icons (Bluetooth, DND, alarm, lock)
- `widget.IMG_DATE` / `widget.IMG_WEEK` — image-based date and weekday
- `widget.TEXT_IMG` — image-font numeric data (steps, HR, calories, battery)
- `widget.WIDGET_DELEGATE` — lifecycle listener (`resume_call` when wrist wakes, `pause_call` when screen sleeps)

### Display Modes & AOD (`show_level`)

Pass `show_level` to every widget so Zepp OS automatically switches between Normal, AOD, and Edit modes without recreating widgets:

| Constant | Visibility |
| :--- | :--- |
| `show_level.ONLY_NORMAL` | Active watch face only |
| `show_level.ONLY_AOD` | Always-On Display (ambient) only |
| `show_level.ONLY_EDIT` | On-watch customization mode only |
| `show_level.ONLY_NORMAL \| show_level.ONLY_AOD` | Both Normal and AOD |

### Sensors (`@zos/sensor`)

```javascript
import { Time, Battery, Step, HeartRate, Calorie, Distance, Weather } from '@zos/sensor'
```

- `Time`: `getHours()`, `getMinutes()`, `getSeconds()`, `getDate()`, `getMonth()`, `getDay()`, `onPerMinute(cb)`
- `Battery`: `getCurrent()`, `onChange(cb)`
- `Step`: `getCurrent()`, `getTarget()`, `onChange(cb)`
- `HeartRate`: `getCurrent()`, `getLast()`, `onCurrentChange(cb)`
- `Calorie`: `getCurrent()`, `getTarget()`
- `Distance`: `getCurrent()`
- `Weather`: `getForecast()`

Check `node_modules/@zeppos/device-types/dist/index.d.ts` for the complete list of methods and types across all `@zos/*` modules.

---

## 5. Deploying to a Physical Amazfit Active 3

### Step 1: Enable Developer Mode in the Zepp Mobile App
1. Open the **Zepp App** on your phone.
2. Go to **Profile → Settings → About**.
3. Tap the **Zepp icon 7 times** until a confirmation dialog enables Developer Mode.

### Step 2: Preview & Install via QR Code
1. Authenticate Zeus CLI once:
   ```bash
   zeus login
   ```
2. Inside your watchface directory:
   ```bash
   cd faces/starter-digital
   zeus preview
   ```
3. In the **Zepp App**: **Profile → Amazfit Active 3 → Developer Mode → Scan icon (top right)**.
4. Scan the QR code printed in your terminal and tap **Install**.

---

## 6. Official Links

- **Zepp OS Documentation Hub:** https://docs.zepp.com/
- **Zeus CLI Docs:** https://docs.zepp.com/v3+/tools/cli/introduction/
- **Simulator Docs & Downloads:** https://docs.zepp.com/docs/guides/tools/simulator/download
- **Zepp Developer Console:** https://console.zepp.com/
- **Zepp Watch Face Maker:** https://watchface.zepp.com/
