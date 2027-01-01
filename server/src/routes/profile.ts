import { Router } from 'express'
import { bodyInput, bodyLogInput, settingsInput } from '../inputs.ts'
import {
  deleteBodyLog,
  getBody,
  getSettings,
  listBodyLogs,
  saveBody,
  saveBodyLog,
  saveSettings,
} from '../repositories/profile.ts'

export const profileRoutes = Router()

profileRoutes.get('/users/:userId/profile', (req, res) => {
  const userId = Number(req.params.userId)
  res.json({
    body: getBody(userId),
    settings: getSettings(userId),
    bodyLogs: listBodyLogs(userId),
  })
})

profileRoutes.put('/users/:userId/profile', (req, res) => {
  const input = settingsInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }
  saveSettings(Number(req.params.userId), input.data)
  res.json({ message: '保存しました' })
})

profileRoutes.put('/users/:userId/body', (req, res) => {
  const input = bodyInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }
  saveBody(Number(req.params.userId), input.data)
  res.json({ message: '保存しました' })
})

profileRoutes.put('/users/:userId/body-logs/:date', (req, res) => {
  const input = bodyLogInput.safeParse({
    date: req.params.date,
    weightKg: req.body?.weightKg,
  })
  if (!input.success) {
    res.status(400).json({ message: '入力した値を確認してください' })
    return
  }
  saveBodyLog(Number(req.params.userId), input.data)
  res.json({ message: '保存しました' })
})

profileRoutes.delete('/users/:userId/body-logs/:date', (req, res) => {
  const deleted = deleteBodyLog(Number(req.params.userId), req.params.date)
  res.status(deleted ? 200 : 404).json({ deleted })
})
