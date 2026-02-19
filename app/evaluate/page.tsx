'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, ChevronUp, Check } from 'lucide-react'
import { ALL_ITEMS, SCORE_LABELS, type EvaluationScores } from '@/types/evaluation'

// Concierge パターンのレイアウト定数
// ピッチ(45vh)をビューポート(100vh)の半分以下にすることで
// 隣接セクションのコンテンツ中心がビューポート内に入る
const LAYOUT = {
  SECTION_HEIGHT: 42,    // vh — さらにコンパクトにして前後を近くする
  SECTION_GAP: 0,        // vh — セクション間の隙間なし
  TRANSITION_MS: 500,
  OPACITY: { INACTIVE: 0.06, ADJACENT: 0.5, ACTIVE: 1.0 },
  SCALE:   { INACTIVE: 0.75, ADJACENT: 0.90, ACTIVE: 1.0  },
}

const TOTAL_SECTION = LAYOUT.SECTION_HEIGHT + LAYOUT.SECTION_GAP
const CENTER_OFFSET  = (100 - LAYOUT.SECTION_HEIGHT) / 2 - LAYOUT.SECTION_GAP / 2

function getSectionState(idx: number, current: number) {
  const diff = idx - current
  return {
    isActive:   diff === 0,
    isAdjacent: Math.abs(diff) === 1,
    isPrev:     diff < 0,
    isNext:     diff > 0,
  }
}

export default function EvaluatePage() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [scores, setScores]             = useState<EvaluationScores>({})
  const [showConfirm, setShowConfirm]   = useState(false)
  const [submitted, setSubmitted]       = useState(false)
  const [touchStart, setTouchStart]     = useState<number | null>(null)
  const [storageKey, setStorageKey]     = useState('tokutei-eval-scores-anonymous')

  const total = ALL_ITEMS.length
  const progress = (Object.keys(scores).length / total) * 100

  // ── ローカルストレージ復元 ─────────────────────────────────────
  useEffect(() => {
    try {
      const userJson = localStorage.getItem('tokutei-eval-user')
      if (!userJson) {
        window.location.href = '/'
        return
      }
      const user = JSON.parse(userJson)
      const key = `tokutei-eval-scores-${user.workerId}`
      setStorageKey(key)
      const saved = localStorage.getItem(key)
      if (saved) {
        try { setScores(JSON.parse(saved)) } catch {}
      }
    } catch {
      window.location.href = '/'
    }
  }, [])

  // ── ナビゲーション ────────────────────────────────────────────
  const goNext = useCallback(() => {
    if (currentIndex < total - 1) setCurrentIndex(i => i + 1)
    else if (Object.keys(scores).length === total) setShowConfirm(true)
  }, [currentIndex, total, scores])

  const goPrev = useCallback(() => {
    if (currentIndex > 0) setCurrentIndex(i => i - 1)
  }, [currentIndex])

  // ── スコア選択 ────────────────────────────────────────────────
  const selectScore = (itemId: number, score: number) => {
    const next = { ...scores, [itemId]: score }
    setScores(next)
    localStorage.setItem(storageKey, JSON.stringify(next))
    setTimeout(() => {
      if (currentIndex < total - 1) setCurrentIndex(i => i + 1)
    }, 280)
  }

  // ── タッチスワイプ ────────────────────────────────────────────
  const onTouchStart = (e: React.TouchEvent) => setTouchStart(e.touches[0].clientY)
  const onTouchEnd   = (e: React.TouchEvent) => {
    if (touchStart === null) return
    const diff = touchStart - e.changedTouches[0].clientY
    if (diff > 50) goNext()
    else if (diff < -50) goPrev()
    setTouchStart(null)
  }

  // ── コンテナの translateY 計算 ───────────────────────────────
  const translateY = `calc(-${currentIndex * TOTAL_SECTION}vh + ${CENTER_OFFSET}vh)`

  // ── 送信完了 ─────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center text-zinc-900 gap-6 p-8">
        <motion.div
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center shadow-lg"
        >
          <Check className="w-10 h-10 text-white" />
        </motion.div>
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">送信完了しました</h1>
          <p className="text-zinc-500">
            評価の入力ありがとうございました。<br />結果はレポート画面で確認できます。
          </p>
        </div>
        <a
          href="/report"
          className="mt-2 bg-zinc-900 text-white px-8 py-3.5 rounded-2xl font-medium hover:opacity-90 transition-opacity shadow-sm"
        >
          レポートを見る →
        </a>
      </div>
    )
  }

  // ── 確認画面 ─────────────────────────────────────────────────
  if (showConfirm) {
    return (
      <div className="min-h-screen bg-white text-zinc-900">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <button
            onClick={() => setShowConfirm(false)}
            className="mb-6 text-zinc-400 hover:text-zinc-900 flex items-center gap-1.5 text-sm transition-colors"
          >
            <ChevronUp className="w-4 h-4" /> 戻る
          </button>
          <h1 className="text-2xl font-bold mb-1">回答確認</h1>
          <p className="text-zinc-500 text-sm mb-8">内容を確認して送信してください</p>

          <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden mb-6 shadow-sm">
            {ALL_ITEMS.map((item, i) => (
              <div
                key={item.id}
                className={`flex items-center justify-between px-5 py-3.5 ${
                  i < ALL_ITEMS.length - 1 ? 'border-b border-zinc-100' : ''
                }`}
              >
                <span className="text-sm text-zinc-700">
                  <span className="text-zinc-400 mr-2 text-xs font-mono">{item.id}.</span>
                  {item.name}
                </span>
                <span
                  className={`font-bold text-base w-8 text-center rounded-lg py-0.5 ${
                    scores[item.id]
                      ? 'text-zinc-900 bg-zinc-100'
                      : 'text-red-400 bg-red-50'
                  }`}
                >
                  {scores[item.id] ?? '–'}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => setSubmitted(true)}
            className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold text-base hover:opacity-90 transition-opacity shadow-sm"
          >
            送信する
          </button>
        </div>
      </div>
    )
  }

  // ── メイン評価フォーム ────────────────────────────────────────
  return (
    <div
      className="min-h-screen bg-white overflow-hidden relative"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── プログレスバー ── */}
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-zinc-100 z-50">
        <motion.div
          className="h-full bg-zinc-800"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </div>

      {/* ── 問題カウンター ── */}
      <div className="fixed top-4 right-5 text-zinc-400 text-xs z-50 tabular-nums font-mono bg-white/80 backdrop-blur px-2 py-1 rounded-full border border-zinc-100">
        {currentIndex + 1} / {total}
      </div>

      {/* ── 戻るボタン ── */}
      {currentIndex > 0 && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-40">
          <motion.button
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            onClick={goPrev}
            className="p-3 rounded-full bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 transition-colors shadow-sm"
          >
            <ChevronUp className="w-5 h-5 text-zinc-600" />
          </motion.button>
        </div>
      )}

      {/* ── セクションコンテナ（concierge パターン） ── */}
      <div className="relative overflow-hidden" style={{ height: '100vh' }}>
        <div
          className="absolute left-0 right-0"
          style={{
            transform: `translateY(${translateY})`,
            transition: `transform ${LAYOUT.TRANSITION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
            height: `${total * TOTAL_SECTION}vh`,
            top: 0,
          }}
        >
          {ALL_ITEMS.map((item, idx) => {
            const { isActive, isAdjacent } = getSectionState(idx, currentIndex)
            const opacity = isActive
              ? LAYOUT.OPACITY.ACTIVE
              : isAdjacent
              ? LAYOUT.OPACITY.ADJACENT
              : LAYOUT.OPACITY.INACTIVE
            const scale = isActive
              ? LAYOUT.SCALE.ACTIVE
              : isAdjacent
              ? LAYOUT.SCALE.ADJACENT
              : LAYOUT.SCALE.INACTIVE
            const blur = isActive ? 0 : isAdjacent ? 3 : 6
            const topPos = idx * TOTAL_SECTION + LAYOUT.SECTION_GAP / 2

            return (
              <div
                key={item.id}
                style={{
                  position: 'absolute',
                  top: `${topPos}vh`,
                  height: `${LAYOUT.SECTION_HEIGHT}vh`,
                  left: 0,
                  right: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity,
                  filter: `blur(${blur}px)`,
                  transition: `all ${LAYOUT.TRANSITION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
                }}
              >
                <div
                  className="w-full max-w-2xl mx-auto px-6"
                  style={{
                    transform: `scale(${scale})`,
                    transition: `all ${LAYOUT.TRANSITION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`,
                  }}
                >
                  {/* カテゴリラベル + 番号 */}
                  <div className="flex items-center justify-center gap-2 mb-5">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-zinc-100 text-zinc-500 text-xs font-bold">
                      {item.id}
                    </span>
                    <span className="text-zinc-400 text-xs font-semibold uppercase tracking-widest">
                      {item.category === 'skill' ? 'スキル評価' : '企業文化評価'}
                    </span>
                  </div>

                  {/* 質問タイトル */}
                  <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 mb-6 leading-tight text-center">
                    {item.name}
                  </h2>

                  {/* ラベル + スコアボタン 1行配置 */}
                  <div className="flex items-center justify-center gap-4 mt-6">
                    <span className="text-xs text-zinc-400 w-24 text-right shrink-0 leading-tight">
                      理解できていない
                    </span>
                    <div className="flex gap-3">
                      {[1, 2, 3, 4, 5].map(score => {
                        const selected = scores[item.id] === score
                        return (
                          <motion.button
                            key={score}
                            onClick={() => isActive && selectScore(item.id, score)}
                            whileHover={isActive ? { scale: 1.15 } : {}}
                            whileTap={isActive ? { scale: 0.82, rotate: -3 } : {}}
                            animate={{
                              backgroundColor: selected ? '#18181b' : '#f4f4f5',
                              borderColor: selected ? '#18181b' : '#e4e4e7',
                              color: selected ? '#ffffff' : '#52525b',
                              boxShadow: selected
                                ? '0 4px 20px rgba(0,0,0,0.25)'
                                : '0 1px 3px rgba(0,0,0,0.06)',
                            }}
                            transition={{
                              type: 'spring',
                              stiffness: 500,
                              damping: 20,
                            }}
                            className="rounded-full border-2 text-xl font-bold flex items-center justify-center cursor-pointer"
                            style={{ width: '3.5rem', height: '3.5rem' }}
                            tabIndex={isActive ? 0 : -1}
                          >
                            {score}
                          </motion.button>
                        )
                      })}
                    </div>
                    <span className="text-xs text-zinc-400 w-24 text-left shrink-0 leading-tight">
                      周りに良い影響を与えている
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── 次へボタン ── */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40">
        {currentIndex === total - 1 && Object.keys(scores).length === total ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowConfirm(true)}
            className="bg-zinc-900 text-white px-8 py-4 rounded-2xl font-bold text-base shadow-lg hover:opacity-90 transition-opacity"
          >
            確認する
          </motion.button>
        ) : (
          <motion.button
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            onClick={goNext}
            className="p-3.5 rounded-full bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 transition-colors shadow-sm"
          >
            <ChevronDown className="w-5 h-5 text-zinc-600" />
          </motion.button>
        )}
      </div>
    </div>
  )
}
