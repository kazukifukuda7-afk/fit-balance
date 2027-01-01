import { useEffect, useState } from 'react'


type Exercise = { id: number; name: string; bodyPart: string }
type WorkoutSet = { weightKg: number; reps: number }

type Props = {
  userId: number
  date: string
  onDone: () => void
}

const bodyParts = ['胸', '背中', '脚', '肩', '腕', '腹']

function Workout({ userId, date, onDone }: Props) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [bodyPart, setBodyPart] = useState('胸')
  const [exerciseId, setExerciseId] = useState<number | null>(null)
  const [sets, setSets] = useState<WorkoutSet[]>([{ weightKg: 20, reps: 10 }])
  const [memo, setMemo] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
    const [kcal, setKcal] = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/exercises')
      .then((res) => res.json())
      .then((data) => setExercises(data))
  }, [])

    // 種目やセットが変わるたびに、サーバーで計算し直す
  useEffect(() => {
    if (exerciseId === null) return
    let latest = true
    fetch(`/api/users/${userId}/workouts/preview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exerciseId, date, sets}),
    })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .then((data) => {
        if (latest) setKcal(data ? data.kcal : null)
      })
    return () => {
      latest = false
    }
  }, [userId, date, exerciseId, sets])

  const changeSet = (index: number, change: Partial<WorkoutSet>) => {
    setSets(sets.map((set, i) => (i === index ? { ...set, ...change } : set)))
  }

  const save = async () => {
    setSaving(true)
    setError('')
    const res = await fetch(`/api/users/${userId}/workouts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ exerciseId, date, sets, memo }),
    }).catch(() => null)
    setSaving(false)

    if (res?.ok) {
      onDone()
    } else {
      setError('保存できませんでした。重量と回数を確認してください。')
    }
  }

  return (
    <main className="page">
      <button className="back" onClick={onDone}>
        ← 戻る
      </button>
      <h1>筋トレを記録</h1>
            <p className="note">{date}</p>

      <section className="card">
        <h2>1. 種目を選ぶ</h2>
        <div className="chips">
          {bodyParts.map((part) => (
            <button
              key={part}
              className={part === bodyPart ? 'chip on' : 'chip'}
              onClick={() => setBodyPart(part)}
            >
              {part}
            </button>
          ))}
        </div>
        <div className="chips">
          {exercises
            .filter((exercise) => exercise.bodyPart === bodyPart)
            .map((exercise) => (
              <button
                key={exercise.id}
                className={exercise.id === exerciseId ? 'chip on' : 'chip'}
                onClick={() => setExerciseId(exercise.id)}
              >
                {exercise.name}
              </button>
            ))}
        </div>
      </section>

      <section className="card">
        <h2>2. 重量と回数（{sets.length}セット）</h2>
        {sets.map((set, i) => (
          <div key={i} className="set">
            <span>{i + 1}</span>
            <label>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                max="500"
                step="0.5"
                value={set.weightKg}
                onChange={(e) => changeSet(i, { weightKg: e.target.valueAsNumber })}
              />
              kg
            </label>
            <label>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                max="999"
                value={set.reps}
                onChange={(e) => changeSet(i, { reps: e.target.valueAsNumber })}
              />
              回
            </label>
          </div>
        ))}
        <div className="chips">
          <button
            className="chip"
            disabled={sets.length >= 50}
            onClick={() => setSets([...sets, sets[sets.length - 1]])}
          >
            ＋ セットを追加
          </button>
          <button
            className="chip"
            disabled={sets.length === 1}
            onClick={() => setSets(sets.slice(0, -1))}
          >
            − 最後のセットを消す
          </button>
        </div>
      </section>

            <section className="card">
        <h2>3. 消費カロリー（推定）</h2>
        <p className="big">
          {kcal === null ? '—' : Math.round(kcal)} <small>kcal</small>
        </p>
        <p className="note">種目、回数、セット数、体重から計算しています。</p>
      </section>
      
      <section className="card">
        <label className="field">
          メモ（なくてもよい）
          <input
            value={memo}
            maxLength={200}
            placeholder="例：次は重量を上げる"
            onChange={(e) => setMemo(e.target.value)}
          />
        </label>
      </section>

      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={!exerciseId || saving} onClick={save}>
        {saving ? '保存中…' : '保存する'}
      </button>
    </main>
  )
}

export default Workout