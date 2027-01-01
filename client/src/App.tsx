import { useCallback, useEffect, useState } from 'react'
import { getJson } from './api.ts'
import NavBar, { type Page } from './components/NavBar.tsx'
import type { Form } from './form.ts'
import Activity from './pages/Activity.tsx'
import Home from './pages/Home.tsx'
import Meal from './pages/Meal.tsx'
import People, { type User } from './pages/People.tsx'
import Settings from './pages/Settings.tsx'
import Workout from './pages/Workout.tsx'
import { today } from './today.ts'

// 選んだ人をブラウザに覚えておくときの名前
const SAVED = 'fit-balance-user'

function App() {
  const [users, setUsers] = useState<User[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [userId, setUserId] = useState(() => Number(localStorage.getItem(SAVED)))
  const [page, setPage] = useState<Page>('home')
  const [date, setDate] = useState(today())
  const [form, setForm] = useState<Form | null>(null)
  const [pageKey, setPageKey] = useState(0)

  const loadUsers = useCallback(() => {
    getJson<User[]>('/api/users')
      .then((data) => {
        setUsers(data)
        setFailed(false)
      })
      .catch(() => setFailed(true))
  }, [])

  useEffect(loadUsers, [loadUsers])

  const selectUser = (id: number) => {
    localStorage.setItem(SAVED, String(id))
    setUserId(id)
    movePage('home')
  }

  // 人を選ぶ画面に戻る
  const clearUser = () => {
    localStorage.removeItem(SAVED)
    setUserId(0)
    loadUsers()
    window.scrollTo(0, 0)
  }

  const movePage = (next: Page) => {
    setPage(next)
    // 同じ所をもう一度押したら、最初の表示（今日、項目の一覧）に戻す
    setDate(today())
    setPageKey((key) => key + 1)
    window.scrollTo(0, 0)
  }

  const openForm = (next: Form) => {
    setForm(next)
    window.scrollTo(0, 0)
  }

  const closeForm = () => {
    setForm(null)
    window.scrollTo(0, 0)
  }

  if (failed) {
    return (
      <main className="page">
        <h1>fit-balance</h1>
        <p role="alert">サーバーにつながりません。</p>
        <button className="primary" onClick={loadUsers}>
          もう一度試す
        </button>
      </main>
    )
  }

  if (!users) return <p className="page">読み込み中…</p>

  // 覚えていた人がもういないときも、選ぶ画面を出す
  if (!users.some((user) => user.id === userId)) {
    return <People users={users} onSelect={selectUser} />
  }

  const formProps = {
    userId,
    date,
    onDone: closeForm,
  }

  if (form?.type === 'workout') {
    return <Workout {...formProps} record={form.record} />
  }

  if (form?.type === 'meal') {
    return <Meal {...formProps} record={form.record} />
  }

  if (form?.type === 'activity') {
    return <Activity {...formProps} record={form.record} />
  }

  return (
    <>
      {page === 'home' && (
        <Home
          key={pageKey}
          userId={userId}
          date={date}
          onSelect={setDate}
          onOpen={openForm}
        />
      )}
      {page === 'settings' && (
        <Settings key={pageKey} userId={userId} onSwitch={clearUser} />
      )}
      <NavBar page={page} onMove={movePage} />
    </>
  )
}

export default App
