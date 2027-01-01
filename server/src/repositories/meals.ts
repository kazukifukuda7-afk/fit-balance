import { db } from '../db.ts'

export type MealInput = {
  name: string
  kcal: number
  protein: number | null
  fat: number | null
  carbs: number | null
}
export type Meal = MealInput & { id: number }

export function listMeals(userId: number, date: string): Meal[] {
  return db
    .prepare(
      `SELECT id, name, kcal, protein_g AS protein, fat_g AS fat, carbs_g AS carbs
       FROM meals WHERE user_id = ? AND eaten_on = ? ORDER BY id`,
    )
    .all(userId, date) as Meal[]
}

export function addMeal(userId: number, date: string, meal: MealInput) {
  db.prepare(
    `INSERT INTO meals (user_id, eaten_on, name, kcal, protein_g, fat_g, carbs_g)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(userId, date, meal.name, meal.kcal, meal.protein, meal.fat, meal.carbs)
}

export function deleteMeal(userId: number, id: number): boolean {
  const result = db
    .prepare('DELETE FROM meals WHERE id = ? AND user_id = ?')
    .run(id, userId)
  return result.changes > 0
}

export function updateMeal(userId: number, id: number, meal: MealInput): boolean {
  const result = db
    .prepare(
      `UPDATE meals SET name = ?, kcal = ?, protein_g = ?, fat_g = ?, carbs_g = ?
       WHERE id = ? AND user_id = ?`,
    )
    .run(meal.name, meal.kcal, meal.protein, meal.fat, meal.carbs, id, userId)
  return result.changes > 0
}
