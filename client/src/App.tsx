import { useState } from 'react'
import Home from './pages/Home.tsx'
import People from './pages/People.tsx'

function App() {
  const [userId, setUserId] = useState<number | null>(null)

  if (userId === null) {
    return <People onSelect={setUserId} />
  }

  return <Home userId={userId} onBack={() => setUserId(null)} />
}

export default App