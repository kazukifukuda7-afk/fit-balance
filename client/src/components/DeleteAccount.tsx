import { useState, type FormEvent } from 'react'
import { api } from '../api.ts'

type Props = {
  userId: number
}

function DeleteAccount({ userId }: Props) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const deleteAccount = async (event: FormEvent) => {
    event.preventDefault()
    if (!window.confirm('本当に削除しますか？元に戻せません。')) return
    setSending(true)
    setError('')
    const res = await api(`/api/users/${userId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    }).catch(() => null)
    if (res?.ok) {
      window.alert('アカウントとすべての記録を削除しました。')
      window.location.reload()
      return
    }
    const data = await res?.json().catch(() => null)
    setSending(false)
    setError(data?.message ?? '削除できませんでした。もう一度試してください。')
  }

  return (
    <form className="card" onSubmit={deleteAccount}>
      <p>
        ログインID、体の情報、食事、筋トレ、運動、体重の記録をすべて消します。
        <strong>元に戻せません。</strong>
      </p>
      <label className="field">
        確認のため、パスワードを入力
        <input
          type="password"
          value={password}
          autoComplete="current-password"
          maxLength={200}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="primary danger" disabled={password === '' || sending}>
        {sending ? '削除中…' : 'アカウントを削除する'}
      </button>
    </form>
  )
}

export default DeleteAccount
