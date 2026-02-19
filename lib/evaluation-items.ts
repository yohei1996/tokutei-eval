export type EvaluationCategory = "skill" | "culture"

export interface EvaluationItem {
  id: number
  number: number
  name: string
  category: EvaluationCategory
}

export const EVALUATION_ITEMS: EvaluationItem[] = [
  // スキル評価（1〜14）
  { id: 1, number: 1, name: "接客業務", category: "skill" },
  { id: 2, number: 2, name: "レジ業務", category: "skill" },
  { id: 3, number: 3, name: "品出し・陳列", category: "skill" },
  { id: 4, number: 4, name: "在庫管理", category: "skill" },
  { id: 5, number: 5, name: "清掃業務", category: "skill" },
  { id: 6, number: 6, name: "商品知識", category: "skill" },
  { id: 7, number: 7, name: "日本語コミュニケーション", category: "skill" },
  { id: 8, number: 8, name: "予約・顧客情報管理", category: "skill" },
  { id: 9, number: 9, name: "チームワーク", category: "skill" },
  { id: 10, number: 10, name: "報連相", category: "skill" },
  { id: 11, number: 11, name: "問題解決", category: "skill" },
  { id: 12, number: 12, name: "時間管理", category: "skill" },
  { id: 13, number: 13, name: "安全管理", category: "skill" },
  { id: 14, number: 14, name: "クオリティ・衛生管理", category: "skill" },
  // 企業文化評価（15〜22）
  { id: 15, number: 15, name: "QUALITY FIRST", category: "culture" },
  { id: 16, number: 16, name: "挑戦する姿勢", category: "culture" },
  { id: 17, number: 17, name: "自ら考え行動する", category: "culture" },
  { id: 18, number: 18, name: "誠実さ", category: "culture" },
  { id: 19, number: 19, name: "協調性", category: "culture" },
  { id: 20, number: 20, name: "感謝を行動で示す", category: "culture" },
  { id: 21, number: 21, name: "成長意欲", category: "culture" },
  { id: 22, number: 22, name: "ルール遵守", category: "culture" },
]

export const SCORE_LABELS: Record<number, string> = {
  1: "理解できていない",
  2: "理解しているが実践できていない",
  3: "指示があれば実践できる",
  4: "自主的に実践できる",
  5: "周りに良い影響を与えている",
}

export const RANK_TABLE = [
  { rank: "Starter S", minScore: 22, maxScore: 44, label: "S" },
  { rank: "Assistant A2", minScore: 45, maxScore: 66, label: "A2" },
  { rank: "Assistant A1", minScore: 67, maxScore: 88, label: "A1" },
  { rank: "Senior S2", minScore: 89, maxScore: 99, label: "S2" },
  { rank: "Senior S1", minScore: 100, maxScore: 105, label: "S1" },
  { rank: "Expert E", minScore: 106, maxScore: 110, label: "E" },
]

export function getRank(totalScore: number) {
  return RANK_TABLE.find(
    (r) => totalScore >= r.minScore && totalScore <= r.maxScore
  ) ?? RANK_TABLE[0]
}

export function getNextRank(currentRank: typeof RANK_TABLE[number]) {
  const idx = RANK_TABLE.indexOf(currentRank)
  return RANK_TABLE[idx + 1] ?? null
}
