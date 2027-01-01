export type Exercise = {
  id: number
  name: string
  bodyPart: string
  mets: number
  own: boolean
  archived: boolean
}

export const bodyParts = ['胸', '背中', '脚', '肩', '腕', '腹']
