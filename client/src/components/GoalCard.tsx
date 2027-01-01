import { dateTitle } from '../dateTitle.ts'
import { today } from '../today.ts'
import type { MealRecord } from './MealList.tsx'

type Props = {
  date: string
  target: { kcal: number; protein: number; fat: number; carbs: number }
  intakeKcal: number
  meals: MealRecord[]
}

const nutrients = [
  { key: 'protein', label: 'たんぱく質' },
  { key: 'fat', label: '脂質' },
  { key: 'carbs', label: '炭水化物' },
] as const

const RADIUS = 32
const LENGTH = 2 * Math.PI * RADIUS

const toPercent = (value: number, target: number) =>
  target > 0 ? Math.round((value / target) * 100) : 100

// 目標のうち、どれだけ食べたかを輪で示す
function Ring({ percent }: { percent: number }) {
  return (
    <svg className="ring" viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r={RADIUS} />
      {percent > 0 && (
        <circle
          className="ring-value"
          cx="40"
          cy="40"
          r={RADIUS}
          strokeDasharray={`${(Math.min(percent, 100) / 100) * LENGTH} ${LENGTH}`}
          transform="rotate(-90 40 40)"
        />
      )}
      <text x="40" y="46">
        {percent}%
      </text>
    </svg>
  )
}

// 選んだ日の目標と、どこまで届いたか
function GoalCard({ date, target, intakeKcal, meals }: Props) {
  const isToday = date === today()

  const restText = (rest: number, unit: string) => {
    if (rest < 0) return `${(-rest).toLocaleString()}${unit}多い`
    if (isToday) return `あと${rest.toLocaleString()}${unit}`
    if (meals.length === 0) return '記録なし'
    return rest === 0 ? '達成' : `${rest.toLocaleString()}${unit}不足`
  }

  const targetKcal = Math.round(target.kcal)
  const eatenKcal = Math.round(intakeKcal)
  const percent = toPercent(eatenKcal, targetKcal)
  const hasUnknown = meals.some((meal) =>
    nutrients.some(({ key }) => meal[key] === null),
  )

  return (
    <section className="card">
      <h2>{dateTitle(date)}の目標カロリー</h2>
      <p className="big">
        {targetKcal.toLocaleString()} <small>kcal</small>
      </p>
      <div className="bar" aria-hidden="true">
        <div style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
      <p className="between">
        <span className="note">
          食べた {eatenKcal.toLocaleString()}kcal（{percent}%）
        </span>
        <strong>{restText(targetKcal - eatenKcal, 'kcal')}</strong>
      </p>

      <dl className="pfc">
        {nutrients.map(({ key, label }) => {
          const goal = Math.round(target[key])
          const eaten = Math.round(
            meals.reduce((sum, meal) => sum + (meal[key] ?? 0), 0),
          )
          return (
            <div key={key}>
              <dt>{label}</dt>
              <dd>
                <Ring percent={toPercent(eaten, goal)} />
                <strong>{restText(goal - eaten, 'g')}</strong>
                <span className="note">
                  {eaten} / {goal}g
                </span>
              </dd>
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
  )
}

export default GoalCard
