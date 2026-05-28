'use client'

interface Props { value: string; onChange: (v: string) => void }

export function ExtraRequirements({ value, onChange }: Props) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium" style={{ color: 'rgba(232,197,71,0.7)' }}>
        额外要求 <span style={{ color: 'rgba(246,239,225,0.3)', fontWeight: 400 }}>（可选）</span>
      </label>
      <textarea value={value} onChange={e => onChange(e.target.value)} rows={3}
        placeholder="如：突出节奏训练、融入奥尔夫教学法..."
        className="input-dark w-full px-3 py-2.5 rounded-xl text-sm resize-none"
        style={{ background: 'rgba(255,255,255,0.04)', color: '#F6EFE1', fontFamily: 'inherit' }}
      />
    </div>
  )
}
