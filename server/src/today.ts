import { z } from 'zod'

// 日本時間の今日。「2027-01-15」の形
const japan = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' })
export const today = () => japan.format(new Date())

// 記録の日付。未来の日は受け付けない
export const recordDate = z.iso.date().refine((date) => date <= today())

// 今日からn日前の日付
export function daysAgo(n: number): string {
  const date = new Date(`${today()}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() - n)
  return date.toISOString().slice(0, 10)
}
