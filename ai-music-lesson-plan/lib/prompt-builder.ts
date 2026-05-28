import { Textbook } from '@prisma/client'
import { DetailLevel, DETAIL_LEVEL_MAP } from './section-definitions'

const VERSION_NAMES: Record<string, string> = {
  renyin: '人音版（人民音乐出版社）',
  renjiao: '人教版（人民教育出版社）',
}

export function buildPrompt(
  textbook: Textbook,
  sectionConfig: Record<string, DetailLevel>,
  extraRequirements?: string
): string {
  const versionName = VERSION_NAMES[textbook.version] ?? textbook.version

  const selectedSections = Object.entries(sectionConfig)
    .map(([name, level]) => DETAIL_LEVEL_MAP[level](name))
    .join('\n')

  let prompt = `你是一位经验丰富的中小学音乐教育专家。请根据以下信息生成教案。

背景信息:
- 教材版本：${versionName}
- 年级：${textbook.grade}年级${textbook.semester}学期
- 单元：${textbook.unitTitle}
- 课文：${textbook.lessonTitle}
- 曲目：${textbook.songName}
- 调号：${textbook.keySignature ?? '待确认'}
- 拍号：${textbook.timeSignature ?? '待确认'}

【重要指令】请严格只输出以下指定的章节，禁止自行添加任何其他章节，禁止输出未列出的内容：
${selectedSections}

请严格按照上述章节列表输出，每个章节标注了目标篇幅（简略约100字、标准约300字、详细约500字），请控制各章节字数。不得输出列表之外的任何章节标题或内容。

专业规范:
1. 教学目标须覆盖审美感知、艺术表现、创意实践、文化理解
2. 教学过程须体现感受-探索-表现-创造的学习进阶
3. 包含具体的聆听、演唱、律动等活动设计
4. 简谱使用标准记法（1-7 表示音高，横线延长，下划线减时）
5. 不确定的信息标注 [待确认]`

  if (extraRequirements) {
    prompt += `\n\n用户额外要求：${extraRequirements}`
  }

  return prompt
}
