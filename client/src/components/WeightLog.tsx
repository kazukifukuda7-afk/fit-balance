import { useState } from 'react'
import { api, remove } from '../api.ts'
import { today } from '../today.ts'

export type BodyLog = { date: string; weightKg: number }

type Props = {
  userId: number
  bodyLogs: BodyLog[]
  onChange: () => void
}

function WeightLog({ userId, bodyLogs, onChange }: Props) {
  const [date, setDate] = useState(today())
  const [weight, setWeight] = useState('')
  const [message, setMessage] = useState('')

  const url = `/api/users/${userId}/body-logs`

  const save = async () => {
    const res = await api(`${url}/${date}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ weightKg: Number(weight) }),
    }).catch(() => null)
    if (res?.ok) {
      setMessage('保存しました。')
      setWeight('')
      onChange()
    } else {
      setMessage('保存できませんでした。体重は20〜300kgで入力してください。')
    }
  }

  const removeLog = async (log: BodyLog) => {
    if (!window.confirm(`${log.date}の体重を消しますか？`)) return
    if (await remove(`${url}/${log.date}`)) onChange()
  }

  return (
    <>
      <section className="card">
        <label className="field">
          日付
          <input
            type="date"
            max={today()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label className="field">
          体重（kg）
          <input
            type="number"
            inputMode="decimal"
            min="20"
            max="300"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </label>
        {message && <p role="status">{message}</p>}
        <button
          className="primary"
          disabled={date === '' || weight === ''}
          onClick={save}
        >
          体重を保存
        </button>
      </section>

      <section className="card">
        <h2>これまでの体重</h2>
        {bodyLogs.length === 0 && <p className="note">まだ記録がありません。</p>}
        {bodyLogs.map((log) => (
          <div key={log.date} className="record">
            <span>
              {log.date}：<strong>{log.weightKg}kg</strong>
            </span>
            <button className="back" onClick={() => removeLog(log)}>
              削除
            </button>
          </div>
        ))}
      </section>
    </>
  )
}

export default WeightLog
