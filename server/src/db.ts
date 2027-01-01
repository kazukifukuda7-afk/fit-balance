import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const file = path.join(import.meta.dirname, '../fit-balance.db')
// ほかの処理が使っている間は、5秒まで待つ
export const db = new DatabaseSync(file, { timeout: 5000 })
// 消した記録がファイルの中に残らないようにする
db.exec('PRAGMA secure_delete = ON')

// user_idがNULLの種目は最初からあるもの、番号があればその人が追加したもの
const exerciseColumns = `
    id        INTEGER PRIMARY KEY,
    user_id   INTEGER REFERENCES users(id) ON DELETE CASCADE,
    name      TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 50),
    body_part TEXT NOT NULL CHECK (body_part IN ('胸', '背中', '脚', '肩', '腕', '腹')),
    mets      REAL NOT NULL CHECK (mets BETWEEN 1 AND 20),
    archived  INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1))
`

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    sex        TEXT NOT NULL CHECK (sex IN ('male', 'female')),
    birth_date TEXT NOT NULL,
    height_cm  REAL NOT NULL,
    weight_kg  REAL NOT NULL
  );

  CREATE TABLE IF NOT EXISTS accounts (
    user_id       INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    login_id      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS exercises (${exerciseColumns});

  CREATE TABLE IF NOT EXISTS workouts (
    id           INTEGER PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exercise_id  INTEGER NOT NULL REFERENCES exercises(id),
    performed_on TEXT NOT NULL,
    mets         REAL NOT NULL,
    rest_seconds INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS workout_sets (
    workout_id INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    set_no     INTEGER NOT NULL,
    weight_kg  REAL NOT NULL CHECK (weight_kg BETWEEN 0 AND 500),
    reps       INTEGER NOT NULL CHECK (reps BETWEEN 1 AND 999),
    PRIMARY KEY (workout_id, set_no)
  );

  CREATE TABLE IF NOT EXISTS meals (
    id        INTEGER PRIMARY KEY,
    user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    eaten_on  TEXT NOT NULL,
    name      TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 50),
    kcal      INTEGER NOT NULL CHECK (kcal BETWEEN 0 AND 10000),
    protein_g REAL CHECK (protein_g BETWEEN 0 AND 1000),
    fat_g     REAL CHECK (fat_g BETWEEN 0 AND 1000),
    carbs_g   REAL CHECK (carbs_g BETWEEN 0 AND 1000)
  );

  CREATE TABLE IF NOT EXISTS settings (
    user_id        INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    rest_seconds   INTEGER NOT NULL CHECK (rest_seconds BETWEEN 0 AND 900),
    kcal_adjust    INTEGER NOT NULL CHECK (kcal_adjust BETWEEN -1000 AND 1000),
    protein_per_kg REAL NOT NULL CHECK (protein_per_kg BETWEEN 0 AND 5),
    fat_ratio      REAL NOT NULL CHECK (fat_ratio BETWEEN 0 AND 1)
  );

  CREATE TABLE IF NOT EXISTS body_logs (
    user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    logged_on TEXT NOT NULL,
    weight_kg REAL NOT NULL CHECK (weight_kg BETWEEN 20 AND 300),
    PRIMARY KEY (user_id, logged_on)
  );

  CREATE TABLE IF NOT EXISTS activities (
    id           INTEGER PRIMARY KEY,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    performed_on TEXT NOT NULL,
    kind         TEXT NOT NULL,
    minutes      INTEGER NOT NULL CHECK (minutes BETWEEN 1 AND 1440),
    mets         REAL NOT NULL
  );
`)

const hasColumn = (table: string, column: string) =>
  db
    .prepare('SELECT name FROM pragma_table_info(?) WHERE name = ?')
    .get(table, column) !== undefined

// 前に作ったworkoutsの表に、メモの列がなければ足す
if (!hasColumn('workouts', 'memo')) {
  db.exec("ALTER TABLE workouts ADD COLUMN memo TEXT NOT NULL DEFAULT ''")
}

// 前に作ったexercisesの表は、種目の番号を変えずに新しい形へ移す
if (!hasColumn('exercises', 'user_id')) {
  db.exec(`
    PRAGMA foreign_keys = OFF;
    BEGIN;
    CREATE TABLE new_exercises (${exerciseColumns});
    INSERT INTO new_exercises (id, name, body_part, mets)
      SELECT id, name, body_part, mets FROM exercises;
    DROP TABLE exercises;
    ALTER TABLE new_exercises RENAME TO exercises;
    COMMIT;
    PRAGMA foreign_keys = ON;
  `)
}

// 同じ人の一覧に、同じ名前の種目を2つ作らない
db.exec(`
  CREATE UNIQUE INDEX IF NOT EXISTS exercises_name
  ON exercises (COALESCE(user_id, 0), name) WHERE archived = 0
`)

// 人物と日付で探すのを速くする
db.exec(`
  CREATE INDEX IF NOT EXISTS workouts_by_day ON workouts (user_id, performed_on);
  CREATE INDEX IF NOT EXISTS activities_by_day ON activities (user_id, performed_on);
  CREATE INDEX IF NOT EXISTS meals_by_day ON meals (user_id, eaten_on);
`)

// 途中で失敗したら、全部なかったことにする
export function transaction(work: () => void) {
  db.exec('BEGIN')
  try {
    work()
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
