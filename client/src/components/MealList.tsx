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
}

const gram = (value: number | null) => (value === null ? '未入力' : `${value}g`)

function MealList({ userId, meals, onChange }: Props) {
  const remove = async (meal: MealRecord) => {
    if (!window.confirm(`${meal.name}の記録を消しますか？`)) return
    await fetch(`/api/users/${userId}/meals/${meal.id}`, { method: 'DELETE' })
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
      <button className="back" onClick={() => remove(meal)}>
        削除
      </button>
    </div>
  ))
}

export default MealList