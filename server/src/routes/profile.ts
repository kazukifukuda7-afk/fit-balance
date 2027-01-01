import { Router } from 'express'
import { z } from 'zod'
import { db } from '../db.ts'
import { ageOn } from '../domain/calc.ts'
import {
  deleteBodyLog,
  getBody,
  getSettings,
  listBodyLogs,
  saveBody,
  saveBodyLog,
  saveSettings,
} from '../repositories/profile.ts'
import { findSample } from '../sample.ts'
import { recordDate, today } from '../today.ts'

const settingsInput = z.object({
  restSeconds: z.number().int().min(0).max(900),
  kcalAdjust: z.number().int().min(-1000).max(1000),
  proteinPerKg: z.number().min(0).max(5),
  fatRatio: z.number().min(0).max(1),
})

// 計算式が大人向けなので、18歳以上だけにする
export const bodyInput = z.object({
  sex: z.enum(['male', 'female']),
  birthDate: z.iso
    .date()
    .refine((date) => date >= '1900-01-01' && ageOn(date, today()) >= 18),
  heightCm: z.number().min(100).max(250),
})

const bodyLogInput = z.object({
  date: recordDate,
  weightKg: z.number().min(20).max(300),
})

export const profileRoutes = Router()

// この下の受付に進む前に、人物がいるか確かめる
profileRoutes.param('userId', (req, res, next, userId) => {
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(Number(userId))
  if (user) next()
  else res.status(404).json({ message: '人物が見つかりません' })
})

profileRoutes.get('/users/:userId/profile', (req, res) => {
  const userId = Number(req.params.userId)
  res.json({
    isSample: findSample(userId) !== -1,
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
