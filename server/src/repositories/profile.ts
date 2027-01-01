import { db } from '../db.ts'
import { weightOn, type BodyLog } from '../domain/calc.ts'

export type Settings = {
  restSeconds: number
  kcalAdjust: number
  proteinPerKg: number
  fatRatio: number
}

const defaults: Settings = {
  restSeconds: 120,
  kcalAdjust: 300,
  proteinPerKg: 2,
  fatRatio: 0.25,
}

export function getSettings(userId: number): Settings {
  const row = db
    .prepare(
      `SELECT rest_seconds AS restSeconds, kcal_adjust AS kcalAdjust,
              protein_per_kg AS proteinPerKg, fat_ratio AS fatRatio
       FROM settings WHERE user_id = ?`,
    )
    .get(userId) as Settings | undefined
  return row ?? defaults
}

export function saveSettings(userId: number, s: Settings) {
  db.prepare(
    `INSERT OR REPLACE INTO settings
       (user_id, rest_seconds, kcal_adjust, protein_per_kg, fat_ratio)
     VALUES (?, ?, ?, ?, ?)`,
  ).run(userId, s.restSeconds, s.kcalAdjust, s.proteinPerKg, s.fatRatio)
}

export function listBodyLogs(userId: number): BodyLog[] {
  return db
    .prepare(
      `SELECT logged_on AS date, weight_kg AS weightKg
       FROM body_logs WHERE user_id = ? ORDER BY logged_on DESC`,
    )
    .all(userId) as BodyLog[]
}

export function saveBodyLog(userId: number, log: BodyLog) {
  db.prepare(
    'INSERT OR REPLACE INTO body_logs (user_id, logged_on, weight_kg) VALUES (?, ?, ?)',
  ).run(userId, log.date, log.weightKg)
}

export function deleteBodyLog(userId: number, date: string): boolean {
  const result = db
    .prepare('DELETE FROM body_logs WHERE user_id = ? AND logged_on = ?')
    .run(userId, date)
  return result.changes > 0
}

// その日の計算に使う体重。人物がいなければnull
export function getWeight(userId: number, date: string): number | null {
  const user = db
    .prepare('SELECT weight_kg AS weightKg FROM users WHERE id = ?')
    .get(userId) as { weightKg: number } | undefined
  return user ? weightOn(listBodyLogs(userId), user.weightKg, date) : null
}