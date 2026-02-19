'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'

const MOCK_WORKERS = [
  { id: 'w1', name: 'グエン・ティ・アン', role: '外国人本人（自己評価）', isSelf: true },
  { id: 'w2', name: '田中 マネージャー', role: '企業側評価者', isSelf: false },
  { id: 'w3', name: 'チャン・ヴァン・フォン', role: '外国人本人（自己評価）', isSelf: true },
]

export default function Home() {
  const router = useRouter()

  const selectWorker = (worker: typeof MOCK_WORKERS[number]) => {
    localStorage.setItem('tokutei-eval-user', JSON.stringify({
      workerId: worker.id,
      workerName: worker.name,
      role: worker.role,
    }))
    router.push('/evaluate')
  }

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-zinc-400 bg-zinc-100 px-3 py-1 rounded-full mb-4">
            Prototype
          </span>
          <h1 className="text-3xl font-bold text-zinc-900 mb-2 tracking-tight">特定技能評価システム</h1>
          <p className="text-zinc-500 text-sm">評価者を選択してください</p>
        </div>

        <div className="flex flex-col gap-2.5 mb-8">
          {MOCK_WORKERS.map(worker => (
            <button
              key={worker.id}
              onClick={() => selectWorker(worker)}
              className="w-full bg-white border border-zinc-200 rounded-2xl px-5 py-4 text-left hover:border-zinc-400 hover:shadow-md active:scale-[0.99] transition-all duration-150 group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-zinc-900 text-base group-hover:text-zinc-700">{worker.name}</p>
                  <p className="text-zinc-400 text-sm mt-0.5">{worker.role}</p>
                </div>
                <div className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                  worker.isSelf
                    ? 'bg-blue-50 text-blue-600'
                    : 'bg-amber-50 text-amber-700'
                }`}>
                  {worker.isSelf ? '自己評価' : '他者評価'}
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="relative flex items-center gap-3 mb-6">
          <div className="flex-1 h-px bg-zinc-100" />
          <span className="text-xs text-zinc-400 shrink-0">または</span>
          <div className="flex-1 h-px bg-zinc-100" />
        </div>

        <Link
          href="/report"
          className="w-full block bg-zinc-50 border border-zinc-200 text-zinc-600 py-3.5 px-6 rounded-2xl text-center text-sm font-medium hover:bg-zinc-100 hover:border-zinc-300 transition-all"
        >
          レポートを見る →
        </Link>
      </div>
    </main>
  )
}
