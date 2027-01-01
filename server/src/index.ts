import path from 'node:path'
import express from 'express'
import { db } from './db.ts'
import { ageOn, bmr, dailyBurn, targets, type Sex } from './domain/calc.ts'

type UserRow = {
  id: number
  name: string
  sex: Sex
  birth_date: string
  height_cm: number
  weight_kg: number
}

const app = express()
const port = Number(process.env.PORT) || 3000

app.get('/api/health', (req, res) => {
  res.json({ message: 'サーバーとつながりました' })
})

app.get('/api/users', (req, res) => {
  const users = db.prepare('SELECT * FROM users ORDER BY id').all()
  res.json(users)
})

app.get('/api/users/:userId/days/:date', (req, res) => {
  const { userId, date } = req.params
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as
    | UserRow
    | undefined

  if (!user) {
    res.status(404).json({ message: '人物が見つかりません' })
    return
  }

  const age = ageOn(user.birth_date, date)
  const bmrKcal = bmr(user.sex, user.weight_kg, user.height_cm, age)
  const burnKcal = dailyBurn(bmrKcal, 0)
  const goal = { kcalAdjust: 300, proteinPerKg: 2, fatRatio: 0.25 }

  res.json({
    name: user.name,
    age,
    heightCm: user.height_cm,
    weightKg: user.weight_kg,
    bmrKcal,
    burnKcal,
    target: targets(burnKcal, user.weight_kg, goal),
  })
})

const clientDist = path.join(import.meta.dirname, '../../client/dist')
app.use(express.static(clientDist))

app.listen(port, () => {
  console.log(`サーバー起動：http://localhost:${port}`)
})