import { expect, test } from 'vitest'
import { hashPassword, verifyPassword } from './password.ts'

test('正しいパスワードだけ通る', async () => {
  const saved = await hashPassword('correct-word')
  expect(await verifyPassword('correct-word', saved)).toBe(true)
  expect(await verifyPassword('wrong-word', saved)).toBe(false)
  expect(await verifyPassword('', saved)).toBe(false)
})

test('元のパスワードは残らず、同じパスワードでも毎回違う文字列になる', async () => {
  const first = await hashPassword('correct-word')
  const second = await hashPassword('correct-word')
  expect(first).not.toContain('correct-word')
  expect(first).not.toBe(second)
})
