import { useState } from 'react'
import type { Form } from './form.ts'
import Activity from './pages/Activity.tsx'
import Calendar from './pages/Calendar.tsx'
import Home from './pages/Home.tsx'
import Meal from './pages/Meal.tsx'
import People from './pages/People.tsx'
import Settings from './pages/Settings.tsx'
import Workout from './pages/Workout.tsx'
import { today } from './today.ts'

function App() {
  const [userId, setUserId] = useState<number | null>(null)
  const [page, setPage] = useState<'home' | 'calendar' | 'settings'>('home')
  const [date, setDate] = useState(today())
  const [form, setForm] = useState<Form | null>(null)

  if (userId === null) {
    return <People onSelect={setUserId} />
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
        <Home userId={userId} onBack={() => setUserId(null)} onOpen={setForm} />
      )}
      {page === 'calendar' && (
        <Calendar
          userId={userId}
          date={date}
          onSelect={setDate}
          onOpen={setForm}
        />
      )}
      {page === 'settings' && <Settings userId={userId} />}
      <nav className="nav">
        <button
          className={page === 'home' ? 'tab on' : 'tab'}
          onClick={() => setPage('home')}
        >
          ホーム
        </button>
        <button
          className={page === 'calendar' ? 'tab on' : 'tab'}
          onClick={() => setPage('calendar')}
        >
          カレンダー
        </button>
        <button
          className={page === 'settings' ? 'tab on' : 'tab'}
          onClick={() => setPage('settings')}
        >
          設定
        </button>
      </nav>
    </>
  )
}

export default App
