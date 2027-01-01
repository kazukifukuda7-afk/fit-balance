import { useState } from 'react'
import { api } from '../api.ts'

export type Body = {
  sex: 'male' | 'female'
  birthDate: string
  heightCm: number
}

type Props = {
  userId: number
  body: Body
}

const sexes = [
  { value: 'male', label: '男性' },
  { value: 'female', label: '女性' },
] as const

function BodyInfo({ userId, body }: Props) {
  const [sex, setSex] = useState(body.sex)
  const [birthDate, setBirthDate] = useState(body.birthDate)
  const [height, setHeight] = useState(String(body.heightCm))
  const [message, setMessage] = useState('')

  const save = async () => {
    const res = await api(`/api/users/${userId}/body`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sex, birthDate, heightCm: Number(height) }),
    }).catch(() => null)
    setMessage(
      res?.ok
        ? '保存しました。'
        : '保存できませんでした。身長は100〜250cm、年齢は18歳以上で入力してください。',
    )
  }

  return (
    <section className="card">
      <h2>体の情報</h2>
      <p className="note">
        架空の値を入れてください。変えると、過去の消費カロリーも計算し直します。
      </p>
      <div className="chips">
        {sexes.map((s) => (
          <button
            key={s.value}
            className={s.value === sex ? 'chip on' : 'chip'}
            aria-pressed={s.value === sex}
            onClick={() => setSex(s.value)}
          >
            {s.label}
          </button>
        ))}
      </div>
      <label className="field">
        生年月日
        <input
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
        />
      </label>
      <label className="field">
        身長（cm）
        <input
          type="number"
          inputMode="decimal"
          min="100"
          max="250"
          step="0.1"
          value={height}
          onChange={(e) => setHeight(e.target.value)}
        />
      </label>
      {message && <p role="status">{message}</p>}
      <button
        className="primary"
        disabled={birthDate === '' || height === ''}
        onClick={save}
      >
        体の情報を保存
      </button>
    </section>
  )
}

export default BodyInfo
