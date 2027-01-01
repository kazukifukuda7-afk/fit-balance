// サーバーと通信する。ログインの期限が切れていたら、ログイン画面に戻す
export async function api(url: string, options?: RequestInit): Promise<Response> {
  const res = await fetch(url, options)
  if (res.status === 401) {
    window.location.reload()
    return new Promise(() => {}) // 開き直すまで、先の処理に進まない
  }
  return res
}
