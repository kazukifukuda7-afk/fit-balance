import { Router } from 'express'
import { z } from 'zod'
import { db } from '../db.ts'
import { exerciseKcal, workoutHours } from '../domain/calc.ts'
import { getSettings, getWeight } from '../repositories/profile.ts'
import { findExercise } from '../repositories/exercises.ts'
import {
  addWorkout,
  deleteWorkout,
  listWorkoutDates,
  updateWorkout,
} from '../repositories/workouts.ts'
import { recordDate } from '../today.ts'

const workoutInput = z.object({
  exerciseId: z.number().int(),
  date: recordDate,
  memo: z.string().trim().max(200).default(''),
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

workoutRoutes.get('/users/:userId/calendar', (req, res) => {
  const month = z.string().regex(/^\d{4}-\d{2}$/).safeParse(req.query.month)
  if (!month.success) {
    res.status(400).json({ message: '月の形が正しくありません' })
    return
  }
  res.json(listWorkoutDates(Number(req.params.userId), month.data))
})

workoutRoutes.post('/users/:userId/workouts', (req, res) => {
  const userId = Number(req.params.userId)
  const input = workoutInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId)
  const exercise = findExercise(userId, input.data.exerciseId)
  if (!user || !exercise) {
    res.status(404).json({ message: '人物か種目が見つかりません' })
    return
  }

  const { restSeconds } = getSettings(userId)
  const { date, sets, memo } = input.data
  addWorkout(userId, date, exercise, restSeconds, sets, memo)
  res.status(201).json({ message: '保存しました' })
})

// 保存せずに、消費カロリーだけを計算する
workoutRoutes.post('/users/:userId/workouts/preview', (req, res) => {
  const input = workoutInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const userId = Number(req.params.userId)
  const weightKg = getWeight(userId, input.data.date)
  const exercise = findExercise(userId, input.data.exerciseId)
  if (weightKg === null || !exercise) {
    res.status(404).json({ message: '人物か種目が見つかりません' })
    return
  }

  const reps = input.data.sets.map((set) => set.reps)
  const hours = workoutHours(reps, getSettings(userId).restSeconds)
  res.json({ kcal: exerciseKcal(exercise.mets, weightKg, hours) })
})

workoutRoutes.delete('/users/:userId/workouts/:id', (req, res) => {
  const deleted = deleteWorkout(Number(req.params.userId), Number(req.params.id))
  res.status(deleted ? 200 : 404).json({ deleted })
})

workoutRoutes.put('/users/:userId/workouts/:id', (req, res) => {
  const input = workoutInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const { exerciseId, sets, memo } = input.data
  const { userId, id } = req.params
  const exercise = findExercise(Number(userId), exerciseId)
  const updated =
    exercise !== undefined &&
    updateWorkout(Number(userId), Number(id), exercise, sets, memo)
  res.status(updated ? 200 : 404).json({ updated })
})
