import { createWidget, widget, align, prop, show_level } from '@zos/ui'
import { Time, Battery, Step, HeartRate } from '@zos/sensor'

const SCREEN_SIZE = 466

function pad2(n) {
  return n < 10 ? `0${n}` : `${n}`
}

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

WatchFace({
  build() {
    const time = new Time()
    const battery = new Battery()
    const step = new Step()
    const heartRate = new HeartRate()

    // Pure black background (optimal for AMOLED power efficiency)
    createWidget(widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: SCREEN_SIZE,
      h: SCREEN_SIZE,
      color: 0x000000,
      show_level: show_level.ONLY_NORMAL | show_level.ONLY_AOD
    })

    // Subtle accent ring (normal mode only)
    createWidget(widget.ARC, {
      x: 10,
      y: 10,
      w: SCREEN_SIZE - 20,
      h: SCREEN_SIZE - 20,
      start_angle: 0,
      end_angle: 360,
      line_width: 4,
      color: 0x1e293b,
      show_level: show_level.ONLY_NORMAL
    })

    // Date label
    const dateWidget = createWidget(widget.TEXT, {
      x: 40,
      y: 96,
      w: SCREEN_SIZE - 80,
      h: 40,
      color: 0x94a3b8,
      text_size: 28,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: '',
      show_level: show_level.ONLY_NORMAL
    })

    // Primary digital time (shown in both Normal and AOD)
    const timeWidget = createWidget(widget.TEXT, {
      x: 20,
      y: 162,
      w: SCREEN_SIZE - 40,
      h: 116,
      color: 0xffffff,
      text_size: 96,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: '',
      show_level: show_level.ONLY_NORMAL | show_level.ONLY_AOD
    })

    // Stats row (Steps | HR | Battery) - normal mode only
    const statsWidget = createWidget(widget.TEXT, {
      x: 32,
      y: 312,
      w: SCREEN_SIZE - 64,
      h: 44,
      color: 0x38bdf8,
      text_size: 26,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
      text: '',
      show_level: show_level.ONLY_NORMAL
    })

    const updateTime = () => {
      const h = pad2(time.getHours())
      const m = pad2(time.getMinutes())
      timeWidget.setProperty(prop.TEXT, `${h}:${m}`)

      const dayIdx = time.getDay() % 7
      const monthIdx = Math.max(0, Math.min(11, time.getMonth() - 1))
      dateWidget.setProperty(prop.TEXT, `${WEEKDAYS[dayIdx]} ${MONTHS[monthIdx]} ${time.getDate()}`)
    }

    const updateStats = () => {
      const steps = step.getCurrent() || 0
      const hr = heartRate.getCurrent() || '--'
      const bat = battery.getCurrent()
      statsWidget.setProperty(prop.TEXT, `STP ${steps}  •  HR ${hr}  •  ${bat}%`)
    }

    updateTime()
    updateStats()

    time.onPerMinute(() => {
      updateTime()
      updateStats()
    })

    createWidget(widget.WIDGET_DELEGATE, {
      resume_call: () => {
        updateTime()
        updateStats()
      }
    })
  }
})
