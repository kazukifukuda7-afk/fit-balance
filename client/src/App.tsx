import { useState } from 'react'
import Home from './pages/Home.tsx'
import People from './pages/People.tsx'
import Workout from './pages/Workout.tsx'

function App() {
  const [userId, setUserId] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)

  if (userId === null) {
    return <People onSelect={setUserId} />
  }

  if (adding) {
    return <Workout userId={userId} onDone={() => setAdding(false)} />
  }

  return (
    <Home
      userId={userId}
      onBack={() => setUserId(null)}
      onAddWorkout={() => setAdding(true)}
    />
  )
}

export default App