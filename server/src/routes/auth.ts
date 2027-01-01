import { Router, type Request, type RequestHandler, type Response } from 'express'
import { z } from 'zod'
import { createLimiter } from '../domain/limiter.ts'
import { hashPassword, verifyPassword } from '../domain/password.ts'
import {
  SESSION_DAYS,
  addAccount,
  addSession,
  deleteAccount,
  deleteSession,
  findAccount,
  findSessionUser,
  getLoginId,
} from '../repositories/accounts.ts'
import { SAMPLE_PASSWORD, people } from '../sampleData.ts'
import { bodyInput } from './profile.ts'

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

const signupInput = bodyInput.extend({
  loginId: z.string().trim().toLowerCase().regex(/^[a-z0-9_-]{3,20}$/),
  password: z.string().min(8).max(200),
  name: z.string().trim().min(1).max(20),
  weightKg: z.number().min(20).max(300),
})

// 総当たりを防ぐ。同じ接続元は、15分に10回まちがえたら待ってもらう
const loginFailures = createLimiter(10, 15 * 60 * 1000)
// 大量の登録を防ぐ。同じ接続元からは、1時間に20回まで
const signups = createLimiter(20, 60 * 60 * 1000)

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

function startSession(res: Response, userId: number) {
  res.cookie(COOKIE, addSession(userId), {
    ...cookieOptions,
    maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
  })
  res.json({ userId })
}

const signupMessages: Record<string, string> = {
  loginId: 'ログインIDは、英小文字、数字、-、_で3〜20文字にしてください',
  password: 'パスワードは8文字以上にしてください',
  name: 'ニックネームは1〜20文字にしてください',
  birthDate: '生年月日は、18歳以上になる日付にしてください',
  heightCm: '身長は100〜250cmで入力してください',
  weightKg: '体重は20〜300kgで入力してください',
}

// IDがないときも同じ時間がかかるようにして、IDの有無を知られないようにする
const dummyHash = hashPassword('dummy')

export const authRoutes = Router()

authRoutes.post('/login', async (req, res) => {
  const ip = req.ip ?? ''
  if (loginFailures.isBlocked(ip)) {
    res.status(429).json({ message: '15分ほど待ってから、もう一度試してください' })
    return
  }

  const input = loginInput.safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: 'IDとパスワードを入力してください' })
    return
  }

  // 同時にたくさん送られても数えられるよう、先に1回分を足しておく
  loginFailures.add(ip)
  const account = findAccount(input.data.loginId)
  const matched = await verifyPassword(
    input.data.password,
    account?.passwordHash ?? (await dummyHash),
  )
  if (!account || !matched) {
    res.status(401).json({ message: 'IDかパスワードが違います' })
    return
  }

  loginFailures.clear(ip)
  startSession(res, account.userId)
})

authRoutes.post('/signup', async (req, res) => {
  const ip = req.ip ?? ''
  if (signups.isBlocked(ip)) {
    res.status(429).json({ message: '登録が多すぎます。1時間ほど待ってください' })
    return
  }

  const input = signupInput.safeParse(req.body)
  if (!input.success) {
    const field = input.error.issues[0]?.path[0]
    res.status(400).json({ message: signupMessages[String(field)] ?? '入力した値を確認してください' })
    return
  }

  signups.add(ip)
  const { password, ...body } = input.data
  if (password === SAMPLE_PASSWORD || password.toLowerCase() === body.loginId) {
    res.status(400).json({ message: 'ほかの人に当てられやすいパスワードです。変えてください' })
    return
  }

  // サンプルのIDは、まだ使われていなくても登録できない
  const reserved = people.some((p) => p.loginId === body.loginId)
  const userId = reserved
    ? null
    : addAccount({ ...body, passwordHash: await hashPassword(password) })
  if (userId === null) {
    res.status(409).json({ message: 'このログインIDは使われています' })
    return
  }

  startSession(res.status(201), userId)
})

authRoutes.post('/logout', (req, res) => {
  const token = getToken(req)
  if (token) deleteSession(token)
  res.clearCookie(COOKIE, cookieOptions)
  res.json({ message: 'ログアウトしました' })
})

// 本人がパスワードを入れたときだけ、アカウントとすべての記録を消す
authRoutes.delete('/users/:userId', requireOwner, async (req, res) => {
  const ip = req.ip ?? ''
  if (loginFailures.isBlocked(ip)) {
    res.status(429).json({ message: '15分ほど待ってから、もう一度試してください' })
    return
  }

  const loginId = getLoginId(Number(req.params.userId)) ?? ''
  if (people.some((p) => p.loginId === loginId)) {
    res.status(403).json({ message: 'お試し用のアカウントは削除できません' })
    return
  }

  const input = loginInput.pick({ password: true }).safeParse(req.body)
  if (!input.success) {
    res.status(400).json({ message: 'パスワードを入力してください' })
    return
  }

  loginFailures.add(ip)
  const account = findAccount(loginId)
  if (!account || !(await verifyPassword(input.data.password, account.passwordHash))) {
    // 401にすると、画面がログインの期限切れと区別できない
    res.status(403).json({ message: 'パスワードが違います' })
    return
  }

  loginFailures.clear(ip)
  deleteAccount(account.userId)
  res.clearCookie(COOKIE, cookieOptions)
  res.json({ message: 'アカウントを削除しました' })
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
