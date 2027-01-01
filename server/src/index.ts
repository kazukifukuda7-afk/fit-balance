import path from 'node:path'
import express from 'express'
import { db } from './db.ts'
import './exercises.ts'
import {
  ageOn,
  balance,
  bmr,
  dailyBurn,
  exerciseKcal,
  groupSets,
  targets,
  weightOn,
  workoutHours,
  type Sex,
} from './domain/calc.ts'
import { listActivities } from './repositories/activities.ts'
import { listMeals } from './repositories/meals.ts'
import { getSettings, listBodyLogs } from './repositories/profile.ts'
import { listWorkouts } from './repositories/workouts.ts'
import { activityRoutes } from './routes/activities.ts'
import { exerciseRoutes } from './routes/exercises.ts'
import { mealRoutes } from './routes/meals.ts'
import { profileRoutes } from './routes/profile.ts'
import { workoutRoutes } from './routes/workouts.ts'
import { resetPerson } from './sample.ts'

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

app.use(express.json())
app.use('/api', exerciseRoutes)
app.use('/api', workoutRoutes)
app.use('/api', mealRoutes)
app.use('/api', activityRoutes)
app.use('/api', profileRoutes)

app.get('/api/health', (req, res) => {
  res.json({ message: 'サーバーとつながりました' })
})

// 選ぶ画面に出す、架空の人物の一覧
app.get('/api/users', (req, res) => {
  const users = db
    .prepare(
      `SELECT id, name, height_cm AS heightCm, weight_kg AS weightKg
       FROM users ORDER BY id`,
    )
    .all()
  res.json(users)
})

// 選んでいる人の記録を、最初の状態に戻す
app.post('/api/users/:userId/reset', (req, res) => {
  const done = resetPerson(Number(req.params.userId))
  res.status(done ? 200 : 404).json({ done })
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
  const weightKg = weightOn(listBodyLogs(user.id), user.weight_kg, date)
  const bmrKcal = bmr(user.sex, weightKg, user.height_cm, age)
  const workouts = listWorkouts(user.id, date).map((workout) => {
    const hours = workoutHours(workout.sets.map((set) => set.reps), workout.restSeconds)
    return {
      ...workout,
      kcal: exerciseKcal(workout.mets, weightKg, hours),
      summary: groupSets(workout.sets),
    }
  })
  const activities = listActivities(user.id, date).map((activity) => ({
    ...activity,
    kcal: exerciseKcal(activity.mets, weightKg, activity.minutes / 60),
  }))
  const exerciseTotal = [...workouts, ...activities].reduce(
    (sum, record) => sum + record.kcal,
    0,
  )
  const burnKcal = dailyBurn(bmrKcal, exerciseTotal)
  const meals = listMeals(user.id, date)
  const mealKcals = meals.map((meal) => meal.kcal)
  const goal = getSettings(user.id)

  res.json({
    name: user.name,
    age,
    heightCm: user.height_cm,
    weightKg,
    bmrKcal,
    burnKcal,
    exerciseTotal,
    workouts,
    activities,
    meals,
    intakeKcal: mealKcals.reduce((sum, kcal) => sum + kcal, 0),
    balanceKcal: balance(mealKcals, burnKcal),
    target: targets(burnKcal, weightKg, goal),
  })
})

const clientDist = path.join(import.meta.dirname, '../../client/dist')
app.use(express.static(clientDist))

app.listen(port, () => {
  console.log(`サーバー起動：http://localhost:${port}`)
})
