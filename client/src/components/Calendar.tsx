import { today } from '../today.ts'
import { weekdays } from '../dateTitle.ts'

type Props = {
  month: string // 「2027-01」の形
  date: string
  markedDates: string[]
  onMonth: (month: string) => void
  onSelect: (date: string) => void
}

const pad = (value: number) => String(value).padStart(2, '0')

function Calendar({ month, date, markedDates, onMonth, onSelect }: Props) {
  const [year, monthNumber] = month.split('-').map(Number)
  const firstWeekday = new Date(year, monthNumber - 1, 1).getDay()
  const lastDay = new Date(year, monthNumber, 0).getDate()
  const days = Array.from({ length: lastDay }, (_, i) => `${month}-${pad(i + 1)}`)

  const moveMonth = (amount: number) => {
    const next = new Date(year, monthNumber - 1 + amount, 1)
    onMonth(`${next.getFullYear()}-${pad(next.getMonth() + 1)}`)
  }

  return (
    <section className="card">
      <div className="month">
        <button className="chip" aria-label="前の月" onClick={() => moveMonth(-1)}>
          ←
        </button>
        <h2>
          {year}年{monthNumber}月
        </h2>
        <button className="chip" aria-label="次の月" onClick={() => moveMonth(1)}>
          →
        </button>
      </div>

      <div className="calendar">
        {weekdays.map((weekday) => (
          <span key={weekday} className="note">
            {weekday}
          </span>
        ))}
        {days.map((day, i) => (
          <button
            key={day}
            className={`day${day === date ? ' on' : ''}${day === today() ? ' today' : ''}`}
            aria-pressed={day === date}
            style={i === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}
            disabled={day > today()}
            onClick={() => onSelect(day)}
          >
            {i + 1}
            <span className="mark">{markedDates.includes(day) ? '●' : ''}</span>
          </button>
        ))}
      </div>
      <p className="note">● は筋トレや運動をした日</p>
    </section>
  )
}

export default Calendar
