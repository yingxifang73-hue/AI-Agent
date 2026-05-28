'use client'

import { Download, Package } from 'lucide-react'
import { exportToWord, exportAllToWord } from '@/lib/export-word'

interface Props { plans: { title: string; content: string }[]; currentIndex: number }

export function ExportButton({ plans, currentIndex }: Props) {
  const exportCurrent = async () => {
    const p = plans[currentIndex]
    if (p?.content) await exportToWord(p.content, `${p.title}.docx`)
  }
  const exportAll = async () => {
    const ready = plans.filter(p => p.content)
    if (ready.length) await exportAllToWord(ready, '全部教案.docx')
  }

  const btnBase = `flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed`

  return (
    <div className="flex gap-2">
      <button onClick={exportCurrent} disabled={!plans[currentIndex]?.content} className={btnBase}
        style={{ background: 'rgba(232,197,71,0.08)', color: '#E8C547', border: '1px solid rgba(232,197,71,0.2)' }}>
        <Download className="w-3.5 h-3.5"/> 导出当前
      </button>
      {plans.length > 1 && (
        <button onClick={exportAll} disabled={plans.every(p => !p.content)} className={btnBase}
          style={{ background: '#E8C547', color: '#0B0914' }}>
          <Package className="w-3.5 h-3.5"/> 打包全部
        </button>
      )}
    </div>
  )
}
