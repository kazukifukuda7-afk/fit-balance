// 同じ接続元からの回数を数える。一定の時間に上限を超えたら止める
export function createLimiter(max: number, periodMs: number) {
  const counts = new Map<string, { count: number; until: number }>()

  return {
    isBlocked(key: string, now = Date.now()): boolean {
      const current = counts.get(key)
      return current !== undefined && current.until > now && current.count >= max
    },
    add(key: string, now = Date.now()) {
      // 時間が過ぎたものは消して、たまらないようにする
      for (const [k, value] of counts) {
        if (value.until <= now) counts.delete(k)
      }
      const current = counts.get(key) ?? { count: 0, until: now + periodMs }
      counts.set(key, { ...current, count: current.count + 1 })
    },
    clear(key: string) {
      counts.delete(key)
    },
  }
}
