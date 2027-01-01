import { useState } from 'react'
import { api } from '../api.ts'
import type { MealRecord } from '../components/MealList.tsx'

type Props = {
  userId: number
  date: string
  onDone: () => void
  record?: MealRecord
}

// 空欄は0ではなく「未入力（null）」にする
const toNumber = (text: string) => (text === '' ? null : Number(text))
const toText = (value?: number | null) => String(value ?? '')

function Meal({ userId, date, onDone, record }: Props) {
  const [name, setName] = useState(record?.name ?? '')
  const [kcal, setKcal] = useState(toText(record?.kcal))
  const [protein, setProtein] = useState(toText(record?.protein))
  const [fat, setFat] = useState(toText(record?.fat))
  const [carbs, setCarbs] = useState(toText(record?.carbs))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // PFCから計算したカロリーと、入力したカロリーを比べる
  const allFilled = [kcal, protein, fat, carbs].every((text) => text !== '')
  const pfcKcal = Number(protein) * 4 + Number(fat) * 9 + Number(carbs) * 4
  const mismatch =
    allFilled && Math.abs(pfcKcal - Number(kcal)) > Number(kcal) * 0.2

  const save = async () => {
    setSaving(true)
    setError('')
    const url = `/api/users/${userId}/meals`
    const res = await api(record ? `${url}/${record.id}` : url, {
      method: record ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        date,
        name,
        kcal: toNumber(kcal),
        protein: toNumber(protein),
        fat: toNumber(fat),
        carbs: toNumber(carbs),
      }),
    }).catch(() => null)
    setSaving(false)

    if (res?.ok) {
      onDone()
    } else {
      setError('保存できませんでした。料理名とカロリー（整数）を確認してください。')
    }
  }

  const pfcFields = [
    { label: 'たんぱく質 P', value: protein, set: setProtein },
    { label: '脂質 F', value: fat, set: setFat },
    { label: '炭水化物 C', value: carbs, set: setCarbs },
  ]

  return (
    <main className="page">
      <button className="back" onClick={onDone}>
        ← 戻る
      </button>
      <h1>食事を{record ? '修正' : '記録'}</h1>
      <p className="note">{date}</p>

      <section className="card">
        <label className="field">
          料理名
          <input
            value={name}
            maxLength={50}
            placeholder="例：鶏むね肉とご飯"
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <p className="note">個人情報は入力しないでください。</p>
        <label className="field">
          カロリー（kcal）
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max="10000"
            value={kcal}
            onChange={(e) => setKcal(e.target.value)}
          />
        </label>
      </section>

      <section className="card">
        <h2>PFC（分かるときだけ）</h2>
        <div className="pfc">
          {pfcFields.map((field) => (
            <label key={field.label} className="field">
              {field.label}
              <input
                type="number"
                inputMode="decimal"
                min="0"
                max="1000"
                step="0.1"
                value={field.value}
                onChange={(e) => field.set(e.target.value)}
              />
            </label>
          ))}
        </div>
        {mismatch && (
          <p role="status">
            PFCから計算すると約{Math.round(pfcKcal)}kcalです。入力した値を確認してください（このまま保存もできます）。
          </p>
        )}
      </section>

      {error && <p role="alert">{error}</p>}
      <button
        className="primary"
        disabled={name.trim() === '' || kcal === '' || saving}
        onClick={save}
      >
        {saving ? '保存中…' : '保存する'}
      </button>
    </main>
  )
}

export default Meal
