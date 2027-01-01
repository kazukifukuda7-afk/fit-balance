import { useEffect, useRef, useState } from 'react'
import { today } from '../today.ts'

type Props = {
  value: string // 「1998-08-21」の形。決まっていなければ空
  onChange: (value: string) => void
}

const ROW = 44 // 一覧の1行の高さ
const DEFAULT_YEAR = 2000 // まだ選んでいないときに、一覧で見せる年

const pad = (value: string) => value.padStart(2, '0')
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)

// 全角の数字も受け付ける
const toDigits = (text: string) => text.normalize('NFKC').replace(/\D/g, '')

type ColumnProps = {
  label: string
  autoComplete: string
  maxLength: number
  value: string
  options: number[]
  showFirst?: number
  onChange: (value: string) => void
}

// 1つの列。上の欄に入力するか、下の一覧をスクロールして押す
function Column(props: ColumnProps) {
  const { label, value, options, showFirst } = props
  const [draft, setDraft] = useState<string | null>(null) // 日本語入力で変換中の文字
  const list = useRef<HTMLDivElement>(null)
  const index = options.indexOf(Number(value) || (showFirst ?? 0))

  // 選んだ数字が、一覧の真ん中に来るようにする
  useEffect(() => {
    if (index >= 0) list.current?.scrollTo({ top: (index - 1) * ROW })
  }, [index])

  const finish = (text: string) => {
    setDraft(null)
    props.onChange(toDigits(text))
  }

  return (
    <div>
      <label className="field">
        {label}
        <input
          inputMode="numeric"
          autoComplete={props.autoComplete}
          maxLength={props.maxLength}
          value={draft ?? value}
          onChange={(e) => {
            if ((e.nativeEvent as InputEvent).isComposing) {
              setDraft(e.target.value)
            } else {
              finish(e.target.value)
            }
          }}
          onCompositionEnd={(e) => finish(e.currentTarget.value)}
        />
      </label>
      <div className="wheel" ref={list} role="group" aria-label={`${label}の一覧`}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            tabIndex={-1}
            className={option === Number(value) ? 'wheel-row on' : 'wheel-row'}
            aria-pressed={option === Number(value)}
            onClick={() => props.onChange(String(option))}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

function BirthDateInput({ value, onChange }: Props) {
  const [parts, setParts] = useState(() => {
    const [year = '', month = '', day = ''] = value.split('-')
    return { year, month: month.replace(/^0/, ''), day: day.replace(/^0/, '') }
  })

  const thisYear = Number(today().slice(0, 4))
  const { year, month, day } = parts
  const lastDay = month
    ? new Date(Number(year) || DEFAULT_YEAR, Number(month), 0).getDate()
    : 31
  const wrong =
    (year.length === 4 && (Number(year) < 1900 || Number(year) > thisYear - 18)) ||
    (month !== '' && (Number(month) < 1 || Number(month) > 12)) ||
    (day !== '' && (Number(day) < 1 || Number(day) > lastDay))

  const change = (part: Partial<typeof parts>) => {
    const next = { ...parts, ...part }
    setParts(next)
    // 2月30日のような、ない日付は空にして保存できないようにする
    const last = new Date(Number(next.year), Number(next.month), 0).getDate()
    const ok =
      next.year.length === 4 &&
      Number(next.month) >= 1 &&
      Number(next.month) <= 12 &&
      Number(next.day) >= 1 &&
      Number(next.day) <= last
    onChange(ok ? `${next.year}-${pad(next.month)}-${pad(next.day)}` : '')
  }

  return (
    <fieldset className="birth">
      <legend>生年月日（入力するか、一覧から選ぶ）</legend>
      <div className="birth-columns">
        <Column
          label="年"
          autoComplete="bday-year"
          maxLength={4}
          value={year}
          options={range(1900, thisYear - 18).reverse()}
          showFirst={DEFAULT_YEAR}
          onChange={(text) => change({ year: text })}
        />
        <Column
          label="月"
          autoComplete="bday-month"
          maxLength={2}
          value={month}
          options={range(1, 12)}
          onChange={(text) => change({ month: text })}
        />
        <Column
          label="日"
          autoComplete="bday-day"
          maxLength={2}
          value={day}
          options={range(1, lastDay || 31)}
          onChange={(text) => change({ day: text })}
        />
      </div>
      {wrong && <p role="alert">日付を確認してください。18歳以上が対象です。</p>}
    </fieldset>
  )
}

export default BirthDateInput
