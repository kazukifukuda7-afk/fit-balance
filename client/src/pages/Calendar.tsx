import { useCallback, useEffect, useState } from 'react'
import { getJson } from '../api.ts'
import ActivityList, { type ActivityRecord } from '../components/ActivityList.tsx'
import LoadError from '../components/LoadError.tsx'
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

type Records = {
  workouts: WorkoutRecord[]
  activities: ActivityRecord[]
  meals: MealRecord[]
}

const weekdays = ['日', '月', '火', '水', '木', '金', '土']
const pad = (value: number) => String(value).padStart(2, '0')

// 「1月15日（金）」の形。今日なら「今日」を付ける
function dateTitle(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = weekdays[new Date(year, month - 1, day).getDay()]
  return `${date === today() ? '今日 ' : ''}${month}月${day}日（${weekday}）`
}

function Calendar({ userId, date, onSelect, onOpen }: Props) {
  const [month, setMonth] = useState(date.slice(0, 7))
  const [markedDates, setMarkedDates] = useState<string[]>([])
  const [records, setRecords] = useState<Records | null>(null)
  const [failed, setFailed] = useState(false)

  const [year, monthNumber] = month.split('-').map(Number)
  const firstWeekday = new Date(year, monthNumber - 1, 1).getDay()
  const lastDay = new Date(year, monthNumber, 0).getDate()
  const days = Array.from({ length: lastDay }, (_, i) => `${month}-${pad(i + 1)}`)

  const moveMonth = (amount: number) => {
    const next = new Date(year, monthNumber - 1 + amount, 1)
    setMonth(`${next.getFullYear()}-${pad(next.getMonth() + 1)}`)
  }

  const load = useCallback(() => {
    // 日付を続けて変えたとき、前の日の返事が後から来ても使わない
    let latest = true
    Promise.all([
      getJson<string[]>(`/api/users/${userId}/calendar?month=${month}`),
      getJson<Records>(`/api/users/${userId}/days/${date}`),
    ])
      .then(([dates, day]) => {
        if (!latest) return
        setMarkedDates(dates)
        setRecords(day)
        setFailed(false)
      })
      .catch(() => {
        if (latest) setFailed(true)
      })
    return () => {
      latest = false
    }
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
              className={`day${day === date ? ' on' : ''}${day === today() ? ' today' : ''}`}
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

      <h2 className="day-title">{dateTitle(date)}の記録</h2>

      {failed && <LoadError onRetry={load} />}
      {!failed && !records && <p>読み込み中…</p>}
      {!failed && records && (
        <>
          <section className="card">
            <h2>食事</h2>
            <MealList
              userId={userId}
              meals={records.meals}
              onChange={load}
              onEdit={(record) => onOpen({ type: 'meal', record })}
            />
            <button className="primary" onClick={() => onOpen({ type: 'meal' })}>
              ＋ 食事を記録
            </button>
          </section>

          <section className="card">
            <h2>筋トレ</h2>
            <WorkoutList
              userId={userId}
              workouts={records.workouts}
              onChange={load}
              onEdit={(record) => onOpen({ type: 'workout', record })}
            />
            <button className="primary" onClick={() => onOpen({ type: 'workout' })}>
              ＋ 筋トレを記録
            </button>
          </section>

          <section className="card">
            <h2>運動</h2>
            <ActivityList
              userId={userId}
              activities={records.activities}
              onChange={load}
              onEdit={(record) => onOpen({ type: 'activity', record })}
            />
            <button className="primary" onClick={() => onOpen({ type: 'activity' })}>
              ＋ 運動を記録
            </button>
          </section>
        </>
      )}
    </main>
  )
}

export default Calendar
