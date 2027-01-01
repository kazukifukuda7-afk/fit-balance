import { api } from '../api.ts'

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
  onEdit: (activity: ActivityRecord) => void
}

function ActivityList({ userId, activities, onChange, onEdit }: Props) {
  const remove = async (activity: ActivityRecord) => {
    if (!window.confirm(`${activity.kind}の記録を消しますか？`)) return
    await api(`/api/users/${userId}/activities/${activity.id}`, {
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
      <div className="actions">
        <button className="back" onClick={() => onEdit(activity)}>
          修正
        </button>
        <button className="back" onClick={() => remove(activity)}>
          削除
        </button>
      </div>
    </div>
  ))
}

export default ActivityList
