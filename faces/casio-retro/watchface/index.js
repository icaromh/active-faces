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
    y: 126,
    w: SCREEN_SIZE - 80,
    h: 34,
    color: 0x6b7c68,
    text_size: 24,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'MONDAY 28-12'
  })

  // Centered 52x86 hero AOD clock: 117..349 (total 232px)
  const aodHourDigits = createDigitRow(2, 117, 184, 52, 86, 55, 'seg_aod')
  createWidget(widget.IMG, {
    x: 225,
    y: 184,
    w: 17,
    h: 86,
    src: 'seg_aod_colon.png'
  })
  const aodMinDigits = createDigitRow(2, 243, 184, 52, 86, 55, 'seg_aod')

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
      x: 158 + i * 20,
      y: 82,
      w: 16,
      h: 14,
      radius: 2,
      color: BAT_COLOR_DIM[i]
    })
  )

  const batDigits = createDigitRow(3, 228, 63, 20, 34, 23, 'seg_w')

  // =========================================================================
  // CENTER LCD ZONE (Clean Hero Time + Full Weekday + DD-MM)
  // =========================================================================
  const weekdayMainWidget = createWidget(widget.TEXT, {
    x: 92,
    y: 154,
    w: 168,
    h: 44,
    color: 0x141614,
    text_size: 27,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'MONDAY'
  })

  const dayDigits = createDigitRow(2, 272, 161, 18, 30, 20, 'seg_med')
  createWidget(widget.IMG, {
    x: 312,
    y: 161,
    w: 10,
    h: 30,
    src: 'seg_med_dash.png'
  })
  const monthDigits = createDigitRow(2, 324, 161, 18, 30, 20, 'seg_med')

  // Full-width weekday strip across the entire LCD (x = 92..374)
  const weekdayStripWidgets = WEEKDAYS_SHORT.map((label, idx) =>
    createWidget(widget.TEXT, {
      x: 92 + idx * 40,
      y: 199,
      w: 40,
      h: 18,
      color: 0x8c8b76,
      text_size: 13,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: label
    })
  )

  // Hero 52x86 7-segment Clock (HH:MM) + Seconds (20x36)
  const hourDigits = createDigitRow(2, 94, 224, 52, 86, 55, 'seg_big')
  createWidget(widget.IMG, {
    x: 202,
    y: 224,
    w: 17,
    h: 86,
    src: 'seg_big_colon.png'
  })
  const minDigits = createDigitRow(2, 220, 224, 52, 86, 55, 'seg_big')
  const secDigits = createDigitRow(2, 332, 228, 20, 36, 22, 'seg_sec')

  // =========================================================================
  // BOTTOM ZONE: ACTIVITY (7-seg Distance KM + 5-digit 7-seg Stepcount)
  // =========================================================================
  const distIntDigits = createDigitRow(2, 121, 368, 20, 34, 21, 'seg_w')
  createWidget(widget.IMG, {
    x: 163,
    y: 368,
    w: 7,
    h: 34,
    src: 'seg_w_dot.png'
  })
  const distDecDigits = createDigitRow(2, 171, 368, 20, 34, 21, 'seg_w')

  const stepDigits = createDigitRow(5, 237, 368, 20, 34, 22, 'seg_w')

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
