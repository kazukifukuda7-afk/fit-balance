import { db } from '../db.ts'

export type Exercise = {
  id: number
  name: string
  bodyPart: string
  mets: number
  own: boolean // 自分で追加した種目か
  archived: boolean // 一覧から隠したか
}

// 最初からある種目と、その人が追加した種目
export function listExercises(userId: number): Exercise[] {
  const rows = db
    .prepare(
      `SELECT id, name, body_part AS bodyPart, mets, user_id AS userId, archived
       FROM exercises WHERE user_id IS NULL OR user_id = ? ORDER BY id`,
    )
    .all(userId) as {
    id: number
    name: string
    bodyPart: string
    mets: number
    userId: number | null
    archived: number
  }[]
  return rows.map(({ userId, archived, ...row }) => ({
    ...row,
    own: userId !== null,
    archived: archived === 1,
  }))
}

// ほかの人が追加した種目は、見つからない扱いになる
export function findExercise(userId: number, id: number): Exercise | undefined {
  return listExercises(userId).find((exercise) => exercise.id === id)
}

export function addExercise(
  userId: number,
  exercise: { name: string; bodyPart: string; mets: number },
) {
  db.prepare(
    'INSERT INTO exercises (user_id, name, body_part, mets) VALUES (?, ?, ?, ?)',
  ).run(userId, exercise.name, exercise.bodyPart, exercise.mets)
}

export function updateExercise(userId: number, exercise: Exercise) {
  db.prepare(
    `UPDATE exercises SET name = ?, mets = ?, archived = ?
     WHERE id = ? AND user_id = ?`,
  ).run(
    exercise.name,
    exercise.mets,
    Number(exercise.archived),
    exercise.id,
    userId,
  )
}
