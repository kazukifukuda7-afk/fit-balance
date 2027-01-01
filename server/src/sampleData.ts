import type { Sex } from './domain/calc.ts'

type Person = {
  loginId: string
  name: string
  sex: Sex
  birthDate: string
  height: number
  weight: number
}

// お試し用のパスワード。架空の人物だけなので、ログイン画面にも表示する
export const SAMPLE_PASSWORD = 'fit-sample-2027'

export const people: Person[] = [
  { loginId: 'taro', name: 'サンプル 太郎', sex: 'male', birthDate: '2004-05-10', height: 170, weight: 70 },
  { loginId: 'hanako', name: 'サンプル 花子', sex: 'female', birthDate: '2003-11-02', height: 160, weight: 55 },
  { loginId: 'jiro', name: 'サンプル 次郎', sex: 'male', birthDate: '1998-08-21', height: 178, weight: 82 },
  { loginId: 'misaki', name: 'サンプル 美咲', sex: 'female', birthDate: '2001-02-14', height: 155, weight: 48 },
  { loginId: 'kenta', name: 'サンプル 健太', sex: 'male', birthDate: '1995-07-30', height: 173, weight: 76 },
  { loginId: 'yui', name: 'サンプル 結衣', sex: 'female', birthDate: '1999-04-05', height: 163, weight: 58 },
  { loginId: 'daisuke', name: 'サンプル 大輔', sex: 'male', birthDate: '1988-12-18', height: 168, weight: 72 },
  { loginId: 'ayaka', name: 'サンプル 彩香', sex: 'female', birthDate: '1993-09-09', height: 158, weight: 52 },
  { loginId: 'shota', name: 'サンプル 翔太', sex: 'male', birthDate: '2002-01-25', height: 181, weight: 78 },
  { loginId: 'yuko', name: 'サンプル 優子', sex: 'female', birthDate: '1985-06-12', height: 161, weight: 60 },
  { loginId: 'takuya', name: 'サンプル 拓也', sex: 'male', birthDate: '1990-10-03', height: 175, weight: 85 },
  { loginId: 'mao', name: 'サンプル 真央', sex: 'female', birthDate: '2005-03-28', height: 166, weight: 57 },
  { loginId: 'naoki', name: 'サンプル 直樹', sex: 'male', birthDate: '1979-08-08', height: 169, weight: 74 },
  { loginId: 'megumi', name: 'サンプル 恵', sex: 'female', birthDate: '1982-11-20', height: 157, weight: 54 },
  { loginId: 'ren', name: 'サンプル 蓮', sex: 'male', birthDate: '2006-04-17', height: 172, weight: 62 },
  { loginId: 'aoi', name: 'サンプル 葵', sex: 'female', birthDate: '2000-07-07', height: 168, weight: 63 },
  { loginId: 'makoto', name: 'サンプル 誠', sex: 'male', birthDate: '1972-02-02', height: 167, weight: 68 },
  { loginId: 'yumi', name: 'サンプル 由美', sex: 'female', birthDate: '1975-05-23', height: 154, weight: 50 },
  { loginId: 'riku', name: 'サンプル 陸', sex: 'male', birthDate: '1997-09-15', height: 184, weight: 90 },
  { loginId: 'chihiro', name: 'サンプル 千尋', sex: 'female', birthDate: '1996-12-01', height: 159, weight: 53 },
]

// 筋トレの日は、この3つを順番にくり返す。
// 重量は体重の何倍か。[種目, 男性, 女性]
export const workoutMenus: [string, number, number][][] = [
  [
    ['ベンチプレス', 0.85, 0.45],
    ['スクワット', 1.1, 0.7],
  ],
  [
    ['ラットプルダウン', 0.7, 0.45],
    ['ダンベルカール', 0.15, 0.08],
  ],
  [
    ['ショルダープレス', 0.5, 0.3],
    ['レッグプレス', 1.6, 1.1],
  ],
]

// 食事は、この3日分を順番にくり返す。[料理名, kcal, P, F, C]
export const mealMenus: [string, number, number, number, number][][] = [
  [
    ['オートミールとヨーグルト', 500, 22, 13, 74],
    ['牛丼', 800, 26, 26, 115],
    ['鶏むね肉と野菜炒め', 850, 55, 25, 100],
    ['プロテイン', 150, 25, 2, 8],
  ],
  [
    ['ご飯と卵と納豆', 600, 25, 18, 85],
    ['鶏むね肉の弁当', 850, 50, 22, 112],
    ['鮭の定食', 900, 50, 28, 112],
    ['プロテイン', 150, 25, 2, 8],
  ],
  [
    ['トーストと目玉焼き', 550, 22, 22, 66],
    ['親子丼', 850, 40, 20, 127],
    ['豚の生姜焼き定食', 1000, 42, 38, 122],
    ['おにぎりとサラダチキン', 300, 28, 2, 42],
  ],
]
