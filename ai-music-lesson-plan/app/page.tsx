'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

/* Five staff lines as SVG decoration */
function StaffLines() {
  return (
    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 pointer-events-none select-none opacity-[0.07]">
      {[0,1,2,3,4].map(i => (
        <div key={i} className="h-px bg-[#E8C547] mb-8 origin-left"
          style={{ animation: `staffDraw 1.2s cubic-bezier(0.16,1,0.3,1) ${0.1 + i*0.08}s both` }} />
      ))}
    </div>
  )
}

/* Floating quarter note SVG */
function NoteFloat({ x, y, delay, size=24 }: { x: string; y: string; delay: string; size?: number }) {
  return (
    <div className="absolute pointer-events-none select-none" style={{ left: x, top: y }}>
      <svg width={size} height={size * 1.5} viewBox="0 0 24 36" fill="none"
        style={{ animation: `float 4s ease-in-out ${delay} infinite`, opacity: 0.12 }}>
        <ellipse cx="8" cy="30" rx="7" ry="5" fill="#E8C547" transform="rotate(-15 8 30)"/>
        <line x1="14.5" y1="29" x2="14.5" y2="2" stroke="#E8C547" strokeWidth="2"/>
        <path d="M14.5 2 Q22 5 22 12" stroke="#E8C547" strokeWidth="2" fill="none"/>
      </svg>
    </div>
  )
}

export default function HomePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleStart = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/guest', { method: 'POST' })
      if (res.ok) router.push('/generate')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(160deg, #0B0914 0%, #0F0C1A 50%, #0B0914 100%)' }}>

      {/* Radial glow center */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(232,197,71,0.06) 0%, transparent 70%)' }} />

      <StaffLines />

      {/* Floating notes */}
      <NoteFloat x="8%"  y="20%" delay="0s"    size={20} />
      <NoteFloat x="88%" y="15%" delay="0.8s"  size={28} />
      <NoteFloat x="5%"  y="70%" delay="1.6s"  size={16} />
      <NoteFloat x="92%" y="65%" delay="0.4s"  size={24} />
      <NoteFloat x="45%" y="8%"  delay="1.2s"  size={18} />
      <NoteFloat x="55%" y="85%" delay="2s"    size={22} />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-2xl w-full">

        {/* Label */}
        <div className="au-fade-up mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium tracking-widest uppercase"
            style={{
              color: 'rgba(232,197,71,0.9)',
              background: 'rgba(232,197,71,0.08)',
              border: '1px solid rgba(232,197,71,0.2)',
              letterSpacing: '0.12em',
            }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#E8C547', display: 'inline-block' }} />
            由 DeepSeek AI 驱动
          </span>
        </div>

        {/* Title */}
        <div className="au-fade-up-1 mb-4">
          <h1 className="font-display text-[64px] sm:text-[80px] font-semibold italic leading-none tracking-tight"
            style={{ color: '#F6EFE1', letterSpacing: '-0.02em' }}>
            AI 音乐
          </h1>
          <h1 className="font-display text-[64px] sm:text-[80px] font-semibold italic leading-none tracking-tight"
            style={{
              background: 'linear-gradient(135deg, #E8C547 0%, #F5D97A 40%, #E8C547 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.02em',
            }}>
            教案助手
          </h1>
        </div>

        {/* Subtitle */}
        <p className="au-fade-up-2 text-base font-light mb-12 max-w-md"
          style={{ color: 'rgba(246,239,225,0.5)', lineHeight: 1.8 }}>
          为音乐老师设计的智能教案生成工具<br/>
          <span style={{ color: 'rgba(246,239,225,0.3)', fontSize: 13 }}>
            人音版 · 人教版 · 1–5 年级 · 批量导出 Word
          </span>
        </p>

        {/* CTA */}
        <div className="au-fade-up-3 flex flex-col items-center gap-4">
          <button
            onClick={handleStart}
            disabled={loading}
            className="btn-gold relative h-14 px-12 rounded-2xl text-sm font-bold tracking-wide disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ color: '#0B0914', minWidth: 200 }}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                进入中...
              </span>
            ) : '免费体验'}
          </button>
          <p className="text-xs" style={{ color: 'rgba(246,239,225,0.25)' }}>
            邮箱登录即将开放
          </p>
        </div>

        {/* Features */}
        <div className="au-fade-up-4 mt-16 flex gap-8 text-sm" style={{ color: 'rgba(246,239,225,0.4)' }}>
          {[
            ['✦', '智能生成'],
            ['✦', '灵活配置'],
            ['✦', '一键导出'],
          ].map(([icon, label]) => (
            <div key={label} className="flex items-center gap-2">
              <span style={{ color: 'rgba(232,197,71,0.6)', fontSize: 10 }}>{icon}</span>
              <span className="font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
