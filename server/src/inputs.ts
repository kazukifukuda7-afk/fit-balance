import { z } from 'zod'
import { ageOn } from './domain/calc.ts'
import { recordDate, today } from './today.ts'

// 送られてきた値の検査。サーバー版とブラウザ版の両方で使う

export const workoutInput = z.object({
  exerciseId: z.number().int(),
  date: recordDate,
  memo: z.string().trim().max(200).default(''),
  sets: z
    .array(
      z.object({
        weightKg: z.number().min(0).max(500),
        reps: z.number().int().min(1).max(999),
      }),
    )
    .min(1)
    .max(50),
})

const gram = z.number().min(0).max(1000).nullable()

export const mealInput = z.object({
  date: recordDate,
  name: z.string().trim().min(1).max(50),
  kcal: z.number().int().min(0).max(10000),
  protein: gram,
  fat: gram,
  carbs: gram,
})

export const activityInput = z.object({
  date: recordDate,
  kind: z.string(),
  minutes: z.number().int().min(1).max(1440),
})

const name = z.string().trim().min(1).max(50)
const mets = z.number().min(1).max(20)

export const newExercise = z.object({
  name,
  bodyPart: z.enum(['胸', '背中', '脚', '肩', '腕', '腹']),
  mets,
})

export const exerciseChange = z.object({
  name: name.optional(),
  mets: mets.optional(),
  archived: z.boolean().optional(),
})

export const settingsInput = z.object({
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

export const bodyLogInput = z.object({
  date: recordDate,
  weightKg: z.number().min(20).max(300),
})

export const monthInput = z.string().regex(/^\d{4}-\d{2}$/)
