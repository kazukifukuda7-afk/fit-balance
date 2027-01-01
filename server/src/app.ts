import path from 'node:path'
import express, { type ErrorRequestHandler } from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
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

// 同じ接続元からの追加、変更、削除は、15分に200回まで
const changeLimit = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    // 見るだけの通信と、保存しない計算は数えない
    skip: (req) => req.method === 'GET' || req.path.endsWith('/preview'),
    message: { message: '操作が多すぎます。15分ほど待ってください' },
  })

// 詳しい内容はサーバーの記録にだけ残し、画面には返さない
const onError: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error)
    return
  }
  const isBadRequest = error.status >= 400 && error.status < 500
  if (!isBadRequest) console.error(error)
  res
    .status(isBadRequest ? error.status : 500)
    .json({ message: isBadRequest ? '送った内容が正しくありません' : 'エラーが起きました' })
}

export function createApp() {
  const app = express()

  // 公開先では、手前にある中継を1つだけ信じて、接続元を見分ける
  if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1)

  // 読み込めるものを、自分のサイトの中だけにする
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }))
  app.use('/api', changeLimit())
  app.use(express.json())

  // 人物ごとの受付に進む前に、その人がいるか確かめる
  app.use('/api/users/:userId', (req, res, next) => {
    const user = db
      .prepare('SELECT id FROM users WHERE id = ?')
      .get(Number(req.params.userId))
    if (user) next()
    else res.status(404).json({ message: '人物が見つかりません' })
  })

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

  app.use('/api', (req, res) => {
    res.status(404).json({ message: '見つかりません' })
  })

  const clientDist = path.join(import.meta.dirname, '../../client/dist')
  app.use(express.static(clientDist))
  app.use(onError)

  return app
}
