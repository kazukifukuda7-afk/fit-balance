// GitHub Pages版か。サーバーを使わず、記録をブラウザの中に保存する
export const inBrowser = import.meta.env.MODE === 'pages'

// 記録の読み書きは、すべてここを通る
export async function api(url: string, options?: RequestInit): Promise<Response> {
  if (!inBrowser) return fetch(url, options)

  const { handle } = await import('./browser/api.ts')
  const data = options?.body ? JSON.parse(String(options.body)) : undefined
  const reply = handle(localStorage, options?.method ?? 'GET', url, data)
  return Response.json(reply.body, { status: reply.status })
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
