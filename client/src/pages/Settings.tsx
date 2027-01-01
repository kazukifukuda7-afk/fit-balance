import { useCallback, useEffect, useState } from 'react'
import { getJson } from '../api.ts'
import BodyInfo, { type Body } from '../components/BodyInfo.tsx'
import GoalSettings, { type Goal } from '../components/GoalSettings.tsx'
import LoadError from '../components/LoadError.tsx'
import MyExercises from '../components/MyExercises.tsx'
import ResetSample from '../components/ResetSample.tsx'
import WeightLog, { type BodyLog } from '../components/WeightLog.tsx'
import Sources from './Sources.tsx'

type Profile = {
  body: Body
  settings: Goal
  bodyLogs: BodyLog[]
}

type Props = {
  userId: number
  onSwitch: () => void
}

const items = [
  { id: 'weight', title: '体重', help: '記録する、これまでの記録を見る' },
  { id: 'goal', title: '目標', help: 'カロリー、PFC、休憩時間' },
  { id: 'body', title: '体の情報', help: '性別、生年月日、身長' },
  { id: 'exercises', title: '種目の追加', help: '一覧にない種目を足す、直す' },
  { id: 'reset', title: '最初の状態に戻す', help: 'この人の記録を入れ直す' },
  { id: 'sources', title: '計算の出典', help: '運動の強さ、基礎代謝' },
] as const

type ItemId = (typeof items)[number]['id']

function Settings({ userId, onSwitch }: Props) {
  const [opened, setOpened] = useState<ItemId | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    getJson<Profile>(`/api/users/${userId}/profile`)
      .then((data) => {
        setProfile(data)
        setFailed(false)
      })
      .catch(() => setFailed(true))
  }, [userId])

  useEffect(load, [load])

  // 項目を開くときも戻るときも、上から見せる
  const open = (id: ItemId | null) => {
    setOpened(id)
    window.scrollTo(0, 0)
    if (id === null) load()
  }

  if (failed) {
    return (
      <main className="page">
        <h1>設定</h1>
        <LoadError onRetry={load} />
      </main>
    )
  }
  if (!profile) return <p className="page">読み込み中…</p>

  if (opened === 'sources') return <Sources onBack={() => open(null)} />

  const item = items.find((i) => i.id === opened)
  if (item) {
    return (
      <main className="page">
        <button className="back" onClick={() => open(null)}>
          ← 設定に戻る
        </button>
        <h1>{item.title}</h1>
        {item.id === 'weight' && (
          <WeightLog userId={userId} bodyLogs={profile.bodyLogs} onChange={load} />
        )}
        {item.id === 'goal' && (
          <GoalSettings userId={userId} goal={profile.settings} />
        )}
        {item.id === 'body' && <BodyInfo userId={userId} body={profile.body} />}
        {item.id === 'exercises' && <MyExercises userId={userId} />}
        {item.id === 'reset' && <ResetSample userId={userId} />}
      </main>
    )
  }

  return (
    <main className="page">
      <h1>設定</h1>
      <div className="card menu">
        {items.map((i) => (
            <button key={i.id} className="menu-row" onClick={() => open(i.id)}>
              <span>
                <strong>{i.title}</strong>
                <span className="note">{i.help}</span>
              </span>
              <span aria-hidden="true">›</span>
            </button>
          ))}
      </div>
      <button className="secondary" onClick={onSwitch}>
        人を切り替える
      </button>
    </main>
  )
}

export default Settings
