import { today } from './today.ts'

export const weekdays = ['日', '月', '火', '水', '木', '金', '土']

// 「1月15日（金）」の形。今日なら「今日」を付ける
export function dateTitle(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = weekdays[new Date(year, month - 1, day).getDay()]
  return `${date === today() ? '今日 ' : ''}${month}月${day}日（${weekday}）`
}
