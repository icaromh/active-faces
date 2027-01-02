/**
 * Generates all PNG assets for the customizable "Dungeon Crawler" (Dungeon Crawler Carl)
 * Active 3 watchface (466x466), including pixel-art Princess Donut crest & modular slot icons.
 *
 * Run with:
 *   NODE_PATH="$(npm root -g)/@zeppos/zeus-cli/node_modules" node faces/dungeon-crawler/scripts/generate-assets.js
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const OUT_DIR = path.resolve(__dirname, '../assets/active3')
fs.mkdirSync(OUT_DIR, { recursive: true })

// Chunky 5x7 pixel-RPG bitmap font for crisp retro hero clock
const PIXEL_DIGITS = {
  '0': ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
  '1': ['00110', '01110', '11110', '00110', '00110', '00110', '11111'],
  '2': ['01110', '11011', '00011', '00110', '01100', '11000', '11111'],
  '3': ['11110', '00011', '00011', '01110', '00011', '00011', '11110'],
  '4': ['00110', '01110', '11010', '11010', '11111', '00010', '00010'],
  '5': ['11111', '11000', '11110', '00011', '00011', '11011', '01110'],
  '6': ['01110', '11000', '11110', '11011', '11011', '11011', '01110'],
  '7': ['11111', '11011', '00011', '00110', '01100', '01100', '01100'],
  '8': ['01110', '11011', '11011', '01110', '11011', '11011', '01110'],
  '9': ['01110', '11011', '11011', '01111', '00011', '00011', '01110'],
}

// 5x5 pixel letters for the glowing "CRAWLER" banner
const PIXEL_LETTERS = {
  C: ['01111', '11000', '11000', '11000', '01111'],
  R: ['11110', '11011', '11110', '11011', '11011'],
  A: ['01110', '11011', '11111', '11011', '11011'],
  W: ['11011', '11011', '11111', '11111', '10001'],
  L: ['11000', '11000', '11000', '11000', '11111'],
  E: ['11111', '11000', '11110', '11000', '11111'],
}

function renderPixelDigitSvg(digit, x, y, w, h, color, shadowColor = null) {
  const grid = PIXEL_DIGITS[digit]
  if (!grid) return ''
  const cols = 5
  const rows = 7
  const padX = 2
  const padY = 2
  const cellW = (w - padX * 2) / cols
  const cellH = (h - padY * 2) / rows
  let out = ''
  if (shadowColor) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] === '1') {
          const rx = (x + padX + c * cellW + 2.5).toFixed(1)
          const ry = (y + padY + r * cellH + 3.5).toFixed(1)
          out += `<rect x="${rx}" y="${ry}" width="${(cellW + 0.9).toFixed(1)}" height="${(cellH + 0.9).toFixed(1)}" fill="${shadowColor}"/>`
        }
      }
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1') {
        const rx = (x + padX + c * cellW).toFixed(1)
        const ry = (y + padY + r * cellH).toFixed(1)
        out += `<rect x="${rx}" y="${ry}" width="${(cellW + 0.9).toFixed(1)}" height="${(cellH + 0.9).toFixed(1)}" fill="${color}"/>`
      }
    }
  }
  return out
}

function renderPixelWord(word, cx, cy, pixelSize, gap, color, glowColor) {
  const charW = 5 * pixelSize
  const totalW = word.length * charW + (word.length - 1) * gap
  const startX = cx - totalW / 2
  const startY = cy - (5 * pixelSize) / 2
  let out = ''
  for (let i = 0; i < word.length; i++) {
    const grid = PIXEL_LETTERS[word[i]]
    if (!grid) continue
    const ox = startX + i * (charW + gap)
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (grid[r][c] === '1') {
          const rx = (ox + c * pixelSize).toFixed(1)
          const ry = (startY + r * pixelSize).toFixed(1)
          if (glowColor) {
            out += `<rect x="${rx}" y="${(Number(ry) + 1.5).toFixed(1)}" width="${(pixelSize + 0.5).toFixed(1)}" height="${(pixelSize + 0.5).toFixed(1)}" fill="${glowColor}"/>`
          }
          out += `<rect x="${rx}" y="${ry}" width="${(pixelSize + 0.5).toFixed(1)}" height="${(pixelSize + 0.5).toFixed(1)}" fill="${color}"/>`
        }
      }
    }
  }
  return out
}

function renderPixelTorch(x, y, flip = false) {
  const g = flip
    ? `transform="translate(${x + 36}, ${y}) scale(-1, 1)"`
    : `transform="translate(${x}, ${y})"`
  return `<g ${g}>
    <circle cx="18" cy="24" r="34" fill="url(#torchAura)"/>
    <polygon points="18,2 25,13 28,22 25,30 18,33 11,30 8,22 11,13" fill="#EA4C1D"/>
    <polygon points="18,7 24,16 25,24 22,30 18,32 14,30 11,24 12,16" fill="#FF8C1A"/>
    <polygon points="18,13 22,21 21,29 18,31 15,29 14,21" fill="#FFD84D"/>
    <rect x="16" y="22" width="4" height="7" rx="1" fill="#FFF8CC"/>
    <rect x="9" y="32" width="18" height="5" rx="1" fill="#6E3B2B" stroke="#2B1410" stroke-width="1"/>
    <rect x="11" y="37" width="14" height="4" rx="1" fill="#8C4A32"/>
    <polygon points="13,41 23,41 20,66 16,66" fill="#592E22" stroke="#24100C" stroke-width="1"/>
    <rect x="14" y="45" width="8" height="3" fill="#3B1D16"/>
    <rect x="15" y="52" width="6" height="3" fill="#3B1D16"/>
    <rect x="15" y="42" width="2" height="22" fill="#A65A38" fill-opacity="0.65"/>
  </g>`
}

/**
 * Princess Donut the Queen Anne Chonk!
 * Fluffy tortoiseshell Persian cat wearing her golden royal crown & iconic pink sunglasses.
 */
function princessDonutBodySvg() {
  return `
    <!-- Golden royal crown with ruby center gem -->
    <polygon points="13,12 15,4 19,9 22,2 25,9 29,4 31,12" fill="#FACC15" stroke="#92400E" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="13" y="11" width="18" height="3" rx="1" fill="#F59E0B" stroke="#92400E" stroke-width="1"/>
    <circle cx="22" cy="9.5" r="1.6" fill="#EF4444"/>
    <circle cx="16.5" cy="10" r="1.1" fill="#38BDF8"/>
    <circle cx="27.5" cy="10" r="1.1" fill="#38BDF8"/>
    <!-- Fluffy Persian ears (tortoiseshell dark chocolate & warm ginger) -->
    <polygon points="9,20 10,11 17,15" fill="#4A2C1D" stroke="#1F110B" stroke-width="1"/>
    <polygon points="11,18 11.5,13.5 15,15.5" fill="#F4A7B9"/>
    <polygon points="35,20 34,11 27,15" fill="#B45309" stroke="#1F110B" stroke-width="1"/>
    <polygon points="33,18 32.5,13.5 29,15.5" fill="#F4A7B9"/>
    <!-- Fluffy round Persian head (tortoiseshell patches) -->
    <ellipse cx="22" cy="26" rx="14.5" ry="11.5" fill="#4A2C1D" stroke="#1F110B" stroke-width="1.2"/>
    <!-- Cheek fluff tufts -->
    <circle cx="9.5" cy="27.5" r="4" fill="#D97706"/>
    <circle cx="34.5" cy="27.5" r="4" fill="#4A2C1D"/>
    <!-- Tortoiseshell amber/orange & cream patches -->
    <path d="M22,15 C29,15 34,19 35,25 C31,26 27,24 24,20 Z" fill="#D97706"/>
    <ellipse cx="14" cy="29" rx="5.5" ry="4" fill="#F59E0B" fill-opacity="0.85"/>
    <ellipse cx="22" cy="31.5" rx="7.5" ry="4.5" fill="#FDE6C4"/>
    <!-- Iconic Princess Donut pink/rose sunglasses -->
    <rect x="11" y="21.5" width="9.5" height="6.5" rx="2.5" fill="#EC4899" stroke="#FDE047" stroke-width="1.2"/>
    <rect x="23.5" y="21.5" width="9.5" height="6.5" rx="2.5" fill="#EC4899" stroke="#FDE047" stroke-width="1.2"/>
    <line x1="20.5" y1="24" x2="23.5" y2="24" stroke="#FDE047" stroke-width="1.4"/>
    <!-- Lens shine -->
    <line x1="13" y1="23.5" x2="15.5" y2="26" stroke="#FBCFE8" stroke-width="1.3" stroke-linecap="round"/>
    <line x1="25.5" y1="23.5" x2="28" y2="26" stroke="#FBCFE8" stroke-width="1.3" stroke-linecap="round"/>
    <!-- Tiny snub Persian nose & sassy expression -->
    <polygon points="20.5,29.2 23.5,29.2 22,30.8" fill="#F472B6"/>
    <path d="M19.5,32.2 Q22,33.6 24.5,32.2" fill="none" stroke="#4A2C1D" stroke-width="1.1" stroke-linecap="round"/>
  `
}

function buildDungeonArchway(C) {
  let out = ''
  out += `<path d="M 28,275 A 206,206 0 0 1 438,275 L 410,275 A 178,178 0 0 0 56,275 Z" fill="#13091D"/>`

  const archAngles = [176, 165, 154, 143, 132, 121, 59, 48, 37, 26, 15, 4]
  for (let i = 0; i < archAngles.length; i++) {
    const deg = archAngles[i]
    const rad = (-deg * Math.PI) / 180
    const rMid = 196
    const bx = C + rMid * Math.cos(rad)
    const by = C + rMid * Math.sin(rad)
    const rot = 90 - deg
    const nearFire = (deg >= 140 && deg <= 176) || (deg >= 4 && deg <= 40)
    const baseFill = nearFire ? '#4B225E' : '#35184D'
    const hiStroke = nearFire ? '#9B4838' : '#582B78'

    out += `<g transform="translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${rot.toFixed(1)})">
      <rect x="-15" y="-12" width="30" height="24" rx="3" fill="${baseFill}" stroke="#12071C" stroke-width="2.2"/>
      <line x1="-13" y1="-10" x2="13" y2="-10" stroke="${hiStroke}" stroke-width="2"/>
      <line x1="-13" y1="10" x2="13" y2="10" stroke="#1E0C2E" stroke-width="2"/>
    </g>`
  }

  const innerAngles = [171, 159, 147, 135, 45, 33, 21, 9]
  for (const deg of innerAngles) {
    const rad = (-deg * Math.PI) / 180
    const bx = C + 170 * Math.cos(rad)
    const by = C + 170 * Math.sin(rad)
    const rot = 90 - deg
    out += `<g transform="translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${rot.toFixed(1)})">
      <rect x="-12" y="-8" width="24" height="16" rx="2" fill="#261038" stroke="#10061A" stroke-width="1.8"/>
      <line x1="-10" y1="-6" x2="10" y2="-6" stroke="#4D2466" stroke-width="1.5"/>
    </g>`
  }

  const leftLedge = [
    [34, 240, 32, 16], [68, 240, 34, 16],
    [26, 258, 28, 16], [56, 258, 34, 16], [92, 258, 24, 16],
    [38, 276, 30, 15], [70, 276, 32, 15],
  ]
  for (const [x, y, w, h] of leftLedge) {
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#321647" stroke="#12071C" stroke-width="1.8"/>`
    out += `<line x1="${x + 2}" y1="${y + 2}" x2="${x + w - 2}" y2="${y + 2}" stroke="#6E3654" stroke-width="1.6"/>`
  }
  for (const [x, y, w, h] of leftLedge) {
    const mx = 466 - x - w
    out += `<rect x="${mx}" y="${y}" width="${w}" height="${h}" rx="2" fill="#321647" stroke="#12071C" stroke-width="1.8"/>`
    out += `<line x1="${mx + 2}" y1="${y + 2}" x2="${mx + w - 2}" y2="${y + 2}" stroke="#6E3654" stroke-width="1.6"/>`
  }

  out += `<rect x="0" y="274" width="466" height="36" fill="url(#ledgeFade)"/>`
  return out
}

async function svgToPng(svg, filename) {
  const outPath = path.join(OUT_DIR, filename)
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(outPath)
}

async function generateClockSprites(prefix, w, h, color, shadowColor = null) {
  for (let d = 0; d <= 9; d++) {
    const svg = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      ${renderPixelDigitSvg(String(d), 0, 0, w, h, color, shadowColor)}
    </svg>`
    await svgToPng(svg, `${prefix}_${d}.png`)
  }
  const cw = 20
  const svg = `<svg width="${cw}" height="${h}" viewBox="0 0 ${cw} ${h}" xmlns="http://www.w3.org/2000/svg">
    ${shadowColor ? `<rect x="6" y="20" width="11" height="11" fill="${shadowColor}"/><rect x="6" y="54" width="11" height="11" fill="${shadowColor}"/>` : ''}
    <rect x="4" y="18" width="11" height="11" fill="${color}"/>
    <rect x="4" y="52" width="11" height="11" fill="${color}"/>
  </svg>`
  await svgToPng(svg, `${prefix}_colon.png`)
}

async function generateModularSprites() {
  // 1. Top Crests (44x40): Princess Donut & Classic Dungeon Diamond
  await svgToPng(
    `<svg width="44" height="40" viewBox="0 0 44 40" xmlns="http://www.w3.org/2000/svg">${princessDonutBodySvg()}</svg>`,
    'crest_donut.png'
  )
  await svgToPng(
    `<svg width="44" height="40" viewBox="0 0 44 40" xmlns="http://www.w3.org/2000/svg">
      <polygon points="22,12 31,21 22,30 13,21" fill="none" stroke="#FF8C24" stroke-width="2.6"/>
      <polygon points="22,17 26,21 22,25 18,21" fill="#FFD35C"/>
    </svg>`,
    'crest_diamond.png'
  )

  // 2. Modular 24x24 RPG Icons for customizable slots
  const icons = {
    ic_heart: `<path d="M12,21 C12,21 2,14.5 2,8.2 C2,4.8 4.6,2.5 7.6,2.5 C9.6,2.5 11.2,3.6 12,5.2 C12.8,3.6 14.4,2.5 16.4,2.5 C19.4,2.5 22,4.8 22,8.2 C22,14.5 12,21 12,21 Z" fill="#FF3B5C"/><rect x="5" y="6" width="3" height="3" rx="0.8" fill="#FFA3B3"/>`,
    ic_bolt: `<polygon points="14,1 4,13 11,13 9,23 21,11 13,11" fill="#29C7F5"/>`,
    ic_boot: `<path d="M3,15 L18,15 C20,15 21,16.2 21,18 L21,20 L2,20 L2,15 Z" fill="#F59E0B"/><path d="M3,7 L11,7 L13,12 L18,13 C20,13.4 21,14.6 21,16 L3,16 Z" fill="#FDE047"/><rect x="10" y="10" width="3" height="2" fill="#92400E"/>`,
    ic_sun: `<circle cx="12" cy="12" r="5" fill="#FDE047"/><line x1="12" y1="2" x2="12" y2="5" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/><line x1="12" y1="19" x2="12" y2="22" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/><line x1="2" y1="12" x2="5" y2="12" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/><line x1="19" y1="12" x2="22" y2="12" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/><line x1="5" y1="5" x2="7.2" y2="7.2" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/><line x1="16.8" y1="16.8" x2="19" y2="19" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/><line x1="19" y1="5" x2="16.8" y2="7.2" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/><line x1="7.2" y1="16.8" x2="5" y2="19" stroke="#F59E0B" stroke-width="2.2" stroke-linecap="round"/>`,
    ic_ekg: `<polyline points="1,12 6,12 9.5,4 13.5,20 17,8 19.5,12 23,12" fill="none" stroke="#FF3B5C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    ic_bell: `<path d="M12,3 C8,3 5.5,5.8 5.5,9.5 L5.5,15 L3,18 L21,18 L18.5,15 L18.5,9.5 C18.5,5.8 16,3 12,3 Z" fill="#22C55E"/><circle cx="12" cy="20.5" r="2.2" fill="#4ADE80"/>`,
    ic_flame: `<path d="M13,2 C13,2 19,8 19,14 C19,18 16,21.5 12,21.5 C8,21.5 5,18 5,14 C5,11 7,8.5 8.5,6.8 C8.5,9.2 10.2,10.5 11,10.5 C9.8,7.5 11,4 13,2 Z" fill="#FB923C"/><circle cx="12" cy="16.5" r="2.6" fill="#FDE047"/>`,
    ic_dist: `<path d="M12,2 C7.8,2 4.5,5.3 4.5,9.5 C4.5,15 12,22 12,22 C12,22 19.5,15 19.5,9.5 C19.5,5.3 16.2,2 12,2 Z" fill="#38BDF8"/><circle cx="12" cy="9.5" r="3" fill="#0C1929"/>`,
    ic_drop: `<path d="M12,2 C12,2 5,10.5 5,15 C5,18.9 8.1,22 12,22 C15.9,22 19,18.9 19,15 C19,10.5 12,2 12,2 Z" fill="#A855F7"/><circle cx="9.5" cy="15" r="1.8" fill="#E9D5FF"/>`,
  }

  for (const [name, body] of Object.entries(icons)) {
    await svgToPng(
      `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">${body}</svg>`,
      `${name}.png`
    )
  }

  // Transparent 4x4 sprite for invisible BUTTON touch hitboxes in Edit Mode
  await svgToPng(
    `<svg width="4" height="4" viewBox="0 0 4 4" xmlns="http://www.w3.org/2000/svg"></svg>`,
    'btn_clear.png'
  )
}

function buildBackgroundSvg(includeDemoValues = false) {
  const S = 466
  const C = 233

  let demoLayer = ''
  if (includeDemoValues) {
    let demoHp = ''
    for (let i = 0; i < 10; i++) {
      const sx = 78 + i * 13.4
      demoHp += `<rect x="${sx.toFixed(1)}" y="297" width="11" height="10" rx="1.5" fill="${i < 7 ? '#FF3B5C' : '#2D0D16'}"/>`
    }
    let demoMp = ''
    for (let i = 0; i < 10; i++) {
      const sx = 256 + i * 13.4
      demoMp += `<rect x="${sx.toFixed(1)}" y="297" width="11" height="10" rx="1.5" fill="${i < 8 ? '#29C7F5' : '#0B2836'}"/>`
    }

    demoLayer = `
      <!-- Princess Donut perched above CRAWLER banner! -->
      <g transform="translate(211, 14)">${princessDonutBodySvg()}</g>
      <!-- Demo LVL / FLOOR -->
      <text x="${C}" y="121" fill="#FAF4E4" font-family="Menlo, Monaco, 'Courier New', monospace" font-weight="800" font-size="18" letter-spacing="1" text-anchor="middle">LVL 09  |  FLOOR 01</text>
      <!-- Demo 17:47 hero pixel clock -->
      ${renderPixelDigitSvg('1', 107, 142, 56, 82, '#FAF5E8', '#331208')}
      ${renderPixelDigitSvg('7', 167, 142, 56, 82, '#FAF5E8', '#331208')}
      <rect x="227" y="160" width="11" height="11" fill="#FAF5E8"/>
      <rect x="227" y="194" width="11" height="11" fill="#FAF5E8"/>
      ${renderPixelDigitSvg('4', 243, 142, 56, 82, '#FAF5E8', '#331208')}
      ${renderPixelDigitSvg('7', 303, 142, 56, 82, '#FAF5E8', '#331208')}
      <!-- Demo Date -->
      <text x="${C}" y="250" fill="#F2ECE0" font-family="Menlo, Monaco, 'Courier New', monospace" font-weight="800" font-size="21" letter-spacing="1.5" text-anchor="middle">SAT 02 JAN</text>
      <!-- Demo HP & MP bars + icons -->
      <g transform="translate(86, 265)"><path d="M12,21 C12,21 2,14.5 2,8.2 C2,4.8 4.6,2.5 7.6,2.5 C9.6,2.5 11.2,3.6 12,5.2 C12.8,3.6 14.4,2.5 16.4,2.5 C19.4,2.5 22,4.8 22,8.2 C22,14.5 12,21 12,21 Z" fill="#FF3B5C"/></g>
      <text x="158" y="286" fill="#FF5470" font-family="Menlo, Monaco, 'Courier New', monospace" font-weight="800" font-size="21" text-anchor="middle">HP 72</text>
      <rect x="74" y="294" width="142" height="16" rx="4" fill="#18070C" stroke="#B82942" stroke-width="1.8"/>
      ${demoHp}
      <g transform="translate(260, 265)"><polygon points="14,1 4,13 11,13 9,23 21,11 13,11" fill="#29C7F5"/></g>
      <text x="336" y="286" fill="#32C8F6" font-family="Menlo, Monaco, 'Courier New', monospace" font-weight="800" font-size="21" text-anchor="middle">MP 84%</text>
      <rect x="252" y="294" width="142" height="16" rx="4" fill="#06161F" stroke="#1887AB" stroke-width="1.8"/>
      ${demoMp}
      <!-- Demo XP bar -->
      <g transform="translate(100, 324)"><path d="M3,15 L18,15 C20,15 21,16.2 21,18 L21,20 L2,20 L2,15 Z" fill="#F59E0B"/><path d="M3,7 L11,7 L13,12 L18,13 C20,13.4 21,14.6 21,16 L3,16 Z" fill="#FDE047"/></g>
      <text x="248" y="344" fill="#FAF4E4" font-family="Menlo, Monaco, 'Courier New', monospace" font-weight="800" font-size="20" text-anchor="middle">XP 8.420 / 10.000</text>
      <rect x="94" y="355" width="278" height="16" rx="6" fill="#191306" stroke="#D99B26" stroke-width="1.8"/>
      <rect x="97" y="358" width="228" height="10" rx="4" fill="url(#xpFill)"/>
      <!-- Demo Bottom Stats -->
      <g transform="translate(138, 386)"><path d="M13,2 C13,2 19,8 19,14 C19,18 16,21.5 12,21.5 C8,21.5 5,18 5,14 C5,11 7,8.5 8.5,6.8 C8.5,9.2 10.2,10.5 11,10.5 C9.8,7.5 11,4 13,2 Z" fill="#FB923C"/></g>
      <text x="220" y="405" fill="#FAF4E4" font-family="Menlo, Monaco, 'Courier New', monospace" font-weight="800" font-size="20" text-anchor="end">320</text>
      <line x1="${C}" y1="388" x2="${C}" y2="408" stroke="#A39E93" stroke-width="1.8" stroke-opacity="0.7"/>
      <g transform="translate(254, 386)"><path d="M12,3 C8,3 5.5,5.8 5.5,9.5 L5.5,15 L3,18 L21,18 L18.5,15 L18.5,9.5 C18.5,5.8 16,3 12,3 Z" fill="#22C55E"/></g>
      <text x="286" y="405" fill="#FAF4E4" font-family="Menlo, Monaco, 'Courier New', monospace" font-weight="800" font-size="20" text-anchor="start">8</text>
    `
  }

  return `<svg width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="chamberGlow" cx="50%" cy="38%" r="48%">
        <stop offset="0%" stop-color="#381812" stop-opacity="0.72"/>
        <stop offset="55%" stop-color="#190A22" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="torchAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FF9A2E" stop-opacity="0.75"/>
        <stop offset="45%" stop-color="#EA4C1D" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ledgeFade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="1"/>
      </linearGradient>
      <linearGradient id="xpFill" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#F59E0B"/>
        <stop offset="100%" stop-color="#FDE047"/>
      </linearGradient>
      <clipPath id="roundClip">
        <circle cx="${C}" cy="${C}" r="233"/>
      </clipPath>
    </defs>

    <g clip-path="url(#roundClip)">
      <rect width="${S}" height="${S}" fill="#000000"/>
      <circle cx="${C}" cy="195" r="215" fill="url(#chamberGlow)"/>
      ${buildDungeonArchway(C)}
      ${renderPixelTorch(58, 174, false)}
      ${renderPixelTorch(372, 174, true)}

      <!-- Chamfered Glowing "CRAWLER" Banner -->
      <polygon points="146,54 320,54 330,64 330,84 320,94 146,94 136,84 136,64" fill="#1C0E14" stroke="#FF7A1A" stroke-width="3"/>
      <polygon points="148,57 318,57 327,66 327,82 318,91 148,91 139,82 139,66" fill="none" stroke="#FFD35C" stroke-width="1.2" stroke-opacity="0.7"/>
      <polygon points="122,74 127,69 132,74 127,79" fill="#FFB830"/>
      <polygon points="334,74 339,69 344,74 339,79" fill="#FFB830"/>
      ${renderPixelWord('CRAWLER', C, 74, 4.2, 4.2, '#FFD859', '#B84A0E')}

      <!-- Golden Hairline Divider below LVL | FLOOR -->
      <line x1="124" y1="132" x2="342" y2="132" stroke="#D9942A" stroke-width="1.6" stroke-opacity="0.8"/>
      <polygon points="${C},128 ${C + 4},132 ${C},136 ${C - 4},132" fill="#FFD859"/>

      <!-- Bottom Ornate Dungeon Accent Line -->
      <polyline points="164,424 186,424 194,430 202,424 226,424" fill="none" stroke="#FF7A1A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <polygon points="${C},419 ${C + 5},424 ${C},429 ${C - 5},424" fill="#FFD35C"/>
      <polyline points="240,424 264,424 272,430 280,424 302,424" fill="none" stroke="#FF7A1A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

      ${demoLayer}
    </g>
  </svg>`
}

async function main() {
  console.log('Generating customizable Dungeon Crawler assets in', OUT_DIR)

  await generateModularSprites()
  await svgToPng(buildBackgroundSvg(false), 'bg.png')

  const demoBuf = await sharp(Buffer.from(buildBackgroundSvg(true)))
    .resize(314, 314)
    .png({ compressionLevel: 9 })
    .toBuffer()
  fs.writeFileSync(path.join(OUT_DIR, 'icon.png'), demoBuf)

  if (process.env.PREVIEW_OUT) {
    fs.mkdirSync(path.dirname(process.env.PREVIEW_OUT), { recursive: true })
    await sharp(Buffer.from(buildBackgroundSvg(true)))
      .png({ compressionLevel: 9 })
      .toFile(process.env.PREVIEW_OUT)
  }

  await generateClockSprites('rpg', 56, 82, '#FAF5E8', '#331208')
  await generateClockSprites('rpg_aod', 56, 82, '#B88A44', null)

  const files = fs.readdirSync(OUT_DIR)
  console.log(`Done! Generated ${files.length} PNG assets.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
