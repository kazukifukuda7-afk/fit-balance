import { db } from './db.ts'
import { exercises } from './exerciseList.ts'

const insert = db.prepare(
  'INSERT OR IGNORE INTO exercises (body_part, name, mets) VALUES (?, ?, ?)',
)
for (const exercise of exercises) {
  insert.run(...exercise)
}
