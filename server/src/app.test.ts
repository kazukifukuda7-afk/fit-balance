import type { AddressInfo } from 'node:net'
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { handle } from '../../client/src/browser/api.ts'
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
  memory.clear()
  server = createApp().listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const { body } = await callServer('GET', '/users')
  first = `/users/${body[0].id}`
  second = `/users/${body[1].id}`
})

afterEach(() => new Promise((resolve) => server.close(resolve)))

async function callServer(method: string, url: string, data?: unknown) {
  const { port } = server.address() as AddressInfo
  const res = await fetch(`http://localhost:${port}/api${url}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: data === undefined ? undefined : JSON.stringify(data),
  })
  return { status: res.status, body: await res.json() }
}

// ブラウザの保存場所の代わり
const memory = new Map<string, string>()
const storage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => void memory.set(key, value),
  removeItem: (key: string) => void memory.delete(key),
} as Storage

async function callBrowser(method: string, url: string, data?: unknown) {
  const { status, body } = handle(storage, method, `/api${url}`, data)
  return { status, body: JSON.parse(JSON.stringify(body)) }
}

let call = callServer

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

// サーバー版とGitHub Pages版が、同じ動きをすることを確かめる
describe.each([
  ['サーバー版', callServer],
  ['ブラウザ版', callBrowser],
])('%s', (_, version) => {
  beforeEach(async () => {
    call = version
    const { body } = await call('GET', '/users')
    first = `/users/${body[0].id}`
    second = `/users/${body[1].id}`
  })

  afterEach(() => {
    call = callServer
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
})

test('2つの版で、20人の30日分の計算がすべて同じになる', async () => {
  // 番号は版によって違うので、比べない
  const clean = (data: unknown) =>
    JSON.parse(JSON.stringify(data, (key, value) => (key === 'id' ? undefined : value)))
  const ids = async (version: typeof call) =>
    (await version('GET', '/users')).body.map((user: { id: number }) => user.id)
  const [inServer, inBrowser] = [await ids(callServer), await ids(callBrowser)]

  for (let i = 0; i < 20; i++) {
    const urls = ['profile', 'exercises', `calendar?month=${today().slice(0, 7)}`]
    for (let ago = 0; ago <= 30; ago++) urls.push(`days/${daysAgo(ago)}`)
    const readAll = (version: typeof call, id: number) =>
      Promise.all(urls.map((url) => version('GET', `/users/${id}/${url}`)))
    const expected = await readAll(callServer, inServer[i])
    expect(clean(await readAll(callBrowser, inBrowser[i]))).toEqual(clean(expected))
  }
})

test('2つの版で、同じ操作をすると同じ結果になる', async () => {
  const results = []
  for (const version of [callServer, callBrowser]) {
    memory.clear()
    const me = `/users/${(await version('GET', '/users')).body[0].id}`
    const log: unknown[] = []
    const run = async (method: string, url: string, data?: unknown) => {
      const { status, body } = await version(method, me + url, data)
      log.push([method, url.replace(/\d+$/, ''), status, method === 'GET' && status === 200 ? body : null])
      return body
    }
    const now = today()
    const set = [{ weightKg: 50, reps: 8 }]
    const bike = { name: '坂道ダッシュ', bodyPart: '脚', mets: 8 }

    await run('POST', '/exercises', bike)
    await run('POST', '/exercises', bike) // 同じ名前
    const own = (await run('GET', '/exercises')).at(-1).id
    await run('PUT', '/profile', { restSeconds: 60, kcalAdjust: -200, proteinPerKg: 1.5, fatRatio: 0.3 })
    await run('PUT', `/body-logs/${now}`, { weightKg: 71.5 })
    await run('PUT', '/body', { sex: 'female', birthDate: '1990-05-05', heightCm: 165 })
    const workout = { date: now, exerciseId: own, memo: ' メモ ', sets: set }
    const preview = await run('POST', '/workouts/preview', workout)
    log.push(preview)
    await run('POST', '/workouts', workout)
    await run('PATCH', `/exercises/${own}`, { mets: 9, name: '坂道' })
    const { id } = (await run('GET', `/days/${now}`)).workouts[0]
    // 種目が同じなら、前の運動強度のまま
    await run('PUT', `/workouts/${id}`, { ...workout, memo: '', sets: [...set, ...set] })
    await run('GET', `/days/${now}`)
    await run('PUT', `/workouts/${id}`, { ...workout, exerciseId: 1 })
    await run('PATCH', `/exercises/${own}`, { archived: true })
    await run('POST', '/exercises', { ...bike, name: '坂道' }) // 隠した名前は使える
    await run('PATCH', `/exercises/${own}`, { archived: false }) // 名前が重なる
    await run('PATCH', '/exercises/1', { mets: 9 }) // 最初からある種目
    await run('POST', '/activities', { date: now, kind: '走る（時速約8km）', minutes: 20 })
    await run('POST', '/activities', { date: now, kind: 'ない運動', minutes: 20 })
    const activity = (await run('GET', `/days/${now}`)).activities[0]
    await run('PUT', `/activities/${activity.id}`, { date: now, kind: '家の掃除', minutes: 5 })
    const food = { date: now, name: '水', kcal: 0, protein: null, fat: null, carbs: null }
    await run('PUT', `/meals/${(await run('GET', `/days/${now}`)).meals[0].id}`, food)
    await run('GET', '/profile')
    await run('GET', '/calendar?month=abc')
    await run('GET', `/days/${now}`)
    results.push(
      JSON.parse(
        JSON.stringify(log, (key, value) =>
          key === 'id' || key === 'exerciseId' ? undefined : value,
        ),
      ),
    )
  }
  expect(results[1]).toEqual(results[0])
  expect(results[0].length).toBeGreaterThan(20)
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
