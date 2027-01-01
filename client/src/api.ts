// データを読み込む。失敗したらエラーにする
export async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`読み込みに失敗: ${res.status}`)
  return res.json()
}

// 記録を消す。失敗したら知らせる
export async function remove(url: string): Promise<boolean> {
  const res = await fetch(url, { method: 'DELETE' }).catch(() => null)
  if (!res?.ok) window.alert('消せませんでした。もう一度試してください。')
  return res?.ok ?? false
}
