import { useState } from 'react'
import { api } from '../api.ts'

export type Goal = {
  kcalAdjust: number
  proteinPerKg: number
  fatRatio: number
  restSeconds: number
}

type Props = {
  userId: number
  goal: Goal
}

function GoalSettings({ userId, goal }: Props) {
  const [kcalAdjust, setKcalAdjust] = useState(String(goal.kcalAdjust))
  const [proteinPerKg, setProteinPerKg] = useState(String(goal.proteinPerKg))
  const [fatPercent, setFatPercent] = useState(
    String(Math.round(goal.fatRatio * 100)),
  )
  const [restSeconds, setRestSeconds] = useState(String(goal.restSeconds))
  const [message, setMessage] = useState('')

  const fields = [
    {
      label: '目標カロリーの増減（kcal）',
      help: '1日の消費に足す量。筋肉を増やすなら+300、減量ならマイナスにする',
      value: kcalAdjust,
      set: setKcalAdjust,
    },
    {
      label: 'たんぱく質（体重1kgあたりg）',
      help: '',
      value: proteinPerKg,
      set: setProteinPerKg,
    },
    {
      label: '脂質の割合（%）',
      help: '残りが炭水化物になる',
      value: fatPercent,
      set: setFatPercent,
    },
    {
      label: 'セットの間の休憩（秒）',
      help: '筋トレの消費カロリーの計算に使う',
      value: restSeconds,
      set: setRestSeconds,
    },
  ]

  const save = async () => {
    const res = await api(`/api/users/${userId}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kcalAdjust: Number(kcalAdjust),
        proteinPerKg: Number(proteinPerKg),
        fatRatio: Number(fatPercent) / 100,
        restSeconds: Number(restSeconds),
      }),
    }).catch(() => null)
    setMessage(
      res?.ok ? '保存しました。' : '保存できませんでした。値を確認してください。',
    )
  }

  return (
    <section className="card">
      {fields.map((field) => (
        <label key={field.label} className="field">
          {field.label}
          {field.help && <span className="help">{field.help}</span>}
          <input
            type="number"
            value={field.value}
            onChange={(e) => field.set(e.target.value)}
          />
        </label>
      ))}
      {message && <p role="status">{message}</p>}
      <button
        className="primary"
        disabled={fields.some((field) => field.value === '')}
        onClick={save}
      >
        目標を保存
      </button>
    </section>
  )
}

export default GoalSettings
