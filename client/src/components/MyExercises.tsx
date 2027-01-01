import { useCallback, useEffect, useState } from 'react'
import { api, getJson } from '../api.ts'
import { bodyParts, type Exercise } from '../exercise.ts'

type Props = {
  userId: number
}

function MyExercises({ userId }: Props) {
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [editing, setEditing] = useState<Exercise | null>(null)
  const [name, setName] = useState('')
  const [bodyPart, setBodyPart] = useState('胸')
  const [mets, setMets] = useState('3.5')
  const [message, setMessage] = useState('')

  const url = `/api/users/${userId}/exercises`

  const load = useCallback(() => {
    getJson<Exercise[]>(url)
      .then((data) => setExercises(data.filter((e) => e.own && !e.archived)))
      .catch(() => setMessage('種目を読み込めませんでした。'))
  }, [url])

  useEffect(load, [load])

  const openForm = (exercise: Exercise | null) => {
    setEditing(exercise)
    setName(exercise?.name ?? '')
    setMets(String(exercise?.mets ?? 3.5))
  }

  const send = async (path: string, method: string, body: object) => {
    const res = await api(url + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }).catch(() => null)

    if (res?.ok) {
      setMessage('保存しました。')
      openForm(null)
      load()
    } else if (res?.status === 409) {
      setMessage('同じ名前の種目があります。')
    } else {
      setMessage('保存できませんでした。運動強度は1〜20で入力してください。')
    }
  }

  const save = () =>
    editing
      ? send(`/${editing.id}`, 'PATCH', { name, mets: Number(mets) })
      : send('', 'POST', { name, bodyPart, mets: Number(mets) })

  const hide = (exercise: Exercise) => {
    if (!window.confirm(`${exercise.name}を一覧から消しますか？過去の記録は残ります。`))
      return
    send(`/${exercise.id}`, 'PATCH', { archived: true })
  }

  return (
    <section className="card">
      <h2>追加した種目</h2>
      {exercises.length === 0 && <p className="note">まだありません。</p>}
      {exercises.map((exercise) => (
        <div key={exercise.id} className="record">
          <div>
            <strong>{exercise.name}</strong>
            <p className="note">
              {exercise.bodyPart} / 運動強度 {exercise.mets}
            </p>
          </div>
          <div className="actions">
            <button className="back" onClick={() => openForm(exercise)}>
              修正
            </button>
            <button className="back" onClick={() => hide(exercise)}>
              削除
            </button>
          </div>
        </div>
      ))}

      <label className="field">
        {editing ? `「${editing.name}」の新しい名前` : '追加する種目の名前'}
        <input
          value={name}
          maxLength={50}
          placeholder="例：ケーブルクロスオーバー"
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      {!editing && (
        <div className="chips">
          {bodyParts.map((part) => (
            <button
              key={part}
              className={part === bodyPart ? 'chip on' : 'chip'}
              aria-pressed={part === bodyPart}
              onClick={() => setBodyPart(part)}
            >
              {part}
            </button>
          ))}
        </div>
      )}
      <label className="field">
        運動強度（ふつうは3.5、スクワットなど全身を使う種目は5）
        <input
          type="number"
          inputMode="decimal"
          min="1"
          max="20"
          step="0.1"
          value={mets}
          onChange={(e) => setMets(e.target.value)}
        />
      </label>
      {message && <p role="status">{message}</p>}
      <button
        className="primary"
        disabled={name.trim() === '' || mets === ''}
        onClick={save}
      >
        {editing ? '種目を修正' : '種目を追加'}
      </button>
      {editing && (
        <button className="back" onClick={() => openForm(null)}>
          修正をやめる
        </button>
      )}
    </section>
  )
}

export default MyExercises
