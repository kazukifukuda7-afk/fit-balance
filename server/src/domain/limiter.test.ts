import { expect, test } from 'vitest'
import { createLimiter } from './limiter.ts'

test('上限に達したら止まり、時間が過ぎたら戻る', () => {
  const limiter = createLimiter(2, 1000)
  limiter.add('a', 0)
  expect(limiter.isBlocked('a', 0)).toBe(false)
  limiter.add('a', 500)
  expect(limiter.isBlocked('a', 999)).toBe(true)
  expect(limiter.isBlocked('b', 999)).toBe(false)
  expect(limiter.isBlocked('a', 1000)).toBe(false)
})

test('消すと、数え直しになる', () => {
  const limiter = createLimiter(1, 1000)
  limiter.add('a', 0)
  limiter.clear('a')
  expect(limiter.isBlocked('a', 0)).toBe(false)
})
