import { useCallback, useEffect, useState } from 'react'
import type { Form } from './form.ts'
import Activity from './pages/Activity.tsx'
import Calendar from './pages/Calendar.tsx'
import Home from './pages/Home.tsx'
import Login from './pages/Login.tsx'
import Meal from './pages/Meal.tsx'
import Settings from './pages/Settings.tsx'
import Workout from './pages/Workout.tsx'
import { today } from './today.ts'

function App() {
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [userId, setUserId] = useState<number | null>(null)
  const [page, setPage] = useState<'home' | 'calendar' | 'settings'>('home')
  const [date, setDate] = useState(today())
  const [form, setForm] = useState<Form | null>(null)
  const [settingsKey, setSettingsKey] = useState(0)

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

  const movePage = (next: 'home' | 'calendar' | 'settings') => {
    setPage(next)
    // 設定を開いている間にもう一度押したら、項目の一覧に戻す
    setSettingsKey((key) => key + 1)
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
    date: page === 'calendar' ? date : today(),
    onDone: () => setForm(null),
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
          userId={userId}
          onRecord={() => {
            setDate(today())
            movePage('calendar')
          }}
        />
      )}
      {page === 'calendar' && (
        <Calendar
          userId={userId}
          date={date}
          onSelect={setDate}
          onOpen={setForm}
        />
      )}
      {page === 'settings' && (
        <Settings key={settingsKey} userId={userId} onLogout={logout} />
      )}
      <nav className="nav">
        <button
          className={page === 'home' ? 'tab on' : 'tab'}
          aria-current={page === 'home' ? 'page' : undefined}
          onClick={() => movePage('home')}
        >
          ホーム
        </button>
        <button
          className={page === 'calendar' ? 'tab on' : 'tab'}
          aria-current={page === 'calendar' ? 'page' : undefined}
          onClick={() => movePage('calendar')}
        >
          カレンダー
        </button>
        <button
          className={page === 'settings' ? 'tab on' : 'tab'}
          aria-current={page === 'settings' ? 'page' : undefined}
          onClick={() => movePage('settings')}
        >
          設定
        </button>
      </nav>
    </>
  )
}

export default App
