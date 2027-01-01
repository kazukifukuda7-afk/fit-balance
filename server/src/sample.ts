import { db, transaction } from './db.ts'
import './exercises.ts'
import { addActivity } from './repositories/activities.ts'
import { addMeal } from './repositories/meals.ts'
import { saveBodyLog } from './repositories/profile.ts'
import { people } from './sampleData.ts'
import { sampleRecords } from './sampleRecords.ts'

// 架空の20人と30日分の記録を入れ直す
export function resetSample() {
  transaction(() => {
    db.exec('DELETE FROM users') // その人の記録も一緒に消える
    people.forEach((_, index) => addPerson(index))
  })
}

// 1人だけを最初の状態に戻す。選んだままにするため、番号は変えない
export function resetPerson(userId: number): boolean {
  const user = db.prepare('SELECT name FROM users WHERE id = ?').get(userId)
  const index = people.findIndex((p) => p.name === user?.name)
  if (index === -1) return false

  const person = people[index]
  transaction(() => {
    const tables = ['workouts', 'activities', 'meals', 'body_logs', 'settings', 'exercises']
    for (const table of tables) {
      db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId)
    }
    db.prepare(
      'UPDATE users SET sex = ?, birth_date = ?, height_cm = ?, weight_kg = ? WHERE id = ?',
    ).run(person.sex, person.birthDate, person.height, person.weight, userId)
    addRecords(userId, index)
  })
  return true
}

function addPerson(index: number) {
  const person = people[index]
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO users (name, sex, birth_date, height_cm, weight_kg)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(person.name, person.sex, person.birthDate, person.height, person.weight)
  addRecords(Number(lastInsertRowid), index)
}

function addRecords(userId: number, index: number) {
  const { meals, workouts, activities, bodyLogs } = sampleRecords(index)
  for (const meal of meals) addMeal(userId, meal.date, meal)
  for (const a of activities) {
    addActivity(userId, a.date, { name: a.kind, mets: a.mets }, a.minutes)
  }
  for (const log of bodyLogs) saveBodyLog(userId, log)

  for (const workout of workouts) {
    const { lastInsertRowid: workoutId } = db
      .prepare(
        `INSERT INTO workouts (user_id, exercise_id, performed_on, mets, rest_seconds, memo)
         SELECT ?, id, ?, mets, ?, ? FROM exercises
         WHERE name = ? AND user_id IS NULL`,
      )
      .run(userId, workout.date, workout.restSeconds, workout.memo, workout.exercise)

    const insertSet = db.prepare(
      'INSERT INTO workout_sets (workout_id, set_no, weight_kg, reps) VALUES (?, ?, ?, ?)',
    )
    workout.sets.forEach((set, i) =>
      insertSet.run(workoutId, i + 1, set.weightKg, set.reps),
    )
  }
}
