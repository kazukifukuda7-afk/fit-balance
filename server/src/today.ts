import { z } from 'zod'

// 日本時間の今日。「2027-01-15」の形
export const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date())

// 記録の日付。未来の日は受け付けない
export const recordDate = z.iso.date().refine((date) => date <= today())
