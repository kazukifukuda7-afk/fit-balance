import type { ActivityRecord } from './components/ActivityList.tsx'
import type { MealRecord } from './components/MealList.tsx'
import type { WorkoutRecord } from './components/WorkoutList.tsx'

// 開く入力画面。recordがあれば修正、なければ追加
export type Form =
  | { type: 'workout'; record?: WorkoutRecord }
  | { type: 'meal'; record?: MealRecord }
  | { type: 'activity'; record?: ActivityRecord }
