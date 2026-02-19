'use client'

import { motion } from 'framer-motion'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ALL_ITEMS, SKILL_ITEMS, CULTURE_ITEMS, getRank, getNextRank } from '@/types/evaluation'
import { mockSelfScores, mockOtherScores, mockWorker } from '@/lib/mock-data'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 }
}

export default function ReportPage() {
  const [currentUser, setCurrentUser] = useState<{ workerName: string; role: string } | null>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('tokutei-eval-user')
      if (stored) setCurrentUser(JSON.parse(stored))
    } catch {}
  }, [])

  const selfTotal = Object.values(mockSelfScores).reduce((a, b) => a + b, 0)
  const otherTotal = Object.values(mockOtherScores).reduce((a, b) => a + b, 0)
  const selfAvg = (selfTotal / ALL_ITEMS.length).toFixed(2)
  const otherAvg = (otherTotal / ALL_ITEMS.length).toFixed(2)

  const currentRank = getRank(otherTotal)
  const nextRank = getNextRank(otherTotal)
  const ptsToNext = nextRank ? nextRank.min - otherTotal : 0

  // レーダーチャートデータ（スキル14項目）
  const radarData = SKILL_ITEMS.map(item => ({
    subject: item.name.length > 6 ? item.name.slice(0, 6) + '…' : item.name,
    自己評価: mockSelfScores[item.id],
    他者評価: mockOtherScores[item.id],
  }))

  return (
    <div className="min-h-screen bg-gray-50 text-zinc-900">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* ヘッダー */}
        <motion.div {...fadeIn} className="mb-8">
          <Link href="/" className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-zinc-900 mb-6 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" /> ホームへ
          </Link>
          <div className="bg-white border border-zinc-200 rounded-2xl px-6 py-5 shadow-sm">
            <p className="text-zinc-400 text-xs font-semibold uppercase tracking-widest mb-2">{mockWorker.targetMonth} 評価レポート</p>
            <h1 className="text-3xl font-bold tracking-tight">{currentUser ? currentUser.workerName : mockWorker.name}</h1>
            {currentUser && (
              <p className="text-zinc-500 text-sm mt-1">{currentUser.role}</p>
            )}
            <p className="text-zinc-400 text-sm mt-0.5">{mockWorker.company}</p>
          </div>
        </motion.div>

        {/* ランクカード */}
        <motion.div {...fadeIn} transition={{ delay: 0.1, duration: 0.4 }} className="mb-6">
          <Card className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-zinc-400 text-xs font-semibold uppercase tracking-widest mb-2">現在のランク</p>
                  <Badge className="text-sm px-3 py-1.5 bg-zinc-900 text-white font-bold rounded-xl">
                    {currentRank.rank}
                  </Badge>
                </div>
                {nextRank && (
                  <div className="text-right">
                    <p className="text-zinc-400 text-xs font-semibold uppercase tracking-widest mb-1">次のランクまで</p>
                    <p className="text-2xl font-bold text-zinc-900">あと <span className="text-3xl">{ptsToNext}</span> pt</p>
                    <p className="text-zinc-400 text-xs mt-0.5">→ {nextRank.rank}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* 総合スコア */}
        <motion.div {...fadeIn} transition={{ delay: 0.15, duration: 0.4 }} className="mb-6">
          <Card className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
            <CardHeader className="pb-2"><CardTitle className="text-zinc-900 text-base font-semibold">総合スコア</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center bg-zinc-900 rounded-xl py-5 px-3">
                  <p className="text-zinc-400 text-xs font-semibold uppercase tracking-widest mb-2">他者評価</p>
                  <p className="text-4xl font-bold text-white">{otherTotal}<span className="text-sm text-zinc-400 ml-1">pt</span></p>
                  <p className="text-zinc-500 text-xs mt-1">平均 {otherAvg}</p>
                </div>
                <div className="text-center bg-zinc-50 border border-zinc-200 rounded-xl py-5 px-3">
                  <p className="text-zinc-400 text-xs font-semibold uppercase tracking-widest mb-2">自己評価</p>
                  <p className="text-4xl font-bold text-zinc-700">{selfTotal}<span className="text-sm text-zinc-400 ml-1">pt</span></p>
                  <p className="text-zinc-400 text-xs mt-1">平均 {selfAvg}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* レーダーチャート */}
        <motion.div {...fadeIn} transition={{ delay: 0.2, duration: 0.4 }} className="mb-6">
          <Card className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
            <CardHeader className="pb-2"><CardTitle className="text-zinc-900 text-base font-semibold">スキル評価チャート</CardTitle></CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                    <PolarGrid stroke="rgba(0,0,0,0.07)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(0,0,0,0.5)', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e4e4e7', borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
                      labelStyle={{ color: '#18181b', fontWeight: 600 }}
                    />
                    <Radar name="自己評価" dataKey="自己評価" stroke="#a1a1aa" strokeWidth={1.5} fill="#a1a1aa" fillOpacity={0.15} />
                    <Radar name="他者評価" dataKey="他者評価" stroke="#18181b" strokeWidth={2} fill="#18181b" fillOpacity={0.1} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex gap-6 justify-center mt-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 bg-zinc-400 rounded-full" />
                  <span className="text-xs text-zinc-500">自己評価</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-0.5 bg-zinc-900 rounded-full" />
                  <span className="text-xs text-zinc-500">他者評価</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* スキル別詳細テーブル */}
        <motion.div {...fadeIn} transition={{ delay: 0.25, duration: 0.4 }} className="mb-6">
          <Card className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
            <CardHeader className="pb-2"><CardTitle className="text-zinc-900 text-base font-semibold">スキル評価詳細</CardTitle></CardHeader>
            <CardContent className="px-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="text-left px-6 py-2.5 text-zinc-400 font-semibold text-xs uppercase tracking-wider">項目</th>
                    <th className="text-center px-3 py-2.5 text-zinc-400 font-semibold text-xs uppercase tracking-wider">他者</th>
                    <th className="text-center px-3 py-2.5 text-zinc-400 font-semibold text-xs uppercase tracking-wider">自己</th>
                    <th className="text-center px-3 py-2.5 text-zinc-400 font-semibold text-xs uppercase tracking-wider">Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {SKILL_ITEMS.map(item => {
                    const gap = mockOtherScores[item.id] - mockSelfScores[item.id]
                    return (
                      <tr key={item.id} className="border-b border-zinc-100 hover:bg-zinc-50 transition-colors">
                        <td className="px-6 py-3.5 text-zinc-700">
                          <span className="text-zinc-300 mr-2 text-xs font-mono">{item.id}</span>
                          {item.name}
                        </td>
                        <td className="text-center px-3 py-3.5 font-bold text-zinc-900">{mockOtherScores[item.id]}</td>
                        <td className="text-center px-3 py-3.5 text-zinc-500">{mockSelfScores[item.id]}</td>
                        <td className={`text-center px-3 py-3.5 font-semibold ${gap < 0 ? 'text-red-500' : gap > 0 ? 'text-blue-500' : 'text-zinc-400'}`}>
                          {gap > 0 ? `+${gap}` : gap === 0 ? '—' : gap}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </motion.div>

        {/* 企業文化評価テーブル */}
        <motion.div {...fadeIn} transition={{ delay: 0.3, duration: 0.4 }} className="mb-6">
          <Card className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
            <CardHeader className="pb-2"><CardTitle className="text-zinc-900 text-base font-semibold">企業文化評価詳細</CardTitle></CardHeader>
            <CardContent className="px-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="text-left px-6 py-2.5 text-zinc-400 font-semibold text-xs uppercase tracking-wider">項目</th>
                    <th className="text-center px-3 py-2.5 text-zinc-400 font-semibold text-xs uppercase tracking-wider">他者</th>
                    <th className="text-center px-3 py-2.5 text-zinc-400 font-semibold text-xs uppercase tracking-wider">自己</th>
                    <th className="text-center px-3 py-2.5 text-zinc-400 font-semibold text-xs uppercase tracking-wider">Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {CULTURE_ITEMS.map(item => {
                    const gap = mockOtherScores[item.id] - mockSelfScores[item.id]
                    return (
                      <tr key={item.id} className="border-b border-zinc-100 hover:bg-zinc-50 transition-colors">
                        <td className="px-6 py-3.5 text-zinc-700">
                          <span className="text-zinc-300 mr-2 text-xs font-mono">{item.id}</span>
                          {item.name}
                        </td>
                        <td className="text-center px-3 py-3.5 font-bold text-zinc-900">{mockOtherScores[item.id]}</td>
                        <td className="text-center px-3 py-3.5 text-zinc-500">{mockSelfScores[item.id]}</td>
                        <td className={`text-center px-3 py-3.5 font-semibold ${gap < 0 ? 'text-red-500' : gap > 0 ? 'text-blue-500' : 'text-zinc-400'}`}>
                          {gap > 0 ? `+${gap}` : gap === 0 ? '—' : gap}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </motion.div>

        {/* コメント */}
        <motion.div {...fadeIn} transition={{ delay: 0.35, duration: 0.4 }} className="mb-6">
          <Card className="bg-white border border-zinc-200 rounded-2xl shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-zinc-900 text-base font-semibold">評価者コメント</CardTitle>
              <p className="text-zinc-400 text-sm">{mockWorker.evaluatorName} より</p>
            </CardHeader>
            <CardContent>
              <p className="text-zinc-700 leading-relaxed text-sm">{mockWorker.comment}</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* フッター */}
        <motion.div {...fadeIn} transition={{ delay: 0.4, duration: 0.4 }} className="pb-10">
          <button className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-semibold hover:opacity-90 transition-opacity shadow-sm">
            PDF でダウンロード
          </button>
        </motion.div>
      </div>
    </div>
  )
}
