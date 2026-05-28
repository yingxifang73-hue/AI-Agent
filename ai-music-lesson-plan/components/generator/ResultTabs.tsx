'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, CheckCircle2, XCircle, Clock, Loader2, Pencil, Eye } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface PlanTab {
  id: string; title: string
  status: 'pending' | 'generating' | 'completed' | 'failed'
  content: string; errorMessage?: string
}
interface ResultTabsProps {
  plans: PlanTab[]
  onRetry: (i: number) => void
  onContentChange: (i: number, c: string) => void
  renderContent: (plan: PlanTab, index: number) => React.ReactNode
  renderEditor?: (plan: PlanTab, index: number) => React.ReactNode
}

const STATUS = {
  pending:    { Icon: Clock,        label: '等待中', style: { color: 'rgba(246,239,225,0.4)', background: 'rgba(255,255,255,0.06)' } },
  generating: { Icon: Loader2,      label: '生成中', style: { color: '#E8C547', background: 'rgba(232,197,71,0.1)' }, spin: true },
  completed:  { Icon: CheckCircle2, label: '已完成', style: { color: '#86EFAC', background: 'rgba(134,239,172,0.1)' } },
  failed:     { Icon: XCircle,      label: '失败',   style: { color: '#F87171', background: 'rgba(248,113,113,0.1)' } },
}

function Badge({ status }: { status: PlanTab['status'] }) {
  const s = STATUS[status]
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium"
      style={s.style}>
      <s.Icon className={cn('w-3 h-3', 'spin' in s && s.spin ? 'animate-spin' : '')}/>
      {s.label}
    </span>
  )
}

/* Arrow nav button */
function NavArrow({ dir, onClick, disabled }: { dir: 'left' | 'right'; onClick: () => void; disabled: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-150 disabled:opacity-20"
      style={{
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(232,197,71,0.2)',
        color: disabled ? 'rgba(246,239,225,0.3)' : '#E8C547',
      }}
      onMouseEnter={e => { if (!disabled) (e.currentTarget as HTMLElement).style.background = 'rgba(232,197,71,0.08)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)' }}>
      {dir === 'left' ? <ChevronLeft className="w-5 h-5"/> : <ChevronRight className="w-5 h-5"/>}
    </button>
  )
}

/* Fail banner */
function FailBanner({ msg, onRetry }: { msg?: string; onRetry: () => void }) {
  return (
    <div className="flex-shrink-0 mb-4 flex items-start justify-between gap-3 px-4 py-3 rounded-xl"
      style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
      <div>
        <p className="text-sm font-medium" style={{ color: '#FCA5A5' }}>生成失败</p>
        {msg && <p className="text-xs mt-0.5 truncate" style={{ color: 'rgba(252,165,165,0.6)' }}>{msg}</p>}
      </div>
      <button onClick={onRetry}
        className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors"
        style={{ background: 'rgba(248,113,113,0.12)', color: '#FCA5A5', border: '1px solid rgba(248,113,113,0.25)' }}>
        <RotateCcw className="w-3 h-3"/>重试
      </button>
    </div>
  )
}

/* Single plan card */
function PlanCard({ plan, index, width, onRetry, renderContent, renderEditor }: {
  plan: PlanTab; index: number
  width: string
  onRetry: () => void
  renderContent: (p: PlanTab, i: number) => React.ReactNode
  renderEditor?: (p: PlanTab, i: number) => React.ReactNode
}) {
  const [isEditing, setIsEditing] = useState(false)
  const canEdit = renderEditor && (plan.status === 'completed' || plan.status === 'failed')

  return (
    <div className="flex flex-col rounded-2xl overflow-hidden au-scale-in"
      style={{
        width, flexShrink: 0,
        background: '#111220',
        border: '1px solid rgba(232,197,71,0.12)',
        boxShadow: '0 8px 40px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.05) inset',
        height: '100%',
      }}>

      {/* Card header */}
      <div className="flex-shrink-0 flex items-center justify-between px-5 py-3.5"
        style={{ borderBottom: '1px solid rgba(232,197,71,0.08)', background: 'rgba(232,197,71,0.03)' }}>
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(232,197,71,0.15)', border: '1px solid rgba(232,197,71,0.25)' }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#E8C547" strokeWidth="2" strokeLinecap="round">
              <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
            </svg>
          </div>
          <p className="text-sm font-semibold truncate" style={{ color: '#F6EFE1' }}>{plan.title}</p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Badge status={plan.status}/>
          {/* Edit/Preview toggle — only shown when content is ready */}
          {canEdit && (
            <button
              onClick={() => setIsEditing(v => !v)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all"
              style={isEditing ? {
                background: 'rgba(134,239,172,0.1)', color: '#86EFAC', border: '1px solid rgba(134,239,172,0.2)',
              } : {
                background: 'rgba(232,197,71,0.08)', color: 'rgba(232,197,71,0.8)', border: '1px solid rgba(232,197,71,0.2)',
              }}>
              {isEditing
                ? <><Eye className="w-3 h-3"/>预览</>
                : <><Pencil className="w-3 h-3"/>编辑</>}
            </button>
          )}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 min-h-0">
        {plan.status === 'failed' && <FailBanner msg={plan.errorMessage} onRetry={onRetry}/>}
        {isEditing && canEdit
          ? renderEditor!(plan, index)
          : renderContent(plan, index)
        }
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════ */
export function ResultTabs({ plans, onRetry, renderContent, renderEditor }: ResultTabsProps) {
  const [idx, setIdx] = useState(0)

  /* 1 plan — full width card, no arrows */
  if (plans.length === 1) {
    return (
      <div className="flex w-full h-full">
        <PlanCard plan={plans[0]} index={0} width="100%"
          onRetry={() => onRetry(0)} renderContent={renderContent} renderEditor={renderEditor}/>
      </div>
    )
  }

  /* 2 plans — both side by side */
  if (plans.length === 2) {
    return (
      <div className="flex gap-5 w-full h-full">
        {plans.map((p, i) => (
          <PlanCard key={i} plan={p} index={i} width="calc(50% - 10px)"
            onRetry={() => onRetry(i)} renderContent={renderContent} renderEditor={renderEditor}/>
        ))}
      </div>
    )
  }

  /* 3 plans — carousel */
  const prev = () => setIdx(i => Math.max(0, i - 1))
  const next = () => setIdx(i => Math.min(plans.length - 1, i + 1))

  return (
    <div className="flex items-center gap-4 w-full h-full">
      <NavArrow dir="left" onClick={prev} disabled={idx === 0}/>

      <div className="flex-1 h-full relative">
        <PlanCard plan={plans[idx]} index={idx} width="100%"
          onRetry={() => onRetry(idx)} renderContent={renderContent} renderEditor={renderEditor}/>

        {/* Dots */}
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {plans.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className="rounded-full transition-all duration-200"
              style={{
                width: i === idx ? 20 : 8, height: 8,
                background: i === idx ? '#E8C547' : 'rgba(232,197,71,0.2)',
              }}/>
          ))}
        </div>
      </div>

      <NavArrow dir="right" onClick={next} disabled={idx === plans.length - 1}/>
    </div>
  )
}
