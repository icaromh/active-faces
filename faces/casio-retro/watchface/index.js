import { getScene, SCENE_AOD } from '@zos/app'
import { createWidget, widget, align, prop } from '@zos/ui'
import { Time, Battery, Step, HeartRate, Calorie, Distance, Weather } from '@zos/sensor'

const SCREEN_SIZE = 466

// Zepp OS Time.getDay(): 1 = Monday .. 7 = Sunday
const WEEKDAYS_FULL = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const WEEKDAYS_SHORT = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU']

const GOAL_COLORS_LIT = [0xe03e36, 0xf59e0b, 0xfacc15, 0x22c55e, 0x2563eb]
const GOAL_COLORS_DIM = [0x3a1414, 0x3e270b, 0x3e350b, 0x0e2e19, 0x0f2242]

const HR_COLOR_DIM = [0x102542, 0x0f2d1b, 0x3d1212]
const HR_COLOR_LIT = [0x2563eb, 0x16a34a, 0xdc2626]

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

function mapWeatherIcon(iconIndex) {
  if (iconIndex === undefined || iconIndex === null) return 'w_partly.png'
  if (iconIndex === 4) return 'w_sun.png'
  if (iconIndex === 0) return 'w_cloud.png'
  if (iconIndex === 5 || iconIndex === 6) return 'w_partly.png'
  if (iconIndex === 11 || iconIndex === 12 || iconIndex === 13) return 'w_storm.png'
  if (iconIndex >= 1 && iconIndex <= 3) return 'w_rain.png'
  if (iconIndex >= 7 && iconIndex <= 10) return 'w_rain.png'
  return 'w_partly.png'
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
    x: 80,
    y: 146,
    w: SCREEN_SIZE - 160,
    h: 34,
    color: 0x6b7c68,
    text_size: 24,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'MON 08-26'
  })

  const aodHourDigits = createDigitRow(2, 146, 198, 34, 56, 38, 'seg_aod')
  createWidget(widget.IMG, {
    x: 224,
    y: 198,
    w: 12,
    h: 56,
    src: 'seg_aod_colon.png'
  })
  const aodMinDigits = createDigitRow(2, 240, 198, 34, 56, 38, 'seg_aod')

  const updateAod = () => {
    const hStr = padZero(time.getHours(), 2)
    const mStr = padZero(time.getMinutes(), 2)
    const monthStr = padZero(time.getMonth(), 2)
    const dayStr = padZero(time.getDate(), 2)
    const wdName = WEEKDAYS_FULL[getWeekdayIndex(time)]

    setDigitRow(aodHourDigits, hStr, 'seg_aod')
    setDigitRow(aodMinDigits, mStr, 'seg_aod')
    aodDateWidget.setProperty(prop.TEXT, `${wdName} ${monthStr}-${dayStr}`)
  }

  updateAod()
  time.onPerMinute(updateAod)
}

function buildNormalFace(time) {
  const battery = new Battery()
  const step = new Step()
  const heartRate = new HeartRate()
  const calorie = new Calorie()
  const distance = new Distance()
  let weather = null
  try {
    weather = new Weather()
  } catch (_) {
    weather = null
  }

  // Background
  createWidget(widget.IMG, {
    x: 0,
    y: 0,
    w: SCREEN_SIZE,
    h: SCREEN_SIZE,
    src: 'bg.png'
  })

  // =========================================================================
  // TOP ZONE: VITALS (HR Gauge + 3-digit 7-seg Heart Rate)
  // =========================================================================
  const hrGaugeWidgets = [0, 1, 2].map((i) =>
    createWidget(widget.FILL_RECT, {
      x: 158 + i * 20,
      y: 82,
      w: 16,
      h: 14,
      radius: 2,
      color: HR_COLOR_DIM[i]
    })
  )

  const hrDigits = createDigitRow(3, 228, 63, 20, 34, 23, 'seg_w')

  // =========================================================================
  // CENTER LCD ZONE
  // =========================================================================
  const weatherIconWidget = createWidget(widget.IMG, {
    x: 98,
    y: 160,
    w: 36,
    h: 32,
    src: 'w_partly.png'
  })

  const weekdayMainWidget = createWidget(widget.TEXT, {
    x: 144,
    y: 154,
    w: 118,
    h: 44,
    color: 0x141614,
    text_size: 36,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: 'MON'
  })

  const monthDigits = createDigitRow(2, 272, 161, 18, 30, 20, 'seg_med')
  createWidget(widget.IMG, {
    x: 312,
    y: 161,
    w: 10,
    h: 30,
    src: 'seg_med_dash.png'
  })
  const dayDigits = createDigitRow(2, 324, 161, 18, 30, 20, 'seg_med')

  const tempWidget = createWidget(widget.TEXT, {
    x: 91,
    y: 198,
    w: 64,
    h: 28,
    color: 0x141614,
    text_size: 23,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: '--°'
  })

  const ampmWidget = createWidget(widget.TEXT, {
    x: 91,
    y: 226,
    w: 56,
    h: 24,
    color: 0x141614,
    text_size: 19,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: '24H'
  })

  const batPctWidget = createWidget(widget.TEXT, {
    x: 91,
    y: 252,
    w: 66,
    h: 26,
    color: 0x141614,
    text_size: 20,
    align_h: align.LEFT,
    align_v: align.CENTER_V,
    text: '100%'
  })

  const weekdayStripWidgets = WEEKDAYS_SHORT.map((label, idx) =>
    createWidget(widget.TEXT, {
      x: 158 + idx * 30,
      y: 200,
      w: 30,
      h: 18,
      color: 0x8c8b76,
      text_size: 13,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: label
    })
  )

  const hourDigits = createDigitRow(2, 160, 222, 34, 56, 38, 'seg_big')
  createWidget(widget.IMG, {
    x: 235,
    y: 222,
    w: 12,
    h: 56,
    src: 'seg_big_colon.png'
  })
  const minDigits = createDigitRow(2, 250, 222, 34, 56, 38, 'seg_big')
  const secDigits = createDigitRow(2, 330, 222, 18, 30, 21, 'seg_med')

  const batSegments = []
  for (let i = 0; i < 10; i++) {
    batSegments.push(
      createWidget(widget.IMG, {
        x: 117 + i * 11,
        y: 288,
        w: 10,
        h: 18,
        src: 'bat_off.png'
      })
    )
  }

  const calDigits = createDigitRow(4, 294, 286, 14, 22, 17, 'seg_cal')

  // =========================================================================
  // BOTTOM ZONE: ACTIVITY (Distance + Goal Gauge + 5-digit Stepcount)
  // =========================================================================
  const distWidget = createWidget(widget.TEXT, {
    x: 106,
    y: 344,
    w: 116,
    h: 24,
    color: 0xeceff4,
    text_size: 18,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
    text: '0.00KM'
  })

  const goalBlocksBottom = []
  const goalBlocksTop = []
  for (let i = 0; i < 5; i++) {
    const gx = 118 + i * 19
    goalBlocksTop.push(
      createWidget(widget.FILL_RECT, {
        x: gx,
        y: 382,
        w: 15,
        h: 8,
        radius: 2,
        color: GOAL_COLORS_DIM[i]
      })
    )
    goalBlocksBottom.push(
      createWidget(widget.FILL_RECT, {
        x: gx,
        y: 393,
        w: 15,
        h: 8,
        radius: 2,
        color: GOAL_COLORS_DIM[i]
      })
    )
  }

  const stepDigits = createDigitRow(5, 230, 368, 20, 34, 23, 'seg_w')

  // =========================================================================
  // UPDATE FUNCTIONS
  // =========================================================================
  const updateTime = () => {
    const rawH = time.getHours()
    const m = time.getMinutes()
    const s = time.getSeconds()

    setDigitRow(hourDigits, padZero(rawH, 2), 'seg_big')
    setDigitRow(minDigits, padZero(m, 2), 'seg_big')
    setDigitRow(secDigits, padZero(s, 2), 'seg_med')
    ampmWidget.setProperty(prop.TEXT, '24H')

    setDigitRow(monthDigits, padZero(time.getMonth(), 2), 'seg_med')
    setDigitRow(dayDigits, padZero(time.getDate(), 2), 'seg_med')

    const wdIdx = getWeekdayIndex(time)
    weekdayMainWidget.setProperty(prop.TEXT, WEEKDAYS_FULL[wdIdx])
    for (let i = 0; i < 7; i++) {
      weekdayStripWidgets[i].setProperty(prop.COLOR, i === wdIdx ? 0x141614 : 0x8c8b76)
    }
  }

  const updateSecondsOnly = () => {
    setDigitRow(secDigits, padZero(time.getSeconds(), 2), 'seg_med')
  }

  const updateBattery = () => {
    const pct = Math.max(0, Math.min(100, battery.getCurrent() || 0))
    batPctWidget.setProperty(prop.TEXT, `${pct}%`)
    const litCount = Math.round(pct / 10)
    for (let i = 0; i < 10; i++) {
      batSegments[i].setProperty(prop.SRC, i < litCount ? 'bat_on.png' : 'bat_off.png')
    }
  }

  const updateHeartRate = () => {
    const hr = heartRate.getCurrent() || heartRate.getLast() || 0
    setDigitRow(hrDigits, padZero(hr, 3), 'seg_w', false)

    let zone = -1
    if (hr > 0 && hr < 65) zone = 0
    else if (hr >= 65 && hr < 120) zone = 1
    else if (hr >= 120) zone = 2

    for (let i = 0; i < 3; i++) {
      hrGaugeWidgets[i].setProperty(prop.COLOR, i === zone ? HR_COLOR_LIT[i] : HR_COLOR_DIM[i])
    }
  }

  const updateActivity = () => {
    const steps = step.getCurrent() || 0
    const target = step.getTarget() || 8000
    setDigitRow(stepDigits, padZero(steps, 5), 'seg_w', false)

    const ratio = Math.max(0, Math.min(1, steps / target))
    const level = Math.round(ratio * 10)
    for (let i = 0; i < 5; i++) {
      const bottomLit = level >= i * 2 + 1
      const topLit = level >= i * 2 + 2
      goalBlocksBottom[i].setProperty(
        prop.COLOR,
        bottomLit ? GOAL_COLORS_LIT[i] : GOAL_COLORS_DIM[i]
      )
      goalBlocksTop[i].setProperty(prop.COLOR, topLit ? GOAL_COLORS_LIT[i] : GOAL_COLORS_DIM[i])
    }

    const distMeters = distance.getCurrent() || 0
    distWidget.setProperty(prop.TEXT, `${(distMeters / 1000).toFixed(2)}KM`)

    const cals = calorie.getCurrent() || 0
    setDigitRow(calDigits, padZero(cals, 4), 'seg_cal', true)
  }

  const updateWeather = () => {
    if (!weather) return
    try {
      const forecast =
        typeof weather.getForecastWeather === 'function'
          ? weather.getForecastWeather()
          : typeof weather.getForecast === 'function'
          ? weather.getForecast()
          : null
      if (forecast && forecast.forecastData && forecast.forecastData.data && forecast.forecastData.data.length > 0) {
        const today = forecast.forecastData.data[0]
        const temp =
          forecast.current !== undefined && forecast.current !== null
            ? forecast.current
            : today.high !== undefined
            ? today.high
            : null
        if (temp !== null && temp !== undefined) {
          tempWidget.setProperty(prop.TEXT, `${Math.round(temp)}°`)
        }
        weatherIconWidget.setProperty(prop.SRC, mapWeatherIcon(today.index))
      }
    } catch (_) {
      // Keep fallback
    }
  }

  const updateAll = () => {
    updateTime()
    updateBattery()
    updateHeartRate()
    updateActivity()
    updateWeather()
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
    updateHeartRate()
    updateActivity()
  })

  try {
    heartRate.onCurrentChange(updateHeartRate)
  } catch (_) {}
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
