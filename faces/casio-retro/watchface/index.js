import { getScene, SCENE_AOD } from '@zos/app'
import { createWidget, widget, align, prop } from '@zos/ui'
import { Time, Battery, Step, Distance } from '@zos/sensor'

const SCREEN_SIZE = 466

// Zepp OS Time.getDay(): 1 = Monday .. 7 = Sunday
const WEEKDAYS_FULL = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']
const WEEKDAYS_SHORT = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']

// Battery Gauge colors: L (low <=20% red), N (mid 21-69% amber), H (high >=70% green)
const BAT_COLOR_DIM = [0x3d1212, 0x3e2a0b, 0x0f2d1b]
const BAT_COLOR_LIT = [0xdc2626, 0xf59e0b, 0x16a34a]

function padZero(num, len) {
  let s = String(Math.max(0, Math.floor(num || 0)))
  while (s.length < len) s = '0' + s
  if (s.length > len) s = s.slice(s.length - len)
  return s
}

function getWeekdayIndex(time) {
  const d = time.getDay()
  if (d >= 1 && d <= 7) return d - 1
  return 0
}

function createDigitRow(count, startX, y, w, h, stepX, prefix) {
  const widgets = []
  for (let i = 0; i < count; i++) {
    widgets.push(
      createWidget(widget.IMG, {
        x: startX + i * stepX,
        y,
        w,
        h,
        src: `${prefix}_0.png`
      })
    )
  }
  return widgets
}

function setDigitRow(widgets, str, prefix, hideLeadingZeros = false) {
  let seenNonZero = false
  for (let i = 0; i < widgets.length; i++) {
    const ch = str[i] || '0'
    if (hideLeadingZeros && ch === '0' && !seenNonZero && i < widgets.length - 1) {
      widgets[i].setProperty(prop.VISIBLE, false)
    } else {
      seenNonZero = true
      widgets[i].setProperty(prop.VISIBLE, true)
      widgets[i].setProperty(prop.SRC, `${prefix}_${ch}.png`)
    }
  }
}

function buildAodFace(time) {
  createWidget(widget.FILL_RECT, {
    x: 0,
    y: 0,
    w: SCREEN_SIZE,
    h: SCREEN_SIZE,
    color: 0x000000
  })

  const aodDateWidget = createWidget(widget.TEXT, {
    x: 40,
    y: 118,
    w: SCREEN_SIZE - 80,
    h: 36,
    color: 0x6b7c68,
    text_size: 26,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'MONDAY 28-12'
  })

  // Centered 62x100 hero AOD clock: 93..373 (total 280px)
  const aodHourDigits = createDigitRow(2, 93, 178, 62, 100, 66, 'seg_aod')
  createWidget(widget.IMG, {
    x: 223,
    y: 178,
    w: 20,
    h: 100,
    src: 'seg_aod_colon.png'
  })
  const aodMinDigits = createDigitRow(2, 245, 178, 62, 100, 66, 'seg_aod')

  const updateAod = () => {
    const hStr = padZero(time.getHours(), 2)
    const mStr = padZero(time.getMinutes(), 2)
    const monthStr = padZero(time.getMonth(), 2)
    const dayStr = padZero(time.getDate(), 2)
    const wdName = WEEKDAYS_FULL[getWeekdayIndex(time)]

    setDigitRow(aodHourDigits, hStr, 'seg_aod')
    setDigitRow(aodMinDigits, mStr, 'seg_aod')
    aodDateWidget.setProperty(prop.TEXT, `${wdName} ${dayStr}-${monthStr}`)
  }

  updateAod()
  time.onPerMinute(updateAod)
}

function buildNormalFace(time) {
  const battery = new Battery()
  const step = new Step()
  const distance = new Distance()

  // Background
  createWidget(widget.IMG, {
    x: 0,
    y: 0,
    w: SCREEN_SIZE,
    h: SCREEN_SIZE,
    src: 'bg.png'
  })

  // =========================================================================
  // TOP ZONE: VITALS (Battery Gauge L/N/H + 3-digit 7-seg Battery %)
  // =========================================================================
  const batGaugeWidgets = [0, 1, 2].map((i) =>
    createWidget(widget.FILL_RECT, {
      x: 156 + i * 22,
      y: 70,
      w: 18,
      h: 15,
      radius: 2,
      color: BAT_COLOR_DIM[i]
    })
  )

  const batDigits = createDigitRow(3, 232, 50, 22, 38, 25, 'seg_w')

  // =========================================================================
  // CENTER LCD ZONE (Full-Screen Hero Time + Full Weekday + DD-MM)
  // =========================================================================
  const weekdayMainWidget = createWidget(widget.TEXT, {
    x: 64,
    y: 143,
    w: 200,
    h: 46,
    color: 0x141614,
    text_size: 31,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'MONDAY'
  })

  const dayDigits = createDigitRow(2, 281, 149, 22, 34, 24, 'seg_med')
  createWidget(widget.IMG, {
    x: 329,
    y: 149,
    w: 12,
    h: 34,
    src: 'seg_med_dash.png'
  })
  const monthDigits = createDigitRow(2, 343, 149, 22, 34, 24, 'seg_med')

  // Full-width weekday strip across the entire LCD (x = 64..402)
  const weekdayStripWidgets = WEEKDAYS_SHORT.map((label, idx) =>
    createWidget(widget.TEXT, {
      x: 64 + idx * 48,
      y: 194,
      w: 48,
      h: 20,
      color: 0x8c8b76,
      text_size: 15,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: label
    })
  )

  // Hero 62x100 7-segment Clock (HH:MM) + Seconds (24x42)
  const hourDigits = createDigitRow(2, 66, 220, 62, 100, 66, 'seg_big')
  createWidget(widget.IMG, {
    x: 196,
    y: 220,
    w: 20,
    h: 100,
    src: 'seg_big_colon.png'
  })
  const minDigits = createDigitRow(2, 218, 220, 62, 100, 66, 'seg_big')
  const secDigits = createDigitRow(2, 352, 224, 24, 42, 26, 'seg_sec')

  // =========================================================================
  // BOTTOM ZONE: ACTIVITY (7-seg Distance KM + 5-digit 7-seg Stepcount)
  // =========================================================================
  const distIntDigits = createDigitRow(2, 112, 374, 22, 38, 24, 'seg_w')
  createWidget(widget.IMG, {
    x: 160,
    y: 374,
    w: 8,
    h: 38,
    src: 'seg_w_dot.png'
  })
  const distDecDigits = createDigitRow(2, 170, 374, 22, 38, 24, 'seg_w')

  const stepDigits = createDigitRow(5, 238, 374, 22, 38, 24, 'seg_w')

  // =========================================================================
  // UPDATE FUNCTIONS
  // =========================================================================
  const updateTime = () => {
    const rawH = time.getHours()
    const m = time.getMinutes()
    const s = time.getSeconds()

    setDigitRow(hourDigits, padZero(rawH, 2), 'seg_big')
    setDigitRow(minDigits, padZero(m, 2), 'seg_big')
    setDigitRow(secDigits, padZero(s, 2), 'seg_sec')

    setDigitRow(dayDigits, padZero(time.getDate(), 2), 'seg_med')
    setDigitRow(monthDigits, padZero(time.getMonth(), 2), 'seg_med')

    const wdIdx = getWeekdayIndex(time)
    weekdayMainWidget.setProperty(prop.TEXT, WEEKDAYS_FULL[wdIdx])
    for (let i = 0; i < 7; i++) {
      weekdayStripWidgets[i].setProperty(prop.COLOR, i === wdIdx ? 0x141614 : 0x8c8b76)
    }
  }

  const updateSecondsOnly = () => {
    setDigitRow(secDigits, padZero(time.getSeconds(), 2), 'seg_sec')
  }

  const updateBattery = () => {
    const pct = Math.max(0, Math.min(100, battery.getCurrent() || 0))
    setDigitRow(batDigits, padZero(pct, 3), 'seg_w', true)

    let zone = 2
    if (pct <= 20) zone = 0
    else if (pct < 70) zone = 1

    for (let i = 0; i < 3; i++) {
      batGaugeWidgets[i].setProperty(prop.COLOR, i === zone ? BAT_COLOR_LIT[i] : BAT_COLOR_DIM[i])
    }
  }

  const updateActivity = () => {
    const steps = step.getCurrent() || 0
    setDigitRow(stepDigits, padZero(steps, 5), 'seg_w', false)

    const distMeters = Math.max(0, distance.getCurrent() || 0)
    const distKm = Math.min(99.99, distMeters / 1000)
    const [intPart, decPart] = distKm.toFixed(2).split('.')
    setDigitRow(distIntDigits, padZero(Number(intPart), 2), 'seg_w', false)
    setDigitRow(distDecDigits, padZero(Number(decPart), 2), 'seg_w', false)
  }

  const updateAll = () => {
    updateTime()
    updateBattery()
    updateActivity()
  }

  updateAll()

  let secTimer = null
  const startSecTimer = () => {
    if (secTimer) return
    secTimer = setInterval(updateSecondsOnly, 1000)
  }
  const stopSecTimer = () => {
    if (secTimer) {
      clearInterval(secTimer)
      secTimer = null
    }
  }

  startSecTimer()

  time.onPerMinute(() => {
    updateTime()
    updateBattery()
    updateActivity()
  })

  try {
    step.onChange(updateActivity)
  } catch (_) {}
  try {
    battery.onChange(updateBattery)
  } catch (_) {}

  createWidget(widget.WIDGET_DELEGATE, {
    resume_call: () => {
      updateAll()
      startSecTimer()
    },
    pause_call: () => {
      stopSecTimer()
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
