import { remove } from '../api.ts'

export type WorkoutRecord = {
  id: number
  exerciseId: number
  name: string
  kcal: number
  summary: string[]
  sets: { weightKg: number; reps: number }[]
  memo: string
}

type Props = {
  userId: number
  workouts: WorkoutRecord[]
  onChange: () => void
  onEdit: (workout: WorkoutRecord) => void
}

function WorkoutList({ userId, workouts, onChange, onEdit }: Props) {
  const removeRecord = async (workout: WorkoutRecord) => {
    if (!window.confirm(`${workout.name}の記録を消しますか？`)) return
    if (await remove(`/api/users/${userId}/workouts/${workout.id}`)) onChange()
  }

  if (workouts.length === 0) {
    return <p className="note">まだ記録がありません。</p>
  }

  return workouts.map((workout) => (
    <div key={workout.id} className="record">
      <div>
        <strong>{workout.name}</strong>
        {workout.summary.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
        {workout.memo && <p className="memo">{workout.memo}</p>}
        <p className="note">約{Math.round(workout.kcal)} kcal</p>
      </div>
      <div className="actions">
        <button className="back" onClick={() => onEdit(workout)}>
          修正
        </button>
        <button className="back" onClick={() => removeRecord(workout)}>
          削除
        </button>
      </div>
    </div>
  ))
}

export default WorkoutList
