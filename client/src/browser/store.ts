import type { BodyLog, Sex } from '../../../server/src/domain/calc.ts'
import { defaultSettings, type Settings } from '../../../server/src/domain/settings.ts'
import { exercises } from '../../../server/src/exerciseList.ts'
import { people } from '../../../server/src/sampleData.ts'
import { sampleRecords } from '../../../server/src/sampleRecords.ts'

export type Exercise = {
  id: number
  name: string
  bodyPart: string
  mets: number
  own: boolean
  archived: boolean
}

export type Person = {
  name: string
  sex: Sex
  birthDate: string
  heightCm: number
  weightKg: number
  settings: Settings
  bodyLogs: BodyLog[]
  exercises: Exercise[] // 自分で追加した種目
  workouts: {
    id: number
    date: string
    exerciseId: number
    mets: number
    restSeconds: number
    memo: string
    sets: { weightKg: number; reps: number }[]
  }[]
  activities: { id: number; date: string; kind: string; minutes: number; mets: number }[]
  meals: {
    id: number
    date: string
    name: string
    kcal: number
    protein: number | null
    fat: number | null
    carbs: number | null
  }[]
  nextId: number // 次の記録に付ける番号
}

// 最初からある種目
export const builtIn: Exercise[] = exercises.map(([bodyPart, name, mets], i) => ({
  id: i + 1,
  name,
  bodyPart,
  mets,
  own: false,
  archived: false,
}))

export const personIds = people.map((_, index) => index + 1)

// 保存するときの名前。保存の形を変えたら、数字を増やす
const keyOf = (id: number) => `fit-balance-v1-${id}`

// 何も変えていない人は保存せず、開くたびに今日までの30日分を作る
export function loadPerson(storage: Storage, id: number): Person {
  const saved = storage.getItem(keyOf(id))
  return saved ? JSON.parse(saved) : createPerson(id)
}

export function savePerson(storage: Storage, id: number, person: Person) {
  storage.setItem(keyOf(id), JSON.stringify(person))
}

export function resetPerson(storage: Storage, id: number) {
  storage.removeItem(keyOf(id))
}

function createPerson(id: number): Person {
  const { name, sex, birthDate, height, weight } = people[id - 1]
  const records = sampleRecords(id - 1)
  // ほかの人の記録と、番号が重ならないようにする
  let nextId = id * 1_000_000

  return {
    name,
    sex,
    birthDate,
    heightCm: height,
    weightKg: weight,
    settings: defaultSettings,
    bodyLogs: records.bodyLogs,
    exercises: [],
    workouts: records.workouts.map(({ exercise: exerciseName, ...workout }) => {
      const { id: exerciseId, mets } = builtIn.find((e) => e.name === exerciseName)!
      return { id: nextId++, exerciseId, mets, ...workout }
    }),
    activities: records.activities.map((activity) => ({ id: nextId++, ...activity })),
    meals: records.meals.map((meal) => ({ id: nextId++, ...meal })),
    nextId,
  }
}
