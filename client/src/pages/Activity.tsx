import { useEffect, useState } from 'react'
import { api, getJson } from '../api.ts'
import type { ActivityRecord } from '../components/ActivityList.tsx'

type Props = {
  userId: number
  date: string
  onDone: () => void
  record?: ActivityRecord
}

function Activity({ userId, date, onDone, record }: Props) {
  const [kinds, setKinds] = useState<{ name: string }[]>([])
  const [kind, setKind] = useState(record?.kind ?? '')
  const [minutes, setMinutes] = useState(String(record?.minutes ?? 30))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getJson<{ name: string }[]>('/api/activity-kinds')
      .then(setKinds)
      .catch(() => setError('運動を読み込めませんでした。戻って、開き直してください。'))
  }, [])

  const save = async () => {
    setSaving(true)
    setError('')
    const url = `/api/users/${userId}/activities`
    const res = await api(record ? `${url}/${record.id}` : url, {
      method: record ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, kind, minutes: Number(minutes) }),
    }).catch(() => null)
    setSaving(false)

    if (res?.ok) {
      onDone()
    } else {
      setError('保存できませんでした。時間は1〜1440分の整数で入力してください。')
    }
  }

  return (
    <main className="page">
      <button className="back" onClick={onDone}>
        ← 戻る
      </button>
      <h1>運動を{record ? '修正' : '記録'}</h1>
      <p className="note">{date}</p>
      <p className="note">運動の強さの出典：2024 Adult Compendium of Physical Activities</p>

      <section className="card">
        <h2>1. 運動を選ぶ</h2>
        <div className="chips">
          {kinds.map((k) => (
            <button
              key={k.name}
              className={k.name === kind ? 'chip on' : 'chip'}
              onClick={() => setKind(k.name)}
            >
              {k.name}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>2. 時間</h2>
        <label className="field">
          分
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max="1440"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
          />
        </label>
      </section>

      {error && <p role="alert">{error}</p>}
      <button
        className="primary"
        disabled={kind === '' || minutes === '' || saving}
        onClick={save}
      >
        {saving ? '保存中…' : '保存する'}
      </button>
    </main>
  )
}

export default Activity
