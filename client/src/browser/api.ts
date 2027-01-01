import { activityKinds } from '../../../server/src/activityKinds.ts'
import { exerciseKcal, weightOn, workoutHours } from '../../../server/src/domain/calc.ts'
import { summarizeDay } from '../../../server/src/domain/day.ts'
import {
  activityInput,
  bodyInput,
  bodyLogInput,
  exerciseChange,
  mealInput,
  monthInput,
  newExercise,
  settingsInput,
  workoutInput,
} from '../../../server/src/inputs.ts'
import {
  builtIn,
  loadPerson,
  personIds,
  resetPerson,
  savePerson,
  type Person,
} from './store.ts'

// サーバーの代わりに、ブラウザの中で記録を読み書きする（GitHub Pages版）。
// URLと返事の形は、server/src/app.ts と同じにする

type Reply = { status: number; body: unknown }

const ok = (body: unknown): Reply => ({ status: 200, body })
const saved = ok({ message: '保存しました' })
const created: Reply = { status: 201, body: { message: '保存しました' } }
const wrong: Reply = { status: 400, body: { message: '入力した値を確認してください' } }
const missing: Reply = { status: 404, body: { message: '見つかりません' } }
const sameName: Reply = { status: 409, body: { message: '同じ名前の種目があります' } }

export function handle(
  storage: Storage,
  method: string,
  url: string,
  data?: unknown,
): Reply {
  const { pathname, searchParams } = new URL(url, 'http://browser')
  // /api/users/1/meals/2 を、['users', '1', 'meals', '2'] に分ける
  const [root, userId, kind = '', key = ''] = pathname.split('/').slice(2)

  if (root === 'activity-kinds') return ok(activityKinds)
  if (root !== 'users') return missing
  if (userId === undefined) {
    return ok(
      personIds.map((id) => {
        const { name, heightCm, weightKg } = loadPerson(storage, id)
        return { id, name, heightCm, weightKg }
      }),
    )
  }

  const id = Number(userId)
  if (!personIds.includes(id)) return missing

  if (kind === 'reset' && method === 'POST') {
    resetPerson(storage, id)
    return ok({ done: true })
  }

  const person = loadPerson(storage, id)
  if (method === 'GET') return read(person, kind, key, searchParams.get('month'))
  if (kind === 'workouts' && key === 'preview') return preview(person, data)

  const reply = change(person, method, kind, key, data)
  if (reply.status < 300) savePerson(storage, id, person)
  return reply
}

const listExercises = (person: Person) => [...builtIn, ...person.exercises]

function read(person: Person, kind: string, key: string, month: string | null): Reply {
  if (kind === 'exercises') return ok(listExercises(person))

  if (kind === 'profile') {
    const { sex, birthDate, heightCm, settings, bodyLogs } = person
    return ok({
      body: { sex, birthDate, heightCm },
      settings,
      bodyLogs: [...bodyLogs].sort((a, b) => b.date.localeCompare(a.date)),
    })
  }

  if (kind === 'calendar') {
    if (!monthInput.safeParse(month).success) return wrong
    const dates = [...person.workouts, ...person.activities]
      .map((record) => record.date)
      .filter((date) => date.startsWith(`${month}-`))
    return ok([...new Set(dates)].sort())
  }

  if (kind === 'days') {
    const names = new Map(listExercises(person).map((e) => [e.id, e.name]))
    const workouts = onDay(person.workouts, key).map((workout) => ({
      ...workout,
      name: names.get(workout.exerciseId)!,
    }))
    return ok(
      summarizeDay(key, person, person.settings, {
        bodyLogs: person.bodyLogs,
        workouts,
        activities: onDay(person.activities, key),
        meals: onDay(person.meals, key),
      }),
    )
  }
  return missing
}

// その日の記録だけを、日付を外して返す
function onDay<T extends { date: string }>(records: T[], day: string) {
  return records
    .filter((record) => record.date === day)
    .map(({ date, ...record }) => record)
}

// 保存せずに、消費カロリーだけを計算する
function preview(person: Person, data: unknown): Reply {
  const input = workoutInput.safeParse(data)
  if (!input.success) return wrong
  const { date, exerciseId, sets } = input.data
  const exercise = listExercises(person).find((e) => e.id === exerciseId)
  if (!exercise) return missing

  const weightKg = weightOn(person.bodyLogs, person.weightKg, date)
  const hours = workoutHours(sets.map((set) => set.reps), person.settings.restSeconds)
  return ok({ kcal: exerciseKcal(exercise.mets, weightKg, hours) })
}

// personを書き換える。保存するのは、うまくいったときだけ
function change(
  person: Person,
  method: string,
  kind: string,
  key: string,
  data: unknown,
): Reply {
  if (kind === 'profile' && method === 'PUT') {
    const input = settingsInput.safeParse(data)
    if (!input.success) return wrong
    person.settings = input.data
    return saved
  }

  if (kind === 'body' && method === 'PUT') {
    const input = bodyInput.safeParse(data)
    if (!input.success) return wrong
    Object.assign(person, input.data)
    return saved
  }

  if (kind === 'body-logs') return changeBodyLog(person, method, key, data)
  if (kind === 'exercises') return changeExercise(person, method, Number(key), data)

  if (kind !== 'workouts' && kind !== 'activities' && kind !== 'meals') return missing

  if (method === 'DELETE') {
    const index = person[kind].findIndex((record) => record.id === Number(key))
    if (index === -1) return missing
    person[kind].splice(index, 1)
    return ok({ deleted: true })
  }
  // 番号なしのPOSTは追加、番号ありのPUTは修正
  if (method !== (key ? 'PUT' : 'POST')) return missing
  const id = key ? Number(key) : null
  if (kind === 'workouts') return saveWorkout(person, id, data)
  if (kind === 'activities') return saveActivity(person, id, data)
  return saveMeal(person, id, data)
}

function saveWorkout(person: Person, id: number | null, data: unknown): Reply {
  const input = workoutInput.safeParse(data)
  if (!input.success) return wrong
  const { exerciseId, date, memo, sets } = input.data
  const exercise = listExercises(person).find((e) => e.id === exerciseId)
  if (!exercise) return missing

  if (id === null) {
    const { restSeconds } = person.settings
    const { mets } = exercise
    person.workouts.push({
      id: person.nextId++,
      date,
      exerciseId,
      mets,
      restSeconds,
      memo,
      sets,
    })
    return created
  }

  const workout = person.workouts.find((w) => w.id === id)
  if (!workout) return missing
  // 種目が同じなら、記録した時点の運動強度を残す
  if (workout.exerciseId !== exerciseId) workout.mets = exercise.mets
  Object.assign(workout, { exerciseId, memo, sets })
  return ok({ updated: true })
}

function saveActivity(person: Person, id: number | null, data: unknown): Reply {
  const input = activityInput.safeParse(data)
  if (!input.success) return wrong
  const { date, minutes } = input.data
  const found = activityKinds.find((k) => k.name === input.data.kind)
  if (!found) return missing
  const values = { kind: found.name, minutes, mets: found.mets }

  if (id === null) {
    person.activities.push({ id: person.nextId++, date, ...values })
    return created
  }
  const activity = person.activities.find((a) => a.id === id)
  if (!activity) return missing
  Object.assign(activity, values)
  return ok({ updated: true })
}

function saveMeal(person: Person, id: number | null, data: unknown): Reply {
  const input = mealInput.safeParse(data)
  if (!input.success) return wrong
  const { date, ...values } = input.data

  if (id === null) {
    person.meals.push({ id: person.nextId++, date, ...values })
    return created
  }
  const meal = person.meals.find((m) => m.id === id)
  if (!meal) return missing
  Object.assign(meal, values)
  return ok({ updated: true })
}

function changeBodyLog(
  person: Person,
  method: string,
  date: string,
  data: unknown,
): Reply {
  const others = person.bodyLogs.filter((log) => log.date !== date)

  if (method === 'DELETE') {
    if (others.length === person.bodyLogs.length) return missing
    person.bodyLogs = others
    return ok({ deleted: true })
  }
  if (method !== 'PUT') return missing
  const input = bodyLogInput.safeParse({ ...(data as object), date })
  if (!input.success) return wrong
  person.bodyLogs = [...others, input.data]
  return saved
}

function changeExercise(
  person: Person,
  method: string,
  id: number,
  data: unknown,
): Reply {
  // 隠した種目の名前は、もう一度使える
  const isNameUsed = (name: string) =>
    listExercises(person).some((e) => e.name === name && !e.archived && e.id !== id)

  if (method === 'POST') {
    const input = newExercise.safeParse(data)
    if (!input.success) return wrong
    if (isNameUsed(input.data.name)) return sameName
    const added = { id: person.nextId++, ...input.data, own: true, archived: false }
    person.exercises.push(added)
    return created
  }
  if (method !== 'PATCH') return missing

  const input = exerciseChange.safeParse(data)
  if (!input.success) return wrong
  // 直せるのは、自分で追加した種目だけ
  const exercise = person.exercises.find((e) => e.id === id)
  if (!exercise) return missing
  const next = { ...exercise, ...input.data }
  if (!next.archived && isNameUsed(next.name)) return sameName
  Object.assign(exercise, next)
  return saved
}
