import { useEffect, useState, type FormEvent } from 'react'
import About from './About.tsx'
import Signup from './Signup.tsx'

type Samples = {
  password: string
  accounts: { loginId: string; name: string }[]
}

type Props = {
  onLogin: (userId: number) => void
}

function Login({ onLogin }: Props) {
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [samples, setSamples] = useState<Samples | null>(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [creating, setCreating] = useState(false)
  const [about, setAbout] = useState(false)

  useEffect(() => {
    fetch('/api/samples')
      .then((res) => res.json())
      .then((data) => setSamples(data))
      .catch(() => setSamples(null))
  }, [])

  const login = async (event: FormEvent) => {
    event.preventDefault()
    setSending(true)
    setError('')
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginId, password }),
    }).catch(() => null)
    const data = await res?.json().catch(() => null)
    setSending(false)

    if (res?.ok) {
      onLogin(data.userId)
    } else {
      setError(data?.message ?? 'サーバーにつながりません。もう一度試してください。')
    }
  }

  if (about) return <About onBack={() => setAbout(false)} />

  if (creating) {
    return <Signup onLogin={onLogin} onBack={() => setCreating(false)} />
  }

  return (
    <main className="page">
      <h1>fit-balance</h1>
      <p className="note">筋トレと食事を記録して、カロリーの収支を見るアプリです。</p>

      <form className="card" onSubmit={login}>
        <h2>ログイン</h2>
        <label className="field">
          ログインID
          <input
            value={loginId}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={50}
            onChange={(e) => setLoginId(e.target.value)}
          />
        </label>
        <label className="field">
          パスワード
          <input
            type="password"
            value={password}
            autoComplete="current-password"
            maxLength={200}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button
          className="primary"
          disabled={loginId.trim() === '' || password === '' || sending}
        >
          {sending ? '確認中…' : 'ログイン'}
        </button>
      </form>

      <section className="card">
        <h2>はじめて使う人</h2>
        <button className="primary" onClick={() => setCreating(true)}>
          新しく登録する
        </button>
      </section>

      {samples && (
        <section className="card">
          <h2>お試し用のアカウント</h2>
          <p className="note">
            架空の人物です。押すとIDとパスワードが入ります。パスワードは全員「
            {samples.password}」です。
          </p>
          <div className="chips">
            {samples.accounts.map((account) => (
              <button
                key={account.loginId}
                className={account.loginId === loginId ? 'chip on' : 'chip'}
                onClick={() => {
                  setLoginId(account.loginId)
                  setPassword(samples.password)
                }}
              >
                {account.loginId}
              </button>
            ))}
          </div>
        </section>
      )}

      <button
        className="secondary"
        onClick={() => {
          setAbout(true)
          window.scrollTo(0, 0)
        }}
      >
        情報の使い道と計算の出典
      </button>
    </main>
  )
}

export default Login
