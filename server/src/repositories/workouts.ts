import { db } from '../db.ts'
import type { Exercise } from './exercises.ts'

export type WorkoutSet = { weightKg: number; reps: number }
export type Workout = {
  id: number
  exerciseId: number
  name: string
  mets: number
  restSeconds: number
  memo: string
  sets: WorkoutSet[]
}

export function listWorkouts(userId: number, date: string): Workout[] {
  const rows = db
    .prepare(
      `SELECT w.id, w.exercise_id AS exerciseId, e.name, w.mets, w.rest_seconds AS restSeconds, w.memo
       FROM workouts w JOIN exercises e ON e.id = w.exercise_id
       WHERE w.user_id = ? AND w.performed_on = ? ORDER BY w.id`,
    )
    .all(userId, date) as Omit<Workout, 'sets'>[]
  const sets = db.prepare(
    `SELECT weight_kg AS weightKg, reps FROM workout_sets
     WHERE workout_id = ? ORDER BY set_no`,
  )
  return rows.map((row) => ({ ...row, sets: sets.all(row.id) as WorkoutSet[] }))
}

export function addWorkout(
  userId: number,
  date: string,
  exercise: Exercise,
  restSeconds: number,
  sets: WorkoutSet[],
  memo: string,
) {
  // 途中で失敗したら、全部なかったことにする
  db.exec('BEGIN')
  try {
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO workouts (user_id, exercise_id, performed_on, mets, rest_seconds, memo)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(userId, exercise.id, date, exercise.mets, restSeconds, memo)
    const insertSet = db.prepare(
      'INSERT INTO workout_sets (workout_id, set_no, weight_kg, reps) VALUES (?, ?, ?, ?)',
    )
    sets.forEach((set, i) => insertSet.run(lastInsertRowid, i + 1, set.weightKg, set.reps))
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function deleteWorkout(userId: number, id: number): boolean {
  const result = db
    .prepare('DELETE FROM workouts WHERE id = ? AND user_id = ?')
    .run(id, userId)
  return result.changes > 0
}

// その月に筋トレか運動をした日の一覧。monthは「2027-01」の形
export function listWorkoutDates(userId: number, month: string): string[] {
  const rows = db
    .prepare(
      `SELECT performed_on AS date FROM workouts
       WHERE user_id = ? AND performed_on LIKE ?
       UNION
       SELECT performed_on AS date FROM activities
       WHERE user_id = ? AND performed_on LIKE ?`,
    )
    .all(userId, `${month}-%`, userId, `${month}-%`) as { date: string }[]
  return rows.map((row) => row.date)
}

export function updateWorkout(
  userId: number,
  id: number,
  exercise: Exercise,
  sets: WorkoutSet[],
  memo: string,
): boolean {
  db.exec('BEGIN')
  try {
    const result = db
      .prepare(
        // 種目が同じなら、記録した時点の運動強度を残す
        `UPDATE workouts
         SET mets = CASE WHEN exercise_id = ? THEN mets ELSE ? END,
             exercise_id = ?, memo = ?
         WHERE id = ? AND user_id = ?`,
      )
      .run(exercise.id, exercise.mets, exercise.id, memo, id, userId)
    if (result.changes > 0) {
      // セットは、全部消してから入れ直す
      db.prepare('DELETE FROM workout_sets WHERE workout_id = ?').run(id)
      const insertSet = db.prepare(
        'INSERT INTO workout_sets (workout_id, set_no, weight_kg, reps) VALUES (?, ?, ?, ?)',
      )
      sets.forEach((set, i) => insertSet.run(id, i + 1, set.weightKg, set.reps))
    }
    db.exec('COMMIT')
    return result.changes > 0
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
