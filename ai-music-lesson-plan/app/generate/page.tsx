'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { StepIndicator } from '@/components/generator/StepIndicator'
import { TextbookCascader, Textbook } from '@/components/generator/TextbookCascader'
import { LessonMultiSelect } from '@/components/generator/LessonMultiSelect'
import { SectionConfigurator, SectionFormValues } from '@/components/generator/SectionConfigurator'
import { ExtraRequirements } from '@/components/generator/ExtraRequirements'
import { GenerateButton } from '@/components/generator/GenerateButton'
import { ResultTabs, PlanTab } from '@/components/generator/ResultTabs'
import { StreamingMarkdown } from '@/components/generator/StreamingMarkdown'
import { MarkdownEditor } from '@/components/generator/MarkdownEditor'
import { ExportButton } from '@/components/generator/ExportButton'
import { SECTIONS, DetailLevel } from '@/lib/section-definitions'
import { ArrowLeft, ArrowRight, RotateCcw, Loader2, Home } from 'lucide-react'

interface PlanState {
  id: string
  textbook: Textbook
  status: 'pending' | 'generating' | 'completed' | 'failed'
  content: string
  errorMessage?: string
}

/* ── Logo mark (always links home) ───────── */
function LogoMark({ onClick }: { onClick?: () => void }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-2 flex-shrink-0 transition-opacity hover:opacity-70 active:opacity-50 select-none"
      title="返回首页">
      {/* Minimal note glyph — no box, just the icon itself */}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="#E8C547" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l12-2v13"/>
        <circle cx="6" cy="18" r="3"/>
        <circle cx="18" cy="16" r="3"/>
      </svg>
      {/* Single-line wordmark */}
      <span className="hidden sm:inline text-sm font-semibold tracking-tight"
        style={{ color: '#F6EFE1', letterSpacing: '-0.01em' }}>
        <span style={{ color: '#E8C547' }}>AI</span>
        {' '}音乐教案
      </span>
    </button>
  )
}

/* ── Text link nav button ─────────────────── */
function NavLink({ onClick, children, disabled }: {
  onClick: () => void; children: React.ReactNode; disabled?: boolean
}) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="flex items-center gap-1.5 text-xs transition-all duration-150 disabled:opacity-25 disabled:cursor-not-allowed select-none"
      style={{ color: 'rgba(246,239,225,0.38)', fontWeight: 500 }}
      onMouseEnter={e => { if (!disabled) (e.currentTarget as HTMLElement).style.color = 'rgba(246,239,225,0.75)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'rgba(246,239,225,0.38)' }}>
      {children}
    </button>
  )
}

/* ── Dark card container ──────────────────── */
function PageCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="au-fade-up rounded-2xl overflow-hidden"
      style={{
        background: '#111220',
        border: '1px solid rgba(232,197,71,0.1)',
        boxShadow: '0 8px 40px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.05) inset',
      }}>
      {children}
    </div>
  )
}

function CardHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="px-6 pt-5 pb-4"
      style={{ borderBottom: '1px solid rgba(232,197,71,0.08)', background: 'rgba(232,197,71,0.02)' }}>
      <h2 className="text-sm font-semibold" style={{ color: '#F6EFE1' }}>{title}</h2>
      {sub && <p className="text-xs mt-0.5" style={{ color: 'rgba(246,239,225,0.4)' }}>{sub}</p>}
    </div>
  )
}

/* ════════════════════════════════════════════ */
export default function GeneratePage() {
  const router = useRouter()

  const [step,              setStep]              = useState<1 | 2 | 3 | 4>(1)
  const [allTextbooks,      setAllTextbooks]      = useState<Textbook[]>([])
  const [filteredTextbooks, setFilteredTextbooks] = useState<Textbook[]>([])
  const [selectedTextbooks, setSelectedTextbooks] = useState<Textbook[]>([])
  const [extraReq,          setExtraReq]          = useState('')
  const [batchId,           setBatchId]           = useState('')
  const [plans,             setPlans]             = useState<PlanState[]>([])
  const [quota]                                   = useState({ quota: 50, quotaUsed: 0 })
  const [tabIdx,            setTabIdx]            = useState(0)

  const { control, getValues, watch } = useForm<SectionFormValues>({
    defaultValues: {
      sections: Object.fromEntries(
        SECTIONS.map(s => [s, { enabled: true, detail: '标准' as DetailLevel }])
      ),
    },
  })

  useEffect(() => {
    fetch('/api/textbooks').then(r => r.json()).then(d => setAllTextbooks(d.textbooks ?? []))
  }, [])

  /* ── Navigation helpers ── */
  const goHome   = () => router.push('/')
  const goStep1  = () => { setPlans([]); setBatchId(''); setTabIdx(0); setStep(1) }
  const goStep2  = () => setStep(2)    // back to config, keeps selections + plans content

  const sectionCfg = () => {
    const v = getValues('sections')
    return Object.fromEntries(
      Object.entries(v).filter(([, x]) => x.enabled).map(([k, x]) => [k, x.detail])
    )
  }

  const generate = async (
    textbook: Textbook, cfg: Record<string, DetailLevel>,
    i: number, bid: string, retryId?: string,
  ) => {
    setPlans(prev => { const n = [...prev]; n[i] = { ...n[i], status: 'generating', content: '' }; return n })
    try {
      const body: Record<string, unknown> = {
        textbookId: textbook.id, sectionConfig: cfg,
        extraRequirements: extraReq || undefined, batchId: bid,
      }
      if (retryId) body.retryLessonPlanId = retryId

      const res = await fetch('/api/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok || !res.body) throw new Error(`请求失败: ${res.status}`)

      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        acc += decoder.decode(value, { stream: true })
        const c = acc
        setPlans(prev => { const n = [...prev]; n[i] = { ...n[i], content: c }; return n })
      }

      let found = null
      for (let t = 0; t < 10; t++) {
        await new Promise(r => setTimeout(r, 1000))
        const d = await fetch(`/api/lesson-plans?batchId=${bid}`).then(r => r.json())
        const p = d.plans?.find((p: { textbookId: string; status: string; id: string; errorMessage?: string }) =>
          p.textbookId === textbook.id && p.status !== 'generating' && p.status !== 'pending')
        if (p) { found = p; break }
      }

      setPlans(prev => {
        const n = [...prev]
        n[i] = found
          ? { ...n[i], id: found.id, status: found.status, errorMessage: found.errorMessage }
          : { ...n[i], status: 'completed' }
        return n
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : '未知错误'
      setPlans(prev => { const n = [...prev]; n[i] = { ...n[i], status: 'failed', errorMessage: msg }; return n })
    }
  }

  const handleGenerate = async () => {
    const bid = crypto.randomUUID()
    setBatchId(bid)
    const cfg = sectionCfg()
    setPlans(selectedTextbooks.map(t => ({ id: '', textbook: t, status: 'pending', content: '' })))
    setStep(3)
    for (let i = 0; i < selectedTextbooks.length; i++)
      await generate(selectedTextbooks[i], cfg, i, bid)
    setStep(4)
  }

  const handleRetry = async (i: number) => {
    const p = plans[i]; if (!p) return
    await generate(p.textbook, sectionCfg(), i, batchId, p.id || undefined)
  }

  const planTabs: PlanTab[] = plans.map(p => ({
    id: p.id, title: p.textbook.lessonTitle,
    status: p.status, content: p.content, errorMessage: p.errorMessage,
  }))
  const exportPlans = plans.map(p => ({ title: p.textbook.lessonTitle, content: p.content }))
  const selectedSections = Object.entries(watch('sections') ?? {})
    .filter(([, v]) => v.enabled).map(([k]) => k)
  const isGenerating = step === 3
  const doneCount    = plans.filter(p => p.status === 'completed' || p.status === 'failed').length

  /* ─────────────────────────────────────────── */
  /* Step 3 & 4: full-screen result layout       */
  /* ─────────────────────────────────────────── */
  if (step === 3 || step === 4) {
    return (
      <div className="h-screen flex flex-col bg-dot">

        {/* ════ Result header ════ */}
        <header className="flex-shrink-0 relative"
          style={{
            background: 'rgba(11,9,20,0.95)',
            backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(232,197,71,0.08)',
          }}>
          <div className="px-6 h-16 flex items-center justify-between gap-6">

            {/* ── LEFT: Logo + navigation ── */}
            <div className="flex items-center gap-5 flex-shrink-0">
              <LogoMark onClick={goHome} />

              {/* Vertical rule */}
              <div style={{ width: 1, height: 28, background: 'rgba(255,255,255,0.08)' }} />

              {/* Nav links */}
              <div className="flex items-center gap-4">
                <NavLink onClick={goStep2} disabled={isGenerating}>
                  <ArrowLeft className="w-3 h-3"/> 修改配置
                </NavLink>
                <NavLink onClick={goStep1} disabled={isGenerating}>
                  <RotateCcw className="w-3 h-3"/> 重新选课
                </NavLink>
              </div>
            </div>

            {/* ── CENTER: status (absolutely centered) ── */}
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3 pointer-events-none">
              {isGenerating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin flex-shrink-0" style={{ color: '#E8C547' }}/>
                  <span style={{ color: 'rgba(246,239,225,0.5)', fontSize: 13 }}>
                    正在生成
                    <span className="mx-2 font-semibold tabular-nums" style={{ color: '#E8C547', fontSize: 14 }}>
                      {doneCount} / {plans.length}
                    </span>
                    篇完成
                  </span>
                </>
              ) : (
                <>
                  {/* Subtle gold dot */}
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#86EFAC', display: 'inline-block', boxShadow: '0 0 8px rgba(134,239,172,0.5)' }} />
                  <span style={{ color: 'rgba(246,239,225,0.5)', fontSize: 13 }}>
                    共
                    <span className="mx-1.5 font-semibold" style={{ color: '#F6EFE1', fontSize: 14 }}>
                      {plans.length}
                    </span>
                    篇教案已生成
                  </span>
                </>
              )}
            </div>

            {/* ── RIGHT: step indicator + export ── */}
            <div className="flex items-center gap-5 flex-shrink-0">
              <div className="hidden xl:block">
                <StepIndicator currentStep={step} />
              </div>
              {step === 4 && (
                <>
                  <div className="hidden xl:block" style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.08)' }} />
                  <ExportButton plans={exportPlans} currentIndex={tabIdx} />
                </>
              )}
            </div>
          </div>
        </header>

        {/* ── Card area ── */}
        <div className="flex-1 min-h-0 flex items-center justify-center p-6 md:p-8">
          <div className="w-full h-full max-w-5xl flex items-stretch">
            <ResultTabs
              plans={planTabs}
              onRetry={handleRetry}
              onContentChange={(i, c) => {
                setPlans(prev => { const n = [...prev]; n[i] = { ...n[i], content: c }; return n })
                setTabIdx(i)
              }}
              renderContent={(plan) => (
                <StreamingMarkdown content={plan.content} />
              )}
              renderEditor={step === 4 ? (plan, i) => (
                <MarkdownEditor
                  planId={plan.id}
                  value={plan.content}
                  onChange={c => {
                    setPlans(prev => { const n = [...prev]; n[i] = { ...n[i], content: c }; return n })
                    setTabIdx(i)
                  }}
                />
              ) : undefined}
            />
          </div>
        </div>
      </div>
    )
  }

  /* ─────────────────────────────────────────── */
  /* Step 1 & 2: form layout                     */
  /* ─────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-dot">

      {/* ════ Form header ════ */}
      <header className="sticky top-0 z-20"
        style={{
          background: 'rgba(11,9,20,0.92)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(232,197,71,0.08)',
        }}>
        <div className="max-w-3xl mx-auto px-6 h-16 flex items-center gap-5">
          <LogoMark onClick={goHome} />
          <div style={{ width: 1, height: 28, flexShrink: 0, background: 'rgba(255,255,255,0.08)' }} />
          <div className="flex-1 flex justify-center">
            <StepIndicator currentStep={step} />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-5">

        {/* ══ Step 1: select lessons ══ */}
        {step === 1 && (
          <PageCard>
            <CardHead title="选择课文" sub="选择教材版本和年级，最多选 3 篇" />
            <div className="px-6 py-5 space-y-4">
              <TextbookCascader textbooks={allTextbooks} onFilter={setFilteredTextbooks} />
              <LessonMultiSelect
                lessons={filteredTextbooks}
                selected={selectedTextbooks}
                onSelectionChange={setSelectedTextbooks}
              />

              <div className="flex justify-between items-center pt-2">
                {/* Back to home */}
                <button onClick={goHome}
                  className="flex items-center gap-1.5 text-xs font-medium transition-all"
                  style={{ color: 'rgba(246,239,225,0.3)' }}
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = 'rgba(246,239,225,0.6)')}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = 'rgba(246,239,225,0.3)')}>
                  <Home className="w-3.5 h-3.5" /> 返回首页
                </button>

                <div className="flex items-center gap-3">
                  <span className="text-xs" style={{ color: 'rgba(246,239,225,0.3)' }}>
                    已选 {selectedTextbooks.length} / 3 篇
                  </span>
                  <button
                    onClick={() => setStep(2)}
                    disabled={selectedTextbooks.length === 0}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed btn-gold"
                    style={{ color: '#0B0914' }}>
                    下一步 <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </PageCard>
        )}

        {/* ══ Step 2: section config ══ */}
        {step === 2 && (
          <PageCard>
            <CardHead title="章节配置" sub="选择要生成的章节并设置详略程度" />
            <div className="px-6 py-5 space-y-5">
              <SectionConfigurator control={control} />

              {selectedSections.length === 0 && (
                <p className="text-xs rounded-xl px-3 py-2"
                  style={{ color: '#FCA5A5', background: 'rgba(248,113,113,0.06)', border: '1px solid rgba(248,113,113,0.15)' }}>
                  请至少选择一个章节
                </p>
              )}

              <ExtraRequirements value={extraReq} onChange={setExtraReq} />
              <GenerateButton
                selectedCount={selectedTextbooks.length}
                remainingQuota={quota.quota - quota.quotaUsed}
                onGenerate={handleGenerate}
              />

              {/* Bottom nav row */}
              <div className="flex items-center justify-between pt-1">
                <button onClick={() => setStep(1)}
                  className="flex items-center gap-1.5 text-xs font-medium transition-all"
                  style={{ color: 'rgba(246,239,225,0.3)' }}
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = 'rgba(246,239,225,0.6)')}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = 'rgba(246,239,225,0.3)')}>
                  <ArrowLeft className="w-3.5 h-3.5" /> 返回选课
                </button>
                <button onClick={goHome}
                  className="flex items-center gap-1.5 text-xs font-medium transition-all"
                  style={{ color: 'rgba(246,239,225,0.25)' }}
                  onMouseEnter={e => ((e.currentTarget as HTMLElement).style.color = 'rgba(246,239,225,0.5)')}
                  onMouseLeave={e => ((e.currentTarget as HTMLElement).style.color = 'rgba(246,239,225,0.25)')}>
                  <Home className="w-3.5 h-3.5" /> 返回首页
                </button>
              </div>
            </div>
          </PageCard>
        )}

      </main>
    </div>
  )
}
