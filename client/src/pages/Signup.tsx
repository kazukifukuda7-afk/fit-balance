import { useState, type FormEvent } from 'react'
import BirthDateInput from '../components/BirthDateInput.tsx'
import About from './About.tsx'

type Props = {
  onLogin: (userId: number) => void
  onBack: () => void
}

const sexes = [
  { value: 'male', label: '男性' },
  { value: 'female', label: '女性' },
]

function Signup({ onLogin, onBack }: Props) {
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [name, setName] = useState('')
  const [sex, setSex] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [about, setAbout] = useState(false)

  const filled = [loginId, password, confirm, name, sex, birthDate, height, weight]
    .every((text) => text.trim() !== '')

  const signup = async (event: FormEvent) => {
    event.preventDefault()
    if (password !== confirm) {
      setError('2つのパスワードが違います。')
      return
    }
    setSending(true)
    setError('')
    const res = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        loginId,
        password,
        name,
        sex,
        birthDate,
        heightCm: Number(height),
        weightKg: Number(weight),
      }),
    }).catch(() => null)
    const data = await res?.json().catch(() => null)
    setSending(false)

    if (res?.ok) {
      onLogin(data.userId)
    } else {
      setError(data?.message ?? 'サーバーにつながりません。もう一度試してください。')
    }
  }

  // 入力した内容は残したまま、説明を開く
  if (about) return <About onBack={() => setAbout(false)} />

  return (
    <main className="page">
      <button className="back" onClick={onBack}>
        ← ログインに戻る
      </button>
      <h1>新しく登録する</h1>
      <p className="note">
        お試し版のため、登録した内容は消えることがあります。本名や、ほかのサービスで使っているパスワードは入れないでください。
      </p>

      <section className="card">
        <h2>入力した情報の使い道</h2>
        <ul>
          <li>ログインIDとパスワード：本人かどうかの確認</li>
          <li>ニックネーム：画面への表示</li>
          <li>体の情報と記録：消費カロリーや目標の計算と、記録の表示</li>
        </ul>
        <p>ほかの人や会社には渡しません。アカウントは「設定」でいつでも削除できます。</p>
        <button
          type="button"
          className="back"
          onClick={() => {
            setAbout(true)
            window.scrollTo(0, 0)
          }}
        >
          くわしく見る
        </button>
      </section>

      <form onSubmit={signup}>
        <section className="card">
          <h2>ログインに使うもの</h2>
          <label className="field">
            ログインID（英小文字、数字、-、_で3〜20文字）
            <input
              value={loginId}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={20}
              onChange={(e) => setLoginId(e.target.value)}
            />
          </label>
          <label className="field">
            パスワード（8文字以上）
            <input
              type="password"
              value={password}
              autoComplete="new-password"
              maxLength={200}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="field">
            パスワード（もう一度）
            <input
              type="password"
              value={confirm}
              autoComplete="new-password"
              maxLength={200}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </label>
        </section>

        <section className="card">
          <h2>計算に使うもの</h2>
          <label className="field">
            ニックネーム（20文字まで）
            <input
              value={name}
              maxLength={20}
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="chips">
            {sexes.map((s) => (
              <button
                key={s.value}
                type="button"
                className={s.value === sex ? 'chip on' : 'chip'}
                aria-pressed={s.value === sex}
                onClick={() => setSex(s.value)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <BirthDateInput value={birthDate} onChange={setBirthDate} />
          <label className="field">
            身長（cm）
            <input
              type="number"
              inputMode="decimal"
              min="100"
              max="250"
              step="0.1"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </label>
          <label className="field">
            体重（kg）
            <input
              type="number"
              inputMode="decimal"
              min="20"
              max="300"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
            />
          </label>
        </section>

        <p className="note">登録すると、上の「入力した情報の使い道」に同意したことになります。</p>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={!filled || sending}>
          {sending ? '登録中…' : '登録して始める'}
        </button>
      </form>
    </main>
  )
}

export default Signup
