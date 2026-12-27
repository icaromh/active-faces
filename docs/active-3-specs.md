# Amazfit Active 3 — Hardware & Zepp OS Specs

Verified against the official Zepp OS Developer Documentation (*Device Basic Information*).

## Device Specifications

| Field | Value |
| :--- | :--- |
| **Equipment Name** | Active 3 Premium |
| **Screen Shape** | Round |
| **Screen Resolution** | **466 × 466 px** (1.32" AMOLED, 353 PPI, up to 3,000 nits) |
| **Design Width (`designWidth`)** | `466` |
| **Watchface Preview Image (`icon.png`)** | **314 × 314 px** |
| **Latest Zepp OS Version** | **Zepp OS 5.0** |
| **Latest API Level** | **4.2** |
| **Physical Keys** | 4 |
| **SecondaryWidget Support** | No |

## Device Source Codes (`deviceSource`)

Regional SKUs and firmware variants of the Active 3 Premium map to these `deviceSource` integers in `app.json`:

- `10944768` (primary)
- `10944769`
- `10944771`
- `10948867`

Include all four in `targets.active3.platforms` so the compiled `.zab` package installs cleanly across all Active 3 variants.

## Standard `app.json` Configuration

```json
{
  "configVersion": "v3",
  "app": {
    "appId": 1000001,
    "appName": "My Active 3 Face",
    "appType": "watchface",
    "version": {
      "code": 1,
      "name": "1.0.0"
    },
    "icon": "icon.png",
    "vender": "icaromh",
    "description": "Custom watchface for Amazfit Active 3"
  },
  "permissions": [],
  "runtime": {
    "apiVersion": {
      "compatible": "4.0.0",
      "target": "4.2.0",
      "minVersion": "4.0.0"
    }
  },
  "targets": {
    "active3": {
      "module": {
        "watchface": {
          "path": "watchface/index",
          "main": 1,
          "editable": 0,
          "lockscreen": 1,
          "hightCost": 0
        }
      },
      "platforms": [
        { "name": "Active 3 Premium", "deviceSource": 10944768 },
        { "name": "Active 3 Premium (Variant B)", "deviceSource": 10944769 },
        { "name": "Active 3 Premium (Variant C)", "deviceSource": 10944771 },
        { "name": "Active 3 Premium (Variant D)", "deviceSource": 10948867 }
      ],
      "designWidth": 466
    }
  },
  "i18n": {
    "en-US": {
      "appName": "My Active 3 Face"
    }
  },
  "defaultLanguage": "en-US"
}
```

### Key `module.watchface` Flags

- `path`: Entry file without `.js` extension (`"watchface/index"` → `watchface/index.js`).
- `main`: `1` (marks this as the primary watchface entry).
- `editable`: `0` for static faces, `1` if the watchface implements on-device complication/style editing (`show_level.ONLY_EDIT` + edit groups).
- `lockscreen`: `1` to enable lockscreen/AOD integration.
- `hightCost`: `0` (standard power profile; set to `1` only for heavy animations/complex graphics, which impacts battery).

## Coordinate System & Safe Area

- Origin `(0, 0)` is top-left of the `466 × 466` bounding square.
- Center is `(233, 233)`.
- Corners of the `466 × 466` square are **not visible** on the round display.
- Inscribed square (guaranteed fully visible): `x ∈ [68, 398]`, `y ∈ [68, 398]` (`330 × 330 px`).
- Circular bezel edge radius: `233 px` (keep outer rings at `r <= 223 px` for clean padding).
