/**
 * Generates all PNG assets for the "Cartographer Pocket" (Cartógrafo de Bolso)
 * Active 3 watchface (466x466) using sharp (SVG -> crisp anti-aliased PNG).
 *
 * Palette ("Cartógrafo de Bolso"):
 * - Warm Graphite bezel:     #1E1D1A (radial #24231F -> #181715)
 * - Parchment LCD surface:   #F1EEE3 -> #E7E2D4
 * - Moss Green accents:      #35503D / #405E48 / #637D63
 * - Contained Antique Gold:  #C79B44 / #CFA352
 * - Contained Bronze (norm): #A67553 / #C89772
 * - Charcoal LCD ink:        #1A1916 (ghost #DDD8CA)
 * - Warm Ivory digits:       #F1EDE3 (ghost #2E2D29)
 *
 * Run with:
 *   NODE_PATH="$(npm root -g)/@zeppos/zeus-cli/node_modules" node faces/cartographer-pocket/scripts/generate-assets.js
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const OUT_DIR = path.resolve(__dirname, '../assets/active3')
const SRC_DIR = path.resolve(__dirname, '../assets-src')
fs.mkdirSync(OUT_DIR, { recursive: true })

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

/**
 * Generates an anti-aliased circular cat medallion coin PNG (rendered at 2x
 * supersampling and downscaled with Lanczos3 for crisp, jag-free edges and
 * clean alpha transparency).
 *
 * variant = 'normal' (copper/bronze thin rim) | 'rare' (antique gold milled coin rim)
 */
async function generateCatMedallion(srcFilename, outFilename, variant = 'normal', finalSize = 48) {
  const filePath = path.join(SRC_DIR, srcFilename)
  const hiSize = finalSize * 2 // 96x96 supersampled
  const photoBuf = await sharp(filePath)
    .resize(hiSize, hiSize, { fit: 'cover', position: 'centre' })
    .modulate({ brightness: 1.08, saturation: 1.04 })
    .sharpen()
    .png()
    .toBuffer()
  const photoUri = `data:image/png;base64,${photoBuf.toString('base64')}`

  const c = hiSize / 2
  const outerR = c - 1.5
  const innerR = variant === 'rare' ? c - 9 : c - 7.5
  const isRare = variant === 'rare'

  // Subtle milled coin ticks on the rare gold medallion
  let milledTicks = ''
  if (isRare) {
    const tickCount = 36
    for (let i = 0; i < tickCount; i++) {
      const ang = (i * 360) / tickCount
      const rad = (ang * Math.PI) / 180
      const r1 = outerR - 5.2
      const r2 = outerR - 2.2
      const x1 = c + r1 * Math.cos(rad)
      const y1 = c + r1 * Math.sin(rad)
      const x2 = c + r2 * Math.cos(rad)
      const y2 = c + r2 * Math.sin(rad)
      milledTicks += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="#8C6825" stroke-width="1.2" stroke-opacity="0.75"/>`
    }
  }

  const gradStops = isRare
    ? `<stop offset="0%" stop-color="#F2D485"/><stop offset="48%" stop-color="#C89B42"/><stop offset="100%" stop-color="#8A6421"/>`
    : `<stop offset="0%" stop-color="#D4A480"/><stop offset="48%" stop-color="#9E6E4E"/><stop offset="100%" stop-color="#694530"/>`

  const rimStroke = isRare ? '#EED082' : '#C99B78'
  const innerBevel = isRare ? '#6B4E1A' : '#4D3222'

  const svg = `<svg width="${hiSize}" height="${hiSize}" viewBox="0 0 ${hiSize} ${hiSize}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="rimGrad" x1="0" y1="0" x2="1" y2="1">
        ${gradStops}
      </linearGradient>
      <clipPath id="coinPhotoClip">
        <circle cx="${c}" cy="${c}" r="${innerR}"/>
      </clipPath>
    </defs>

    <!-- Metallic coin body -->
    <circle cx="${c}" cy="${c}" r="${outerR}" fill="url(#rimGrad)" stroke="${rimStroke}" stroke-width="1.5"/>
    ${milledTicks}
    <!-- Fine recessed inner groove -->
    <circle cx="${c}" cy="${c}" r="${innerR + 1.2}" fill="none" stroke="${innerBevel}" stroke-width="1.8"/>
    <!-- Circular cat portrait -->
    <image href="${photoUri}" x="${c - innerR}" y="${c - innerR}" width="${innerR * 2}" height="${innerR * 2}" clip-path="url(#coinPhotoClip)" preserveAspectRatio="xMidYMid slice"/>
    <!-- Crisp inner metallic lip -->
    <circle cx="${c}" cy="${c}" r="${innerR}" fill="none" stroke="${rimStroke}" stroke-width="1.2" stroke-opacity="0.85"/>
  </svg>`

  const outPath = path.join(OUT_DIR, outFilename)
  const finalBuf = await sharp(Buffer.from(svg))
    .resize(finalSize, finalSize, { kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 9 })
    .toBuffer()
  fs.writeFileSync(outPath, finalBuf)
  return `data:image/png;base64,${finalBuf.toString('base64')}`
}

/**
 * Generates the dynamic active weekday pill (moss green fill + thin antique gold border)
 */
async function generateDayPill() {
  const w = 48
  const h = 22
  const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
    <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="5" fill="#637D63" stroke="#C79B44" stroke-width="1.6"/>
  </svg>`
  await svgToPng(svg, 'day_pill.png')
}

function segmentedDivider(y) {
  // 5 fine consistent segments: 2 moss-green left, 1 antique-gold center, 2 moss-green right
  return `
    <rect x="128" y="${y}" width="32" height="2.8" rx="1.4" fill="#405E48"/>
    <rect x="165" y="${y}" width="30" height="2.8" rx="1.4" fill="#405E48"/>
    <rect x="200" y="${y}" width="66" height="2.8" rx="1.4" fill="#C79B44"/>
    <rect x="271" y="${y}" width="30" height="2.8" rx="1.4" fill="#405E48"/>
    <rect x="306" y="${y}" width="32" height="2.8" rx="1.4" fill="#405E48"/>
  `
}

function buildBackgroundSvg(includeDemoValues = false, coinUris = {}) {
  const S = 466
  const C = 233

  // Outer moss-green bezel path with double fine antique-gold hairline trim
  const outerBezelPath = `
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

  const innerGoldFramePath = `
    M 88,122
    L 378,122
    C 394,122 406,130 416,146
    A 214,214 0 0 1 416,320
    C 406,336 394,344 378,344
    L 88,344
    C 72,344 60,336 50,320
    A 214,214 0 0 1 50,146
    C 60,130 72,122 88,122 Z
  `

  // Ghost LCD segments (subtle, low-noise)
  const ghostDark = '#DDD8CA'
  const ghostIvory = '#2E2D29'

  // Top Battery % (22x38, step 25)
  const ghostBat =
    sevenSegGroup('8', 232, 50, 22, 38, ghostIvory) +
    sevenSegGroup('8', 257, 50, 22, 38, ghostIvory) +
    sevenSegGroup('8', 282, 50, 22, 38, ghostIvory)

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
    sevenSegGroup('8', 112, 374, 22, 38, ghostIvory) +
    sevenSegGroup('8', 136, 374, 22, 38, ghostIvory) +
    `<rect x="161.4" y="404.8" width="5.2" height="5.2" rx="1" fill="${ghostIvory}"/>` +
    sevenSegGroup('8', 170, 374, 22, 38, ghostIvory) +
    sevenSegGroup('8', 194, 374, 22, 38, ghostIvory)

  const ghostSteps =
    sevenSegGroup('8', 238, 374, 22, 38, ghostIvory) +
    sevenSegGroup('8', 262, 374, 22, 38, ghostIvory) +
    sevenSegGroup('8', 286, 374, 22, 38, ghostIvory) +
    sevenSegGroup('8', 310, 374, 22, 38, ghostIvory) +
    sevenSegGroup('8', 334, 374, 22, 38, ghostIvory)

  let demoLayer = ''
  if (includeDemoValues) {
    demoLayer = `
      <!-- Demo medallions -->
      ${coinUris.normal ? `<image href="${coinUris.normal}" x="102" y="48" width="48" height="48"/>` : ''}
      ${coinUris.rare ? `<image href="${coinUris.rare}" x="316" y="48" width="48" height="48"/>` : ''}
      <!-- Demo Battery Gauge (H lit moss green) & Battery 90% -->
      <rect x="200" y="70" width="18" height="15" rx="3" fill="#498456"/>
      ${sevenSegGroup('9', 257, 50, 22, 38, '#F1EDE3')}
      ${sevenSegGroup('0', 282, 50, 22, 38, '#F1EDE3')}
      <!-- Demo Active Weekday Pill (MO) -->
      <rect x="65" y="194" width="46" height="20" rx="5" fill="#637D63" stroke="#C79B44" stroke-width="1.6"/>
      <!-- Demo LCD content -->
      <text x="164" y="177" fill="#1C1B18" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="31" text-anchor="middle">MONDAY</text>
      ${sevenSegGroup('2', 281, 149, 22, 34, '#1C1B18')}
      ${sevenSegGroup('8', 305, 149, 22, 34, '#1C1B18')}
      <rect x="330" y="164" width="10" height="4" rx="1" fill="#1C1B18"/>
      ${sevenSegGroup('1', 343, 149, 22, 34, '#1C1B18')}
      ${sevenSegGroup('2', 367, 149, 22, 34, '#1C1B18')}
      <text x="88" y="209" fill="#1A1916" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="14.5" text-anchor="middle">MO</text>
      <text x="136" y="209" fill="#8C877B" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="14.5" text-anchor="middle">TU</text>
      <text x="184" y="209" fill="#8C877B" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="14.5" text-anchor="middle">WE</text>
      <text x="233" y="209" fill="#8C877B" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="14.5" text-anchor="middle">TH</text>
      <text x="281" y="209" fill="#8C877B" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="14.5" text-anchor="middle">FR</text>
      <text x="329" y="209" fill="#8C877B" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="14.5" text-anchor="middle">SA</text>
      <text x="378" y="209" fill="#8C877B" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="14.5" text-anchor="middle">SU</text>
      ${sevenSegGroup('2', 66, 220, 62, 100, '#1A1916')}
      ${sevenSegGroup('0', 132, 220, 62, 100, '#1A1916')}
      ${colonGroup(196, 220, 20, 100, '#1A1916')}
      ${sevenSegGroup('3', 218, 220, 62, 100, '#1A1916')}
      ${sevenSegGroup('4', 284, 220, 62, 100, '#1A1916')}
      ${sevenSegGroup('3', 352, 224, 24, 42, '#1A1916')}
      ${sevenSegGroup('6', 378, 224, 24, 42, '#1A1916')}
      <!-- Demo Bottom Activity -->
      ${sevenSegGroup('1', 112, 374, 22, 38, '#F1EDE3')}
      ${sevenSegGroup('2', 136, 374, 22, 38, '#F1EDE3')}
      <rect x="161.4" y="404.8" width="5.2" height="5.2" rx="1" fill="#F1EDE3"/>
      ${sevenSegGroup('5', 170, 374, 22, 38, '#F1EDE3')}
      ${sevenSegGroup('6', 194, 374, 22, 38, '#F1EDE3')}
      ${sevenSegGroup('0', 238, 374, 22, 38, '#F1EDE3')}
      ${sevenSegGroup('5', 262, 374, 22, 38, '#F1EDE3')}
      ${sevenSegGroup('6', 286, 374, 22, 38, '#F1EDE3')}
      ${sevenSegGroup('8', 310, 374, 22, 38, '#F1EDE3')}
      ${sevenSegGroup('9', 334, 374, 22, 38, '#F1EDE3')}
    `
  }

  return `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="warmGraphite" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#252420"/>
        <stop offset="75%" stop-color="#1E1D1A"/>
        <stop offset="100%" stop-color="#171614"/>
      </radialGradient>
      <linearGradient id="mossBezel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3C5945"/>
        <stop offset="50%" stop-color="#324B39"/>
        <stop offset="100%" stop-color="#293E2F"/>
      </linearGradient>
      <linearGradient id="parchmentLcd" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ECE7DA"/>
        <stop offset="14%" stop-color="#F2EFE4"/>
        <stop offset="100%" stop-color="#E7E2D4"/>
      </linearGradient>
      <clipPath id="roundClip">
        <circle cx="${C}" cy="${C}" r="233"/>
      </clipPath>
    </defs>

    <g clip-path="url(#roundClip)">
      <!-- Warm Graphite Outer Surface -->
      <rect width="${S}" height="${S}" fill="url(#warmGraphite)"/>

      <!-- TOP SECTION: VITALS (Classic Cartography Serif + Fine Segmented Divider) -->
      <text x="${C}" y="27" fill="#EDE8DA" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="14" letter-spacing="2.4" text-anchor="middle">VITALS</text>
      ${segmentedDivider(34)}

      <!-- BAT GAUGE (organic muted tones: burgundy / ochre / moss) -->
      <text x="187" y="63" fill="#CFA352" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="10.5" text-anchor="middle">BAT GAUGE</text>
      <rect x="156" y="70" width="18" height="15" rx="3" fill="#4B2624"/>
      <rect x="178" y="70" width="18" height="15" rx="3" fill="#4E3E22"/>
      <rect x="200" y="70" width="18" height="15" rx="3" fill="#284030"/>
      <text x="165" y="103" fill="#D7D2C5" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12.5" text-anchor="middle">L</text>
      <text x="187" y="103" fill="#D7D2C5" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12.5" text-anchor="middle">N</text>
      <text x="209" y="103" fill="#D7D2C5" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12.5" text-anchor="middle">H</text>

      <!-- BATTERY % 7-seg ghost & label -->
      ${ghostBat}
      <text x="268" y="103" fill="#CFA352" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12.5" letter-spacing="0.5" text-anchor="middle">BATTERY %</text>

      <!-- CENTER MOSS-GREEN BEZEL WITH DOUBLE ANTIQUE-GOLD HAIRLINE TRIM -->
      <path d="${outerBezelPath}" fill="url(#mossBezel)" stroke="#C79B44" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Inner gold hairline hugging the recessed LCD frame cleanly without crossing side labels -->
      <rect x="45" y="125" width="376" height="216" rx="16" fill="none" stroke="#C79B44" stroke-width="1.4" stroke-opacity="0.9"/>

      <!-- Side vertical labels cleanly positioned between outer and inner gold hairlines -->
      <text x="32" y="233" fill="#DDD6C3" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="11" letter-spacing="1.8" text-anchor="middle" transform="rotate(-90 32 233)">BATTERY</text>
      <text x="434" y="233" fill="#DDD6C3" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="11" letter-spacing="1.8" text-anchor="middle" transform="rotate(90 434 233)">WEATHER</text>

      <!-- Recessed dark graphite LCD frame -->
      <rect x="48" y="128" width="370" height="210" rx="14" fill="#23221E" stroke="#181714" stroke-width="1.5"/>
      <!-- Warm Parchment LCD Display (354 x 194 px) -->
      <rect x="56" y="136" width="354" height="194" rx="8" fill="url(#parchmentLcd)" stroke="#32302B" stroke-width="1.4"/>
      <!-- Subtle soft top inner edge shadow -->
      <rect x="57" y="137" width="352" height="5" rx="3" fill="#1E1D1A" fill-opacity="0.10"/>

      <!-- Date box (fine graphite outline) -->
      <rect x="272" y="143" width="130" height="46" rx="6" fill="none" stroke="#2D2C28" stroke-width="1.8"/>
      <!-- Weekday strip framed rail -->
      <rect x="64" y="193" width="338" height="22" rx="5" fill="#E6E1D3" fill-opacity="0.45" stroke="#C5BFA9" stroke-width="1.2"/>

      <!-- Alarm bell icon below seconds -->
      <g transform="translate(367, 278) scale(1.15)">
        <path d="M9,2 C5.8,2 3.5,4.3 3.5,7.5 L3.5,11.5 L2,13.5 L16,13.5 L14.5,11.5 L14.5,7.5 C14.5,4.3 12.2,2 9,2 Z" fill="none" stroke="#1A1916" stroke-width="1.7" stroke-linejoin="round"/>
        <circle cx="9" cy="15.2" r="1.4" fill="#1A1916"/>
        <path d="M1,5.5 C0.2,6.8 0.2,8.5 1,9.8" fill="none" stroke="#1A1916" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M17,5.5 C17.8,6.8 17.8,8.5 17,9.8" fill="none" stroke="#1A1916" stroke-width="1.4" stroke-linecap="round"/>
      </g>

      <!-- Ghost LCD digits -->
      ${ghostDate}
      ${ghostTime}

      <!-- BOTTOM SECTION: ACTIVITY -->
      <text x="164" y="368" fill="#CFA352" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" letter-spacing="0.5" text-anchor="middle">DISTANCE KM</text>
      ${ghostDist}

      <text x="297" y="368" fill="#CFA352" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" letter-spacing="0.5" text-anchor="middle">STEPCOUNT</text>
      ${ghostSteps}

      ${segmentedDivider(422)}
      <text x="${C}" y="443" fill="#EDE8DA" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="14" letter-spacing="2.4" text-anchor="middle">ACTIVITY</text>

      ${demoLayer}
    </g>
  </svg>`
}

async function main() {
  console.log('Generating Cartographer Pocket assets in', OUT_DIR)

  // 1. Anti-aliased circular cat medallions (loaded as separate clean PNG sprites)
  const coinUris = {
    normal: await generateCatMedallion('siames.png', 'coin_normal.png', 'normal', 48),
    rare: await generateCatMedallion('viralata.png', 'coin_rare.png', 'rare', 48),
  }

  // 2. Dynamic active weekday pill
  await generateDayPill()

  // 3. Main background (466x466)
  await svgToPng(buildBackgroundSvg(false, coinUris), 'bg.png')

  // 4. Preview icon (314x314)
  const demoBuf = await sharp(Buffer.from(buildBackgroundSvg(true, coinUris)))
    .resize(314, 314)
    .png({ compressionLevel: 9 })
    .toBuffer()
  fs.writeFileSync(path.join(OUT_DIR, 'icon.png'), demoBuf)

  // 5. Optional full-res 466x466 visual preview
  if (process.env.PREVIEW_OUT) {
    fs.mkdirSync(path.dirname(process.env.PREVIEW_OUT), { recursive: true })
    await sharp(Buffer.from(buildBackgroundSvg(true, coinUris)))
      .png({ compressionLevel: 9 })
      .toFile(process.env.PREVIEW_OUT)
  }

  // 6. 7-segment digit sprites (tabular alignment, high-contrast sunlight-legible charcoal & warm ivory)
  // Main LCD clock (62x100, deep charcoal ink on parchment)
  await generateDigitSprites('seg_big', 62, 100, '#1A1916', true, false)
  // Medium LCD digits for date DD-MM (22x34, deep charcoal ink)
  await generateDigitSprites('seg_med', 22, 34, '#1C1B18', false, true)
  // Seconds LCD digits (24x42, deep charcoal ink)
  await generateDigitSprites('seg_sec', 24, 42, '#1A1916', false, false)
  // Warm ivory digits for Battery, Distance & Stepcount (22x38, with decimal dot)
  await generateDigitSprites('seg_w', 22, 38, '#F1EDE3', false, false, true)
  // AOD dim antique-parchment digits (62x100, low-luminance AMOLED burn-in safe)
  await generateDigitSprites('seg_aod', 62, 100, '#9E9378', true, false)

  const files = fs.readdirSync(OUT_DIR)
  console.log(`Done! Generated ${files.length} PNG assets.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
