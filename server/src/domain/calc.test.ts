import { expect, test } from 'vitest'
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
} from './calc.ts'

test('基礎代謝：男性', () => {
  expect(bmr('male', 70, 170, 22)).toBeCloseTo(1657.5)
})

test('基礎代謝：女性', () => {
  expect(bmr('female', 55, 160, 22)).toBeCloseTo(1279)
})

test('年齢：誕生日の前日と当日', () => {
  expect(ageOn('2004-06-15', '2026-06-14')).toBe(21)
  expect(ageOn('2004-06-15', '2026-06-15')).toBe(22)
})

test('年齢：2月29日生まれ', () => {
  expect(ageOn('2004-02-29', '2026-02-28')).toBe(21)
  expect(ageOn('2004-02-29', '2026-03-01')).toBe(22)
})

test('ベンチプレス3セットの消費カロリー', () => {
  expect(exerciseKcal(3.5, 70, workoutHours([10, 10, 10], 120))).toBeCloseTo(24.5)
})

test('スクワット3セットの消費カロリー', () => {
  expect(exerciseKcal(5.0, 70, workoutHours([10, 10, 10], 120))).toBeCloseTo(39.2)
})

test('30分歩いたときの消費カロリー', () => {
  expect(exerciseKcal(3.8, 70, 0.5)).toBeCloseTo(102.9)
})


test('体重：その日以前で最新の記録を使う', () => {
  const logs = [
    { date: '2027-01-01', weightKg: 70 },
    { date: '2027-01-10', weightKg: 71 },
  ]
  expect(weightOn(logs, 69, '2027-01-09')).toBe(70)
  expect(weightOn(logs, 69, '2027-01-10')).toBe(71)
  expect(weightOn(logs, 69, '2026-12-31')).toBe(69)
})

// 設計書6.4の例：ベンチプレス24.5、スクワット39.2、歩く102.9
const burn = dailyBurn(1657.5, 24.5 + 39.2 + 102.9)
const goal = { kcalAdjust: 300, proteinPerKg: 2, fatRatio: 0.25 }

test('収支：2,500kcal食べた日', () => {
  expect(burn).toBeCloseTo(2155.6)
  expect(balance([2500], burn)).toBeCloseTo(344.4)
})

test('収支：食事が未記録ならnull、0kcalの記録があれば計算する', () => {
  expect(balance([], burn)).toBeNull()
  expect(balance([0], burn)).toBeCloseTo(-2155.6)
})

test('目標カロリーとPFC', () => {
  const result = targets(burn, 70, goal)
  expect(result.kcal).toBeCloseTo(2455.6)
  expect(result.protein).toBeCloseTo(140)
  expect(result.fat).toBeCloseTo(68.21)
  expect(result.carbs).toBeCloseTo(320.42)
})

test('目標：炭水化物は0より小さくしない', () => {
  const result = targets(1000, 150, { ...goal, kcalAdjust: 0 })
  expect(result.carbs).toBe(0)
})


test('回数を増やすと消費カロリーも増える', () => {
  const ten = exerciseKcal(3.5, 70, workoutHours([10, 10, 10], 120))
  const fifteen = exerciseKcal(3.5, 70, workoutHours([15, 15, 15], 120))
  expect(ten).toBeCloseTo(24.5)
  expect(fifteen).toBeCloseTo(27.5625)
})


test('セットの表示：続けて同じならまとめる', () => {
  const sets = [
    { weightKg: 60, reps: 10 },
    { weightKg: 60, reps: 10 },
    { weightKg: 60, reps: 8 },
  ]
  expect(groupSets(sets)).toEqual(['60kg 10回×2セット', '60kg 8回×1セット'])
})

test('セットの表示：間に違う重量があれば分ける', () => {
  const sets = [
    { weightKg: 60, reps: 10 },
    { weightKg: 50, reps: 10 },
    { weightKg: 60, reps: 10 },
  ]
  expect(groupSets(sets)).toHaveLength(3)
})