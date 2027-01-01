export type ActivityRecord = {
  id: number
  kind: string
  minutes: number
  kcal: number
}

type Props = {
  userId: number
  activities: ActivityRecord[]
  onChange: () => void
}

function ActivityList({ userId, activities, onChange }: Props) {
  const remove = async (activity: ActivityRecord) => {
    if (!window.confirm(`${activity.kind}の記録を消しますか？`)) return
    await fetch(`/api/users/${userId}/activities/${activity.id}`, {
      method: 'DELETE',
    })
    onChange()
  }

  if (activities.length === 0) {
    return <p className="note">まだ記録がありません。</p>
  }

  return activities.map((activity) => (
    <div key={activity.id} className="record">
      <div>
        <strong>{activity.kind}</strong>
        <p>{activity.minutes}分</p>
        <p className="note">約{Math.round(activity.kcal)} kcal</p>
      </div>
      <button className="back" onClick={() => remove(activity)}>
        削除
      </button>
    </div>
  ))
}

export default ActivityList