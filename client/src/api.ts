// サーバーと通信する。ログインの期限が切れていたら、ログイン画面に戻す
export async function api(url: string, options?: RequestInit): Promise<Response> {
  const res = await fetch(url, options)
  if (res.status === 401) {
    window.location.reload()
    return new Promise(() => {}) // 開き直すまで、先の処理に進まない
  }
  return res
}

// データを読み込む。失敗したらエラーにする
export async function getJson<T>(url: string): Promise<T> {
  const res = await api(url)
  if (!res.ok) throw new Error(`読み込みに失敗: ${res.status}`)
  return res.json()
}

// 記録を消す。失敗したら知らせる
export async function remove(url: string): Promise<boolean> {
  const res = await api(url, { method: 'DELETE' }).catch(() => null)
  if (!res?.ok) window.alert('消せませんでした。もう一度試してください。')
  return res?.ok ?? false
}
