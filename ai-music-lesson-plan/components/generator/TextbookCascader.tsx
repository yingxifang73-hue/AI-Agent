'use client'

import { useState, useMemo, useRef, useEffect } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export interface Textbook {
  id: string; version: string; grade: number; semester: string
  unitNumber: number; unitTitle: string; lessonTitle: string; songName: string
  keySignature: string | null; timeSignature: string | null
}

interface TextbookCascaderProps {
  textbooks: Textbook[]
  onFilter: (filtered: Textbook[]) => void
}

/* ── Custom dropdown ────────────────────────── */
interface DropdownProps {
  label: string
  value: string
  placeholder: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
  disabled?: boolean
}

function Dropdown({ label, value, placeholder, options, onChange, disabled }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const selected = options.find(o => o.value === value)

  return (
    <div ref={ref} className="relative">
      <p className="text-xs font-medium mb-2" style={{ color: 'rgba(232,197,71,0.7)' }}>{label}</p>

      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
        className="w-full h-11 px-4 rounded-xl flex items-center justify-between gap-2 transition-all duration-150 text-sm"
        style={{
          background: open ? 'rgba(232,197,71,0.07)' : 'rgba(255,255,255,0.04)',
          border: `1px solid ${open ? 'rgba(232,197,71,0.4)' : 'rgba(232,197,71,0.15)'}`,
          color: selected ? '#F6EFE1' : 'rgba(246,239,225,0.3)',
          opacity: disabled ? 0.35 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
          boxShadow: open ? '0 0 0 3px rgba(232,197,71,0.08)' : 'none',
        }}>
        <span className="truncate font-medium">{selected ? selected.label : placeholder}</span>
        <ChevronDown
          className="flex-shrink-0 w-4 h-4 transition-transform duration-200"
          style={{
            color: 'rgba(232,197,71,0.5)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {/* Options panel */}
      {open && (
        <div
          className="absolute left-0 right-0 z-50 mt-1.5 rounded-xl overflow-hidden"
          style={{
            background: '#181527',
            border: '1px solid rgba(232,197,71,0.18)',
            boxShadow: '0 16px 48px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.04) inset',
          }}>
          {options.map(opt => {
            const isSelected = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => { onChange(opt.value); setOpen(false) }}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors duration-100"
                style={{
                  background: isSelected ? 'rgba(232,197,71,0.08)' : 'transparent',
                  color: isSelected ? '#E8C547' : 'rgba(246,239,225,0.75)',
                  fontWeight: isSelected ? 600 : 400,
                }}
                onMouseEnter={e => {
                  if (!isSelected) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = isSelected ? 'rgba(232,197,71,0.08)' : 'transparent'
                }}>
                <span>{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#E8C547' }}/>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════ */
export function TextbookCascader({ textbooks, onFilter }: TextbookCascaderProps) {
  const [grade,    setGrade]    = useState('')
  const [semester, setSemester] = useState('')
  const version = 'renyin'

  const gradeOptions = useMemo(() =>
    Array.from(new Set(textbooks.map(t => t.grade)))
      .sort((a, b) => a - b)
      .map(g => ({ value: String(g), label: `${g} 年级` })),
    [textbooks]
  )

  const semesterOptions = useMemo(() => {
    if (!grade) return []
    return Array.from(new Set(
      textbooks.filter(t => t.grade === Number(grade)).map(t => t.semester)
    ))
      .sort()
      .map(s => ({ value: s, label: s === '上' ? '上册（第一学期）' : '下册（第二学期）' }))
  }, [textbooks, grade])

  const onGrd = (g: string) => {
    setGrade(g); setSemester('')
    onFilter(textbooks.filter(t => t.version === version && t.grade === Number(g)))
  }

  const onSem = (s: string) => {
    setSemester(s)
    if (!grade) return
    onFilter(textbooks.filter(t =>
      t.version === version && t.grade === Number(grade) && t.semester === s
    ))
  }

  return (
    <div className="space-y-3">
      {/* Version badge */}
      <div className="flex items-center justify-between px-3 py-2 rounded-xl"
        style={{ background: 'rgba(232,197,71,0.04)', border: '1px solid rgba(232,197,71,0.1)' }}>
        <span className="text-xs" style={{ color: 'rgba(246,239,225,0.4)' }}>教材版本</span>
        <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold"
          style={{ background: 'rgba(232,197,71,0.12)', color: '#E8C547', border: '1px solid rgba(232,197,71,0.25)' }}>
          人音版（2024）
        </span>
      </div>

      {/* Grade + Semester */}
      <div className="grid grid-cols-2 gap-3">
        <Dropdown
          label="年级"
          value={grade}
          placeholder="选择年级"
          options={gradeOptions}
          onChange={onGrd}
        />
        <Dropdown
          label="学期"
          value={semester}
          placeholder="选择学期"
          options={semesterOptions}
          onChange={onSem}
          disabled={!grade}
        />
      </div>
    </div>
  )
}
