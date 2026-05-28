'use client'

import { useState } from 'react'
import { Save, Check } from 'lucide-react'

interface Props { planId: string; value: string; onChange: (v: string) => void }

export function MarkdownEditor({ planId, value, onChange }: Props) {
  const [saving, setSaving] = useState(false)
  const [saved,  setSaved]  = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await fetch(`/api/lesson-plans/${planId}`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markdownContent: value }),
      })
      setSaved(true); setTimeout(() => setSaved(false), 2000)
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs" style={{ color: 'rgba(246,239,225,0.3)' }}>Markdown 编辑器</span>
        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
          style={saved ? {
            background: 'rgba(134,239,172,0.12)', color: '#86EFAC', border: '1px solid rgba(134,239,172,0.2)',
          } : {
            background: 'rgba(232,197,71,0.08)', color: '#E8C547', border: '1px solid rgba(232,197,71,0.2)',
          }}>
          {saved ? <><Check className="w-3 h-3"/>已保存</> : <><Save className="w-3 h-3"/>{saving ? '保存中...' : '保存修改'}</>}
        </button>
      </div>
      <textarea value={value} onChange={e => onChange(e.target.value)}
        className="input-dark w-full font-mono text-sm min-h-[360px] resize-y px-4 py-3 rounded-xl leading-relaxed"
        style={{ background: 'rgba(255,255,255,0.03)', color: '#F6EFE1', fontFamily: 'JetBrains Mono, Fira Code, monospace' }}
        spellCheck={false}
      />
    </div>
  )
}
