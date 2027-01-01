import { createHash, randomBytes } from 'node:crypto'
import { db } from '../db.ts'

export const SESSION_DAYS = 7

export type Account = { userId: number; loginId: string; passwordHash: string }

export function findAccount(loginId: string): Account | undefined {
  return db
    .prepare(
      `SELECT user_id AS userId, login_id AS loginId, password_hash AS passwordHash
       FROM accounts WHERE login_id = ?`,
    )
    .get(loginId) as Account | undefined
}

export function getLoginId(userId: number): string | undefined {
  const row = db
    .prepare('SELECT login_id AS loginId FROM accounts WHERE user_id = ?')
    .get(userId) as { loginId: string } | undefined
  return row?.loginId
}

// データベースが盗まれてもログインに使えないよう、合言葉はハッシュで保存する
const toTokenHash = (token: string) =>
  createHash('sha256').update(token).digest('hex')

// ログイン中の印になる合言葉を作る
export function addSession(userId: number): string {
  db.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now')").run()
  const token = randomBytes(32).toString('hex')
  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES (?, ?, datetime('now', ?))`,
  ).run(toTokenHash(token), userId, `+${SESSION_DAYS} days`)
  return token
}

export function findSessionUser(token: string): number | null {
  const row = db
    .prepare(
      `SELECT user_id AS userId FROM sessions
       WHERE token_hash = ? AND expires_at > datetime('now')`,
    )
    .get(toTokenHash(token)) as { userId: number } | undefined
  return row?.userId ?? null
}

export function deleteSession(token: string) {
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(toTokenHash(token))
}
