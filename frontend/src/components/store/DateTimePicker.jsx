import { useState, useRef, useEffect } from 'react'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}
function getFirstDayOfWeek(year, month) {
  const d = new Date(year, month, 1).getDay()
  return d === 0 ? 6 : d - 1
}

export default function DateTimePicker({ label, value, onChange, minDate, triggerRef }) {
  const [open, setOpen] = useState(false)
  const ref = useRef()

  const now = new Date()
  const parsed = value ? new Date(value) : null

  const [viewYear, setViewYear] = useState(parsed?.getFullYear() || now.getFullYear())
  const [viewMonth, setViewMonth] = useState(parsed?.getMonth() ?? now.getMonth())
  const [selectedDate, setSelectedDate] = useState(parsed ? new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()) : null)
  const [hour, setHour] = useState(parsed ? parsed.getHours() : now.getHours())
  const [minute, setMinute] = useState(parsed ? parsed.getMinutes() : 0)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const emitChange = (d, h, m) => {
    if (!d) return
    const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m)
    const y = dt.getFullYear()
    const mo = String(dt.getMonth() + 1).padStart(2, '0')
    const da = String(dt.getDate()).padStart(2, '0')
    const hh = String(dt.getHours()).padStart(2, '0')
    const mm = String(dt.getMinutes()).padStart(2, '0')
    onChange(`${y}-${mo}-${da}T${hh}:${mm}`)
  }

  const handleDateClick = (day) => {
    const d = new Date(viewYear, viewMonth, day)
    const min = minDate ? new Date(minDate) : null
    if (min) {
      min.setHours(0, 0, 0, 0)
      if (d < min) return
    }
    setSelectedDate(d)
    emitChange(d, hour, minute)
  }

  const handleHour = (h) => {
    setHour(h)
    emitChange(selectedDate, h, minute)
  }
  const handleMinute = (m) => {
    setMinute(m)
    emitChange(selectedDate, hour, m)
  }

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1) }
    else setViewMonth(viewMonth - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1) }
    else setViewMonth(viewMonth + 1)
  }

  const daysInMonth = getDaysInMonth(viewYear, viewMonth)
  const firstDay = getFirstDayOfWeek(viewYear, viewMonth)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const displayValue = parsed
    ? `${parsed.getDate()} ${MONTHS[parsed.getMonth()]} ${parsed.getFullYear()}, ${String(parsed.getHours()).padStart(2, '0')}:${String(parsed.getMinutes()).padStart(2, '0')}`
    : ''

  return (
    <div className="ks-dtp-wrap" ref={ref}>
      <label className="ks-dtp-label">{label}</label>
      <button ref={triggerRef} type="button" aria-expanded={open} aria-label={label + " " + (displayValue || "Select date and time")} className="ks-dtp-trigger" onClick={() => setOpen(!open)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span className={displayValue ? 'ks-dtp-value' : 'ks-dtp-placeholder'}>
          {displayValue || 'Select date & time'}
        </span>
        <svg className="ks-dtp-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </button>

      {open && (
        <div className="ks-dtp-dropdown">
          <div className="ks-dtp-main">
            <div className="ks-dtp-calendar">
              <div className="ks-dtp-cal-header">
                <button type="button" className="ks-dtp-nav-btn" onClick={prevMonth} aria-label="Previous month">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <span className="ks-dtp-month-label">{MONTHS[viewMonth]} {viewYear}</span>
                <button type="button" className="ks-dtp-nav-btn" onClick={nextMonth} aria-label="Next month">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>
              <div className="ks-dtp-weekdays">
                {DAYS.map(d => <span key={d}>{d}</span>)}
              </div>
              <div className="ks-dtp-days">
                {Array.from({ length: firstDay }).map((_, i) => <span key={`e-${i}`} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1
                  const thisDate = new Date(viewYear, viewMonth, day)
                  const isToday = thisDate.getTime() === today.getTime()
                  const isSelected = selectedDate && thisDate.getTime() === selectedDate.getTime()
                  const minD = minDate ? new Date(minDate) : null
                  if (minD) minD.setHours(0, 0, 0, 0)
                  const isPast = minD ? thisDate < minD : thisDate < today
                  return (
                    <button
                      type="button"
                      key={day}
                      className={`ks-dtp-day${isSelected ? ' selected' : ''}${isToday ? ' today' : ''}${isPast ? ' past' : ''}`}
                      onClick={() => !isPast && handleDateClick(day)}
                      disabled={isPast}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
              <div className="ks-dtp-cal-footer">
                <button type="button" className="ks-dtp-text-btn" onClick={() => { setSelectedDate(null); onChange(''); }}>Clear</button>
                <button type="button" className="ks-dtp-text-btn ks-dtp-text-btn-green" onClick={() => {
                  const t = new Date()
                  setViewYear(t.getFullYear()); setViewMonth(t.getMonth())
                  handleDateClick(t.getDate())
                }}>Today</button>
              </div>
            </div>

            <div className="ks-dtp-time">
              <span className="ks-dtp-time-title">Time</span>
              <div className="ks-dtp-time-display">
                <span className="ks-dtp-time-num">{String(hour).padStart(2, '0')}</span>
                <span className="ks-dtp-time-sep">:</span>
                <span className="ks-dtp-time-num">{String(minute).padStart(2, '0')}</span>
              </div>
              <div className="ks-dtp-time-cols">
                <div className="ks-dtp-time-col">
                  <span className="ks-dtp-time-col-label">Hour</span>
                  <div className="ks-dtp-time-scroll">
                    {Array.from({ length: 24 }).map((_, h) => (
                      <button
                        type="button"
                        key={h}
                        className={`ks-dtp-time-opt${h === hour ? ' active' : ''}`}
                        onClick={() => handleHour(h)}
                      >
                        {String(h).padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="ks-dtp-time-col">
                  <span className="ks-dtp-time-col-label">Min</span>
                  <div className="ks-dtp-time-scroll">
                    {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                      <button
                        type="button"
                        key={m}
                        className={`ks-dtp-time-opt${m === minute ? ' active' : ''}`}
                        onClick={() => handleMinute(m)}
                      >
                        {String(m).padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <button type="button" className="ks-dtp-confirm" onClick={() => setOpen(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
