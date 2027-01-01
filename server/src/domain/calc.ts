export type Sex = 'male' | 'female'

// 満年齢。誕生日の前なら1つ引く
export function ageOn(birthDate: string, date: string): number {
  const [birthYear, birthMonth, birthDay] = birthDate.split('-').map(Number)
  const [year, month, day] = date.split('-').map(Number)
  const beforeBirthday =
    month < birthMonth || (month === birthMonth && day < birthDay)
  return year - birthYear - (beforeBirthday ? 1 : 0)
}

// 基礎代謝（C-1、C-2）
export function bmr(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  return sex === 'male' ? base + 5 : base - 161
}

// 筋トレの時間（C-4）。1セットの動作は40秒とする
export function workoutHours(sets: number, restSeconds: number): number {
  return (sets * (40 + restSeconds)) / 3600
}

// 運動による追加消費（C-5）
export function exerciseKcal(mets: number, weightKg: number, hours: number): number {
  return (mets - 1) * weightKg * hours * 1.05
}