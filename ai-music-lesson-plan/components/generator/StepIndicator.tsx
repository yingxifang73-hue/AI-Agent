'use client'

import { Check } from 'lucide-react'

const STEPS = ['选课文', '章节配置', '生成', '导出']

interface StepIndicatorProps { currentStep: 1 | 2 | 3 | 4 }

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center">
      {STEPS.map((label, i) => {
        const n      = i + 1
        const done   = n < currentStep
        const active = n === currentStep

        return (
          <div key={n} className="flex items-center">
            {/* Step node */}
            <div className="flex items-center gap-2">
              {/* Circle indicator */}
              <div
                className="flex-shrink-0 flex items-center justify-center transition-all duration-300"
                style={{
                  width:  active ? 22 : 18,
                  height: active ? 22 : 18,
                  borderRadius: '50%',
                  background: done
                    ? 'rgba(232,197,71,0.2)'
                    : active
                    ? '#E8C547'
                    : 'rgba(255,255,255,0.06)',
                  border: done
                    ? '1px solid rgba(232,197,71,0.4)'
                    : active
                    ? 'none'
                    : '1px solid rgba(255,255,255,0.1)',
                  boxShadow: active ? '0 0 12px rgba(232,197,71,0.4)' : 'none',
                  transition: 'all 0.3s cubic-bezier(0.16,1,0.3,1)',
                }}>
                {done
                  ? <Check style={{ width: 9, height: 9, color: '#E8C547', strokeWidth: 3 }}/>
                  : <span style={{
                      fontSize: 10,
                      fontWeight: 700,
                      lineHeight: 1,
                      color: active ? '#0B0914' : 'rgba(246,239,225,0.25)',
                    }}>{n}</span>
                }
              </div>

              {/* Label */}
              <span
                className="text-xs whitespace-nowrap transition-all duration-300"
                style={{
                  fontWeight: active ? 600 : 400,
                  color: active
                    ? '#E8C547'
                    : done
                    ? 'rgba(232,197,71,0.5)'
                    : 'rgba(246,239,225,0.22)',
                  letterSpacing: active ? '0.01em' : 0,
                }}>
                {label}
              </span>
            </div>

            {/* Connector line */}
            {i < STEPS.length - 1 && (
              <div
                className="mx-2.5 transition-all duration-500"
                style={{
                  width: 28,
                  height: 1,
                  background: n < currentStep
                    ? 'rgba(232,197,71,0.4)'
                    : 'rgba(255,255,255,0.08)',
                  borderRadius: 1,
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
