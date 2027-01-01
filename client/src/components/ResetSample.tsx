import { api } from '../api.ts'

type Props = {
  userId: number
}

function ResetSample({ userId }: Props) {
  const reset = async () => {
    if (!window.confirm('この人の記録を、最初の状態に戻しますか？')) return
    const res = await api(`/api/users/${userId}/reset`, {
      method: 'POST',
    }).catch(() => null)
    if (res?.ok) {
      window.location.reload()
    } else {
      window.alert('戻せませんでした。もう一度試してください。')
    }
  }

  return (
    <section className="card">
      <p>
        この人の記録を、最初の30日分に戻します。後から入れた記録は消えます。
      </p>
      <button className="primary" onClick={reset}>
        最初の状態に戻す
      </button>
    </section>
  )
}

export default ResetSample
