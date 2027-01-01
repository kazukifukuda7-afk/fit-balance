import { Router, type Request, type RequestHandler } from 'express'
import { z } from 'zod'
import { hashPassword, verifyPassword } from '../domain/password.ts'
import {
  SESSION_DAYS,
  addSession,
  deleteSession,
  findAccount,
  findSessionUser,
} from '../repositories/accounts.ts'
import { SAMPLE_PASSWORD, people } from '../sampleData.ts'

const COOKIE = 'session'
const cookieOptions = {
  httpOnly: true, // 画面のJavaScriptから読めないようにする
  sameSite: 'strict', // ほかのサイトからの操作には付けない
  secure: process.env.NODE_ENV === 'production', // 公開版はHTTPSだけで送る
} as const

const loginInput = z.object({
  loginId: z.string().trim().toLowerCase().min(1).max(50),
  password: z.string().min(1).max(200),
})

// 総当たりを防ぐ。同じ接続元は、15分に10回まちがえたら待ってもらう
const MAX_FAILURES = 10
const WAIT_MS = 15 * 60 * 1000
const failures = new Map<string, { count: number; until: number }>()

function countFailure(ip: string) {
  const now = Date.now()
  for (const [key, value] of failures) {
    if (value.until <= now) failures.delete(key)
  }
  const current = failures.get(ip) ?? { count: 0, until: now + WAIT_MS }
  failures.set(ip, { ...current, count: current.count + 1 })
}

function isBlocked(ip: string) {
  const current = failures.get(ip)
  return (
    current !== undefined &&
    current.until > Date.now() &&
    current.count >= MAX_FAILURES
  )
}

function getToken(req: Request): string | undefined {
  return req.headers.cookie
    ?.split(';')
    .map((text) => text.trim())
    .find((text) => text.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)
}

function getLoginUser(req: Request): number | null {
  const token = getToken(req)
  return token ? findSessionUser(token) : null
}

// 本人の記録だけを使えるようにする
export const requireOwner: RequestHandler<{ userId: string }> = (req, res, next) => {
  const loginUser = getLoginUser(req)
  if (loginUser === null) {
    res.status(401).json({ message: 'ログインしてください' })
  } else if (Number(req.params.userId) !== loginUser) {
    res.status(404).json({ message: '人物が見つかりません' })
  } else {
    next()
  }
}

// IDがないときも同じ時間がかかるようにして、IDの有無を知られないようにする
const dummyHash = hashPassword('dummy')

export const authRoutes = Router()

authRoutes.post('/login', async (req, res) => {
  const ip = req.ip ?? ''
  if (isBlocked(ip)) {
    res.status(429).json({ message: '15分ほど待ってから、もう一度試してください' })
    return
  }

  const input = loginInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: 'IDとパスワードを入力してください' })
    return
  }

  // 同時にたくさん送られても数えられるよう、先に1回分を足しておく
  countFailure(ip)
  const account = findAccount(input.data.loginId)
  const matched = await verifyPassword(
    input.data.password,
    account?.passwordHash ?? (await dummyHash),
  )
  if (!account || !matched) {
    res.status(401).json({ message: 'IDかパスワードが違います' })
    return
  }

  failures.delete(ip)
  res.cookie(COOKIE, addSession(account.userId), {
    ...cookieOptions,
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  })
  res.json({ userId: account.userId })
})

authRoutes.post('/logout', (req, res) => {
  const token = getToken(req)
  if (token) deleteSession(token)
  res.clearCookie(COOKIE, cookieOptions)
  res.json({ message: 'ログアウトしました' })
})

// 今ログインしている人。していなければnull
authRoutes.get('/me', (req, res) => {
  res.json({ userId: getLoginUser(req) })
})

// ログイン画面に出す、お試し用のアカウント。架空の人物だけ
authRoutes.get('/samples', (req, res) => {
  res.json({
    password: SAMPLE_PASSWORD,
    accounts: people.map(({ loginId, name }) => ({ loginId, name })),
  })
})
