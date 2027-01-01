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
  );

  CREATE TABLE IF NOT EXISTS exercises (
    id        INTEGER PRIMARY KEY,
    name      TEXT NOT NULL UNIQUE,
    body_part TEXT NOT NULL CHECK (body_part IN ('胸', '背中', '脚', '肩', '腕', '腹')),
    mets      REAL NOT NULL
  );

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
`)