/**
 * Generates all PNG assets for the Casio Retro Active 3 watchface (466x466)
 * using sharp (SVG -> crisp anti-aliased PNG).
 *
 * Run with:
 *   NODE_PATH="$(npm root -g)/@zeppos/zeus-cli/node_modules" node faces/casio-retro/scripts/generate-assets.js
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const OUT_DIR = path.resolve(__dirname, '../assets/active3')
fs.mkdirSync(OUT_DIR, { recursive: true })

// 7-segment bitmask for digits 0-9: [a, b, c, d, e, f, g]
//   -a-
//  f   b
//   -g-
//  e   c
//   -d-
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

/**
 * Returns SVG polygon elements for a beveled Casio-style 7-segment digit
 * drawn in a normalized 100x170 coordinate box, scaled into (x, y, w, h)
 * with a slight authentic Casio italic slant.
 */
function sevenSegGroup(char, x, y, w, h, color, slantDeg = -4) {
  const bits = SEG_MAP[char] || [0, 0, 0, 0, 0, 0, 0]
  // Mathematically symmetric 100x170 7-segment geometry with 45° miter bevels
  const polys = [
    // a (top)
    '14,6 86,6 72,24 28,24',
    // b (top-right)
    '89,9 92,13 92,79 83,83 74,74 74,26',
    // c (bottom-right)
    '83,87 92,91 92,157 89,161 74,144 74,96',
    // d (bottom)
    '28,146 72,146 86,164 14,164',
    // e (bottom-left)
    '17,87 26,96 26,144 11,161 8,157 8,91',
    // f (top-left)
    '11,9 26,26 26,74 17,83 8,79 8,13',
    // g (middle)
    '20,85 29,76 71,76 80,85 71,94 29,94',
  ]

  // Horizontal margin accounts for skewX so slanted corners never clip the sprite box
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
  const r = Math.max(2, w * 0.34)
  return `<g transform="translate(${cx.toFixed(2)},${cy.toFixed(2)}) skewX(${slantDeg})">
    <rect x="${(-r).toFixed(2)}" y="${(-h * 0.24).toFixed(2)}" width="${(r * 2).toFixed(2)}" height="${(r * 2).toFixed(2)}" rx="1.5" fill="${color}"/>
    <rect x="${(-r).toFixed(2)}" y="${(h * 0.14).toFixed(2)}" width="${(r * 2).toFixed(2)}" height="${(r * 2).toFixed(2)}" rx="1.5" fill="${color}"/>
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
    const cw = Math.round(w * 0.36)
    const svg = `<svg width="${cw}" height="${h}" viewBox="0 0 ${cw} ${h}" xmlns="http://www.w3.org/2000/svg">
      ${colonGroup(0, 0, cw, h, color)}
    </svg>`
    await svgToPng(svg, `${prefix}_colon.png`)
  }
  if (includeDash) {
    const dw = Math.round(w * 0.56)
    const svg = `<svg width="${dw}" height="${h}" viewBox="0 0 ${dw} ${h}" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="${Math.round(h * 0.45)}" width="${dw - 2}" height="${Math.max(3, Math.round(h * 0.12))}" rx="1" fill="${color}"/>
    </svg>`
    await svgToPng(svg, `${prefix}_dash.png`)
  }
  if (includeDot) {
    const dw = 7
    const r = 2.4
    const svg = `<svg width="${dw}" height="${h}" viewBox="0 0 ${dw} ${h}" xmlns="http://www.w3.org/2000/svg">
      <rect x="${(dw / 2 - r).toFixed(1)}" y="${(h - r * 2 - 2).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 2).toFixed(1)}" rx="1" fill="${color}"/>
    </svg>`
    await svgToPng(svg, `${prefix}_dot.png`)
  }
}

async function generateBatterySprites() {
  const w = 10
  const h = 18
  const poly = '3,1 9,1 6,17 0,17'
  const onSvg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><polygon points="${poly}" fill="#141614"/></svg>`
  const offSvg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><polygon points="${poly}" fill="#9D9C87"/></svg>`
  await svgToPng(onSvg, 'bat_on.png')
  await svgToPng(offSvg, 'bat_off.png')
}

async function generateWeatherSprites() {
  const w = 36
  const h = 32
  const ink = '#141614'
  const icons = {
    // Sun + cloud (matches reference)
    w_partly: `
      <circle cx="14" cy="11" r="4.5" fill="none" stroke="${ink}" stroke-width="2"/>
      <line x1="14" y1="3" x2="14" y2="5.2" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="7" y1="5.5" x2="8.8" y2="7.2" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="21" y1="5.5" x2="19.2" y2="7.2" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="5" y1="11" x2="7.2" y2="11" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M12,25 L27,25 C30,25 32,23 32,20.5 C32,18.2 30.2,16.4 28,16.2 C27.4,12.8 24.5,10.5 21,10.5 C17.8,10.5 15.1,12.7 14.3,15.6 C11.6,15.9 9.5,18.1 9.5,20.8 C9.5,23.2 10.6,25 12,25 Z" fill="#B9B8A3" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
    `,
    w_sun: `
      <circle cx="18" cy="16" r="6" fill="none" stroke="${ink}" stroke-width="2.2"/>
      <line x1="18" y1="4" x2="18" y2="7.5" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="18" y1="24.5" x2="18" y2="28" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="6" y1="16" x2="9.5" y2="16" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="26.5" y1="16" x2="30" y2="16" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="9.5" y1="7.5" x2="12" y2="10" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="24" y1="22" x2="26.5" y2="24.5" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="26.5" y1="7.5" x2="24" y2="10" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="12" y1="22" x2="9.5" y2="24.5" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
    `,
    w_cloud: `
      <path d="M9,24 L27,24 C30.5,24 33,21.6 33,18.5 C33,15.7 30.8,13.5 28,13.2 C27.2,9.2 23.6,6.5 19.3,6.5 C15.2,6.5 11.7,9.3 10.8,13 C7.6,13.4 5,16 5,19.2 C5,22 6.8,24 9,24 Z" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linejoin="round"/>
    `,
    w_rain: `
      <path d="M9,20 L27,20 C30,20 32,18 32,15.5 C32,13.1 30.1,11.2 27.6,11 C26.8,7.6 23.7,5.2 20,5.2 C16.4,5.2 13.4,7.6 12.6,10.8 C9.8,11.1 7.5,13.3 7.5,16 C7.5,18.3 8.2,20 9,20 Z" fill="none" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="13" y1="23" x2="11" y2="28" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="19" y1="23" x2="17" y2="28" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      <line x1="25" y1="23" x2="23" y2="28" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
    `,
    w_storm: `
      <path d="M9,19 L27,19 C30,19 32,17 32,14.5 C32,12.1 30.1,10.2 27.6,10 C26.8,6.6 23.7,4.2 20,4.2 C16.4,4.2 13.4,6.6 12.6,9.8 C9.8,10.1 7.5,12.3 7.5,15 C7.5,17.3 8.2,19 9,19 Z" fill="none" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="19,20 14,26 18,26 16,31 23,24 19,24" fill="${ink}"/>
    `,
  }

  for (const [name, body] of Object.entries(icons)) {
    const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
    await svgToPng(svg, `${name}.png`)
  }
}

function buildBackgroundSvg(includeDemoValues = false) {
  const S = 466
  const C = 233

  // No fake outer physical bezel rings/ticks — let the real Active 3 bezel frame the pure black AMOLED dial
  const outerRings = ''
  const ticks = ''

  // Casio curved green bezel with gold trim — wide enough so BATTERY & WEATHER sit cleanly inside the green wings
  const casioBezelPath = `
    M 102,126
    L 364,126
    C 380,126 392,134 402,148
    A 194,194 0 0 1 402,318
    C 392,332 380,340 364,340
    L 102,340
    C 86,340 74,332 64,318
    A 194,194 0 0 1 64,148
    C 74,134 86,126 102,126 Z
  `

  // Subtle Ghost LCD segments — exact same bounding boxes as the dynamic IMG sprites!
  const ghostDark = '#B0AF9B'
  const ghostWhite = '#151920'

  const ghostHr =
    sevenSegGroup('8', 228, 63, 20, 34, ghostWhite) +
    sevenSegGroup('8', 251, 63, 20, 34, ghostWhite) +
    sevenSegGroup('8', 274, 63, 20, 34, ghostWhite)

  const ghostDate =
    sevenSegGroup('8', 272, 161, 18, 30, ghostDark) +
    sevenSegGroup('8', 292, 161, 18, 30, ghostDark) +
    sevenSegGroup('8', 324, 161, 18, 30, ghostDark) +
    sevenSegGroup('8', 344, 161, 18, 30, ghostDark)

  const ghostTime =
    sevenSegGroup('8', 160, 222, 34, 56, ghostDark) +
    sevenSegGroup('8', 198, 222, 34, 56, ghostDark) +
    colonGroup(235, 222, 12, 56, ghostDark) +
    sevenSegGroup('8', 250, 222, 34, 56, ghostDark) +
    sevenSegGroup('8', 288, 222, 34, 56, ghostDark) +
    sevenSegGroup('8', 330, 222, 18, 30, ghostDark) +
    sevenSegGroup('8', 351, 222, 18, 30, ghostDark)

  const ghostCal =
    sevenSegGroup('8', 294, 286, 14, 22, ghostDark) +
    sevenSegGroup('8', 311, 286, 14, 22, ghostDark) +
    sevenSegGroup('8', 328, 286, 14, 22, ghostDark) +
    sevenSegGroup('8', 345, 286, 14, 22, ghostDark)

  const ghostDist =
    sevenSegGroup('8', 121, 368, 20, 34, ghostWhite) +
    sevenSegGroup('8', 142, 368, 20, 34, ghostWhite) +
    `<rect x="164.1" y="395.2" width="4.8" height="4.8" rx="1" fill="${ghostWhite}"/>` +
    sevenSegGroup('8', 171, 368, 20, 34, ghostWhite) +
    sevenSegGroup('8', 192, 368, 20, 34, ghostWhite)

  const ghostSteps =
    sevenSegGroup('8', 237, 368, 20, 34, ghostWhite) +
    sevenSegGroup('8', 259, 368, 20, 34, ghostWhite) +
    sevenSegGroup('8', 281, 368, 20, 34, ghostWhite) +
    sevenSegGroup('8', 303, 368, 20, 34, ghostWhite) +
    sevenSegGroup('8', 325, 368, 20, 34, ghostWhite)

  // Optional demo values for icon.png preview
  let demoLayer = ''
  if (includeDemoValues) {
    let demoBat = ''
    for (let i = 0; i < 9; i++) {
      const bx = 117 + i * 11
      demoBat += `<polygon points="${bx + 3},289 ${bx + 9},289 ${bx + 6},305 ${bx},305" fill="#141614"/>`
    }
    demoBat += `<polygon points="219,289 225,289 222,305 216,305" fill="#9D9C87"/>`

    demoLayer = `
      <!-- Demo HR Gauge & HR 072 -->
      <rect x="178" y="82" width="16" height="14" rx="2" fill="#16A34A"/>
      ${sevenSegGroup('0', 228, 63, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('7', 251, 63, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('2', 274, 63, 20, 34, '#ECEFF4')}
      <!-- Demo LCD content -->
      <g transform="translate(98, 160)">
        <circle cx="14" cy="11" r="4.5" fill="none" stroke="#141614" stroke-width="2"/>
        <line x1="14" y1="3" x2="14" y2="5.2" stroke="#141614" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="7" y1="5.5" x2="8.8" y2="7.2" stroke="#141614" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="21" y1="5.5" x2="19.2" y2="7.2" stroke="#141614" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="5" y1="11" x2="7.2" y2="11" stroke="#141614" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M12,25 L27,25 C30,25 32,23 32,20.5 C32,18.2 30.2,16.4 28,16.2 C27.4,12.8 24.5,10.5 21,10.5 C17.8,10.5 15.1,12.7 14.3,15.6 C11.6,15.9 9.5,18.1 9.5,20.8 C9.5,23.2 10.6,25 12,25 Z" fill="#B9B8A3" stroke="#141614" stroke-width="2" stroke-linejoin="round"/>
      </g>
      <text x="203" y="187" fill="#141614" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="34" text-anchor="middle">MON</text>
      ${sevenSegGroup('2', 272, 161, 18, 30, '#141614')}
      ${sevenSegGroup('8', 292, 161, 18, 30, '#141614')}
      <rect x="313" y="174" width="8" height="3.5" rx="1" fill="#141614"/>
      ${sevenSegGroup('1', 324, 161, 18, 30, '#141614')}
      ${sevenSegGroup('2', 344, 161, 18, 30, '#141614')}
      <text x="93" y="220" fill="#141614" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="22">25°</text>
      <text x="93" y="246" fill="#141614" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="18">24H</text>
      <text x="93" y="272" fill="#141614" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="19">90%</text>
      <text x="173" y="214" fill="#141614" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="13" text-anchor="middle">MO</text>
      <text x="203" y="214" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" text-anchor="middle">TU</text>
      <text x="233" y="214" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" text-anchor="middle">WE</text>
      <text x="263" y="214" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" text-anchor="middle">TH</text>
      <text x="293" y="214" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" text-anchor="middle">FR</text>
      <text x="323" y="214" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" text-anchor="middle">SA</text>
      <text x="353" y="214" fill="#8C8B76" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" text-anchor="middle">SU</text>
      ${sevenSegGroup('2', 160, 222, 34, 56, '#141614')}
      ${sevenSegGroup('0', 198, 222, 34, 56, '#141614')}
      ${colonGroup(235, 222, 12, 56, '#141614')}
      ${sevenSegGroup('3', 250, 222, 34, 56, '#141614')}
      ${sevenSegGroup('4', 288, 222, 34, 56, '#141614')}
      ${sevenSegGroup('3', 330, 222, 18, 30, '#141614')}
      ${sevenSegGroup('6', 351, 222, 18, 30, '#141614')}
      ${demoBat}
      ${sevenSegGroup('1', 294, 286, 14, 22, '#141614')}
      ${sevenSegGroup('5', 311, 286, 14, 22, '#141614')}
      ${sevenSegGroup('6', 328, 286, 14, 22, '#141614')}
      ${sevenSegGroup('3', 345, 286, 14, 22, '#141614')}
      <!-- Demo Bottom Activity -->
      ${sevenSegGroup('1', 121, 368, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('2', 142, 368, 20, 34, '#ECEFF4')}
      <rect x="164.1" y="395.2" width="4.8" height="4.8" rx="1" fill="#ECEFF4"/>
      ${sevenSegGroup('5', 171, 368, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('6', 192, 368, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('0', 237, 368, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('5', 259, 368, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('6', 281, 368, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('8', 303, 368, 20, 34, '#ECEFF4')}
      ${sevenSegGroup('9', 325, 368, 20, 34, '#ECEFF4')}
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
        <stop offset="12%" stop-color="#C4C3AE"/>
        <stop offset="100%" stop-color="#B3B29C"/>
      </linearGradient>
      <clipPath id="roundClip">
        <circle cx="${C}" cy="${C}" r="233"/>
      </clipPath>
    </defs>

    <g clip-path="url(#roundClip)">
      <rect width="${S}" height="${S}" fill="#000000"/>
      ${outerRings}
      ${ticks}

      <!-- TOP SECTION: VITALS -->
      <text x="${C}" y="44" fill="#B8C0C8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="13" letter-spacing="2" text-anchor="middle">VITALS</text>
      <rect x="136" y="51" width="194" height="4" rx="2" fill="#2CA3D6"/>

      <!-- Tactical corner brackets (top) -->
      <path d="M 98,96 L 98,104 L 106,104" fill="none" stroke="#666E78" stroke-width="1.5"/>
      <path d="M 368,96 L 368,104 L 360,104" fill="none" stroke="#666E78" stroke-width="1.5"/>

      <!-- Left Cat Badge: Siamese Cat miniature -->
      <g transform="translate(110, 61)">
        <rect x="0" y="0" width="38" height="38" rx="10" fill="#1C222B" stroke="#D9A83C" stroke-width="1.5"/>
        <!-- Ears (dark chocolate seal-point) -->
        <polygon points="7,17 9,5 17,12" fill="#4A3327"/>
        <polygon points="9.5,14 10.5,8 14.5,12" fill="#7D5A4B"/>
        <polygon points="31,17 29,5 21,12" fill="#4A3327"/>
        <polygon points="28.5,14 27.5,8 23.5,12" fill="#7D5A4B"/>
        <!-- Head (warm Siamese cream) -->
        <ellipse cx="19" cy="22" rx="12" ry="10.5" fill="#F2E4CC"/>
        <!-- Seal-point dark face mask -->
        <ellipse cx="19" cy="23.5" rx="7.8" ry="6.2" fill="#4A3327"/>
        <!-- Bright blue Siamese eyes -->
        <ellipse cx="14.5" cy="20.5" rx="2.3" ry="2.5" fill="#38BDF8"/>
        <circle cx="14.5" cy="20.5" r="1.2" fill="#0B192C"/>
        <circle cx="15.2" cy="19.7" r="0.6" fill="#FFFFFF"/>
        <ellipse cx="23.5" cy="20.5" rx="2.3" ry="2.5" fill="#38BDF8"/>
        <circle cx="23.5" cy="20.5" r="1.2" fill="#0B192C"/>
        <circle cx="24.2" cy="19.7" r="0.6" fill="#FFFFFF"/>
        <!-- Nose & mouth -->
        <polygon points="17.6,23.5 20.4,23.5 19,25.2" fill="#2A1B14"/>
        <path d="M16.8,26.6 Q19,28 21.2,26.6" fill="none" stroke="#8C6D5C" stroke-width="1" stroke-linecap="round"/>
        <!-- Whiskers -->
        <line x1="6" y1="22.5" x2="11" y2="23.5" stroke="#D8C7AE" stroke-width="0.8" stroke-linecap="round"/>
        <line x1="6" y1="25.5" x2="11" y2="25.2" stroke="#D8C7AE" stroke-width="0.8" stroke-linecap="round"/>
        <line x1="32" y1="22.5" x2="27" y2="23.5" stroke="#D8C7AE" stroke-width="0.8" stroke-linecap="round"/>
        <line x1="32" y1="25.5" x2="27" y2="25.2" stroke="#D8C7AE" stroke-width="0.8" stroke-linecap="round"/>
      </g>

      <!-- HR GAUGE (dimmed background segments) -->
      <text x="186" y="75" fill="#C9A256" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="10" text-anchor="middle">HR GAUGE</text>
      <rect x="158" y="82" width="16" height="14" rx="2" fill="#102542"/>
      <rect x="178" y="82" width="16" height="14" rx="2" fill="#0F2D1B"/>
      <rect x="198" y="82" width="16" height="14" rx="2" fill="#3D1212"/>
      <text x="166" y="115" fill="#C8D0D8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" text-anchor="middle">L</text>
      <text x="186" y="115" fill="#C8D0D8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" text-anchor="middle">N</text>
      <text x="206" y="115" fill="#C8D0D8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" text-anchor="middle">H</text>

      <!-- HEARTRATE 7-seg ghost & label -->
      ${ghostHr}
      <text x="261" y="115" fill="#D4A653" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" letter-spacing="0.5" text-anchor="middle">HEARTRATE</text>

      <!-- Right Cat Badge: Mixed-breed (Vira-lata) Cat miniature -->
      <g transform="translate(308, 61)">
        <rect x="0" y="0" width="38" height="38" rx="10" fill="#1C222B" stroke="#D9A83C" stroke-width="1.5"/>
        <!-- Ears (caramel tabby + dark patch) -->
        <polygon points="7,17 9,5 17,12" fill="#D9822B"/>
        <polygon points="9.5,14 10.5,8 14.5,12" fill="#F4A7B9"/>
        <polygon points="31,17 29,5 21,12" fill="#6E472B"/>
        <polygon points="28.5,14 27.5,8 23.5,12" fill="#F4A7B9"/>
        <!-- Head (caramel coat with cute mixed-breed patches) -->
        <ellipse cx="19" cy="22" rx="12" ry="10.5" fill="#E3923B"/>
        <!-- Forehead dark patch & tabby stripes -->
        <path d="M19,11.6 C24.5,11.8 29,14.8 30.5,19.5 C26.5,19.5 23.5,18 21,15.5 Z" fill="#6E472B"/>
        <line x1="16.5" y1="12.5" x2="17" y2="16" stroke="#9A4D12" stroke-width="1.3" stroke-linecap="round"/>
        <line x1="19" y1="12" x2="19" y2="16.2" stroke="#9A4D12" stroke-width="1.3" stroke-linecap="round"/>
        <line x1="21.5" y1="12.5" x2="21" y2="16" stroke="#9A4D12" stroke-width="1.3" stroke-linecap="round"/>
        <!-- White muzzle / chin patch -->
        <ellipse cx="19" cy="26.5" rx="7.2" ry="5" fill="#FAF6EE"/>
        <!-- Warm green/amber eyes -->
        <ellipse cx="14.5" cy="20.5" rx="2.3" ry="2.5" fill="#4ADE80"/>
        <circle cx="14.5" cy="20.5" r="1.2" fill="#142014"/>
        <circle cx="15.2" cy="19.7" r="0.6" fill="#FFFFFF"/>
        <ellipse cx="23.5" cy="20.5" rx="2.3" ry="2.5" fill="#4ADE80"/>
        <circle cx="23.5" cy="20.5" r="1.2" fill="#142014"/>
        <circle cx="24.2" cy="19.7" r="0.6" fill="#FFFFFF"/>
        <!-- Pink nose & happy smile -->
        <polygon points="17.6,23.6 20.4,23.6 19,25.2" fill="#F472B6"/>
        <path d="M16.4,26.6 Q17.7,27.8 19,26.5 Q20.3,27.8 21.6,26.6" fill="none" stroke="#6E472B" stroke-width="1" stroke-linecap="round"/>
        <!-- Whiskers -->
        <line x1="6" y1="23" x2="11" y2="24" stroke="#F5EBDC" stroke-width="0.8" stroke-linecap="round"/>
        <line x1="6" y1="26" x2="11" y2="25.7" stroke="#F5EBDC" stroke-width="0.8" stroke-linecap="round"/>
        <line x1="32" y1="23" x2="27" y2="24" stroke="#F5EBDC" stroke-width="0.8" stroke-linecap="round"/>
        <line x1="32" y1="26" x2="27" y2="25.7" stroke="#F5EBDC" stroke-width="0.8" stroke-linecap="round"/>
      </g>

      <!-- CENTER CASIO GREEN/GOLD BEZEL -->
      <path d="${casioBezelPath}" fill="url(#greenBezel)" stroke="#D9A83C" stroke-width="3.5" stroke-linejoin="round"/>

      <!-- Side vertical labels cleanly centered inside green wings -->
      <text x="61" y="233" fill="#D5E5D7" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" letter-spacing="2" text-anchor="middle" transform="rotate(-90 61 233)">BATTERY</text>
      <text x="405" y="233" fill="#D5E5D7" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="12" letter-spacing="2" text-anchor="middle" transform="rotate(90 405 233)">WEATHER</text>

      <!-- Recessed dark LCD housing -->
      <rect x="76" y="140" width="314" height="186" rx="13" fill="#171B18" stroke="#082413" stroke-width="2"/>
      <!-- Retro Olive-Sage LCD Display -->
      <rect x="84" y="148" width="298" height="170" rx="7" fill="url(#lcdBg)" stroke="#2A2E28" stroke-width="1.5"/>
      <!-- Subtle top inset shadow on LCD glass -->
      <rect x="85" y="149" width="296" height="6" rx="3" fill="#000000" fill-opacity="0.14"/>

      <!-- LCD Sub-box borders -->
      <!-- Weather icon box -->
      <rect x="92" y="155" width="48" height="42" rx="5" fill="none" stroke="#181A18" stroke-width="1.8"/>
      <!-- Date box -->
      <rect x="264" y="155" width="110" height="42" rx="5" fill="none" stroke="#181A18" stroke-width="1.8"/>
      <!-- Weekday strip subtle trough -->
      <rect x="156" y="200" width="218" height="18" rx="3" fill="#000000" fill-opacity="0.06"/>
      <!-- Battery bar box -->
      <rect x="92" y="283" width="142" height="28" rx="5" fill="none" stroke="#181A18" stroke-width="1.8"/>
      <!-- Lightning bolt inside battery box -->
      <polygon points="106,288 100,297 104,297 102,306 110,295 106,295" fill="#141614"/>
      <!-- Calories box -->
      <rect x="242" y="283" width="132" height="28" rx="5" fill="none" stroke="#181A18" stroke-width="1.8"/>
      <!-- Flame icon inside calories box -->
      <path d="M259,288 C259,288 264,293 264,298 C264,301.3 261.5,304 258.5,304 C255.5,304 253,301.3 253,298 C253,295.5 254.5,293.5 255.5,292 C255.5,294 256.8,295 257.5,295 C256.5,292.5 257.5,289.5 259,288 Z" fill="#141614"/>
      <circle cx="258.5" cy="300" r="1.8" fill="#B8B7A2"/>

      <!-- Alarm bell icon below seconds -->
      <g transform="translate(342, 258)">
        <path d="M9,2 C5.8,2 3.5,4.3 3.5,7.5 L3.5,11.5 L2,13.5 L16,13.5 L14.5,11.5 L14.5,7.5 C14.5,4.3 12.2,2 9,2 Z" fill="none" stroke="#141614" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="9" cy="15.2" r="1.4" fill="#141614"/>
        <path d="M1,5.5 C0.2,6.8 0.2,8.5 1,9.8" fill="none" stroke="#141614" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M17,5.5 C17.8,6.8 17.8,8.5 17,9.8" fill="none" stroke="#141614" stroke-width="1.4" stroke-linecap="round"/>
      </g>

      <!-- Ghost LCD digits -->
      ${ghostDate}
      ${ghostTime}
      ${ghostCal}

      <!-- BOTTOM SECTION: ACTIVITY -->
      <!-- Tactical corner brackets (bottom) -->
      <path d="M 98,370 L 98,362 L 106,362" fill="none" stroke="#666E78" stroke-width="1.5"/>
      <path d="M 368,370 L 368,362 L 360,362" fill="none" stroke="#666E78" stroke-width="1.5"/>

      <text x="167" y="361" fill="#D4A653" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="11.5" letter-spacing="0.5" text-anchor="middle">DISTANCE KM</text>
      ${ghostDist}

      <text x="291" y="361" fill="#D4A653" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="11.5" letter-spacing="0.5" text-anchor="middle">STEPCOUNT</text>
      ${ghostSteps}

      <rect x="136" y="410" width="194" height="4" rx="2" fill="#C83232"/>
      <text x="${C}" y="429" fill="#B8C0C8" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="13" letter-spacing="2" text-anchor="middle">ACTIVITY</text>

      ${demoLayer}
    </g>
  </svg>`
}

async function main() {
  console.log('Generating Casio Retro assets in', OUT_DIR)

  // 1. Main background (466x466)
  await svgToPng(buildBackgroundSvg(false), 'bg.png')

  // 2. Preview icon (314x314) rendered from demo mockup
  const demoBuf = await sharp(Buffer.from(buildBackgroundSvg(true)))
    .resize(314, 314)
    .png({ compressionLevel: 9 })
    .toBuffer()
  fs.writeFileSync(path.join(OUT_DIR, 'icon.png'), demoBuf)

  // 3. Also write a full-res 466x466 visual preview to scratch for inspection
  const scratchDir = '/Users/icaromh/.gemini/antigravity/brain/589b33c4-861b-4549-89a0-e07ee5aa98e8/scratch'
  fs.mkdirSync(scratchDir, { recursive: true })
  await sharp(Buffer.from(buildBackgroundSvg(true)))
    .png({ compressionLevel: 9 })
    .toFile(path.join(scratchDir, 'casio_retro_preview.png'))

  // 4. 7-segment digit sprites
  // Main LCD clock (34x56, dark LCD ink)
  await generateDigitSprites('seg_big', 34, 56, '#141614', true, false)
  // Medium LCD digits for date & seconds (18x30, dark LCD ink)
  await generateDigitSprites('seg_med', 18, 30, '#141614', false, true)
  // Small LCD digits for calories (14x22, dark LCD ink)
  await generateDigitSprites('seg_cal', 14, 22, '#141614', false, false)
  // White digits for HR, Distance & Stepcount (20x34, crisp white, with decimal dot)
  await generateDigitSprites('seg_w', 20, 34, '#ECEFF4', false, false, true)
  // AOD dim olive-sage digits (34x56, low-power AMOLED safe)
  await generateDigitSprites('seg_aod', 34, 56, '#8FA88B', true, false)

  // 5. Battery segments & weather icons
  await generateBatterySprites()
  await generateWeatherSprites()

  const files = fs.readdirSync(OUT_DIR)
  console.log(`Done! Generated ${files.length} PNG assets.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
