'use client'

interface GenerateButtonProps {
  selectedCount: number; remainingQuota: number
  onGenerate: () => void; loading?: boolean
}

export function GenerateButton({ selectedCount, remainingQuota, onGenerate, loading }: GenerateButtonProps) {
  const insufficient = remainingQuota < selectedCount
  const disabled     = insufficient || selectedCount === 0 || loading

  return (
    <div className="space-y-3">
      <div className="flex gap-px rounded-xl overflow-hidden" style={{ border: '1px solid rgba(232,197,71,0.12)' }}>
        <div className="flex-1 flex items-center justify-between px-4 py-2.5" style={{ background: 'rgba(232,197,71,0.04)' }}>
          <span className="text-xs" style={{ color: 'rgba(246,239,225,0.45)' }}>选中课文</span>
          <span className="text-sm font-semibold" style={{ color: '#E8C547' }}>{selectedCount} 篇</span>
        </div>
        <div style={{ width: 1, background: 'rgba(232,197,71,0.12)' }}/>
        <div className="flex-1 flex items-center justify-between px-4 py-2.5" style={{ background: 'rgba(232,197,71,0.04)' }}>
          <span className="text-xs" style={{ color: 'rgba(246,239,225,0.45)' }}>剩余额度</span>
          <span className="text-sm font-semibold" style={{ color: remainingQuota <= 5 ? '#F87171' : '#E8C547' }}>
            {remainingQuota} 次
          </span>
        </div>
      </div>

      {insufficient && (
        <p className="text-xs px-3 py-2 rounded-xl" style={{ background: 'rgba(248,113,113,0.1)', color: '#FCA5A5', border: '1px solid rgba(248,113,113,0.2)' }}>
          额度不足，无法生成
        </p>
      )}

      <button onClick={onGenerate} disabled={disabled}
        className="w-full h-12 rounded-xl text-sm font-semibold tracking-wide transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
        style={disabled ? {
          background: 'rgba(255,255,255,0.06)', color: 'rgba(246,239,225,0.3)',
        } : {
          background: '#E8C547', color: '#0B0914',
          boxShadow: '0 4px 20px rgba(232,197,71,0.3)',
        }}>
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            生成中...
          </span>
        ) : (
          `开始生成 ${selectedCount > 0 ? selectedCount + ' 篇' : ''}教案`
        )}
      </button>
    </div>
  )
}
