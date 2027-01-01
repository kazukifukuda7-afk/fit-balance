import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const LENGTH = 64
// 数字が大きいほど計算が重くなり、総当たりで破られにくい
const options = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }

function toHash(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password.normalize('NFKC'), salt, LENGTH, options, (error, hash) =>
      error ? reject(error) : resolve(hash),
    )
  })
}

// パスワードを、元に戻せない文字列にする。saltは毎回変わる
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex')
  const hash = await toHash(password, salt)
  return `${salt}:${hash.toString('hex')}`
}

export async function verifyPassword(
  password: string,
  saved: string,
): Promise<boolean> {
  const [salt, hash] = saved.split(':')
  return timingSafeEqual(await toHash(password, salt), Buffer.from(hash, 'hex'))
}
