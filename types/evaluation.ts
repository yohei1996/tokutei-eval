export interface EvaluationItem {
  id: number
  name: string
  category: "skill" | "culture"
}

export type EvaluationScores = Record<number, number>

export const SKILL_ITEMS: EvaluationItem[] = [
  { id: 1, name: "接客業務", category: "skill" },
  { id: 2, name: "レジ業務", category: "skill" },
  { id: 3, name: "品出し・陳列", category: "skill" },
  { id: 4, name: "在庫管理", category: "skill" },
  { id: 5, name: "清掃業務", category: "skill" },
  { id: 6, name: "商品知識", category: "skill" },
  { id: 7, name: "日本語コミュニケーション", category: "skill" },
  { id: 8, name: "予約・顧客情報管理", category: "skill" },
  { id: 9, name: "チームワーク", category: "skill" },
  { id: 10, name: "報連相", category: "skill" },
  { id: 11, name: "問題解決", category: "skill" },
  { id: 12, name: "時間管理", category: "skill" },
  { id: 13, name: "安全管理", category: "skill" },
  { id: 14, name: "クオリティ・衛生管理", category: "skill" },
]

export const CULTURE_ITEMS: EvaluationItem[] = [
  { id: 15, name: "QUALITY FIRST", category: "culture" },
  { id: 16, name: "挑戦する姿勢", category: "culture" },
  { id: 17, name: "自ら考え行動する", category: "culture" },
  { id: 18, name: "誠実さ", category: "culture" },
  { id: 19, name: "協調性", category: "culture" },
  { id: 20, name: "感謝を行動で示す", category: "culture" },
  { id: 21, name: "成長意欲", category: "culture" },
  { id: 22, name: "ルール遵守", category: "culture" },
]

export const ALL_ITEMS: EvaluationItem[] = [...SKILL_ITEMS, ...CULTURE_ITEMS]

export const SCORE_LABELS: Record<number, string> = {
  1: "理解できていない",
  2: "理解しているが実践できていない",
  3: "指示があれば実践できる",
  4: "自主的に実践できる",
  5: "周りに良い影響を与えている",
}

export interface Rank {
  rank: string
  label: string
  min: number
  max: number
}

export const RANK_TABLE: Rank[] = [
  { rank: "Starter S", label: "S", min: 22, max: 44 },
  { rank: "Assistant A2", label: "A2", min: 45, max: 66 },
  { rank: "Assistant A1", label: "A1", min: 67, max: 88 },
  { rank: "Senior S2", label: "S2", min: 89, max: 99 },
  { rank: "Senior S1", label: "S1", min: 100, max: 105 },
  { rank: "Expert E", label: "E", min: 106, max: 110 },
]

export function getRank(totalScore: number): Rank {
  return (
    RANK_TABLE.find((r) => totalScore >= r.min && totalScore <= r.max) ??
    RANK_TABLE[0]
  )
}

export function getNextRank(totalScore: number): Rank | null {
  const current = getRank(totalScore)
  const idx = RANK_TABLE.indexOf(current)
  return RANK_TABLE[idx + 1] ?? null
}
