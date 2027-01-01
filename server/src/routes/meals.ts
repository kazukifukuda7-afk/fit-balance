import { Router } from 'express'
import { db } from '../db.ts'
import { mealInput } from '../inputs.ts'
import { addMeal, deleteMeal, updateMeal } from '../repositories/meals.ts'

export const mealRoutes = Router()

mealRoutes.post('/users/:userId/meals', (req, res) => {
  const userId = Number(req.params.userId)
  const input = mealInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId)
  if (!user) {
    res.status(404).json({ message: '人物が見つかりません' })
    return
  }

  addMeal(userId, input.data.date, input.data)
  res.status(201).json({ message: '保存しました' })
})

mealRoutes.delete('/users/:userId/meals/:id', (req, res) => {
  const deleted = deleteMeal(Number(req.params.userId), Number(req.params.id))
  res.status(deleted ? 200 : 404).json({ deleted })
})

mealRoutes.put('/users/:userId/meals/:id', (req, res) => {
  const input = mealInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const { userId, id } = req.params
  const updated = updateMeal(Number(userId), Number(id), input.data)
  res.status(updated ? 200 : 404).json({ updated })
})
