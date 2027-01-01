import { useCallback, useEffect, useState } from 'react'
import { api } from '../api.ts'
import BodyInfo, { type Body } from '../components/BodyInfo.tsx'
import MyExercises from '../components/MyExercises.tsx'
import { today } from '../today.ts'

type BodyLog = { date: string; weightKg: number }

type Props = {
  userId: number
}

function Settings({ userId }: Props) {
  const [isSample, setIsSample] = useState(false)
  const [body, setBody] = useState<Body | null>(null)
  const [bodyLogs, setBodyLogs] = useState<BodyLog[]>([])
  const [date, setDate] = useState(today())
  const [weight, setWeight] = useState('')
  const [kcalAdjust, setKcalAdjust] = useState('')
  const [proteinPerKg, setProteinPerKg] = useState('')
  const [fatPercent, setFatPercent] = useState('')
  const [restSeconds, setRestSeconds] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(() => {
    api(`/api/users/${userId}/profile`)
      .then((res) => res.json())
      .then((data) => {
        setIsSample(data.isSample)
        setBody(data.body)
        setBodyLogs(data.bodyLogs)
        setKcalAdjust(String(data.settings.kcalAdjust))
        setProteinPerKg(String(data.settings.proteinPerKg))
        setFatPercent(String(Math.round(data.settings.fatRatio * 100)))
        setRestSeconds(String(data.settings.restSeconds))
      })
  }, [userId])

  useEffect(load, [load])

  const send = async (url: string, method: string, data?: object) => {
    const res = await api(`/api/users/${userId}${url}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: data && JSON.stringify(data),
    }).catch(() => null)
    setMessage(res?.ok ? '保存しました。' : '保存できませんでした。値を確認してください。')
    return res?.ok ?? false
  }

  const saveWeight = async () => {
    if (await send(`/body-logs/${date}`, 'PUT', { weightKg: Number(weight) })) {
      setWeight('')
      load()
    }
  }

  const removeWeight = async (log: BodyLog) => {
    if (!window.confirm(`${log.date}の体重を消しますか？`)) return
    if (await send(`/body-logs/${log.date}`, 'DELETE')) load()
  }

  const saveSettings = () =>
    send('/profile', 'PUT', {
      kcalAdjust: Number(kcalAdjust),
      proteinPerKg: Number(proteinPerKg),
      fatRatio: Number(fatPercent) / 100,
      restSeconds: Number(restSeconds),
    })

  const reset = async () => {
    if (!window.confirm('自分の記録を、最初の状態に戻しますか？')) return
    const res = await api(`/api/users/${userId}/reset`, {
      method: 'POST',
    }).catch(() => null)
    if (res?.ok) {
      window.location.reload()
    } else {
      window.alert('戻せませんでした。もう一度試してください。')
    }
  }

  const goalFields = [
    { label: '目標カロリーの増減（kcal）', value: kcalAdjust, set: setKcalAdjust },
    { label: 'たんぱく質（体重1kgあたりg）', value: proteinPerKg, set: setProteinPerKg },
    { label: '脂質の割合（%）', value: fatPercent, set: setFatPercent },
    { label: 'セットの間の休憩（秒）', value: restSeconds, set: setRestSeconds },
  ]

  return (
    <main className="page">
      <h1>設定</h1>
      {message && <p role="status">{message}</p>}

      <section className="card">
        <h2>体重を記録</h2>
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
        <button
          className="primary"
          disabled={date === '' || weight === ''}
          onClick={saveWeight}
        >
          体重を保存
        </button>
        {bodyLogs.map((log) => (
          <div key={log.date} className="record">
            <span>
              {log.date}：<strong>{log.weightKg}kg</strong>
            </span>
            <button className="back" onClick={() => removeWeight(log)}>
              削除
            </button>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>目標</h2>
        {goalFields.map((field) => (
          <label key={field.label} className="field">
            {field.label}
            <input
              type="number"
              value={field.value}
              onChange={(e) => field.set(e.target.value)}
            />
          </label>
        ))}
        <button
          className="primary"
          disabled={goalFields.some((field) => field.value === '')}
          onClick={saveSettings}
        >
          目標を保存
        </button>
      </section>

      {body && <BodyInfo userId={userId} body={body} />}
      <MyExercises userId={userId} />

      {isSample && (
        <section className="card">
          <h2>サンプルのデータ</h2>
          <p className="note">
            この人の記録を、最初の30日分に戻します。後から入れた記録は消えます。
          </p>
          <button className="primary" onClick={reset}>
            最初の状態に戻す
          </button>
        </section>
      )}
    </main>
  )
}

export default Settings
