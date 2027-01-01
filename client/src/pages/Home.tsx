import { useCallback, useEffect, useState } from 'react'
import { getJson } from '../api.ts'
import LoadError from '../components/LoadError.tsx'
import type { MealRecord } from '../components/MealList.tsx'
import { today } from '../today.ts'

type Day = {
  name: string
  age: number
  heightCm: number
  weightKg: number
  bmrKcal: number
  burnKcal: number
  exerciseTotal: number
  meals: MealRecord[]
  intakeKcal: number
  balanceKcal: number | null
  target: { kcal: number; protein: number; fat: number; carbs: number }
}

type Props = {
  userId: number
  onRecord: () => void
}

const nutrients = [
  { key: 'protein', label: 'たんぱく質' },
  { key: 'fat', label: '脂質' },
  { key: 'carbs', label: '炭水化物' },
] as const

const format = (value: number) => Math.round(value).toLocaleString()

// 目標のうち、どれだけ食べたか
function Bar({ value, target }: { value: number; target: number }) {
  const percent = target > 0 ? Math.min(100, (value / target) * 100) : 100
  return (
    <div className="bar" aria-hidden="true">
      <div style={{ width: `${percent}%` }} />
    </div>
  )
}

function Home({ userId, onRecord }: Props) {
  const [day, setDay] = useState<Day | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    getJson<Day>(`/api/users/${userId}/days/${today()}`)
      .then((data) => {
        setDay(data)
        setFailed(false)
      })
      .catch(() => setFailed(true))
  }, [userId])

  useEffect(load, [load])

  if (failed) {
    return (
      <main className="page">
        <LoadError onRetry={load} />
      </main>
    )
  }
  if (!day) return <p className="page">読み込み中…</p>

  const left = Math.round(day.target.kcal) - Math.round(day.intakeKcal)
  const hasUnknown = day.meals.some((meal) =>
    nutrients.some(({ key }) => meal[key] === null),
  )

  return (
    <main className="page">
      <h1>{day.name}</h1>
      <p className="note">
        {day.age}歳 / {day.heightCm}cm / {day.weightKg}kg
      </p>

      <section className="card">
        <h2>今日の目標カロリー</h2>
        <p className="big">
          {format(day.target.kcal)} <small>kcal</small>
        </p>
        <Bar value={day.intakeKcal} target={day.target.kcal} />
        <p className="between">
          <span className="note">食べた {format(day.intakeKcal)}kcal</span>
          <strong>
            {left >= 0
              ? `あと${left.toLocaleString()}kcal`
              : `${(-left).toLocaleString()}kcal多い`}
          </strong>
        </p>

        <h2 className="sub-title">目標のPFCまで</h2>
        <dl className="pfc">
          {nutrients.map(({ key, label }) => {
            const target = Math.round(day.target[key])
            const eaten = Math.round(
              day.meals.reduce((sum, meal) => sum + (meal[key] ?? 0), 0),
            )
            const rest = target - eaten
            return (
              <div key={key}>
                <dt>{label}</dt>
                <dd>
                  {rest >= 0 ? (
                    <>
                      <small>あと</small>
                      {rest}g
                    </>
                  ) : (
                    <>
                      {-rest}g<small>多い</small>
                    </>
                  )}
                </dd>
                <Bar value={eaten} target={target} />
                <p className="note">
                  {eaten} / {target}g
                </p>
              </div>
            )
          })}
        </dl>
        {hasUnknown && (
          <p className="note">
            PFCが未入力の食事があります。実際は、もっと食べているかもしれません。
          </p>
        )}
      </section>

      <section className="card">
        <h2>今日のカロリー収支（見込み）</h2>
        {day.balanceKcal === null ? (
          <>
            <p>今日の食事が、まだ記録されていません。</p>
            <button className="primary" onClick={onRecord}>
              カレンダーで記録する
            </button>
          </>
        ) : (
          <>
            <p className="big">
              {day.balanceKcal > 0 && '+'}
              {format(day.balanceKcal)} <small>kcal</small>
            </p>
            <p className="note">
              食べた {format(day.intakeKcal)} − 使った {format(day.burnKcal)}
            </p>
          </>
        )}
      </section>

      <section className="card">
        <h2>1日の消費カロリー</h2>
        <p className="between">
          <span>生活で使う分（基礎代謝×1.2）</span>
          <span>{format(day.bmrKcal * 1.2)} kcal</span>
        </p>
        <p className="between">
          <span>運動で使った分</span>
          <span>{format(day.exerciseTotal)} kcal</span>
        </p>
        <p className="between">
          <strong>合計</strong>
          <strong>{format(day.burnKcal)} kcal</strong>
        </p>
        <p className="note">数値は計算で出した推定値です。</p>
      </section>
    </main>
  )
}

export default Home
