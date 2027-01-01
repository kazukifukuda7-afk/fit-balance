import { ageOn, bmr, type Sex } from './domain/calc.ts'
import { mealMenus, people, workoutMenus } from './sampleData.ts'
import { daysAgo, today } from './today.ts'

const DAYS = 30

type Person = { sex: Sex; weight: number }

// 架空の人物の30日分の記録。乱数は使わないので、同じ日に作ればいつも同じになる
export function sampleRecords(index: number) {
  const person = people[index]

  // 食べる量。計算例の人（基礎代謝1,657.5kcal）を1とする
  const age = ageOn(person.birthDate, today())
  const portion = bmr(person.sex, person.weight, person.height, age) / 1657.5

  const meals: ReturnType<typeof mealsOn> = []
  const workouts: ReturnType<typeof workoutsOn> = []
  const activities: { date: string; kind: string; minutes: number; mets: number }[] = []
  const bodyLogs: { date: string; weightKg: number }[] = []

  for (let ago = 0; ago < DAYS; ago++) {
    const date = daysAgo(ago)
    const turn = ago + index // 人によって、筋トレの日と食事をずらす
    meals.push(...mealsOn(ago, mealMenus[turn % 3], portion))

    // 今日の運動は空けておき、使う人が記録できるようにする
    if (ago === 0) continue
    if (turn % 2 === 1) {
      workouts.push(...workoutsOn(ago, person, workoutMenus[Math.floor(turn / 2) % 3]))
    }
    if (turn % 3 === 1) {
      activities.push({ date, kind: '歩く（ふつう）', minutes: 30, mets: 3.8 })
    }
    if (ago % 7 === 1) {
      // 1週間に0.2kgずつ増えて、昨日が登録時の体重になる
      const weeks = Math.floor(ago / 7)
      const weightKg = Math.round((person.weight - weeks * 0.2) * 10) / 10
      bodyLogs.push({ date, weightKg })
    }
  }
  return { meals, workouts, activities, bodyLogs }
}

function mealsOn(ago: number, menu: (typeof mealMenus)[number], portion: number) {
  const meals = ago === 0 ? menu.slice(0, 1) : menu // 今日は朝食だけ
  return meals.map(([name, ...values]) => {
    const [kcal, protein, fat, carbs] = values.map((v) => Math.round(v * portion))
    return { date: daysAgo(ago), name, kcal, protein, fat, carbs }
  })
}

function workoutsOn(ago: number, person: Person, menu: (typeof workoutMenus)[number]) {
  return menu.map(([exercise, male, female]) => {
    const ratio = person.sex === 'male' ? male : female
    // 2.5kg単位にする。2週間ごとに2.5kgずつ重くなってきた、という記録にする
    const now = Math.round((person.weight * ratio) / 2.5) * 2.5
    const weightKg = Math.max(2.5, now - Math.floor(ago / 14) * 2.5)
    return {
      date: daysAgo(ago),
      exercise,
      restSeconds: 120,
      memo: ago <= 2 ? '次は重量を上げる' : '',
      sets: [1, 2, 3].map(() => ({ weightKg, reps: 10 })),
    }
  })
}
