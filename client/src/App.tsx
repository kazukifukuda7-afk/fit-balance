import { useCallback, useEffect, useState } from 'react'
import NavBar, { type Page } from './components/NavBar.tsx'
import type { Form } from './form.ts'
import Activity from './pages/Activity.tsx'
import Home from './pages/Home.tsx'
import Login from './pages/Login.tsx'
import Meal from './pages/Meal.tsx'
import Settings from './pages/Settings.tsx'
import Workout from './pages/Workout.tsx'
import { today } from './today.ts'

function App() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [userId, setUserId] = useState<number | null>(null)
  const [page, setPage] = useState<Page>('home')
  const [date, setDate] = useState(today())
  const [form, setForm] = useState<Form | null>(null)
  const [pageKey, setPageKey] = useState(0)

  // 開いたときに、ログインしたままかをサーバーに聞く
  const checkLogin = useCallback(() => {
    fetch('/api/me')
      .then((res) => res.json())
      .then((data) => {
        setUserId(data.userId)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }, [])

  useEffect(checkLogin, [checkLogin])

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

  const logout = async () => {
    const res = await fetch('/api/logout', { method: 'POST' }).catch(() => null)
    if (res?.ok) window.location.reload()
    else window.alert('ログアウトできませんでした。もう一度試してください。')
  }

  if (status === 'loading') return <p className="page">読み込み中…</p>

  if (status === 'error') {
    return (
      <main className="page">
        <h1>fit-balance</h1>
        <p role="alert">サーバーにつながりません。</p>
        <button className="primary" onClick={checkLogin}>
          もう一度試す
        </button>
      </main>
    )
  }

  if (userId === null) {
    return <Login onLogin={setUserId} />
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
        <Settings key={pageKey} userId={userId} onLogout={logout} />
      )}
      <NavBar page={page} onMove={movePage} />
    </>
  )
}

export default App
