import { getScene, SCENE_AOD } from '@zos/app'
import { createWidget, widget, align, prop } from '@zos/ui'
import { localStorage } from '@zos/storage'
import {
  Time,
  Battery,
  Step,
  HeartRate,
  Calorie,
  Distance,
  Stand,
  Stress,
  BloodOxygen,
  Weather,
  Vibrator,
  VIBRATOR_SCENE_SHORT_LIGHT
} from '@zos/sensor'

const SCREEN_SIZE = 466
const STORAGE_KEY = 'dcc_cfg_v1'

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

const DEFAULT_CONFIG = {
  crest: 'donut',     // 'donut' | 'diamond' | 'off'
  topLeft: 'lvl',     // 'lvl' | 'floor' | 'dist' | 'cal' | 'bat' | 'off'
  topRight: 'floor',  // 'floor' | 'lvl' | 'dist' | 'cal' | 'bat' | 'off'
  leftBar: 'hr',      // 'hr' | 'bat' | 'steps' | 'stress' | 'spo2' | 'off'
  rightBar: 'bat',    // 'bat' | 'hr' | 'steps' | 'stand' | 'stress' | 'off'
  wideBar: 'xp',      // 'xp' | 'weather' | 'dist' | 'cal' | 'off'
  botLeft: 'cal',     // 'cal' | 'hr' | 'dist' | 'stand' | 'stress' | 'spo2' | 'off'
  botRight: 'stand',  // 'stand' | 'hr' | 'cal' | 'dist' | 'stress' | 'spo2' | 'off'
  rpgLabels: true     // true (HP/MP/XP) | false (HR/BAT/STP)
}

const SLOT_OPTIONS = {
  crest: ['donut', 'diamond', 'off'],
  topLeft: ['lvl', 'floor', 'dist', 'cal', 'bat', 'off'],
  topRight: ['floor', 'lvl', 'dist', 'cal', 'bat', 'off'],
  leftBar: ['hr', 'bat', 'steps', 'stress', 'spo2', 'off'],
  rightBar: ['bat', 'hr', 'steps', 'stand', 'stress', 'off'],
  wideBar: ['xp', 'weather', 'dist', 'cal', 'off'],
  botLeft: ['cal', 'hr', 'dist', 'stand', 'stress', 'spo2', 'off'],
  botRight: ['stand', 'hr', 'cal', 'dist', 'stress', 'spo2', 'off'],
  rpgLabels: [true, false]
}

const EDIT_SLOTS = [
  { key: 'crest', label: 'CREST', box: { x: 205, y: 11, w: 56, h: 44 } },
  { key: 'topLeft', label: 'TOP LEFT', box: { x: 102, y: 100, w: 126, h: 28 } },
  { key: 'topRight', label: 'TOP RIGHT', box: { x: 238, y: 100, w: 126, h: 28 } },
  { key: 'leftBar', label: 'LEFT BAR', box: { x: 70, y: 262, w: 150, h: 52 } },
  { key: 'rightBar', label: 'RIGHT BAR', box: { x: 248, y: 262, w: 150, h: 52 } },
  { key: 'wideBar', label: 'WIDE BAR', box: { x: 90, y: 320, w: 286, h: 55 } },
  { key: 'botLeft', label: 'BOT LEFT', box: { x: 132, y: 382, w: 96, h: 32 } },
  { key: 'botRight', label: 'BOT RIGHT', box: { x: 244, y: 382, w: 96, h: 32 } },
  { key: 'rpgLabels', label: 'RPG LABELS', box: { x: 130, y: 50, w: 206, h: 48 } },
  { key: 'reset', label: 'RESET ALL', box: { x: 140, y: 140, w: 186, h: 86 } }
]

function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return Object.assign({}, DEFAULT_CONFIG, parsed)
    }
  } catch (_) {}
  return Object.assign({}, DEFAULT_CONFIG)
}

function saveConfig(cfg) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg))
  } catch (_) {}
}

function pad2(n) {
  const v = Math.max(0, Math.floor(n || 0))
  return v < 10 ? `0${v}` : `${v}`
}

function formatThousands(n) {
  const s = String(Math.max(0, Math.floor(n || 0)))
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const idxFromEnd = s.length - i
    if (i > 0 && idxFromEnd % 3 === 0) out += '.'
    out += s[i]
  }
  return out
}

function getWeekdayName(time) {
  const d = time.getDay()
  return d >= 1 && d <= 7 ? WEEKDAYS[d - 1] : 'MON'
}

function getMonthName(time) {
  const m = time.getMonth()
  return m >= 1 && m <= 12 ? MONTHS[m - 1] : 'JAN'
}

function mapWeatherText(idx) {
  if (idx === 4) return 'CLEAR'
  if (idx === 0) return 'CLOUDY'
  if (idx === 5 || idx === 6) return 'PARTLY'
  if (idx === 3) return 'SNOW'
  if (idx >= 11 && idx <= 13) return 'STORM'
  if ((idx >= 1 && idx <= 2) || (idx >= 7 && idx <= 10)) return 'RAIN'
  return 'WEATHER'
}

function createClockRow(y, prefix) {
  const h1 = createWidget(widget.IMG, { x: 107, y, w: 56, h: 82, src: `${prefix}_0.png` })
  const h2 = createWidget(widget.IMG, { x: 167, y, w: 56, h: 82, src: `${prefix}_0.png` })
  createWidget(widget.IMG, { x: 223, y, w: 20, h: 82, src: `${prefix}_colon.png` })
  const m1 = createWidget(widget.IMG, { x: 243, y, w: 56, h: 82, src: `${prefix}_0.png` })
  const m2 = createWidget(widget.IMG, { x: 303, y, w: 56, h: 82, src: `${prefix}_0.png` })
  return [h1, h2, m1, m2]
}

function setClockRow(widgets, hStr, mStr, prefix) {
  widgets[0].setProperty(prop.SRC, `${prefix}_${hStr[0]}.png`)
  widgets[1].setProperty(prop.SRC, `${prefix}_${hStr[1]}.png`)
  widgets[2].setProperty(prop.SRC, `${prefix}_${mStr[0]}.png`)
  widgets[3].setProperty(prop.SRC, `${prefix}_${mStr[1]}.png`)
}

function safeCreateSensor(Ctor) {
  try {
    return new Ctor()
  } catch (_) {
    return null
  }
}

function readSensors(time, sensors) {
  const steps = (sensors.step && sensors.step.getCurrent()) || 0
  const stepTarget = (sensors.step && sensors.step.getTarget()) || 10000
  const hr = (sensors.hr && (sensors.hr.getCurrent() || sensors.hr.getLast())) || 0
  const bat = Math.max(0, Math.min(100, (sensors.bat && sensors.bat.getCurrent()) || 0))
  const cal = (sensors.cal && sensors.cal.getCurrent()) || 0
  const distM = (sensors.dist && sensors.dist.getCurrent()) || 0
  const stand = (sensors.stand && sensors.stand.getCurrent()) || 0
  let stress = 0
  try {
    if (sensors.stress) stress = sensors.stress.getCurrent().value || sensors.stress.getCurrent() || 0
  } catch (_) {}
  let spo2 = 0
  try {
    if (sensors.spo2) spo2 = sensors.spo2.getCurrent().value || sensors.spo2.getCurrent() || 0
  } catch (_) {}

  let weatherLabel = 'CLEAR --°C'
  try {
    if (sensors.weather) {
      const f =
        typeof sensors.weather.getForecastWeather === 'function'
          ? sensors.weather.getForecastWeather()
          : typeof sensors.weather.getForecast === 'function'
          ? sensors.weather.getForecast()
          : null
      if (f && f.forecastData && f.forecastData.data && f.forecastData.data.length > 0) {
        const today = f.forecastData.data[0]
        const t =
          f.current !== undefined && f.current !== null
            ? f.current
            : today.high !== undefined
            ? today.high
            : null
        const cond = mapWeatherText(today.index)
        weatherLabel = t !== null ? `${cond} ${Math.round(t)}°C` : cond
      }
    }
  } catch (_) {}

  return {
    steps,
    stepTarget,
    hr,
    bat,
    cal,
    distKm: (distM / 1000).toFixed(1),
    stand,
    stress,
    spo2,
    weatherLabel,
    lvl: Math.min(99, Math.max(1, Math.floor(steps / 1000) + 1)),
    floor: Math.max(1, Math.min(18, time.getMonth() || 1))
  }
}

function formatTopSlot(type, data) {
  if (type === 'lvl') return `LVL ${pad2(data.lvl)}`
  if (type === 'floor') return `FLOOR ${pad2(data.floor)}`
  if (type === 'dist') return `${data.distKm} KM`
  if (type === 'cal') return `${data.cal} KCAL`
  if (type === 'bat') return `BAT ${data.bat}%`
  return ''
}

function formatBarSlot(type, data, isLeft, rpgLabels) {
  if (type === 'off') return null
  if (type === 'hr') {
    const lbl = rpgLabels ? 'HP' : 'HR'
    return {
      icon: 'ic_heart.png',
      text: data.hr > 0 ? `${lbl} ${data.hr}` : `${lbl} --`,
      color: 0xff5470,
      litColor: 0xff3b5c,
      dimColor: 0x2d0d16,
      borderColor: 0xb82942,
      segments: data.hr > 0 ? Math.max(1, Math.min(10, Math.round(data.hr / 16))) : 0
    }
  }
  if (type === 'bat') {
    const lbl = rpgLabels ? 'MP' : 'BAT'
    return {
      icon: 'ic_bolt.png',
      text: `${lbl} ${data.bat}%`,
      color: 0x32c8f6,
      litColor: 0x29c7f5,
      dimColor: 0x0b2836,
      borderColor: 0x1887ab,
      segments: Math.round(data.bat / 10)
    }
  }
  if (type === 'steps') {
    const pct = Math.min(100, Math.round((data.steps / Math.max(1, data.stepTarget)) * 100))
    const lbl = rpgLabels ? 'XP' : 'STP'
    return {
      icon: 'ic_boot.png',
      text: `${lbl} ${pct}%`,
      color: 0xfde047,
      litColor: 0xfacc15,
      dimColor: 0x2e2308,
      borderColor: 0xd99b26,
      segments: Math.round(pct / 10)
    }
  }
  if (type === 'stand') {
    return {
      icon: 'ic_bell.png',
      text: `ST ${data.stand}/12`,
      color: 0x4ade80,
      litColor: 0x22c55e,
      dimColor: 0x0c2918,
      borderColor: 0x15803d,
      segments: Math.min(10, Math.round((data.stand / 12) * 10))
    }
  }
  if (type === 'stress') {
    return {
      icon: 'ic_drop.png',
      text: data.stress > 0 ? `STR ${data.stress}` : 'STR --',
      color: 0xc084fc,
      litColor: 0xa855f7,
      dimColor: 0x241038,
      borderColor: 0x7e22ce,
      segments: data.stress > 0 ? Math.min(10, Math.round(data.stress / 10)) : 0
    }
  }
  if (type === 'spo2') {
    return {
      icon: 'ic_drop.png',
      text: data.spo2 > 0 ? `O2 ${data.spo2}%` : 'O2 --',
      color: 0x67e8f9,
      litColor: 0x06b6d4,
      dimColor: 0x082a33,
      borderColor: 0x0e7490,
      segments: data.spo2 > 0 ? Math.min(10, Math.round(data.spo2 / 10)) : 0
    }
  }
  return null
}

function formatSmallSlot(type, data) {
  if (type === 'off') return null
  if (type === 'cal') return { icon: 'ic_flame.png', text: `${data.cal}` }
  if (type === 'hr') return { icon: 'ic_ekg.png', text: data.hr > 0 ? `${data.hr}` : '--' }
  if (type === 'stand') return { icon: 'ic_bell.png', text: `${data.stand}` }
  if (type === 'dist') return { icon: 'ic_dist.png', text: `${data.distKm}` }
  if (type === 'stress') return { icon: 'ic_drop.png', text: data.stress > 0 ? `${data.stress}` : '--' }
  if (type === 'spo2') return { icon: 'ic_drop.png', text: data.spo2 > 0 ? `${data.spo2}%` : '--' }
  return null
}

function buildAodFace(time) {
  createWidget(widget.FILL_RECT, {
    x: 0,
    y: 0,
    w: SCREEN_SIZE,
    h: SCREEN_SIZE,
    color: 0x000000
  })

  const aodClock = createClockRow(156, 'rpg_aod')
  const aodDate = createWidget(widget.TEXT, {
    x: 60,
    y: 254,
    w: SCREEN_SIZE - 120,
    h: 34,
    color: 0x8c6a38,
    text_size: 24,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'SAT 02 JAN'
  })

  const updateAod = () => {
    setClockRow(aodClock, pad2(time.getHours()), pad2(time.getMinutes()), 'rpg_aod')
    aodDate.setProperty(
      prop.TEXT,
      `${getWeekdayName(time)} ${pad2(time.getDate())} ${getMonthName(time)}`
    )
  }

  updateAod()
  time.onPerMinute(updateAod)
}

function buildHud(time, cfg, isEditMode) {
  const sensors = {
    bat: safeCreateSensor(Battery),
    step: safeCreateSensor(Step),
    hr: safeCreateSensor(HeartRate),
    cal: safeCreateSensor(Calorie),
    dist: safeCreateSensor(Distance),
    stand: safeCreateSensor(Stand),
    stress: safeCreateSensor(Stress),
    spo2: safeCreateSensor(BloodOxygen),
    weather: safeCreateSensor(Weather)
  }

  // Base dungeon chamber artwork
  createWidget(widget.IMG, {
    x: 0,
    y: 0,
    w: SCREEN_SIZE,
    h: SCREEN_SIZE,
    src: 'bg.png'
  })

  // Top Crest (Princess Donut / Classic Diamond / Hidden)
  const crestWidget = createWidget(widget.IMG, {
    x: 211,
    y: 14,
    w: 44,
    h: 40,
    src: 'crest_donut.png'
  })

  // Top Header: TOP LEFT | TOP RIGHT
  const topLeftWidget = createWidget(widget.TEXT, {
    x: 92,
    y: 102,
    w: 132,
    h: 26,
    color: 0xfaf4e4,
    text_size: 18,
    align_h: align.RIGHT,
    align_v: align.CENTER_V,
    text: 'LVL 01'
  })

  const topSepWidget = createWidget(widget.TEXT, {
    x: 224,
    y: 102,
    w: 18,
    h: 26,
    color: 0xd9942a,
    text_size: 18,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: '|'
  })

  const topRightWidget = createWidget(widget.TEXT, {
    x: 242,
    y: 102,
    w: 132,
    h: 26,
    color: 0xfaf4e4,
    text_size: 18,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: 'FLOOR 01'
  })

  // Hero Pixel Clock (24H) + Date
  const clockDigits = createClockRow(142, 'rpg')
  const dateWidget = createWidget(widget.TEXT, {
    x: 80,
    y: 230,
    w: SCREEN_SIZE - 160,
    h: 30,
    color: 0xf2ece0,
    text_size: 22,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'SAT 02 JAN'
  })

  // Left Bar Slot (default: HP / Heart Rate)
  const leftIcon = createWidget(widget.IMG, { x: 86, y: 265, w: 24, h: 24, src: 'ic_heart.png' })
  const leftText = createWidget(widget.TEXT, {
    x: 112,
    y: 264,
    w: 106,
    h: 28,
    color: 0xff5470,
    text_size: 21,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: 'HP --'
  })
  const leftFrameBg = createWidget(widget.FILL_RECT, {
    x: 74,
    y: 294,
    w: 142,
    h: 16,
    radius: 4,
    color: 0x18070c
  })
  const leftFrameBorder = createWidget(widget.STROKE_RECT, {
    x: 74,
    y: 294,
    w: 142,
    h: 16,
    radius: 4,
    line_width: 2,
    color: 0xb82942
  })
  const leftSegs = []
  for (let i = 0; i < 10; i++) {
    leftSegs.push(
      createWidget(widget.FILL_RECT, {
        x: Math.round(78 + i * 13.4),
        y: 297,
        w: 11,
        h: 10,
        radius: 2,
        color: 0x2d0d16
      })
    )
  }

  // Right Bar Slot (default: MP / Battery %)
  const rightIcon = createWidget(widget.IMG, { x: 260, y: 265, w: 24, h: 24, src: 'ic_bolt.png' })
  const rightText = createWidget(widget.TEXT, {
    x: 286,
    y: 264,
    w: 112,
    h: 28,
    color: 0x32c8f6,
    text_size: 21,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: 'MP 100%'
  })
  const rightFrameBg = createWidget(widget.FILL_RECT, {
    x: 252,
    y: 294,
    w: 142,
    h: 16,
    radius: 4,
    color: 0x06161f
  })
  const rightFrameBorder = createWidget(widget.STROKE_RECT, {
    x: 252,
    y: 294,
    w: 142,
    h: 16,
    radius: 4,
    line_width: 2,
    color: 0x1887ab
  })
  const rightSegs = []
  for (let i = 0; i < 10; i++) {
    rightSegs.push(
      createWidget(widget.FILL_RECT, {
        x: Math.round(256 + i * 13.4),
        y: 297,
        w: 11,
        h: 10,
        radius: 2,
        color: 0x0b2836
      })
    )
  }

  // Wide Bar Slot (XP Steps / Weather Banner / Distance / Calories / Hidden)
  const wideIcon = createWidget(widget.IMG, { x: 100, y: 325, w: 24, h: 24, src: 'ic_boot.png' })
  const wideText = createWidget(widget.TEXT, {
    x: 126,
    y: 324,
    w: 246,
    h: 28,
    color: 0xfaf4e4,
    text_size: 20,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'XP 0 / 10.000'
  })
  const wideBarBg = createWidget(widget.FILL_RECT, {
    x: 94,
    y: 355,
    w: 278,
    h: 16,
    radius: 6,
    color: 0x191306
  })
  const wideBarBorder = createWidget(widget.STROKE_RECT, {
    x: 94,
    y: 355,
    w: 278,
    h: 16,
    radius: 6,
    line_width: 2,
    color: 0xd99b26
  })
  const XP_BAR_MAX_W = 272
  const wideBarFill = createWidget(widget.FILL_RECT, {
    x: 97,
    y: 358,
    w: 8,
    h: 10,
    radius: 4,
    color: 0xfacc15
  })

  // Weather Banner mode for Wide Bar (like the screenshot's CLEAR 24°C!)
  const weatherBannerBg = createWidget(widget.FILL_RECT, {
    x: 94,
    y: 324,
    w: 278,
    h: 46,
    radius: 8,
    color: 0x161207
  })
  const weatherBannerBorder = createWidget(widget.STROKE_RECT, {
    x: 94,
    y: 324,
    w: 278,
    h: 46,
    radius: 8,
    line_width: 2,
    color: 0xfacc15
  })
  const weatherBannerIcon = createWidget(widget.IMG, {
    x: 112,
    y: 335,
    w: 24,
    h: 24,
    src: 'ic_sun.png'
  })
  const weatherBannerText = createWidget(widget.TEXT, {
    x: 140,
    y: 328,
    w: 224,
    h: 38,
    color: 0xfaf4e4,
    text_size: 24,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'CLEAR --°C'
  })

  // Bottom Row: BOT LEFT | BOT RIGHT
  const botLeftIcon = createWidget(widget.IMG, { x: 138, y: 386, w: 24, h: 24, src: 'ic_flame.png' })
  const botLeftText = createWidget(widget.TEXT, {
    x: 164,
    y: 384,
    w: 58,
    h: 28,
    color: 0xfaf4e4,
    text_size: 20,
    align_h: align.RIGHT,
    align_v: align.CENTER_V,
    text: '0'
  })
  const botDivider = createWidget(widget.FILL_RECT, {
    x: 232,
    y: 388,
    w: 2,
    h: 20,
    color: 0xa39e93
  })
  const botRightIcon = createWidget(widget.IMG, { x: 254, y: 386, w: 24, h: 24, src: 'ic_bell.png' })
  const botRightText = createWidget(widget.TEXT, {
    x: 282,
    y: 384,
    w: 58,
    h: 28,
    color: 0xfaf4e4,
    text_size: 20,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: '0'
  })

  const setBarVisible = (visible, iconW, textW, bgW, borderW, segs) => {
    iconW.setProperty(prop.VISIBLE, visible)
    textW.setProperty(prop.VISIBLE, visible)
    bgW.setProperty(prop.VISIBLE, visible)
    borderW.setProperty(prop.VISIBLE, visible)
    for (let i = 0; i < segs.length; i++) segs[i].setProperty(prop.VISIBLE, visible)
  }

  const updateAll = () => {
    const data = readSensors(time, sensors)

    // Clock & Date
    setClockRow(clockDigits, pad2(time.getHours()), pad2(time.getMinutes()), 'rpg')
    dateWidget.setProperty(
      prop.TEXT,
      `${getWeekdayName(time)} ${pad2(time.getDate())} ${getMonthName(time)}`
    )

    // Crest (Princess Donut / Diamond / Off)
    if (cfg.crest === 'off') {
      crestWidget.setProperty(prop.VISIBLE, false)
    } else {
      crestWidget.setProperty(prop.VISIBLE, true)
      crestWidget.setProperty(prop.SRC, cfg.crest === 'donut' ? 'crest_donut.png' : 'crest_diamond.png')
    }

    // Top Header
    const tlStr = formatTopSlot(cfg.topLeft, data)
    const trStr = formatTopSlot(cfg.topRight, data)
    topLeftWidget.setProperty(prop.TEXT, tlStr)
    topRightWidget.setProperty(prop.TEXT, trStr)
    topSepWidget.setProperty(prop.VISIBLE, tlStr !== '' && trStr !== '')

    // Left Bar
    const leftInfo = formatBarSlot(cfg.leftBar, data, true, cfg.rpgLabels)
    if (!leftInfo) {
      setBarVisible(false, leftIcon, leftText, leftFrameBg, leftFrameBorder, leftSegs)
    } else {
      setBarVisible(true, leftIcon, leftText, leftFrameBg, leftFrameBorder, leftSegs)
      leftIcon.setProperty(prop.SRC, leftInfo.icon)
      leftText.setProperty(prop.TEXT, leftInfo.text)
      leftText.setProperty(prop.COLOR, leftInfo.color)
      leftFrameBorder.setProperty(prop.COLOR, leftInfo.borderColor)
      for (let i = 0; i < 10; i++) {
        leftSegs[i].setProperty(prop.COLOR, i < leftInfo.segments ? leftInfo.litColor : leftInfo.dimColor)
      }
    }

    // Right Bar
    const rightInfo = formatBarSlot(cfg.rightBar, data, false, cfg.rpgLabels)
    if (!rightInfo) {
      setBarVisible(false, rightIcon, rightText, rightFrameBg, rightFrameBorder, rightSegs)
    } else {
      setBarVisible(true, rightIcon, rightText, rightFrameBg, rightFrameBorder, rightSegs)
      rightIcon.setProperty(prop.SRC, rightInfo.icon)
      rightText.setProperty(prop.TEXT, rightInfo.text)
      rightText.setProperty(prop.COLOR, rightInfo.color)
      rightFrameBorder.setProperty(prop.COLOR, rightInfo.borderColor)
      for (let i = 0; i < 10; i++) {
        rightSegs[i].setProperty(prop.COLOR, i < rightInfo.segments ? rightInfo.litColor : rightInfo.dimColor)
      }
    }

    // Wide Bar
    const showWeatherBanner = cfg.wideBar === 'weather'
    const showProgressBar = cfg.wideBar === 'xp' || cfg.wideBar === 'dist' || cfg.wideBar === 'cal'

    weatherBannerBg.setProperty(prop.VISIBLE, showWeatherBanner)
    weatherBannerBorder.setProperty(prop.VISIBLE, showWeatherBanner)
    weatherBannerIcon.setProperty(prop.VISIBLE, showWeatherBanner)
    weatherBannerText.setProperty(prop.VISIBLE, showWeatherBanner)
    if (showWeatherBanner) {
      weatherBannerText.setProperty(prop.TEXT, data.weatherLabel)
    }

    wideIcon.setProperty(prop.VISIBLE, showProgressBar)
    wideText.setProperty(prop.VISIBLE, showProgressBar)
    wideBarBg.setProperty(prop.VISIBLE, showProgressBar)
    wideBarBorder.setProperty(prop.VISIBLE, showProgressBar)
    wideBarFill.setProperty(prop.VISIBLE, showProgressBar)

    if (showProgressBar) {
      let ratio = 0
      if (cfg.wideBar === 'xp') {
        const lbl = cfg.rpgLabels ? 'XP' : 'STP'
        wideIcon.setProperty(prop.SRC, 'ic_boot.png')
        wideText.setProperty(
          prop.TEXT,
          `${lbl} ${formatThousands(data.steps)} / ${formatThousands(data.stepTarget)}`
        )
        ratio = data.steps / Math.max(1, data.stepTarget)
      } else if (cfg.wideBar === 'dist') {
        wideIcon.setProperty(prop.SRC, 'ic_dist.png')
        wideText.setProperty(prop.TEXT, `DIST ${data.distKm} / 10.0 KM`)
        ratio = Number(data.distKm) / 10
      } else if (cfg.wideBar === 'cal') {
        wideIcon.setProperty(prop.SRC, 'ic_flame.png')
        wideText.setProperty(prop.TEXT, `BURN ${data.cal} / 600 KCAL`)
        ratio = data.cal / 600
      }
      const clamped = Math.max(0, Math.min(1, ratio))
      wideBarFill.setProperty(prop.W, Math.max(4, Math.round(XP_BAR_MAX_W * clamped)))
    }

    // Bottom Row
    const blInfo = formatSmallSlot(cfg.botLeft, data)
    const brInfo = formatSmallSlot(cfg.botRight, data)
    botLeftIcon.setProperty(prop.VISIBLE, !!blInfo)
    botLeftText.setProperty(prop.VISIBLE, !!blInfo)
    if (blInfo) {
      botLeftIcon.setProperty(prop.SRC, blInfo.icon)
      botLeftText.setProperty(prop.TEXT, blInfo.text)
    }

    botRightIcon.setProperty(prop.VISIBLE, !!brInfo)
    botRightText.setProperty(prop.VISIBLE, !!brInfo)
    if (brInfo) {
      botRightIcon.setProperty(prop.SRC, brInfo.icon)
      botRightText.setProperty(prop.TEXT, brInfo.text)
    }

    botDivider.setProperty(prop.VISIBLE, !!blInfo && !!brInfo)
  }

  updateAll()

  if (!isEditMode) {
    time.onPerMinute(updateAll)
    try {
      if (sensors.hr) sensors.hr.onCurrentChange(updateAll)
    } catch (_) {}
    try {
      if (sensors.bat) sensors.bat.onChange(updateAll)
    } catch (_) {}
    try {
      if (sensors.step) sensors.step.onChange(updateAll)
    } catch (_) {}

    createWidget(widget.WIDGET_DELEGATE, {
      resume_call: updateAll
    })
  }

  return { updateAll }
}

function buildInteractiveFace(time) {
  const cfg = loadConfig()
  const hud = buildHud(time, cfg, false)
  const vibrator = safeCreateSensor(Vibrator)

  const buzz = () => {
    try {
      if (vibrator) {
        vibrator.stop()
        vibrator.setMode(VIBRATOR_SCENE_SHORT_LIGHT)
        vibrator.start()
      }
    } catch (_) {}
  }

  let editMode = false
  let selectedIdx = 0
  let lastBannerTapMs = 0

  // =========================================================================
  // EDIT MODE OVERLAY (hidden during normal wear; toggled by double-tapping
  // Princess Donut / the CRAWLER banner)
  // =========================================================================
  const highlightBox = createWidget(widget.STROKE_RECT, {
    x: EDIT_SLOTS[0].box.x,
    y: EDIT_SLOTS[0].box.y,
    w: EDIT_SLOTS[0].box.w,
    h: EDIT_SLOTS[0].box.h,
    radius: 8,
    line_width: 3,
    color: 0x38bdf8
  })

  // Bottom Edit Bar: <  [SLOT: VALUE]  >  + OK button above clock
  const barBg = createWidget(widget.FILL_RECT, {
    x: 56,
    y: 410,
    w: 354,
    h: 42,
    radius: 21,
    color: 0x0d1520
  })
  const barBorder = createWidget(widget.STROKE_RECT, {
    x: 56,
    y: 410,
    w: 354,
    h: 42,
    radius: 21,
    line_width: 2,
    color: 0x38bdf8
  })

  const prevBtn = createWidget(widget.BUTTON, {
    x: 60,
    y: 410,
    w: 50,
    h: 42,
    text: '<',
    text_size: 24,
    color: 0x38bdf8,
    normal_src: 'btn_clear.png',
    press_src: 'btn_clear.png',
    click_func: () => {
      if (!editMode) return
      selectedIdx = (selectedIdx - 1 + EDIT_SLOTS.length) % EDIT_SLOTS.length
      buzz()
      refreshEditUi()
    }
  })

  const slotBtn = createWidget(widget.BUTTON, {
    x: 110,
    y: 410,
    w: 246,
    h: 42,
    text: '',
    text_size: 16,
    color: 0xfde047,
    normal_src: 'btn_clear.png',
    press_src: 'btn_clear.png',
    click_func: () => {
      if (!editMode) return
      cycleSelectedValue()
    }
  })

  const nextBtn = createWidget(widget.BUTTON, {
    x: 356,
    y: 410,
    w: 50,
    h: 42,
    text: '>',
    text_size: 24,
    color: 0x38bdf8,
    normal_src: 'btn_clear.png',
    press_src: 'btn_clear.png',
    click_func: () => {
      if (!editMode) return
      selectedIdx = (selectedIdx + 1) % EDIT_SLOTS.length
      buzz()
      refreshEditUi()
    }
  })

  const doneBtn = createWidget(widget.BUTTON, {
    x: 185,
    y: 228,
    w: 96,
    h: 32,
    radius: 16,
    normal_color: 0x15803d,
    press_color: 0x22c55e,
    text: 'DONE',
    text_size: 16,
    color: 0xffffff,
    click_func: () => {
      if (!editMode) return
      setEditMode(false)
    }
  })

  // Invisible direct-tap hit zones for each customizable slot (only active in Edit Mode)
  const slotHitButtons = []
  for (let i = 0; i < EDIT_SLOTS.length - 1; i++) {
    const slotIdx = i
    const b = EDIT_SLOTS[i].box
    // Skip banner/crest double-tap area conflicts when not in edit mode (hidden when !editMode)
    const btn = createWidget(widget.BUTTON, {
      x: b.x,
      y: b.y,
      w: b.w,
      h: b.h,
      normal_src: 'btn_clear.png',
      press_src: 'btn_clear.png',
      click_func: () => {
        if (!editMode) return
        if (selectedIdx === slotIdx) {
          cycleSelectedValue()
        } else {
          selectedIdx = slotIdx
          buzz()
          refreshEditUi()
        }
      }
    })
    slotHitButtons.push(btn)
  }

  // Always-active invisible double-tap trigger over Princess Donut + CRAWLER banner
  const triggerBtn = createWidget(widget.BUTTON, {
    x: 132,
    y: 12,
    w: 202,
    h: 86,
    normal_src: 'btn_clear.png',
    press_src: 'btn_clear.png',
    click_func: () => {
      if (editMode) {
        // In edit mode, tapping top crest/banner selects CREST (0) or cycles it
        if (selectedIdx === 0) {
          cycleSelectedValue()
        } else {
          selectedIdx = 0
          buzz()
          refreshEditUi()
        }
        return
      }
      const now = Date.now()
      if (now - lastBannerTapMs < 800) {
        lastBannerTapMs = 0
        setEditMode(true)
      } else {
        lastBannerTapMs = now
      }
    }
  })

  const refreshEditUi = () => {
    const slot = EDIT_SLOTS[selectedIdx]
    highlightBox.setProperty(prop.X, slot.box.x)
    highlightBox.setProperty(prop.Y, slot.box.y)
    highlightBox.setProperty(prop.W, slot.box.w)
    highlightBox.setProperty(prop.H, slot.box.h)

    if (slot.key === 'reset') {
      slotBtn.setProperty(prop.TEXT, 'TAP TO RESET')
      highlightBox.setProperty(prop.COLOR, 0xf59e0b)
    } else {
      const val = String(cfg[slot.key]).toUpperCase()
      slotBtn.setProperty(prop.TEXT, `${slot.label}: ${val}`)
      highlightBox.setProperty(prop.COLOR, 0x38bdf8)
    }
    hud.updateAll()
  }

  const cycleSelectedValue = () => {
    const slot = EDIT_SLOTS[selectedIdx]
    if (slot.key === 'reset') {
      Object.assign(cfg, DEFAULT_CONFIG)
      saveConfig(cfg)
      buzz()
      refreshEditUi()
      return
    }
    const opts = SLOT_OPTIONS[slot.key]
    if (!opts) return
    const curIdx = opts.indexOf(cfg[slot.key])
    cfg[slot.key] = opts[(curIdx + 1) % opts.length]
    saveConfig(cfg)
    buzz()
    refreshEditUi()
  }

  const setEditMode = (enabled) => {
    editMode = enabled
    buzz()
    highlightBox.setProperty(prop.VISIBLE, enabled)
    barBg.setProperty(prop.VISIBLE, enabled)
    barBorder.setProperty(prop.VISIBLE, enabled)
    prevBtn.setProperty(prop.VISIBLE, enabled)
    slotBtn.setProperty(prop.VISIBLE, enabled)
    nextBtn.setProperty(prop.VISIBLE, enabled)
    doneBtn.setProperty(prop.VISIBLE, enabled)
    for (let i = 0; i < slotHitButtons.length; i++) {
      // Keep hit zones disabled outside edit mode so normal swipes/gestures stay smooth
      slotHitButtons[i].setProperty(prop.VISIBLE, enabled && i !== 0 && i !== 8)
    }
    if (enabled) {
      refreshEditUi()
    } else {
      hud.updateAll()
    }
  }

  // Start in clean normal watchface mode (edit overlay hidden)
  highlightBox.setProperty(prop.VISIBLE, false)
  barBg.setProperty(prop.VISIBLE, false)
  barBorder.setProperty(prop.VISIBLE, false)
  prevBtn.setProperty(prop.VISIBLE, false)
  slotBtn.setProperty(prop.VISIBLE, false)
  nextBtn.setProperty(prop.VISIBLE, false)
  doneBtn.setProperty(prop.VISIBLE, false)
  for (let i = 0; i < slotHitButtons.length; i++) {
    slotHitButtons[i].setProperty(prop.VISIBLE, false)
  }

  // Keep triggerBtn referenced
  if (!triggerBtn) hud.updateAll()
}

WatchFace({
  build() {
    const time = new Time()
    if (getScene() === SCENE_AOD) {
      buildAodFace(time)
    } else {
      buildInteractiveFace(time)
    }
  }
})
