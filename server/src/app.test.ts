import type { AddressInfo } from 'node:net'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { createApp } from './app.ts'
import { db } from './db.ts'
import { resetSample } from './sample.ts'
import { daysAgo, today } from './today.ts'

let server: ReturnType<ReturnType<typeof createApp>['listen']>
let first: string // 1人目のURL
let second: string // 2人目のURL

// 毎回、架空の20人を入れ直したところから始める
beforeEach(async () => {
  resetSample()
  server = createApp().listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const { body } = await call('GET', '/users')
  first = `/users/${body[0].id}`
  second = `/users/${body[1].id}`
})

afterEach(() => new Promise((resolve) => server.close(resolve)))

async function call(method: string, url: string, data?: unknown) {
  const { port } = server.address() as AddressInfo
  const res = await fetch(`http://localhost:${port}/api${url}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  })
  return { status: res.status, body: await res.json() }
}

const status = async (...args: Parameters<typeof call>) =>
  (await call(...args)).status
const day = async (person: string, date = today()) =>
  (await call('GET', `${person}/days/${date}`)).body

const meal = { date: today(), name: 'おにぎり', kcal: 180, protein: 3, fat: 1, carbs: 39 }
const workout = (exerciseId: number, sets = [{ weightKg: 60, reps: 10 }]) => ({
  date: today(),
  exerciseId,
  memo: '',
  sets,
})
const benchPress = async () =>
  (await call('GET', `${first}/exercises`)).body.find(
    (e: { name: string }) => e.name === 'ベンチプレス',
  ).id

test('本物の記録ではなく、メモリの上で試している', () => {
  expect(db.location()).toBe(null)
})

test.each([
  ['kcal', 0, 10000, -1, 10001],
  ['protein', 0, 1000, -0.1, 1000.1],
  ['fat', 0, 1000, -0.1, 1000.1],
  ['carbs', 0, 1000, -0.1, 1000.1],
  ['name', 'あ', 'あ'.repeat(50), '', 'あ'.repeat(51)],
  ['date', '2020-01-01', today(), '2027-02-30', daysAgo(-1)],
])('A-01 食事の%sの範囲', async (key, min, max, tooSmall, tooBig) => {
  const post = (value: unknown) =>
    status('POST', `${first}/meals`, { ...meal, [key]: value })
  expect(await post(min)).toBe(201)
  expect(await post(max)).toBe(201)
  expect(await post(tooSmall)).toBe(400)
  expect(await post(tooBig)).toBe(400)
})

test.each([
  ['weightKg', 0, 500, -1, 501],
  ['reps', 1, 999, 0, 1000],
])('A-01 筋トレの%sの範囲', async (key, min, max, tooSmall, tooBig) => {
  const id = await benchPress()
  const post = (value: number) =>
    status(
      'POST',
      `${first}/workouts`,
      workout(id, [{ weightKg: 60, reps: 10, [key]: value }]),
    )
  expect(await post(min)).toBe(201)
  expect(await post(max)).toBe(201)
  expect(await post(tooSmall)).toBe(400)
  expect(await post(tooBig)).toBe(400)
})

test('A-01 運動の時間、体重、目標、体の情報の範囲', async () => {
  const activity = { date: today(), kind: '歩く（ふつう）' }
  const goal = { restSeconds: 120, kcalAdjust: 300, proteinPerKg: 2, fatRatio: 0.25 }
  const body = { sex: 'male', birthDate: '2000-01-01', heightCm: 170 }
  const log = `${first}/body-logs/${today()}`

  for (const [method, url, ok, wrong] of [
    ['POST', `${first}/activities`, { ...activity, minutes: 1440 }, { ...activity, minutes: 1441 }],
    ['PUT', log, { weightKg: 20 }, { weightKg: 19.9 }],
    ['PUT', log, { weightKg: 300 }, { weightKg: 300.1 }],
    ['PUT', `${first}/profile`, goal, { ...goal, kcalAdjust: 1001 }],
    ['PUT', `${first}/body`, body, { ...body, heightCm: 250.1 }],
    ['PUT', `${first}/body`, body, { ...body, birthDate: today() }],
  ] as const) {
    expect(await status(method, url, ok)).toBeLessThan(300)
    expect(await status(method, url, wrong)).toBe(400)
  }
})

test('A-02 一覧に20人が出る', async () => {
  const { body } = await call('GET', '/users')
  expect(body).toHaveLength(20)
  expect(Object.keys(body[0])).toEqual(['id', 'name', 'heightCm', 'weightKg'])
})

test('A-03 いない人は、見ることも記録することもできない', async () => {
  for (const url of ['days/' + today(), 'profile', 'exercises', 'calendar?month=2027-01']) {
    expect(await status('GET', `/users/999999/${url}`)).toBe(404)
  }
  expect(await status('POST', '/users/999999/meals', meal)).toBe(404)
  expect(await status('POST', '/users/999999/reset')).toBe(404)
})

test('A-04 ほかの人の記録は、直すことも消すこともできない', async () => {
  const exerciseId = await benchPress()
  await call('POST', `${second}/workouts`, workout(exerciseId))
  await call('POST', `${second}/activities`, {
    date: today(),
    kind: '歩く（ふつう）',
    minutes: 10,
  })
  const before = await day(second)

  const changes = {
    meals: meal,
    workouts: workout(exerciseId),
    activities: { date: today(), kind: '歩く（ふつう）', minutes: 99 },
  }
  for (const [kind, data] of Object.entries(changes)) {
    const url = `${first}/${kind}/${before[kind][0].id}`
    expect(await status('PUT', url, data)).toBe(404)
    expect(await status('DELETE', url)).toBe(404)
  }
  expect(await day(second)).toEqual(before)
})

test('A-05 ほかの人が追加した種目では記録できない', async () => {
  await call('POST', `${second}/exercises`, { name: '秘密の種目', bodyPart: '胸', mets: 4 })
  const { body } = await call('GET', `${second}/exercises`)
  const { id } = body.find((e: { name: string }) => e.name === '秘密の種目')

  expect(await status('POST', `${first}/workouts`, workout(id))).toBe(404)
  expect(await status('POST', `${second}/workouts`, workout(id))).toBe(201)
})

test('A-06 体重の記録をすべて消すと、登録したときの体重で計算する', async () => {
  const { body } = await call('GET', `${first}/profile`)
  expect(body.bodyLogs.length).toBeGreaterThan(0)
  await call('PUT', `${first}/body-logs/${today()}`, { weightKg: 90 })
  expect((await day(first)).weightKg).toBe(90)

  for (const date of [today(), ...body.bodyLogs.map((log: { date: string }) => log.date)]) {
    expect(await status('DELETE', `${first}/body-logs/${date}`)).toBe(200)
  }
  expect((await day(first)).weightKg).toBe(70)
})

test('A-07 2セット目が誤りなら、1件も保存しない', async () => {
  const sets = [
    { weightKg: 60, reps: 10 },
    { weightKg: 60, reps: 0 },
  ]
  const data = workout(await benchPress(), sets)
  expect(await status('POST', `${first}/workouts`, data)).toBe(400)
  expect((await day(first)).workouts).toEqual([])
})

test('A-08 1人目に記録しても、2人目は変わらない', async () => {
  const before = await day(second)
  expect(await status('POST', `${first}/meals`, meal)).toBe(201)
  expect((await day(first)).meals).toHaveLength(2)
  expect(await day(second)).toEqual(before)
})

test('A-09 最初の状態に戻すと、その人の記録だけが戻る', async () => {
  const before = await day(first)
  await call('POST', `${first}/meals`, meal)
  await call('POST', `${second}/meals`, meal)

  expect(await status('POST', `${first}/reset`)).toBe(200)
  const withoutId = (data: { meals: object[] }) => ({
    ...data,
    meals: data.meals.map((m) => ({ ...m, id: 0 })),
  })
  expect(withoutId(await day(first))).toEqual(withoutId(before))
  expect((await day(second)).meals).toHaveLength(2)
})

test('A-10 変更は15分に200回まで。見ることはできる', async () => {
  for (let i = 0; i < 200; i++) {
    expect(await status('POST', `${first}/meals`, {})).toBe(400)
  }
  expect(await status('POST', `${first}/meals`, meal)).toBe(429)
  expect(await status('GET', `${first}/profile`)).toBe(200)
})

test('A-11 形の崩れた内容や、ないURLでも、エラーの詳細を返さない', async () => {
  const { port } = server.address() as AddressInfo
  const res = await fetch(`http://localhost:${port}/api${first}/meals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"name":',
  })
  expect(res.status).toBe(400)
  expect(await res.json()).toEqual({ message: '送った内容が正しくありません' })
  expect(res.headers.get('content-security-policy')).toContain("script-src 'self'")
  expect(res.headers.get('x-powered-by')).toBe(null)
  expect((await call('GET', '/nothing')).body).toEqual({ message: '見つかりません' })
})
