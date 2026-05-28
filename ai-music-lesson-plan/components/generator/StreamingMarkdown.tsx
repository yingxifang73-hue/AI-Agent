'use client'

import { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'

export function StreamingMarkdown({ content }: { content: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.scrollIntoView({ behavior: 'smooth' }) }, [content])

  if (!content) return (
    <div className="flex flex-col items-center justify-center h-40 gap-4">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" strokeLinecap="round"
        style={{ animation: 'float 3s ease-in-out infinite' }}>
        <path d="M9 18V5l12-2v13" stroke="rgba(232,197,71,0.4)" strokeWidth="1.5"/>
        <circle cx="6" cy="18" r="3" stroke="rgba(232,197,71,0.4)" strokeWidth="1.5"/>
        <circle cx="18" cy="16" r="3" stroke="rgba(232,197,71,0.4)" strokeWidth="1.5"/>
      </svg>
      <div className="flex gap-1.5">
        {[0,1,2].map(i => (
          <div key={i} className="w-1.5 h-1.5 rounded-full"
            style={{ background: 'rgba(232,197,71,0.5)', animation: `bounce 1.1s ease-in-out ${i*0.18}s infinite` }}/>
        ))}
      </div>
      <p className="text-sm" style={{ color: 'rgba(246,239,225,0.35)' }}>AI 正在生成...</p>
    </div>
  )

  return (
    <div className="prose prose-sm max-w-none text-[#F6EFE1]
      prose-headings:text-[#F6EFE1] prose-headings:font-semibold
      prose-h1:text-base prose-h2:text-sm prose-h3:text-sm prose-h3:text-[#E8C547]
      prose-p:text-[rgba(246,239,225,0.75)] prose-p:leading-relaxed
      prose-li:text-[rgba(246,239,225,0.75)] prose-li:leading-relaxed
      prose-strong:text-[#F6EFE1]
      prose-hr:border-[rgba(232,197,71,0.15)]">
      <ReactMarkdown>{content}</ReactMarkdown>
      <div ref={ref}/>
    </div>
  )
}
