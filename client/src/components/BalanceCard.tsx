import { today } from '../today.ts'

type Props = {
  date: string
  intakeKcal: number
  bmrKcal: number
  exerciseTotal: number
  burnKcal: number
  balanceKcal: number | null
}

const format = (value: number) => Math.round(value).toLocaleString()

// 食べた量と使った量を、同じものさしの棒で比べる
function BalanceCard(props: Props) {
  const { intakeKcal, exerciseTotal, burnKcal, balanceKcal } = props
  const daily = props.bmrKcal * 1.2
  const max = Math.max(intakeKcal, burnKcal)
  const width = (value: number) => ({ width: `${(value / max) * 100}%` })

  return (
    <section className="card">
      <h2>カロリー収支{props.date === today() && '（見込み）'}</h2>
      {balanceKcal === null ? (
        <p>食事を記録すると、収支が出ます。</p>
      ) : (
        <p className="big">
          {balanceKcal > 0 && '+'}
          {format(balanceKcal)} <small>kcal</small>
        </p>
      )}

      <p className="between">
        <span>食べた</span>
        <strong>{format(intakeKcal)}kcal</strong>
      </p>
      <div className="stack" aria-hidden="true">
        <div className="eaten" style={width(intakeKcal)} />
      </div>

      <p className="between">
        <span>使った</span>
        <strong>{format(burnKcal)}kcal</strong>
      </p>
      <div className="stack" aria-hidden="true">
        <div className="daily" style={width(daily)} />
        <div className="exercise" style={width(exerciseTotal)} />
      </div>
      <ul className="legend">
        <li>
          <i className="daily" />
          生活 {format(daily)}kcal
        </li>
        <li>
          <i className="exercise" />
          運動 {format(exerciseTotal)}kcal
        </li>
      </ul>
      <p className="note">数値は計算で出した推定値です。</p>
    </section>
  )
}

export default BalanceCard
