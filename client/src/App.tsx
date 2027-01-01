import { useEffect, useState } from 'react'

function App() {
  const [message, setMessage] = useState('読み込み中…')

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setMessage(data.message))
      .catch(() => setMessage('サーバーにつながりません'))
  }, [])

  return (
    <main>
      <h1>fit-balance</h1>
      <p>{message}</p>
    </main>
  )
}

export default App