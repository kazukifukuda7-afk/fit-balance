// 日本時間の今日を「2027-01-15」の形にする
export const today = () =>
  new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' })