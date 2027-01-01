import { inBrowser } from '../api.ts'

export type User = {
  id: number
  name: string
  heightCm: number
  weightKg: number
}

type Props = {
  users: User[]
  onSelect: (id: number) => void
}

function People({ users, onSelect }: Props) {
  return (
    <main className="page">
      <h1>fit-balance</h1>
      <p className="note">筋トレと食事を記録して、カロリーの収支を見るアプリです。</p>

      <h2 className="choose">人を選んでログイン</h2>
      <p className="note">
        押すだけで入れます。全員、架空の人物です。
        {inBrowser && '加えた記録は、このブラウザの中だけに保存されます。'}
      </p>
      <div className="card menu">
        {users.map((user) => (
          <button
            key={user.id}
            className="menu-row"
            onClick={() => onSelect(user.id)}
          >
            <span>
              <strong>{user.name}</strong>
              <span className="note">
                {user.heightCm}cm / {user.weightKg}kg
              </span>
            </span>
            <span aria-hidden="true">›</span>
          </button>
        ))}
      </div>
    </main>
  )
}

export default People
