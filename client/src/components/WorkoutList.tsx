export type WorkoutRecord = {
  id: number
  name: string
  kcal: number
  summary: string[]
  memo: string
}

type Props = {
  userId: number
  workouts: WorkoutRecord[]
  onChange: () => void
}

function WorkoutList({ userId, workouts, onChange }: Props) {
  const remove = async (workout: WorkoutRecord) => {
    if (!window.confirm(`${workout.name}の記録を消しますか？`)) return
    await fetch(`/api/users/${userId}/workouts/${workout.id}`, { method: 'DELETE' })
    onChange()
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
      <button className="back" onClick={() => remove(workout)}>
        削除
      </button>
    </div>
  ))
}

export default WorkoutList