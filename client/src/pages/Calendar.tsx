import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.ts'
import ActivityList, { type ActivityRecord } from '../components/ActivityList.tsx'
import MealList, { type MealRecord } from '../components/MealList.tsx'
import WorkoutList, { type WorkoutRecord } from '../components/WorkoutList.tsx'
import type { Form } from '../form.ts'
import { today } from '../today.ts'

type Props = {
  userId: number
  date: string
  onSelect: (date: string) => void
  onOpen: (form: Form) => void
}

const weekdays = ['日', '月', '火', '水', '木', '金', '土']
const pad = (value: number) => String(value).padStart(2, '0')

function Calendar({ userId, date, onSelect, onOpen }: Props) {
  const [month, setMonth] = useState(date.slice(0, 7))
  const [markedDates, setMarkedDates] = useState<string[]>([])
  const [workouts, setWorkouts] = useState<WorkoutRecord[]>([])
  const [activities, setActivities] = useState<ActivityRecord[]>([])
  const [meals, setMeals] = useState<MealRecord[]>([])

  const [year, monthNumber] = month.split('-').map(Number)
  const firstWeekday = new Date(year, monthNumber - 1, 1).getDay()
  const lastDay = new Date(year, monthNumber, 0).getDate()
  const days = Array.from({ length: lastDay }, (_, i) => `${month}-${pad(i + 1)}`)

  const moveMonth = (amount: number) => {
    const next = new Date(year, monthNumber - 1 + amount, 1)
    setMonth(`${next.getFullYear()}-${pad(next.getMonth() + 1)}`)
  }

  const load = useCallback(() => {
    api(`/api/users/${userId}/calendar?month=${month}`)
      .then((res) => res.json())
      .then((data) => setMarkedDates(data))
    api(`/api/users/${userId}/days/${date}`)
      .then((res) => res.json())
      .then((data) => {
        setWorkouts(data.workouts)
        setActivities(data.activities)
        setMeals(data.meals)
      })
  }, [userId, month, date])

  useEffect(load, [load])

  return (
    <main className="page">
      <h1>カレンダー</h1>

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
              className={day === date ? 'day on' : 'day'}
              style={i === 0 ? { gridColumnStart: firstWeekday + 1 } : undefined}
              disabled={day > today()}
              onClick={() => onSelect(day)}
            >
              {i + 1}
              <span className="mark">{markedDates.includes(day) ? '●' : ''}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>{date} の筋トレ</h2>
        <WorkoutList
          userId={userId}
          workouts={workouts}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'workout', record })}
        />
        <button className="primary" onClick={() => onOpen({ type: 'workout' })}>
          ＋ この日の筋トレを記録
        </button>
      </section>

      <section className="card">
        <h2>{date} の運動</h2>
        <ActivityList
          userId={userId}
          activities={activities}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'activity', record })}
        />
        <button className="primary" onClick={() => onOpen({ type: 'activity' })}>
          ＋ この日の運動を記録
        </button>
      </section>

      <section className="card">
        <h2>{date} の食事</h2>
        <MealList
          userId={userId}
          meals={meals}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'meal', record })}
        />
        <button className="primary" onClick={() => onOpen({ type: 'meal' })}>
          ＋ この日の食事を記録
        </button>
      </section>
    </main>
  )
}

export default Calendar
