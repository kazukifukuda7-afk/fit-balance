import { expect, test } from 'vitest'
import { ageOn, bmr, exerciseKcal, workoutHours } from './calc.ts'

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
  expect(exerciseKcal(3.5, 70, workoutHours(3, 120))).toBeCloseTo(24.5)
})

test('スクワット3セットの消費カロリー', () => {
  expect(exerciseKcal(5.0, 70, workoutHours(3, 120))).toBeCloseTo(39.2)
})

test('30分歩いたときの消費カロリー', () => {
  expect(exerciseKcal(3.8, 70, 0.5)).toBeCloseTo(102.9)
})