export const SECTIONS = [
  '教材分析',
  '学情分析',
  '教学目标',
  '教学重难点',
  '教学准备',
  '教学过程',
  '板书设计',
  '教学反思',
] as const

export type SectionName = typeof SECTIONS[number]
export type DetailLevel = '简略' | '标准' | '详细'

export const DETAIL_LEVEL_MAP: Record<DetailLevel, (name: string) => string> = {
  简略: (name) => `## ${name}（简略，约100字，要点式列出）`,
  标准: (name) => `## ${name}（标准，约300字）`,
  详细: (name) => `## ${name}（详细，约500字，展开论述，包含具体活动设计）`,
}
