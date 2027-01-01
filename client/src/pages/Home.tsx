import { useCallback, useEffect, useState } from 'react'
import WorkoutList, { type WorkoutRecord } from '../components/WorkoutList.tsx'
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
  target: { kcal: number; protein: number; fat: number; carbs: number }
}

type Props = {
  userId: number
  onBack: () => void
  onAddWorkout: () => void
}

const format = (value: number) => Math.round(value).toLocaleString()

function Home({ userId, onBack, onAddWorkout }: Props) {
  const [day, setDay] = useState<Day | null>(null)

  const load = useCallback(() => {
    fetch(`/api/users/${userId}/days/${today()}`)
      .then((res) => res.json())
      .then((data) => setDay(data))
  }, [userId])

  useEffect(load, [load])

  if (!day) return <p className="page">読み込み中…</p>

  return (
    <main className="page">
      <button className="back" onClick={onBack}>
        ← 人物を選び直す
      </button>
      <h1>{day.name}</h1>
      <p className="note">
        {day.age}歳 / {day.heightCm}cm / {day.weightKg}kg
      </p>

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
        <h2>今日の筋トレ</h2>
                <WorkoutList userId={userId} workouts={day.workouts} onChange={load} />
        <button className="primary" onClick={onAddWorkout}>
          ＋ 筋トレを記録
        </button>
      </section>
    </main>
  )
}

export default Home