import { db } from '../db.ts'

export type Activity = { id: number; kind: string; minutes: number; mets: number }

export function listActivities(userId: number, date: string): Activity[] {
  return db
    .prepare(
      `SELECT id, kind, minutes, mets FROM activities
       WHERE user_id = ? AND performed_on = ? ORDER BY id`,
    )
    .all(userId, date) as Activity[]
}

export function addActivity(
  userId: number,
  date: string,
  kind: { name: string; mets: number },
  minutes: number,
) {
  db.prepare(
    `INSERT INTO activities (user_id, performed_on, kind, minutes, mets)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(userId, date, kind.name, minutes, kind.mets)
}

export function deleteActivity(userId: number, id: number): boolean {
  const result = db
    .prepare('DELETE FROM activities WHERE id = ? AND user_id = ?')
    .run(id, userId)
  return result.changes > 0
}

export function updateActivity(
  userId: number,
  id: number,
  kind: { name: string; mets: number },
  minutes: number,
): boolean {
  const result = db
    .prepare(
      `UPDATE activities SET kind = ?, mets = ?, minutes = ?
       WHERE id = ? AND user_id = ?`,
    )
    .run(kind.name, kind.mets, minutes, id, userId)
  return result.changes > 0
}
