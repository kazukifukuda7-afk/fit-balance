import { useCallback, useEffect, useState } from 'react'
import { getJson } from '../api.ts'
import ActivityList, { type ActivityRecord } from '../components/ActivityList.tsx'
import BalanceCard from '../components/BalanceCard.tsx'
import Calendar from '../components/Calendar.tsx'
import GoalCard from '../components/GoalCard.tsx'
import LoadError from '../components/LoadError.tsx'
import MealList, { type MealRecord } from '../components/MealList.tsx'
import WorkoutList, { type WorkoutRecord } from '../components/WorkoutList.tsx'
import { dateTitle } from '../dateTitle.ts'
import type { Form } from '../form.ts'

type Day = {
  date: string
  name: string
  age: number
  heightCm: number
  weightKg: number
  bmrKcal: number
  burnKcal: number
  exerciseTotal: number
  intakeKcal: number
  balanceKcal: number | null
  target: { kcal: number; protein: number; fat: number; carbs: number }
  meals: MealRecord[]
  workouts: WorkoutRecord[]
  activities: ActivityRecord[]
}

type Props = {
  userId: number
  date: string
  onSelect: (date: string) => void
  onOpen: (form: Form) => void
}

const forms = [
  { type: 'meal', label: '食事' },
  { type: 'workout', label: '筋トレ' },
  { type: 'activity', label: '運動' },
] as const

function Home({ userId, date, onSelect, onOpen }: Props) {
  const [month, setMonth] = useState(date.slice(0, 7))
  const [markedDates, setMarkedDates] = useState<string[]>([])
  const [day, setDay] = useState<Day | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    // 日付を続けて変えたとき、前の日の返事が後から来ても使わない
    let latest = true
    Promise.all([
      getJson<string[]>(`/api/users/${userId}/calendar?month=${month}`),
      getJson<Omit<Day, 'date'>>(`/api/users/${userId}/days/${date}`),
    ])
      .then(([dates, data]) => {
        if (!latest) return
        setMarkedDates(dates)
        setDay({ ...data, date })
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

  if (failed) {
    return (
      <main className="page">
        <LoadError onRetry={load} />
      </main>
    )
  }
  if (!day) return <p className="page">読み込み中…</p>

  return (
    <main className="page">
      <h1>{day.name}</h1>
      <p className="note">
        {day.age}歳 / {day.heightCm}cm / {day.weightKg}kg
      </p>

      <GoalCard
        date={day.date}
        target={day.target}
        intakeKcal={day.intakeKcal}
        meals={day.meals}
      />

      <Calendar
        month={month}
        date={date}
        markedDates={markedDates}
        onMonth={setMonth}
        onSelect={onSelect}
      />

      <section className="card">
        <h2>{dateTitle(day.date)}の記録</h2>
        <div className="add">
          {forms.map(({ type, label }) => (
            <button
              key={type}
              className="primary"
              onClick={() => onOpen({ type })}
            >
              ＋ {label}
            </button>
          ))}
        </div>

        <h3>食事</h3>
        <MealList
          userId={userId}
          meals={day.meals}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'meal', record })}
        />
        <h3>筋トレ</h3>
        <WorkoutList
          userId={userId}
          workouts={day.workouts}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'workout', record })}
        />
        <h3>運動</h3>
        <ActivityList
          userId={userId}
          activities={day.activities}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'activity', record })}
        />
      </section>

      <BalanceCard
        date={day.date}
        intakeKcal={day.intakeKcal}
        bmrKcal={day.bmrKcal}
        exerciseTotal={day.exerciseTotal}
        burnKcal={day.burnKcal}
        balanceKcal={day.balanceKcal}
      />
    </main>
  )
}

export default Home
