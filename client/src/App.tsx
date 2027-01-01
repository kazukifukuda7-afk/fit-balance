import { useState } from 'react'
import Calendar from './pages/Calendar.tsx'
import Home from './pages/Home.tsx'
import People from './pages/People.tsx'
import Workout from './pages/Workout.tsx'
import { today } from './today.ts'

function App() {
  const [userId, setUserId] = useState<number | null>(null)
  const [page, setPage] = useState<'home' | 'calendar'>('home')
  const [date, setDate] = useState(today())
  const [adding, setAdding] = useState(false)

  if (userId === null) {
    return <People onSelect={setUserId} />
  }

  if (adding) {
    return (
      <Workout
        userId={userId}
        date={page === 'home' ? today() : date}
        onDone={() => setAdding(false)}
      />
    )
  }

  return (
    <>
      {page === 'home' ? (
        <Home
          userId={userId}
          onBack={() => setUserId(null)}
          onAddWorkout={() => setAdding(true)}
        />
      ) : (
        <Calendar
          userId={userId}
          date={date}
          onSelect={setDate}
          onAddWorkout={() => setAdding(true)}
        />
      )}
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
      </nav>
    </>
  )
}

export default App