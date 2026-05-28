'use client'

import { Controller, Control } from 'react-hook-form'
import { SECTIONS } from '@/lib/section-definitions'
import { cn } from '@/lib/utils'

export interface SectionFormValues {
  sections: Record<string, { enabled: boolean; detail: '简略' | '标准' | '详细' }>
}
interface SectionConfiguratorProps { control: Control<SectionFormValues> }

const DETAIL_OPTIONS = ['简略', '标准', '详细'] as const
const DETAIL_ACTIVE = {
  '简略': { text: '#86EFAC', bg: 'rgba(134,239,172,0.12)', border: 'rgba(134,239,172,0.3)' },
  '标准': { text: '#E8C547', bg: 'rgba(232,197,71,0.12)',  border: 'rgba(232,197,71,0.3)' },
  '详细': { text: '#F9A8D4', bg: 'rgba(249,168,212,0.12)', border: 'rgba(249,168,212,0.3)' },
}

export function SectionConfigurator({ control }: SectionConfiguratorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5">
      {SECTIONS.map(section => (
        <div key={section}
          className="flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors"
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.03)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>

          <Controller control={control} name={`sections.${section}.enabled`}
            render={({ field }) => (
              <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                <input type="checkbox" checked={field.value !== false}
                  onChange={e => field.onChange(e.target.checked)} className="sr-only"/>
                {/* Toggle */}
                <div className={cn('relative flex-shrink-0 rounded-full transition-all duration-200')}
                  style={{
                    width: 36, height: 20,
                    background: field.value !== false ? '#E8C547' : 'rgba(255,255,255,0.1)',
                    boxShadow: field.value !== false ? '0 0 8px rgba(232,197,71,0.4)' : 'none',
                  }}>
                  <div className="absolute top-[3px] w-[14px] h-[14px] rounded-full transition-all duration-200"
                    style={{
                      background: field.value !== false ? '#0B0914' : 'rgba(246,239,225,0.5)',
                      left: field.value !== false ? 19 : 3,
                    }}/>
                </div>
                <span className="text-sm transition-colors"
                  style={{ color: field.value !== false ? '#F6EFE1' : 'rgba(246,239,225,0.35)', fontWeight: 500 }}>
                  {section}
                </span>
              </label>
            )}
          />

          <Controller control={control} name={`sections.${section}.detail`}
            render={({ field }) => (
              <div className="flex gap-1 flex-shrink-0">
                {DETAIL_OPTIONS.map(opt => {
                  const active = field.value === opt
                  const s = DETAIL_ACTIVE[opt]
                  return (
                    <button key={opt} type="button" onClick={() => field.onChange(opt)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all duration-150"
                      style={active ? {
                        background: s.bg, color: s.text, border: `1px solid ${s.border}`,
                      } : {
                        background: 'transparent', color: 'rgba(246,239,225,0.2)', border: '1px solid rgba(255,255,255,0.07)',
                      }}>
                      {opt}
                    </button>
                  )
                })}
              </div>
            )}
          />
        </div>
      ))}
    </div>
  )
}
