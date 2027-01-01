import { db, transaction } from './db.ts'
import { ageOn, bmr } from './domain/calc.ts'
import { hashPassword } from './domain/password.ts'
import './exercises.ts'
import { getLoginId } from './repositories/accounts.ts'
import { SAMPLE_PASSWORD, mealMenus, people, workoutMenus } from './sampleData.ts'
import { daysAgo, today } from './today.ts'

const DAYS = 30

// 架空の20人と30日分の記録を入れ直す。自分で登録した人は消さない
export async function resetSample() {
  const passwordHash = await hashPassword(SAMPLE_PASSWORD)
  transaction(() => {
    // その人の記録も一緒に消える
    db.prepare(
      `DELETE FROM users WHERE id NOT IN (
         SELECT user_id FROM accounts
         WHERE login_id NOT IN (SELECT value FROM json_each(?)))`,
    ).run(JSON.stringify(people.map((p) => p.loginId)))
    people.forEach((_, index) => addPerson(index, passwordHash))
  })
}

// 架空の20人の何番目か。自分で登録した人なら-1
export function findSample(userId: number): number {
  const loginId = getLoginId(userId)
  return people.findIndex((p) => p.loginId === loginId)
}

// 1人だけを最初の状態に戻す。ログインしたままにするため、番号は変えない
export function resetPerson(userId: number): boolean {
  const index = findSample(userId)
  if (index === -1) return false

  const person = people[index]
  transaction(() => {
    const tables = ['workouts', 'activities', 'meals', 'body_logs', 'settings', 'exercises']
    for (const table of tables) {
      db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).run(userId)
    }
    db.prepare(
      'UPDATE users SET sex = ?, birth_date = ?, height_cm = ?, weight_kg = ? WHERE id = ?',
    ).run(person.sex, person.birthDate, person.height, person.weight, userId)
    addRecords(userId, index)
  })
  return true
}

function addPerson(index: number, passwordHash: string) {
  const person = people[index]
  const { lastInsertRowid: userId } = db
    .prepare(
      `INSERT INTO users (name, sex, birth_date, height_cm, weight_kg)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(person.name, person.sex, person.birthDate, person.height, person.weight)
  db.prepare(
    'INSERT INTO accounts (user_id, login_id, password_hash) VALUES (?, ?, ?)',
  ).run(userId, person.loginId, passwordHash)
  addRecords(userId, index)
}

// 30日分の記録。乱数は使わないので、同じ日に入れ直せばいつも同じになる
function addRecords(userId: number | bigint, index: number) {
  const person = people[index]

  // 食べる量。計算例の人（基礎代謝1,657.5kcal）を1とする
  const age = ageOn(person.birthDate, today())
  const portion = bmr(person.sex, person.weight, person.height, age) / 1657.5

  for (let ago = 0; ago < DAYS; ago++) {
    const turn = ago + index // 人によって、筋トレの日と食事をずらす
    addMeals(userId, ago, mealMenus[turn % 3], portion)

    // 今日の運動は空けておき、使う人が記録できるようにする
    if (ago === 0) continue
    if (turn % 2 === 1) {
      addWorkouts(userId, ago, person, workoutMenus[Math.floor(turn / 2) % 3])
    }
    if (turn % 3 === 1) addWalk(userId, ago)
    if (ago % 7 === 1) addWeight(userId, ago, person.weight)
  }
}

function addMeals(
  userId: number | bigint,
  ago: number,
  menu: (typeof mealMenus)[number],
  portion: number,
) {
  const insert = db.prepare(
    `INSERT INTO meals (user_id, eaten_on, name, kcal, protein_g, fat_g, carbs_g)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
  const meals = ago === 0 ? menu.slice(0, 1) : menu // 今日は朝食だけ
  for (const [name, ...values] of meals) {
    const amounts = values.map((value) => Math.round(value * portion))
    insert.run(userId, daysAgo(ago), name, ...amounts)
  }
}

function addWorkouts(
  userId: number | bigint,
  ago: number,
  person: (typeof people)[number],
  menu: (typeof workoutMenus)[number],
) {
  for (const [name, male, female] of menu) {
    const ratio = person.sex === 'male' ? male : female
    // 2.5kg単位にする。2週間ごとに2.5kgずつ重くなってきた、という記録にする
    const now = Math.round((person.weight * ratio) / 2.5) * 2.5
    const weightKg = Math.max(2.5, now - Math.floor(ago / 14) * 2.5)

    const { lastInsertRowid: workoutId } = db
      .prepare(
        `INSERT INTO workouts (user_id, exercise_id, performed_on, mets, rest_seconds, memo)
         SELECT ?, id, ?, mets, 120, ? FROM exercises
         WHERE name = ? AND user_id IS NULL`,
      )
      .run(userId, daysAgo(ago), ago <= 2 ? '次は重量を上げる' : '', name)

    const insertSet = db.prepare(
      'INSERT INTO workout_sets (workout_id, set_no, weight_kg, reps) VALUES (?, ?, ?, 10)',
    )
    for (const setNo of [1, 2, 3]) insertSet.run(workoutId, setNo, weightKg)
  }
}

function addWalk(userId: number | bigint, ago: number) {
  db.prepare(
    `INSERT INTO activities (user_id, performed_on, kind, minutes, mets)
     VALUES (?, ?, '歩く（ふつう）', 30, 3.8)`,
  ).run(userId, daysAgo(ago))
}

// 1週間に0.2kgずつ増えて、昨日が登録時の体重になる
function addWeight(userId: number | bigint, ago: number, weight: number) {
  const weeks = Math.floor(ago / 7)
  db.prepare(
    'INSERT INTO body_logs (user_id, logged_on, weight_kg) VALUES (?, ?, ?)',
  ).run(userId, daysAgo(ago), Math.round((weight - weeks * 0.2) * 10) / 10)
}
