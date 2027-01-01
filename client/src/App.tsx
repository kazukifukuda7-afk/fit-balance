import { useState } from 'react'
import Calendar from './pages/Calendar.tsx'
import Home from './pages/Home.tsx'
import Meal from './pages/Meal.tsx'
import People from './pages/People.tsx'
import Workout from './pages/Workout.tsx'
import { today } from './today.ts'

function App() {
  const [userId, setUserId] = useState<number | null>(null)
  const [page, setPage] = useState<'home' | 'calendar'>('home')
  const [date, setDate] = useState(today())
  const [adding, setAdding] = useState<'workout' | 'meal' | null>(null)

  if (userId === null) {
    return <People onSelect={setUserId} />
  }

  const recordDate = page === 'home' ? today() : date
  const close = () => setAdding(null)

  if (adding === 'workout') {
    return <Workout userId={userId} date={recordDate} onDone={close} />
  }

  if (adding === 'meal') {
    return <Meal userId={userId} date={recordDate} onDone={close} />
  }

  return (
    <>
      {page === 'home' ? (
        <Home
          userId={userId}
          onBack={() => setUserId(null)}
          onAddWorkout={() => setAdding('workout')}
          onAddMeal={() => setAdding('meal')}
        />
      ) : (
        <Calendar
          userId={userId}
          date={date}
          onSelect={setDate}
          onAddWorkout={() => setAdding('workout')}
          onAddMeal={() => setAdding('meal')}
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