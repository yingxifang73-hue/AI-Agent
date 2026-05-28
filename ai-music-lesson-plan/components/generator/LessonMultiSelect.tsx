'use client'

import { X } from 'lucide-react'
import { Textbook } from './TextbookCascader'

interface Props {
  lessons: Textbook[]
  selected: Textbook[]
  onSelectionChange: (s: Textbook[]) => void
}

export function LessonMultiSelect({ lessons, selected, onSelectionChange }: Props) {
  const MAX = 3

  const toggle = (lesson: Textbook) => {
    const has = selected.some(s => s.id === lesson.id)
    if (has) onSelectionChange(selected.filter(s => s.id !== lesson.id))
    else if (selected.length < MAX) onSelectionChange([...selected, lesson])
  }

  return (
    <div className="space-y-3">
      {/* Selected chips */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((s, i) => (
            <span key={s.id}
              className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl text-xs font-medium"
              style={{ background: 'rgba(232,197,71,0.1)', border: '1px solid rgba(232,197,71,0.3)', color: '#E8C547' }}>
              <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold"
                style={{ background: '#E8C547', color: '#0B0914' }}>
                {i + 1}
              </span>
              {s.lessonTitle}
              <button onClick={() => toggle(s)}
                className="w-4 h-4 rounded-full flex items-center justify-center transition-colors hover:bg-[rgba(232,197,71,0.2)]">
                <X className="w-2.5 h-2.5"/>
              </button>
            </span>
          ))}
        </div>
      )}

      {selected.length >= MAX && (
        <p className="text-xs px-3 py-2 rounded-xl" style={{ background: 'rgba(232,197,71,0.06)', color: 'rgba(232,197,71,0.7)', border: '1px solid rgba(232,197,71,0.15)' }}>
          最多选 {MAX} 篇，请先取消已选课文
        </p>
      )}

      {/* List */}
      <div className="space-y-1 max-h-60 overflow-y-auto">
        {lessons.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-28 gap-2">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(232,197,71,0.2)" strokeWidth="1.5" strokeLinecap="round">
              <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
            </svg>
            <p className="text-sm" style={{ color: 'rgba(246,239,225,0.3)' }}>请先选择教材版本和年级</p>
          </div>
        ) : (
          lessons.map(lesson => {
            const sel      = selected.some(s => s.id === lesson.id)
            const disabled = !sel && selected.length >= MAX
            const selIdx   = selected.findIndex(s => s.id === lesson.id)
            return (
              <label key={lesson.id}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150"
                style={{
                  background: sel ? 'rgba(232,197,71,0.07)' : 'transparent',
                  border: `1px solid ${sel ? 'rgba(232,197,71,0.2)' : 'transparent'}`,
                  opacity: disabled ? 0.4 : 1,
                  cursor: disabled ? 'not-allowed' : 'pointer',
                }}>
                <input type="checkbox" checked={sel} disabled={disabled} onChange={() => toggle(lesson)} className="sr-only"/>
                {/* Custom checkbox */}
                <div className="w-4 h-4 rounded flex-shrink-0 flex items-center justify-center transition-all"
                  style={{
                    background: sel ? '#E8C547' : 'transparent',
                    border: `1.5px solid ${sel ? '#E8C547' : 'rgba(232,197,71,0.25)'}`,
                  }}>
                  {sel && <svg width="8" height="8" viewBox="0 0 10 10"><path d="M2 5l3 3 3-4" stroke="#0B0914" strokeWidth="2" strokeLinecap="round" fill="none"/></svg>}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: sel ? '#E8C547' : '#F6EFE1' }}>
                    {lesson.lessonTitle}
                  </p>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'rgba(246,239,225,0.35)' }}>
                    第 {lesson.unitNumber} 单元 · {lesson.unitTitle}
                  </p>
                </div>

                {sel && (
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0"
                    style={{ background: '#E8C547', color: '#0B0914' }}>
                    {selIdx + 1}
                  </span>
                )}
              </label>
            )
          })
        )}
      </div>
    </div>
  )
}
