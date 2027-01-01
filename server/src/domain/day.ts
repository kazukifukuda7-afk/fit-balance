import {
  ageOn,
  balance,
  bmr,
  dailyBurn,
  exerciseKcal,
  groupSets,
  targets,
  weightOn,
  workoutHours,
  type BodyLog,
  type Goal,
  type Sex,
} from './calc.ts'

type Person = {
  name: string
  sex: Sex
  birthDate: string
  heightCm: number
  weightKg: number // 登録したときの体重
}
type Workout = {
  mets: number
  restSeconds: number
  sets: { weightKg: number; reps: number }[]
}
type Activity = { mets: number; minutes: number }

// その日の記録から、消費、収支、目標をまとめて計算する
export function summarizeDay<
  W extends Workout,
  A extends Activity,
  M extends { kcal: number },
>(
  date: string,
  person: Person,
  goal: Goal,
  records: { bodyLogs: BodyLog[]; workouts: W[]; activities: A[]; meals: M[] },
) {
  const age = ageOn(person.birthDate, date)
  const weightKg = weightOn(records.bodyLogs, person.weightKg, date)
  const bmrKcal = bmr(person.sex, weightKg, person.heightCm, age)
  const workouts = records.workouts.map((workout) => {
    const hours = workoutHours(workout.sets.map((set) => set.reps), workout.restSeconds)
    return {
      ...workout,
      kcal: exerciseKcal(workout.mets, weightKg, hours),
      summary: groupSets(workout.sets),
    }
  })
  const activities = records.activities.map((activity) => ({
    ...activity,
    kcal: exerciseKcal(activity.mets, weightKg, activity.minutes / 60),
  }))
  const exerciseTotal = [...workouts, ...activities].reduce(
    (sum, record) => sum + record.kcal,
    0,
  )
  const burnKcal = dailyBurn(bmrKcal, exerciseTotal)
  const mealKcals = records.meals.map((meal) => meal.kcal)

  return {
    name: person.name,
    age,
    heightCm: person.heightCm,
    weightKg,
    bmrKcal,
    burnKcal,
    exerciseTotal,
    workouts,
    activities,
    meals: records.meals,
    intakeKcal: mealKcals.reduce((sum, kcal) => sum + kcal, 0),
    balanceKcal: balance(mealKcals, burnKcal),
    target: targets(burnKcal, weightKg, goal),
  }
}
