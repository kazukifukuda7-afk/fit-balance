import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const file = path.join(import.meta.dirname, '../fit-balance.db')
export const db = new DatabaseSync(file)

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    sex        TEXT NOT NULL CHECK (sex IN ('male', 'female')),
    birth_date TEXT NOT NULL,
    height_cm  REAL NOT NULL,
    weight_kg  REAL NOT NULL
  )
`)