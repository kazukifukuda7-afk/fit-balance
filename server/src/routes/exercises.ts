import { Router } from 'express'
import { z } from 'zod'
import { db } from '../db.ts'
import {
  addExercise,
  listExercises,
  updateExercise,
} from '../repositories/exercises.ts'

const name = z.string().trim().min(1).max(50)
const mets = z.number().min(1).max(20)

const newExercise = z.object({
  name,
  bodyPart: z.enum(['胸', '背中', '脚', '肩', '腕', '腹']),
  mets,
})

const exerciseChange = z.object({
  name: name.optional(),
  mets: mets.optional(),
  archived: z.boolean().optional(),
})

export const exerciseRoutes = Router()

exerciseRoutes.get('/users/:userId/exercises', (req, res) => {
  res.json(listExercises(Number(req.params.userId)))
})

exerciseRoutes.post('/users/:userId/exercises', (req, res) => {
  const userId = Number(req.params.userId)
  const input = newExercise.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId)
  if (!user) {
    res.status(404).json({ message: '人物が見つかりません' })
    return
  }

  if (isNameUsed(userId, input.data.name)) {
    res.status(409).json({ message: '同じ名前の種目があります' })
    return
  }

  addExercise(userId, input.data)
  res.status(201).json({ message: '保存しました' })
})

// 直せるのは、自分で追加した種目だけ
exerciseRoutes.patch('/users/:userId/exercises/:id', (req, res) => {
  const userId = Number(req.params.userId)
  const id = Number(req.params.id)
  const input = exerciseChange.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const current = listExercises(userId).find((e) => e.id === id && e.own)
  if (!current) {
    res.status(404).json({ message: '種目が見つかりません' })
    return
  }

  const next = { ...current, ...input.data }
  if (!next.archived && isNameUsed(userId, next.name, id)) {
    res.status(409).json({ message: '同じ名前の種目があります' })
    return
  }

  updateExercise(userId, next)
  res.json({ message: '保存しました' })
})

// 隠した種目の名前は、もう一度使える
function isNameUsed(userId: number, name: string, exceptId?: number) {
  return listExercises(userId).some(
    (e) => e.name === name && !e.archived && e.id !== exceptId,
  )
}
