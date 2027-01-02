import { getScene, SCENE_AOD } from '@zos/app'
import { createWidget, widget, align, prop } from '@zos/ui'
import { Time, Battery, Step, HeartRate, Calorie, Stand } from '@zos/sensor'

const SCREEN_SIZE = 466

// Zepp OS Time.getDay(): 1 = Monday .. 7 = Sunday
const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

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
  if (d >= 1 && d <= 7) return WEEKDAYS[d - 1]
  return 'MON'
}

function getMonthName(time) {
  const m = time.getMonth()
  if (m >= 1 && m <= 12) return MONTHS[m - 1]
  return 'JAN'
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

function buildAodFace(time) {
  // Pure AMOLED black background (< 10% lit pixels, no high-frequency timers)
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

function buildNormalFace(time) {
  const battery = new Battery()
  const step = new Step()
  const heartRate = new HeartRate()
  const calorie = new Calorie()
  let stand = null
  try {
    stand = new Stand()
  } catch (_) {
    stand = null
  }

  // Dungeon stone archway, torches, CRAWLER banner, frames & icons
  createWidget(widget.IMG, {
    x: 0,
    y: 0,
    w: SCREEN_SIZE,
    h: SCREEN_SIZE,
    src: 'bg.png'
  })

  // =========================================================================
  // RPG HEADER: LVL XX | FLOOR XX
  // =========================================================================
  const lvlFloorWidget = createWidget(widget.TEXT, {
    x: 80,
    y: 102,
    w: SCREEN_SIZE - 160,
    h: 26,
    color: 0xfaf4e4,
    text_size: 19,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'LVL 01 | FLOOR 01'
  })

  // =========================================================================
  // HERO PIXEL CLOCK (24H) + DATE
  // =========================================================================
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

  // =========================================================================
  // HP (Heart Rate) & MP (Battery %) — 10-segment RPG bars
  // =========================================================================
  const hpTextWidget = createWidget(widget.TEXT, {
    x: 112,
    y: 264,
    w: 104,
    h: 28,
    color: 0xff5470,
    text_size: 21,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: 'HP --'
  })

  const hpSegments = []
  for (let i = 0; i < 10; i++) {
    hpSegments.push(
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

  const mpTextWidget = createWidget(widget.TEXT, {
    x: 284,
    y: 264,
    w: 112,
    h: 28,
    color: 0x32c8f6,
    text_size: 21,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: 'MP 100%'
  })

  const mpSegments = []
  for (let i = 0; i < 10; i++) {
    mpSegments.push(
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

  // =========================================================================
  // XP BAR (Daily Step Progress)
  // =========================================================================
  const xpTextWidget = createWidget(widget.TEXT, {
    x: 124,
    y: 324,
    w: 250,
    h: 28,
    color: 0xfaf4e4,
    text_size: 20,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'XP 0 / 10.000'
  })

  const XP_BAR_MAX_W = 272
  const xpBarFill = createWidget(widget.FILL_RECT, {
    x: 97,
    y: 358,
    w: 8,
    h: 10,
    radius: 4,
    color: 0xfacc15
  })

  // =========================================================================
  // BOTTOM ROW: Calories (left of divider) | Stand hours (right of divider)
  // =========================================================================
  const calWidget = createWidget(widget.TEXT, {
    x: 168,
    y: 384,
    w: 54,
    h: 28,
    color: 0xfaf4e4,
    text_size: 20,
    align_h: align.RIGHT,
    align_v: align.CENTER_V,
    text: '0'
  })

  const standWidget = createWidget(widget.TEXT, {
    x: 282,
    y: 384,
    w: 46,
    h: 28,
    color: 0xfaf4e4,
    text_size: 20,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: '0'
  })

  // =========================================================================
  // UPDATE FUNCTIONS
  // =========================================================================
  const updateTime = () => {
    setClockRow(clockDigits, pad2(time.getHours()), pad2(time.getMinutes()), 'rpg')
    dateWidget.setProperty(
      prop.TEXT,
      `${getWeekdayName(time)} ${pad2(time.getDate())} ${getMonthName(time)}`
    )
  }

  const updateHeartRate = () => {
    const hr = heartRate.getCurrent() || heartRate.getLast() || 0
    hpTextWidget.setProperty(prop.TEXT, hr > 0 ? `HP ${hr}` : 'HP --')
    const lit = hr > 0 ? Math.max(1, Math.min(10, Math.round(hr / 16))) : 0
    for (let i = 0; i < 10; i++) {
      hpSegments[i].setProperty(prop.COLOR, i < lit ? 0xff3b5c : 0x2d0d16)
    }
  }

  const updateBattery = () => {
    const pct = Math.max(0, Math.min(100, battery.getCurrent() || 0))
    mpTextWidget.setProperty(prop.TEXT, `MP ${pct}%`)
    const lit = Math.round(pct / 10)
    for (let i = 0; i < 10; i++) {
      mpSegments[i].setProperty(prop.COLOR, i < lit ? 0x29c7f5 : 0x0b2836)
    }
  }

  const updateProgress = () => {
    const steps = step.getCurrent() || 0
    const target = step.getTarget() || 10000
    xpTextWidget.setProperty(prop.TEXT, `XP ${formatThousands(steps)} / ${formatThousands(target)}`)

    const ratio = Math.max(0, Math.min(1, steps / target))
    const fillW = Math.max(4, Math.round(XP_BAR_MAX_W * ratio))
    xpBarFill.setProperty(prop.W, fillW)

    // RPG Level scales every 1,000 steps; Floor = current month (01..12)
    const lvl = Math.min(99, Math.max(1, Math.floor(steps / 1000) + 1))
    const floor = Math.max(1, Math.min(18, time.getMonth() || 1))
    lvlFloorWidget.setProperty(prop.TEXT, `LVL ${pad2(lvl)} | FLOOR ${pad2(floor)}`)

    const cals = calorie.getCurrent() || 0
    calWidget.setProperty(prop.TEXT, `${cals}`)

    let standHours = 0
    try {
      if (stand) standHours = stand.getCurrent() || 0
    } catch (_) {}
    standWidget.setProperty(prop.TEXT, `${standHours}`)
  }

  const updateAll = () => {
    updateTime()
    updateHeartRate()
    updateBattery()
    updateProgress()
  }

  updateAll()

  time.onPerMinute(updateAll)

  try {
    heartRate.onCurrentChange(updateHeartRate)
  } catch (_) {}
  try {
    battery.onChange(updateBattery)
  } catch (_) {}
  try {
    step.onChange(updateProgress)
  } catch (_) {}

  createWidget(widget.WIDGET_DELEGATE, {
    resume_call: () => {
      updateAll()
    }
  })
}

WatchFace({
  build() {
    const time = new Time()
    if (getScene() === SCENE_AOD) {
      buildAodFace(time)
    } else {
      buildNormalFace(time)
    }
  }
})
