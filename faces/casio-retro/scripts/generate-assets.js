/**
 * Generates all PNG assets for the Casio Retro Active 3 watchface (466x466)
 * using sharp (SVG -> crisp anti-aliased PNG).
 *
 * Full-screen layout maximizing the 466x466 round AMOLED display.
 *
 * Run with:
 *   NODE_PATH="$(npm root -g)/@zeppos/zeus-cli/node_modules" node faces/casio-retro/scripts/generate-assets.js
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const OUT_DIR = path.resolve(__dirname, '../assets/active3')
const SRC_DIR = path.resolve(__dirname, '../assets-src')
fs.mkdirSync(OUT_DIR, { recursive: true })

async function loadCatPhotoDataUri(filename, size = 84) {
  const filePath = path.join(SRC_DIR, filename)
  if (!fs.existsSync(filePath)) return null
  const buf = await sharp(filePath)
    .resize(size, size, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 1.12, saturation: 1.08 })
    .sharpen()
    .png()
    .toBuffer()
  return `data:image/png;base64,${buf.toString('base64')}`
}

// 7-segment bitmask for digits 0-9: [a, b, c, d, e, f, g]
const SEG_MAP = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  '-': [0, 0, 0, 0, 0, 0, 1],
}

function sevenSegGroup(char, x, y, w, h, color, slantDeg = -4) {
  const bits = SEG_MAP[char] || [0, 0, 0, 0, 0, 0, 0]
  // Mathematically symmetric 100x170 7-segment geometry with 45° miter bevels
  const polys = [
    '14,6 86,6 72,24 28,24',
    '89,9 92,13 92,79 83,83 74,74 74,26',
    '83,87 92,91 92,157 89,161 74,144 74,96',
    '28,146 72,146 86,164 14,164',
    '17,87 26,96 26,144 11,161 8,157 8,91',
    '11,9 26,26 26,74 17,83 8,79 8,13',
    '20,85 29,76 71,76 80,85 71,94 29,94',
  ]

  const padX = Math.max(2, Math.ceil(h * Math.tan((Math.abs(slantDeg) * Math.PI) / 180) * 0.55))
  const padY = 1
  const innerW = Math.max(4, w - padX * 2)
  const innerH = Math.max(4, h - padY * 2)
  const sx = innerW / 100
  const sy = innerH / 170
  const cx = x + w / 2
  const cy = y + h / 2

  let out = `<g transform="translate(${cx.toFixed(2)},${cy.toFixed(2)}) skewX(${slantDeg}) translate(${(-innerW / 2).toFixed(2)},${(-innerH / 2).toFixed(2)}) scale(${sx.toFixed(4)},${sy.toFixed(4)})">`
  for (let i = 0; i < 7; i++) {
    if (bits[i]) {
      out += `<polygon points="${polys[i]}" fill="${color}"/>`
    }
  }
  out += '</g>'
  return out
}

function colonGroup(x, y, w, h, color, slantDeg = -4) {
  const cx = x + w / 2
  const cy = y + h / 2
  const r = Math.max(2.5, w * 0.34)
  return `<g transform="translate(${cx.toFixed(2)},${cy.toFixed(2)}) skewX(${slantDeg})">
    <rect x="${(-r).toFixed(2)}" y="${(-h * 0.24).toFixed(2)}" width="${(r * 2).toFixed(2)}" height="${(r * 2).toFixed(2)}" rx="2" fill="${color}"/>
    <rect x="${(-r).toFixed(2)}" y="${(h * 0.14).toFixed(2)}" width="${(r * 2).toFixed(2)}" height="${(r * 2).toFixed(2)}" rx="2" fill="${color}"/>
  </g>`
}

async function svgToPng(svg, filename) {
  const outPath = path.join(OUT_DIR, filename)
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(outPath)
}

async function generateDigitSprites(prefix, w, h, color, includeColon = false, includeDash = false, includeDot = false) {
  for (let d = 0; d <= 9; d++) {
    const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      ${sevenSegGroup(String(d), 0, 0, w, h, color)}
    </svg>`
    await svgToPng(svg, `${prefix}_${d}.png`)
  }
  if (includeColon) {
    const cw = Math.round(w * 0.32)
    const svg = `<svg width="${cw}" height="${h}" viewBox="0 0 ${cw} ${h}" xmlns="http://www.w3.org/2000/svg">
      ${colonGroup(0, 0, cw, h, color)}
    </svg>`
    await svgToPng(svg, `${prefix}_colon.png`)
  }
  if (includeDash) {
    const dw = 12
    const svg = `<svg width="${dw}" height="${h}" viewBox="0 0 ${dw} ${h}" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="${Math.round(h * 0.44)}" width="${dw - 2}" height="4" rx="1" fill="${color}"/>
    </svg>`
    await svgToPng(svg, `${prefix}_dash.png`)
  }
  if (includeDot) {
    const dw = 8
    const r = 2.6
    const svg = `<svg width="${dw}" height="${h}" viewBox="0 0 ${dw} ${h}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${(dw / 2 - r).toFixed(1)}" y="${(h - r * 2 - 2).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 2).toFixed(1)}" rx="1" fill="${color}"/>
    </svg>`
    await svgToPng(svg, `${prefix}_dot.png`)
  }
}

function buildBackgroundSvg(includeDemoValues = false, catPhotos = {}) {
  const S = 466
  const C = 233

  // Expanded Casio curved green bezel with gold trim — fills the round 466x466 display cleanly
  // Side arcs follow r = 222 (centered at 233,233), flat top y = 114 and bottom y = 352
  const casioBezelPath = `
    M 84,114
    L 382,114
    C 400,114 414,124 426,142
    A 222,222 0 0 1 426,324
    C 414,342 400,352 382,352
    L 84,352
    C 66,352 52,342 40,324
    A 222,222 0 0 1 40,142
    C 52,124 66,114 84,114 Z
  `

  // Subtle Ghost LCD segments — exact same bounding boxes as the dynamic IMG sprites
  const ghostDark = '#B0AF9B'
  const ghostWhite = '#151920'

  // Top Battery % (22x38, step 25)
  const ghostBat =
    sevenSegGroup('8', 232, 50, 22, 38, ghostWhite) +
    sevenSegGroup('8', 257, 50, 22, 38, ghostWhite) +
    sevenSegGroup('8', 282, 50, 22, 38, ghostWhite)

  // Date DD-MM (22x34)
  const ghostDate =
    sevenSegGroup('8', 281, 149, 22, 34, ghostDark) +
    sevenSegGroup('8', 305, 149, 22, 34, ghostDark) +
    sevenSegGroup('8', 343, 149, 22, 34, ghostDark) +
    sevenSegGroup('8', 367, 149, 22, 34, ghostDark)

  // Hero Time HH:MM (62x100) + SS (24x42)
  const ghostTime =
    sevenSegGroup('8', 66, 220, 62, 100, ghostDark) +
    sevenSegGroup('8', 132, 220, 62, 100, ghostDark) +
    colonGroup(196, 220, 20, 100, ghostDark) +
    sevenSegGroup('8', 218, 220, 62, 100, ghostDark) +
    sevenSegGroup('8', 284, 220, 62, 100, ghostDark) +
    sevenSegGroup('8', 352, 224, 24, 42, ghostDark) +
    sevenSegGroup('8', 378, 224, 24, 42, ghostDark)

  // Bottom Distance KM (22x38) + Stepcount (22x38)
  const ghostDist =
    sevenSegGroup('8', 112, 374, 22, 38, ghostWhite) +
    sevenSegGroup('8', 136, 374, 22, 38, ghostWhite) +
    `<rect x="161.4" y="404.8" width="5.2" height="5.2" rx="1" fill="${ghostWhite}"/>` +
    sevenSegGroup('8', 170, 374, 22, 38, ghostWhite) +
    sevenSegGroup('8', 194, 374, 22, 38, ghostWhite)

  const ghostSteps =
    sevenSegGroup('8', 238, 374, 22, 38, ghostWhite) +
    sevenSegGroup('8', 262, 374, 22, 38, ghostWhite) +
    sevenSegGroup('8', 286, 374, 22, 38, ghostWhite) +
    sevenSegGroup('8', 310, 374, 22, 38, ghostWhite) +
    sevenSegGroup('8', 334, 374, 22, 38, ghostWhite)

  let demoLayer = ''
  if (includeDemoValues) {
    demoLayer = `
      <!-- Demo Battery Gauge & Battery 90% -->
      <rect x="200" y="70" width="18" height="15" rx="2" fill="#16A34A"/>
      ${sevenSegGroup('9', 257, 50, 22, 38, '#ECEFF4')}
      ${sevenSegGroup('0', 282, 50, 22, 38, '#ECEFF4')}
      <!-- Demo LCD content -->
      <text x="164" y="177" fill="#141614" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="32" text-anchor="middle">MONDAY</text>
      ${sevenSegGroup('2', 281, 149, 22, 34, '#141614')}
      ${sevenSegGroup('8', 305, 149, 22, 34, '#141614')}
      <rect x="330" y="164" width="10" height="4" rx="1" fill="#141614"/>
      ${sevenSegGroup('1', 343, 149, 22, 34, '#141614')}
      ${sevenSegGroup('2', 367, 149, 22, 34, '#141614')}
      <text x="88" y="209" fill="#141614" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="15" text-anchor="middle">MO</text>
      <text x="136" y="209" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="15" text-anchor="middle">TU</text>
      <text x="184" y="209" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="15" text-anchor="middle">WE</text>
      <text x="233" y="209" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="15" text-anchor="middle">TH</text>
      <text x="281" y="209" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="15" text-anchor="middle">FR</text>
      <text x="329" y="209" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="15" text-anchor="middle">SA</text>
      <text x="378" y="209" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="15" text-anchor="middle">SU</text>
      ${sevenSegGroup('2', 66, 220, 62, 100, '#141614')}
      ${sevenSegGroup('0', 132, 220, 62, 100, '#141614')}
      ${colonGroup(196, 220, 20, 100, '#141614')}
      ${sevenSegGroup('3', 218, 220, 62, 100, '#141614')}
      ${sevenSegGroup('4', 284, 220, 62, 100, '#141614')}
      ${sevenSegGroup('3', 352, 224, 24, 42, '#141614')}
      ${sevenSegGroup('6', 378, 224, 24, 42, '#141614')}
      <!-- Demo Bottom Activity -->
      ${sevenSegGroup('1', 112, 374, 22, 38, '#ECEFF4')}
      ${sevenSegGroup('2', 136, 374, 22, 38, '#ECEFF4')}
      <rect x="161.4" y="404.8" width="5.2" height="5.2" rx="1" fill="#ECEFF4"/>
      ${sevenSegGroup('5', 170, 374, 22, 38, '#ECEFF4')}
      ${sevenSegGroup('6', 194, 374, 22, 38, '#ECEFF4')}
      ${sevenSegGroup('0', 238, 374, 22, 38, '#ECEFF4')}
      ${sevenSegGroup('5', 262, 374, 22, 38, '#ECEFF4')}
      ${sevenSegGroup('6', 286, 374, 22, 38, '#ECEFF4')}
      ${sevenSegGroup('8', 310, 374, 22, 38, '#ECEFF4')}
      ${sevenSegGroup('9', 334, 374, 22, 38, '#ECEFF4')}
    `
  }

  return `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="greenBezel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#145D33"/>
        <stop offset="50%" stop-color="#0E4927"/>
        <stop offset="100%" stop-color="#0A371D"/>
      </linearGradient>
      <linearGradient id="lcdBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#B9B8A3"/>
        <stop offset="10%" stop-color="#C4C3AE"/>
        <stop offset="100%" stop-color="#B3B29C"/>
      </linearGradient>
      <clipPath id="roundClip">
        <circle cx="${C}" cy="${C}" r="233"/>
      </clipPath>
    </defs>

    <g clip-path="url(#roundClip)">
      <rect width="${S}" height="${S}" fill="#000000"/>

      <!-- TOP SECTION: VITALS -->
      <text x="${C}" y="27" fill="#B8C0C8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="13.5" letter-spacing="2.2" text-anchor="middle">VITALS</text>
      <rect x="128" y="34" width="210" height="4" rx="2" fill="#2CA3D6"/>

      <!-- Left Cat Badge: Siamese Cat (44x44) -->
      ${
        catPhotos.siames
          ? `<g transform="translate(104, 50)">
        <defs><clipPath id="siamesClip"><rect x="1.5" y="1.5" width="41" height="41" rx="9.5"/></clipPath></defs>
        <rect x="0" y="0" width="44" height="44" rx="11" fill="#1C222B"/>
        <image href="${catPhotos.siames}" x="1.5" y="1.5" width="41" height="41" clip-path="url(#siamesClip)" preserveAspectRatio="xMidYMid slice"/>
        <rect x="0.75" y="0.75" width="42.5" height="42.5" rx="10.5" fill="none" stroke="#D9A83C" stroke-width="1.5"/>
      </g>`
          : `<rect x="104" y="50" width="44" height="44" rx="11" fill="#1C222B" stroke="#D9A83C" stroke-width="1.5"/>`
      }

      <!-- BAT GAUGE (dimmed background segments) -->
      <text x="187" y="63" fill="#C9A256" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="10.5" text-anchor="middle">BAT GAUGE</text>
      <rect x="156" y="70" width="18" height="15" rx="2" fill="#3D1212"/>
      <rect x="178" y="70" width="18" height="15" rx="2" fill="#3E2A0B"/>
      <rect x="200" y="70" width="18" height="15" rx="2" fill="#0F2D1B"/>
      <text x="165" y="103" fill="#C8D0D8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12.5" text-anchor="middle">L</text>
      <text x="187" y="103" fill="#C8D0D8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12.5" text-anchor="middle">N</text>
      <text x="209" y="103" fill="#C8D0D8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12.5" text-anchor="middle">H</text>

      <!-- BATTERY % 7-seg ghost & label -->
      ${ghostBat}
      <text x="268" y="103" fill="#D4A653" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12.5" letter-spacing="0.5" text-anchor="middle">BATTERY %</text>

      <!-- Right Cat Badge: Mixed-breed (Vira-lata) Cat (44x44) -->
      ${
        catPhotos.viralata
          ? `<g transform="translate(318, 50)">
        <defs><clipPath id="viralataClip"><rect x="1.5" y="1.5" width="41" height="41" rx="9.5"/></clipPath></defs>
        <rect x="0" y="0" width="44" height="44" rx="11" fill="#1C222B"/>
        <image href="${catPhotos.viralata}" x="1.5" y="1.5" width="41" height="41" clip-path="url(#viralataClip)" preserveAspectRatio="xMidYMid slice"/>
        <rect x="0.75" y="0.75" width="42.5" height="42.5" rx="10.5" fill="none" stroke="#D9A83C" stroke-width="1.5"/>
      </g>`
          : `<rect x="318" y="50" width="44" height="44" rx="11" fill="#1C222B" stroke="#D9A83C" stroke-width="1.5"/>`
      }

      <!-- CENTER CASIO GREEN/GOLD BEZEL (Full-Screen) -->
      <path d="${casioBezelPath}" fill="url(#greenBezel)" stroke="#D9A83C" stroke-width="3.5" stroke-linejoin="round"/>

      <!-- Side vertical labels cleanly centered inside expanded green wings -->
      <text x="36" y="233" fill="#D5E5D7" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="11.5" letter-spacing="2" text-anchor="middle" transform="rotate(-90 36 233)">BATTERY</text>
      <text x="430" y="233" fill="#D5E5D7" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="11.5" letter-spacing="2" text-anchor="middle" transform="rotate(90 430 233)">WEATHER</text>

      <!-- Recessed dark LCD housing -->
      <rect x="48" y="128" width="370" height="210" rx="14" fill="#171B18" stroke="#082413" stroke-width="2"/>
      <!-- Retro Olive-Sage LCD Display (354 x 194 px!) -->
      <rect x="56" y="136" width="354" height="194" rx="8" fill="url(#lcdBg)" stroke="#2A2E28" stroke-width="1.5"/>
      <!-- Subtle top inset shadow on LCD glass -->
      <rect x="57" y="137" width="352" height="6" rx="3" fill="#000000" fill-opacity="0.14"/>

      <!-- Date box -->
      <rect x="272" y="143" width="130" height="46" rx="6" fill="none" stroke="#181A18" stroke-width="2"/>
      <!-- Weekday strip full-width trough -->
      <rect x="64" y="194" width="338" height="20" rx="3" fill="#000000" fill-opacity="0.06"/>

      <!-- Alarm bell icon below seconds -->
      <g transform="translate(367, 278) scale(1.15)">
        <path d="M9,2 C5.8,2 3.5,4.3 3.5,7.5 L3.5,11.5 L2,13.5 L16,13.5 L14.5,11.5 L14.5,7.5 C14.5,4.3 12.2,2 9,2 Z" fill="none" stroke="#141614" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="9" cy="15.2" r="1.4" fill="#141614"/>
        <path d="M1,5.5 C0.2,6.8 0.2,8.5 1,9.8" fill="none" stroke="#141614" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M17,5.5 C17.8,6.8 17.8,8.5 17,9.8" fill="none" stroke="#141614" stroke-width="1.4" stroke-linecap="round"/>
      </g>

      <!-- Ghost LCD digits -->
      ${ghostDate}
      ${ghostTime}

      <!-- BOTTOM SECTION: ACTIVITY -->
      <text x="164" y="368" fill="#D4A653" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" letter-spacing="0.5" text-anchor="middle">DISTANCE KM</text>
      ${ghostDist}

      <text x="297" y="368" fill="#D4A653" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" letter-spacing="0.5" text-anchor="middle">STEPCOUNT</text>
      ${ghostSteps}

      <rect x="132" y="422" width="202" height="4" rx="2" fill="#C83232"/>
      <text x="${C}" y="442" fill="#B8C0C8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="13.5" letter-spacing="2.2" text-anchor="middle">ACTIVITY</text>

      ${demoLayer}
    </g>
  </svg>`
}

async function main() {
  console.log('Generating Full-Screen Casio Retro assets in', OUT_DIR)

  const catPhotos = {
    siames: await loadCatPhotoDataUri('siames.png', 84),
    viralata: await loadCatPhotoDataUri('viralata.png', 84),
  }

  // 1. Main background (466x466)
  await svgToPng(buildBackgroundSvg(false, catPhotos), 'bg.png')

  // 2. Preview icon (314x314)
  const demoBuf = await sharp(Buffer.from(buildBackgroundSvg(true, catPhotos)))
    .resize(314, 314)
    .png({ compressionLevel: 9 })
    .toBuffer()
  fs.writeFileSync(path.join(OUT_DIR, 'icon.png'), demoBuf)

  // 3. Full-res 466x466 visual preview
  const scratchDir = '/Users/icaromh/.gemini/antigravity/brain/589b33c4-861b-4549-89a0-e07ee5aa98e8/scratch'
  fs.mkdirSync(scratchDir, { recursive: true })
  await sharp(Buffer.from(buildBackgroundSvg(true, catPhotos)))
    .png({ compressionLevel: 9 })
    .toFile(path.join(scratchDir, 'casio_retro_preview.png'))

  // 4. 7-segment digit sprites
  // Main LCD clock (62x100, giant hero Casio dark LCD ink)
  await generateDigitSprites('seg_big', 62, 100, '#141614', true, false)
  // Medium LCD digits for date DD-MM (22x34, dark LCD ink)
  await generateDigitSprites('seg_med', 22, 34, '#141614', false, true)
  // Seconds LCD digits (24x42, dark LCD ink)
  await generateDigitSprites('seg_sec', 24, 42, '#141614', false, false)
  // White digits for Battery, Distance & Stepcount (22x38, crisp white, with decimal dot)
  await generateDigitSprites('seg_w', 22, 38, '#ECEFF4', false, false, true)
  // AOD dim olive-sage digits (62x100, low-power AMOLED safe)
  await generateDigitSprites('seg_aod', 62, 100, '#8FA88B', true, false)

  const files = fs.readdirSync(OUT_DIR)
  console.log(`Done! Generated ${files.length} PNG assets.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
