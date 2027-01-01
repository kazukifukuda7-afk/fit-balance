import { Router } from 'express'
import { activityKinds } from '../activityKinds.ts'
import { db } from '../db.ts'
import { activityInput } from '../inputs.ts'
import {
  addActivity,
  deleteActivity,
  updateActivity,
} from '../repositories/activities.ts'

export const activityRoutes = Router()

activityRoutes.get('/activity-kinds', (req, res) => {
  res.json(activityKinds)
})

activityRoutes.post('/users/:userId/activities', (req, res) => {
  const userId = Number(req.params.userId)
  const input = activityInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(userId)
  const kind = activityKinds.find((k) => k.name === input.data.kind)
  if (!user || !kind) {
    res.status(404).json({ message: '人物か運動が見つかりません' })
    return
  }

  addActivity(userId, input.data.date, kind, input.data.minutes)
  res.status(201).json({ message: '保存しました' })
})

activityRoutes.delete('/users/:userId/activities/:id', (req, res) => {
  const deleted = deleteActivity(Number(req.params.userId), Number(req.params.id))
  res.status(deleted ? 200 : 404).json({ deleted })
})

activityRoutes.put('/users/:userId/activities/:id', (req, res) => {
  const input = activityInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }

  const { userId, id } = req.params
  const kind = activityKinds.find((k) => k.name === input.data.kind)
  const updated =
    kind !== undefined &&
    updateActivity(Number(userId), Number(id), kind, input.data.minutes)
  res.status(updated ? 200 : 404).json({ updated })
})
