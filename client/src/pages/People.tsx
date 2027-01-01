import { useEffect, useState } from 'react'

type User = {
  id: number
  name: string
  height_cm: number
  weight_kg: number
}

type Props = {
  onSelect: (id: number) => void
}

function People({ onSelect }: Props) {
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    fetch('/api/users')
      .then((res) => res.json())
      .then((data) => setUsers(data))
  }, [])

  return (
    <main className="page">
      <h1>fit-balance</h1>
      <p className="note">サンプルのデータです。見たい人を選んでください。</p>
      <ul className="people">
        {users.map((user) => (
          <li key={user.id}>
            <button className="person" onClick={() => onSelect(user.id)}>
              <span>{user.name}</span>
              <span className="note">
                {user.height_cm}cm / {user.weight_kg}kg
              </span>
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default People