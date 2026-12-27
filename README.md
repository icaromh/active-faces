# active-faces

Custom watch faces for the **Amazfit Active 3 (Active 3 Premium)** built on **Zepp OS 5.0 (API Level 4.2)**.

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
    └── starter-digital/        # Verified starter watchface for Active 3
```

## Installed Dev Kit & Prerequisites

1. **Node.js** `>= 22.0.0` and **npm** `>= 9.0.0`
2. **Zeus CLI** (`@zeppos/zeus-cli`, official Zepp OS build & preview CLI):
   ```bash
   npm install -g @zeppos/zeus-cli --allow-scripts=esbuild,sharp,core-js
   zeus --version
   ```
3. **Zepp OS Simulator (macOS Apple Silicon)**:
   - Downloaded to `downloads/simulator-2.1.3-macos-arm64.dmg` (gitignored).
   - Open the `.dmg`, drag **Zepp OS Simulator** to `/Applications`, launch it, sign in with your Zepp Developer account, download the **Active 3** device image inside the simulator, and enable **Developer Bridge**.
4. **Zepp Developer Account**:
   - Register/sign in at [console.zepp.com](https://console.zepp.com/) (required for Simulator login and `zeus preview` QR code generation).

## Quickstart

### Build the Starter Watchface

```bash
cd faces/starter-digital
zeus build
```

This compiles JS via Rollup + QuickJS (`QJSC`), converts PNG assets to TGA, and outputs a `.zab` package in `faces/starter-digital/dist/`.

### Run in the Simulator

1. Launch **Zepp OS Simulator** and enable **Developer Bridge**.
2. Run:
   ```bash
   cd faces/starter-digital
   zeus dev
   ```

### Test on Your Physical Amazfit Active 3

1. In the **Zepp App** on your phone: **Profile → Settings → About**, then tap the **Zepp logo 7 times** to enable **Developer Mode**.
2. Log in to Zeus CLI once: `zeus login`
3. Generate a preview QR code:
   ```bash
   cd faces/starter-digital
   zeus preview
   ```
4. In the **Zepp App**: **Profile → Active 3 → Developer Mode → Scan icon (top right)**, scan the QR code, and tap **Install**.

## Documentation

- [AGENTS.md](AGENTS.md) — Rules, patterns, and checklists for agents building watch faces here.
- [docs/active-3-specs.md](docs/active-3-specs.md) — Device specs, `deviceSource` codes, and `app.json` template.
- [docs/watchface-development.md](docs/watchface-development.md) — Complete development, UI widget, sensor, AOD, and deployment reference.
