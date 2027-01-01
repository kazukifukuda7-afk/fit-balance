import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.ts'
import ActivityList, { type ActivityRecord } from '../components/ActivityList.tsx'
import MealList, { type MealRecord } from '../components/MealList.tsx'
import WorkoutList, { type WorkoutRecord } from '../components/WorkoutList.tsx'
import type { Form } from '../form.ts'
import { today } from '../today.ts'

type Day = {
  name: string
  age: number
  heightCm: number
  weightKg: number
  bmrKcal: number
  burnKcal: number
  exerciseTotal: number
  workouts: WorkoutRecord[]
  activities: ActivityRecord[]
  meals: MealRecord[]
  intakeKcal: number
  balanceKcal: number | null
  target: { kcal: number; protein: number; fat: number; carbs: number }
}

type Props = {
  userId: number
  onLogout: () => void
  onOpen: (form: Form) => void
}

const format = (value: number) => Math.round(value).toLocaleString()

function Home({ userId, onLogout, onOpen }: Props) {
  const [day, setDay] = useState<Day | null>(null)

  const load = useCallback(() => {
    api(`/api/users/${userId}/days/${today()}`)
      .then((res) => res.json())
      .then((data) => setDay(data))
  }, [userId])

  useEffect(load, [load])

  if (!day) return <p className="page">読み込み中…</p>

  const left = Math.round(day.target.kcal - day.intakeKcal)

  return (
    <main className="page">
      <button className="back" onClick={onLogout}>
        ログアウト
      </button>
      <h1>{day.name}</h1>
      <p className="note">
        {day.age}歳 / {day.heightCm}cm / {day.weightKg}kg
      </p>

      <section className="card">
        <h2>今日のカロリー収支（見込み）</h2>
        {day.balanceKcal === null ? (
          <p>食事が未記録です。</p>
        ) : (
          <>
            <p className="big">
              {day.balanceKcal > 0 && '+'}
              {format(day.balanceKcal)} <small>kcal</small>
            </p>
            <p className="note">
              食べた {format(day.intakeKcal)} − 使った {format(day.burnKcal)}
            </p>
            <p>
              {left >= 0
                ? `目標まで、あと${left.toLocaleString()}kcal`
                : `目標より${(-left).toLocaleString()}kcal多い`}
            </p>
          </>
        )}
      </section>

      <section className="card">
        <h2>今日の目標カロリー</h2>
        <p className="big">
          {format(day.target.kcal)} <small>kcal</small>
        </p>
        <dl className="pfc">
          <div>
            <dt>たんぱく質</dt>
            <dd>{format(day.target.protein)}g</dd>
          </div>
          <div>
            <dt>脂質</dt>
            <dd>{format(day.target.fat)}g</dd>
          </div>
          <div>
            <dt>炭水化物</dt>
            <dd>{format(day.target.carbs)}g</dd>
          </div>
        </dl>
      </section>

      <section className="card">
        <h2>1日の消費カロリー</h2>
        <p>基礎代謝：{format(day.bmrKcal)} kcal</p>
        <p>運動：{format(day.exerciseTotal)} kcal</p>
        <p>1日の消費：{format(day.burnKcal)} kcal</p>
        <p className="note">数値は計算で出した推定値です。</p>
      </section>

      <section className="card">
        <h2>今日の食事</h2>
        <MealList
          userId={userId}
          meals={day.meals}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'meal', record })}
        />
        <button className="primary" onClick={() => onOpen({ type: 'meal' })}>
          ＋ 食事を記録
        </button>
      </section>

      <section className="card">
        <h2>今日の筋トレ</h2>
        <WorkoutList
          userId={userId}
          workouts={day.workouts}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'workout', record })}
        />
        <button className="primary" onClick={() => onOpen({ type: 'workout' })}>
          ＋ 筋トレを記録
        </button>
      </section>

      <section className="card">
        <h2>今日の運動</h2>
        <ActivityList
          userId={userId}
          activities={day.activities}
          onChange={load}
          onEdit={(record) => onOpen({ type: 'activity', record })}
        />
        <button className="primary" onClick={() => onOpen({ type: 'activity' })}>
          ＋ 運動を記録
        </button>
      </section>
    </main>
  )
}

export default Home
