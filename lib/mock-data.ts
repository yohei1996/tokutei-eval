import { EvaluationScores, getRank, getNextRank } from "@/types/evaluation"

export interface WorkerData {
  id: string
  name: string
  company: string
  joinDate: string
  evaluatorName: string
  evaluatorEmail: string
  selfScores: EvaluationScores
  otherScores: EvaluationScores
  comment: string
  selfSubmitted: boolean
  otherSubmitted: boolean
}

export const mockWorkers: WorkerData[] = [
  {
    id: "w1",
    name: "グエン・ティ・アン",
    company: "〇〇株式会社",
    joinDate: "2025-04-01",
    evaluatorName: "田中 マネージャー",
    evaluatorEmail: "tanaka@example.com",
    selfScores: {
      1: 4, 2: 4, 3: 3, 4: 3, 5: 4, 6: 3, 7: 3, 8: 3,
      9: 4, 10: 3, 11: 3, 12: 4, 13: 4, 14: 3,
      15: 4, 16: 3, 17: 3, 18: 4, 19: 4, 20: 3, 21: 4, 22: 4,
    },
    otherScores: {
      1: 3, 2: 3, 3: 3, 4: 2, 5: 4, 6: 3, 7: 2, 8: 3,
      9: 4, 10: 3, 11: 2, 12: 3, 13: 4, 14: 3,
      15: 3, 16: 2, 17: 3, 18: 4, 19: 4, 20: 3, 21: 3, 22: 4,
    },
    comment: "日本語も日々上達しています。接客業務では笑顔が素晴らしいです。レジ業務はもう少し練習が必要ですが、前向きに取り組む姿勢がとても良いです。",
    selfSubmitted: true,
    otherSubmitted: true,
  },
  {
    id: "w2",
    name: "チャン・ヴァン・フォン",
    company: "〇〇株式会社",
    joinDate: "2025-06-15",
    evaluatorName: "田中 マネージャー",
    evaluatorEmail: "tanaka@example.com",
    selfScores: {
      1: 3, 2: 3, 3: 4, 4: 4, 5: 3, 6: 2, 7: 2, 8: 2,
      9: 3, 10: 2, 11: 2, 12: 3, 13: 3, 14: 3,
      15: 3, 16: 4, 17: 3, 18: 3, 19: 3, 20: 4, 21: 4, 22: 3,
    },
    otherScores: {
      1: 2, 2: 2, 3: 4, 4: 3, 5: 3, 6: 2, 7: 1, 8: 2,
      9: 3, 10: 2, 11: 2, 12: 2, 13: 3, 14: 3,
      15: 2, 16: 3, 17: 2, 18: 3, 19: 3, 20: 3, 21: 3, 22: 3,
    },
    comment: "在庫管理・品出しが得意です。日本語力をもっと伸ばせると接客の幅が広がります。真面目な姿勢はチーム全体に良い影響を与えています。",
    selfSubmitted: true,
    otherSubmitted: true,
  },
  {
    id: "w3",
    name: "レ・ティ・ホア",
    company: "△△株式会社",
    joinDate: "2025-09-01",
    evaluatorName: "佐藤 チーフ",
    evaluatorEmail: "sato@example.com",
    selfScores: {
      1: 5, 2: 4, 3: 4, 4: 3, 5: 5, 6: 4, 7: 4, 8: 3,
      9: 5, 10: 4, 11: 3, 12: 4, 13: 4, 14: 4,
      15: 4, 16: 4, 17: 4, 18: 5, 19: 5, 20: 5, 21: 4, 22: 5,
    },
    otherScores: {
      1: 4, 2: 4, 3: 4, 4: 3, 5: 5, 6: 4, 7: 3, 8: 3,
      9: 5, 10: 4, 11: 3, 12: 4, 13: 4, 14: 4,
      15: 4, 16: 4, 17: 3, 18: 5, 19: 5, 20: 4, 21: 4, 22: 5,
    },
    comment: "非常に優秀です。特にチームワークと誠実さは他のメンバーの模範となっています。次のランクへの昇格も近いでしょう。",
    selfSubmitted: true,
    otherSubmitted: true,
  },
  {
    id: "w4",
    name: "ファム・ドゥック・ミン",
    company: "△△株式会社",
    joinDate: "2026-01-10",
    evaluatorName: "佐藤 チーフ",
    evaluatorEmail: "sato@example.com",
    selfScores: {},
    otherScores: {},
    comment: "",
    selfSubmitted: false,
    otherSubmitted: false,
  },
  {
    id: "w5",
    name: "ダオ・ティ・マイ",
    company: "〇〇株式会社",
    joinDate: "2025-08-01",
    evaluatorName: "田中 マネージャー",
    evaluatorEmail: "tanaka@example.com",
    selfScores: {
      1: 3, 2: 3, 3: 3, 4: 2, 5: 3, 6: 3, 7: 3, 8: 2,
      9: 3, 10: 3, 11: 2, 12: 3, 13: 3, 14: 3,
      15: 3, 16: 3, 17: 2, 18: 3, 19: 3, 20: 3, 21: 3, 22: 3,
    },
    otherScores: {},
    comment: "",
    selfSubmitted: true,
    otherSubmitted: false,
  },
]

// ── ヘルパー関数 ──

export function getWorkerById(id: string): WorkerData | undefined {
  return mockWorkers.find(w => w.id === id)
}

export function getWorkerStats(w: WorkerData) {
  const selfTotal = Object.values(w.selfScores).reduce((a, b) => a + b, 0)
  const otherTotal = Object.values(w.otherScores).reduce((a, b) => a + b, 0)
  return {
    selfTotal,
    otherTotal,
    selfAvg: Object.keys(w.selfScores).length > 0 ? (selfTotal / 22).toFixed(2) : "-",
    otherAvg: Object.keys(w.otherScores).length > 0 ? (otherTotal / 22).toFixed(2) : "-",
    rank: Object.keys(w.otherScores).length > 0 ? getRank(otherTotal) : null,
    nextRank: Object.keys(w.otherScores).length > 0 ? getNextRank(otherTotal) : null,
    status: w.selfSubmitted && w.otherSubmitted ? "complete" as const
      : w.selfSubmitted || w.otherSubmitted ? "partial" as const
      : "pending" as const,
  }
}

// 後方互換用（report/page.tsx等が参照）
export const mockSelfScores = mockWorkers[0].selfScores
export const mockOtherScores = mockWorkers[0].otherScores
export const mockWorker = {
  name: mockWorkers[0].name,
  company: mockWorkers[0].company,
  targetMonth: "2026年2月",
  evaluatorName: mockWorkers[0].evaluatorName,
  comment: mockWorkers[0].comment,
}
