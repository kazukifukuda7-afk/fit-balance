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


// 筋トレの時間（C-4）。1回の動作は4秒とする。repsListは各セットの回数
export function workoutHours(repsList: number[], restSeconds: number): number {
  const totalReps = repsList.reduce((sum, reps) => sum + reps, 0)
  return (totalReps * 4 + repsList.length * restSeconds) / 3600
}

// 運動による追加消費（C-5）
export function exerciseKcal(mets: number, weightKg: number, hours: number): number {
  return (mets - 1) * weightKg * hours * 1.05
}

export type BodyLog = { date: string; weightKg: number }

// その日以前で最新の体重。なければ登録時の体重
export function weightOn(logs: BodyLog[], registeredKg: number, date: string): number {
  const past = logs
    .filter((log) => log.date <= date)
    .sort((a, b) => b.date.localeCompare(a.date))
  return past.length > 0 ? past[0].weightKg : registeredKg
}

// 1日の消費（C-3、C-6）
export function dailyBurn(bmrKcal: number, exerciseTotal: number): number {
  return bmrKcal * 1.2 + exerciseTotal
}

// 収支（C-7）。食事が未記録ならnull
export function balance(mealKcals: number[], burnKcal: number): number | null {
  if (mealKcals.length === 0) return null
  const intake = mealKcals.reduce((sum, kcal) => sum + kcal, 0)
  return intake - burnKcal
}

export type Goal = { kcalAdjust: number; proteinPerKg: number; fatRatio: number }

// 目標カロリーとPFC（G-1〜G-4）
export function targets(burnKcal: number, weightKg: number, goal: Goal) {
  const kcal = burnKcal + goal.kcalAdjust
  const protein = weightKg * goal.proteinPerKg
  const fat = (kcal * goal.fatRatio) / 9
  const carbs = Math.max(0, (kcal - protein * 4 - fat * 9) / 4)
  return { kcal, protein, fat, carbs }
}

// 続けて同じ重量と回数のセットを「60kg 10回×3セット」の形にまとめる
export function groupSets(sets: { weightKg: number; reps: number }[]): string[] {
  const groups: { weightKg: number; reps: number; count: number }[] = []
  for (const set of sets) {
    const last = groups[groups.length - 1]
    if (last && last.weightKg === set.weightKg && last.reps === set.reps) {
      last.count += 1
    } else {
      groups.push({ ...set, count: 1 })
    }
  }
  return groups.map((g) => `${g.weightKg}kg ${g.reps}回×${g.count}セット`)
}