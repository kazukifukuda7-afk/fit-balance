export type Settings = {
  restSeconds: number
  kcalAdjust: number
  proteinPerKg: number
  fatRatio: number
}

// 最初の設定
export const defaultSettings: Settings = {
  restSeconds: 120,
  kcalAdjust: 300,
  proteinPerKg: 2,
  fatRatio: 0.25,
}
