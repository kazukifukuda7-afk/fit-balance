import { useEffect, useState } from 'react'

type Props = {
  userId: number
  date: string
  onDone: () => void
}

function Activity({ userId, date, onDone }: Props) {
  const [kinds, setKinds] = useState<{ name: string }[]>([])
  const [kind, setKind] = useState('')
  const [minutes, setMinutes] = useState('30')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/activity-kinds')
      .then((res) => res.json())
      .then((data) => setKinds(data))
  }, [])

  const save = async () => {
    setSaving(true)
    setError('')
    const res = await fetch(`/api/users/${userId}/activities`, {
      method: 'POST',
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
      <h1>運動を記録</h1>
      <p className="note">{date}</p>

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