import { Router } from 'express'
import { z } from 'zod'
import { db } from '../db.ts'
import { addWorkout, deleteWorkout, listExercises } from '../repositories/workouts.ts'

const REST_SECONDS = 120

const workoutInput = z.object({
  exerciseId: z.number().int(),
  date: z.iso.date(),
  sets: z
    .array(
      z.object({
        weightKg: z.number().min(0).max(500),
        reps: z.number().int().min(1).max(999),
      }),
    )
    .min(1)
    .max(50),
})

export const workoutRoutes = Router()

workoutRoutes.get('/exercises', (req, res) => {
  res.json(listExercises())
})

workoutRoutes.post('/users/:userId/workouts', (req, res) => {
  const userId = Number(req.params.userId)
  const input = workoutInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId)
  const exercise = listExercises().find((e) => e.id === input.data.exerciseId)
  if (!user || !exercise) {
    res.status(404).json({ message: '人物か種目が見つかりません' })
    return
  }

  addWorkout(userId, input.data.date, exercise, REST_SECONDS, input.data.sets)
  res.status(201).json({ message: '保存しました' })
})

workoutRoutes.delete('/users/:userId/workouts/:id', (req, res) => {
  const deleted = deleteWorkout(Number(req.params.userId), Number(req.params.id))
  res.status(deleted ? 200 : 404).json({ deleted })
})