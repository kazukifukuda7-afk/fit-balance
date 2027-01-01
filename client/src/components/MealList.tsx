import { api } from '../api.ts'

export type MealRecord = {
  id: number
  name: string
  kcal: number
  protein: number | null
  fat: number | null
  carbs: number | null
}

type Props = {
  userId: number
  meals: MealRecord[]
  onChange: () => void
  onEdit: (meal: MealRecord) => void
}

const gram = (value: number | null) => (value === null ? '未入力' : `${value}g`)

function MealList({ userId, meals, onChange, onEdit }: Props) {
  const remove = async (meal: MealRecord) => {
    if (!window.confirm(`${meal.name}の記録を消しますか？`)) return
    await api(`/api/users/${userId}/meals/${meal.id}`, { method: 'DELETE' })
    onChange()
  }

  if (meals.length === 0) {
    return <p className="note">まだ記録がありません。</p>
  }

  return meals.map((meal) => (
    <div key={meal.id} className="record">
      <div>
        <strong>{meal.name}</strong>
        <p>{meal.kcal.toLocaleString()} kcal</p>
        <p className="note">
          P {gram(meal.protein)} / F {gram(meal.fat)} / C {gram(meal.carbs)}
        </p>
      </div>
      <div className="actions">
        <button className="back" onClick={() => onEdit(meal)}>
          修正
        </button>
        <button className="back" onClick={() => remove(meal)}>
          削除
        </button>
      </div>
    </div>
  ))
}

export default MealList
