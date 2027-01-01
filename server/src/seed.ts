import { db } from './db.ts'

const people = [
  { name: 'サンプル 太郎', sex: 'male', birthDate: '2004-05-10', height: 170, weight: 70 },
  { name: 'サンプル 花子', sex: 'female', birthDate: '2003-11-02', height: 160, weight: 55 },
  { name: 'サンプル 次郎', sex: 'male', birthDate: '1998-08-21', height: 178, weight: 82 },
  { name: 'サンプル 美咲', sex: 'female', birthDate: '2001-02-14', height: 155, weight: 48 },
  { name: 'サンプル 健太', sex: 'male', birthDate: '1995-07-30', height: 173, weight: 76 },
  { name: 'サンプル 結衣', sex: 'female', birthDate: '1999-04-05', height: 163, weight: 58 },
  { name: 'サンプル 大輔', sex: 'male', birthDate: '1988-12-18', height: 168, weight: 72 },
  { name: 'サンプル 彩香', sex: 'female', birthDate: '1993-09-09', height: 158, weight: 52 },
  { name: 'サンプル 翔太', sex: 'male', birthDate: '2002-01-25', height: 181, weight: 78 },
  { name: 'サンプル 優子', sex: 'female', birthDate: '1985-06-12', height: 161, weight: 60 },
  { name: 'サンプル 拓也', sex: 'male', birthDate: '1990-10-03', height: 175, weight: 85 },
  { name: 'サンプル 真央', sex: 'female', birthDate: '2005-03-28', height: 166, weight: 57 },
  { name: 'サンプル 直樹', sex: 'male', birthDate: '1979-08-08', height: 169, weight: 74 },
  { name: 'サンプル 恵', sex: 'female', birthDate: '1982-11-20', height: 157, weight: 54 },
  { name: 'サンプル 蓮', sex: 'male', birthDate: '2006-04-17', height: 172, weight: 62 },
  { name: 'サンプル 葵', sex: 'female', birthDate: '2000-07-07', height: 168, weight: 63 },
  { name: 'サンプル 誠', sex: 'male', birthDate: '1972-02-02', height: 167, weight: 68 },
  { name: 'サンプル 由美', sex: 'female', birthDate: '1975-05-23', height: 154, weight: 50 },
  { name: 'サンプル 陸', sex: 'male', birthDate: '1997-09-15', height: 184, weight: 90 },
  { name: 'サンプル 千尋', sex: 'female', birthDate: '1996-12-01', height: 159, weight: 53 },
]

db.exec('DELETE FROM users')

const insert = db.prepare(
  'INSERT INTO users (name, sex, birth_date, height_cm, weight_kg) VALUES (?, ?, ?, ?, ?)',
)

for (const p of people) {
  insert.run(p.name, p.sex, p.birthDate, p.height, p.weight)
}

console.log(`${people.length}人のデータを保存しました`)