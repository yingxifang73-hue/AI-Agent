# AI 教案 Agent（Demo V1）-- Claude Code 执行指令

你是一个全栈开发者。请按照以下完整方案，从零搭建一个名为 "AI 教案 Agent (Demo V1)" 的 Next.js 项目。严格按照方案执行，不要添加方案中没有的功能，不要用方案中明确说"不做"的技术。

---

## 一、技术栈（严格遵守）

- 框架: Next.js 14 (App Router) + TypeScript
- UI: TailwindCSS + shadcn/ui
- 数据库: Neon PostgreSQL (Serverless) + Prisma ORM
- AI: DeepSeek API (deepseek-chat, 流式输出)
- 导出: 浏览器端 docx 库本地生成 Word
- Session: iron-session（cookie-based）
- 部署: Vercel

**不使用（禁止安装）:** Upstash Redis、Resend、Vercel Blob、任何支付 SDK、abcjs、Zustand、NextAuth

---

## 二、数据库 Schema（prisma/schema.prisma）

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String?  @unique
  isGuest   Boolean  @default(true)
  quota     Int      @default(10)
  quotaUsed Int      @default(0)
  createdAt DateTime @default(now())

  lessonPlans LessonPlan[]
}

model Textbook {
  id            String  @id @default(cuid())
  version       String
  grade         Int
  semester      String
  unitNumber    Int
  unitTitle     String
  lessonTitle   String
  songName      String
  keySignature  String?
  timeSignature String?

  lessonPlans LessonPlan[]

  @@unique([version, grade, semester, unitNumber, lessonTitle])
}

model LessonPlan {
  id              String   @id @default(cuid())
  userId          String
  textbookId      String
  batchId         String
  sectionConfig   Json
  markdownContent String?  @db.Text
  status          String   @default("pending")
  tokenCost       Int?
  inputSnapshot   Json?
  modelName       String?
  promptVersion   String?
  errorMessage    String?  @db.Text
  durationMs      Int?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  user     User     @relation(fields: [userId], references: [id])
  textbook Textbook @relation(fields: [textbookId], references: [id])

  @@index([batchId])
  @@index([userId])
}
```

---

## 三、种子数据（data/seed.json）

创建 data/seed.json，包含以下 48 条 Textbook 记录（人音版 renyin + 人教版 renjiao，各 24 条）：

```json
[
  { "version": "renyin", "grade": 1, "semester": "上", "unitNumber": 1, "unitTitle": "有趣的声音世界", "lessonTitle": "大雨和小雨", "songName": "大雨和小雨", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 1, "semester": "上", "unitNumber": 1, "unitTitle": "有趣的声音世界", "lessonTitle": "布谷", "songName": "布谷", "keySignature": "G大调", "timeSignature": "3/4" },
  { "version": "renyin", "grade": 1, "semester": "上", "unitNumber": 2, "unitTitle": "我爱家乡，我爱祖国", "lessonTitle": "国旗国旗真美丽", "songName": "国旗国旗真美丽", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 1, "semester": "上", "unitNumber": 2, "unitTitle": "我爱家乡，我爱祖国", "lessonTitle": "同唱一首歌", "songName": "同唱一首歌", "keySignature": "F大调", "timeSignature": "4/4" },
  { "version": "renyin", "grade": 1, "semester": "上", "unitNumber": 3, "unitTitle": "音乐中的动物", "lessonTitle": "小动物唱歌", "songName": "小动物唱歌", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 1, "semester": "上", "unitNumber": 3, "unitTitle": "音乐中的动物", "lessonTitle": "蜗牛与黄鹂鸟", "songName": "蜗牛与黄鹂鸟", "keySignature": "F大调", "timeSignature": "3/8" },
  { "version": "renyin", "grade": 1, "semester": "上", "unitNumber": 4, "unitTitle": "跳起来", "lessonTitle": "跳绳", "songName": "跳绳", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 1, "semester": "上", "unitNumber": 4, "unitTitle": "跳起来", "lessonTitle": "小胖胖", "songName": "小胖胖", "keySignature": "G大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 3, "semester": "上", "unitNumber": 1, "unitTitle": "大家来唱歌", "lessonTitle": "大家来唱歌", "songName": "大家来唱歌", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 3, "semester": "上", "unitNumber": 1, "unitTitle": "大家来唱歌", "lessonTitle": "摇船调", "songName": "摇船调", "keySignature": "C大调", "timeSignature": "3/4" },
  { "version": "renyin", "grade": 3, "semester": "上", "unitNumber": 2, "unitTitle": "多彩的乡音", "lessonTitle": "对花", "songName": "对花", "keySignature": "G大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 3, "semester": "上", "unitNumber": 2, "unitTitle": "多彩的乡音", "lessonTitle": "采山", "songName": "采山", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 3, "semester": "上", "unitNumber": 3, "unitTitle": "童话故事", "lessonTitle": "小红帽", "songName": "小红帽", "keySignature": "C大调", "timeSignature": "3/4" },
  { "version": "renyin", "grade": 3, "semester": "上", "unitNumber": 3, "unitTitle": "童话故事", "lessonTitle": "糖果仙子舞曲", "songName": "糖果仙子舞曲", "keySignature": null, "timeSignature": "3/4" },
  { "version": "renyin", "grade": 3, "semester": "上", "unitNumber": 4, "unitTitle": "好伙伴", "lessonTitle": "让我们荡起双桨", "songName": "让我们荡起双桨", "keySignature": "F大调", "timeSignature": "3/4" },
  { "version": "renyin", "grade": 3, "semester": "上", "unitNumber": 4, "unitTitle": "好伙伴", "lessonTitle": "我的朋友在哪里", "songName": "我的朋友在哪里", "keySignature": "G大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 5, "semester": "上", "unitNumber": 1, "unitTitle": "百花园", "lessonTitle": "茉莉花", "songName": "茉莉花", "keySignature": "F大调", "timeSignature": "4/4" },
  { "version": "renyin", "grade": 5, "semester": "上", "unitNumber": 1, "unitTitle": "百花园", "lessonTitle": "故乡的小路", "songName": "故乡的小路", "keySignature": "C大调", "timeSignature": "3/4" },
  { "version": "renyin", "grade": 5, "semester": "上", "unitNumber": 2, "unitTitle": "月亮颂", "lessonTitle": "半个月亮爬上来", "songName": "半个月亮爬上来", "keySignature": "降B大调", "timeSignature": "4/4" },
  { "version": "renyin", "grade": 5, "semester": "上", "unitNumber": 2, "unitTitle": "月亮颂", "lessonTitle": "梁山伯与祝英台", "songName": "梁山伯与祝英台（片段）", "keySignature": null, "timeSignature": null },
  { "version": "renyin", "grade": 5, "semester": "上", "unitNumber": 3, "unitTitle": "勇敢的心", "lessonTitle": "我们是共产主义接班人", "songName": "我们是共产主义接班人", "keySignature": "G大调", "timeSignature": "2/4" },
  { "version": "renyin", "grade": 5, "semester": "上", "unitNumber": 3, "unitTitle": "勇敢的心", "lessonTitle": "歌唱祖国", "songName": "歌唱祖国", "keySignature": "G大调", "timeSignature": "4/4" },
  { "version": "renyin", "grade": 5, "semester": "上", "unitNumber": 4, "unitTitle": "手拉手", "lessonTitle": "手拉手", "songName": "手拉手", "keySignature": "C大调", "timeSignature": "4/4" },
  { "version": "renyin", "grade": 5, "semester": "上", "unitNumber": 4, "unitTitle": "手拉手", "lessonTitle": "颂祖国", "songName": "颂祖国", "keySignature": "F大调", "timeSignature": "3/4" },
  { "version": "renjiao", "grade": 1, "semester": "上", "unitNumber": 1, "unitTitle": "入学教育", "lessonTitle": "上学歌", "songName": "上学歌", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 1, "semester": "上", "unitNumber": 1, "unitTitle": "入学教育", "lessonTitle": "其多列", "songName": "其多列", "keySignature": "G大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 1, "semester": "上", "unitNumber": 2, "unitTitle": "好朋友", "lessonTitle": "拉勾勾", "songName": "拉勾勾", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 1, "semester": "上", "unitNumber": 2, "unitTitle": "好朋友", "lessonTitle": "好朋友", "songName": "好朋友", "keySignature": "F大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 1, "semester": "上", "unitNumber": 3, "unitTitle": "祖国您好", "lessonTitle": "国旗国旗真美丽", "songName": "国旗国旗真美丽", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 1, "semester": "上", "unitNumber": 3, "unitTitle": "祖国您好", "lessonTitle": "颂祖国", "songName": "颂祖国", "keySignature": "F大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 1, "semester": "上", "unitNumber": 4, "unitTitle": "家", "lessonTitle": "可爱的家", "songName": "可爱的家", "keySignature": "G大调", "timeSignature": "3/4" },
  { "version": "renjiao", "grade": 1, "semester": "上", "unitNumber": 4, "unitTitle": "家", "lessonTitle": "小雨沙沙", "songName": "小雨沙沙", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 3, "semester": "上", "unitNumber": 1, "unitTitle": "感受音乐", "lessonTitle": "中华人民共和国国歌", "songName": "中华人民共和国国歌", "keySignature": "降B大调", "timeSignature": "4/4" },
  { "version": "renjiao", "grade": 3, "semester": "上", "unitNumber": 1, "unitTitle": "感受音乐", "lessonTitle": "草原就是我的家", "songName": "草原就是我的家", "keySignature": "G大调", "timeSignature": "3/4" },
  { "version": "renjiao", "grade": 3, "semester": "上", "unitNumber": 2, "unitTitle": "美丽的草原", "lessonTitle": "美丽的草原我的家", "songName": "美丽的草原我的家", "keySignature": "F大调", "timeSignature": "4/4" },
  { "version": "renjiao", "grade": 3, "semester": "上", "unitNumber": 2, "unitTitle": "美丽的草原", "lessonTitle": "我是草原小骑手", "songName": "我是草原小骑手", "keySignature": "G大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 3, "semester": "上", "unitNumber": 3, "unitTitle": "劳动最光荣", "lessonTitle": "劳动最光荣", "songName": "劳动最光荣", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 3, "semester": "上", "unitNumber": 3, "unitTitle": "劳动最光荣", "lessonTitle": "理发师", "songName": "理发师", "keySignature": "G大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 3, "semester": "上", "unitNumber": 4, "unitTitle": "把我的心脏带回祖国", "lessonTitle": "绿叶", "songName": "绿叶", "keySignature": "C大调", "timeSignature": "3/4" },
  { "version": "renjiao", "grade": 3, "semester": "上", "unitNumber": 4, "unitTitle": "把我的心脏带回祖国", "lessonTitle": "飞翔的小鸟", "songName": "飞翔的小鸟", "keySignature": "F大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 5, "semester": "上", "unitNumber": 1, "unitTitle": "放声歌唱", "lessonTitle": "中国少年先锋队队歌", "songName": "中国少年先锋队队歌", "keySignature": "C大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 5, "semester": "上", "unitNumber": 1, "unitTitle": "放声歌唱", "lessonTitle": "红旗颂", "songName": "红旗颂", "keySignature": null, "timeSignature": "4/4" },
  { "version": "renjiao", "grade": 5, "semester": "上", "unitNumber": 2, "unitTitle": "我的祖国", "lessonTitle": "我的祖国", "songName": "我的祖国", "keySignature": "F大调", "timeSignature": "4/4" },
  { "version": "renjiao", "grade": 5, "semester": "上", "unitNumber": 2, "unitTitle": "我的祖国", "lessonTitle": "大中国", "songName": "大中国", "keySignature": "G大调", "timeSignature": "4/4" },
  { "version": "renjiao", "grade": 5, "semester": "上", "unitNumber": 3, "unitTitle": "足迹", "lessonTitle": "游击队歌", "songName": "游击队歌", "keySignature": "G大调", "timeSignature": "2/4" },
  { "version": "renjiao", "grade": 5, "semester": "上", "unitNumber": 3, "unitTitle": "足迹", "lessonTitle": "当那一天来临", "songName": "当那一天来临", "keySignature": "C大调", "timeSignature": "4/4" },
  { "version": "renjiao", "grade": 5, "semester": "上", "unitNumber": 4, "unitTitle": "可爱的绿色世界", "lessonTitle": "美丽的夏天", "songName": "美丽的夏天", "keySignature": "F大调", "timeSignature": "3/4" },
  { "version": "renjiao", "grade": 5, "semester": "上", "unitNumber": 4, "unitTitle": "可爱的绿色世界", "lessonTitle": "森林与小鸟", "songName": "森林与小鸟", "keySignature": "G大调", "timeSignature": "2/4" }
]
```

---

## 四、环境变量

创建 .env.example：
```
DATABASE_URL=
DEEPSEEK_API_KEY=
SESSION_SECRET=
```

创建 .env.local（填入真实值，不提交 git）：
```
DATABASE_URL=你的Neon数据库连接字符串
DEEPSEEK_API_KEY=你的DeepSeek API Key
SESSION_SECRET=随机32位字符串
```

---

## 五、核心文件实现要求

### lib/db.ts -- Prisma client 单例
```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### lib/auth.ts -- iron-session 封装
- 使用 iron-session
- Cookie 名: "ai-lesson-session"
- 存储: { userId: string }
- 有效期: 7 天
- 导出 getIronSession 封装好的 getSession 工具函数

### lib/section-definitions.ts -- 章节定义
导出以下章节列表和详略度映射：

可选章节（按顺序）：
1. 教材分析
2. 学情分析
3. 教学目标
4. 教学重难点
5. 教学准备
6. 教学过程（导入/新课/巩固/小结）
7. 板书设计
8. 教学反思

详略度映射（生成 Prompt 片段用）：
- 简略 -> "## {章节名}（简略，约100字，要点式列出）"
- 标准 -> "## {章节名}（标准，约300字）"
- 详细 -> "## {章节名}（详细，约500字，展开论述，包含具体活动设计）"

### lib/prompt-builder.ts -- Prompt 构建
接收参数：textbook 信息、sectionConfig（章节 -> 详略度的 Map）、extraRequirements

返回完整 System Prompt 字符串，模板如下：

```
你是一位经验丰富的中小学音乐教育专家。请根据以下信息生成教案。

背景信息:
- 教材版本：{textbook_version_zh}
- 年级：{grade}年级{semester}学期
- 单元：{unitTitle}
- 课文：{lessonTitle}
- 曲目：{songName}
- 调号：{keySignature 或 "待确认"}
- 拍号：{timeSignature 或 "待确认"}

请严格使用 Markdown 格式输出，按以下结构和篇幅要求生成：
{selected_sections_with_length}

（其中每个章节标注了目标篇幅：简略约100字、标准约300字、详细约500字，请控制各章节字数）

专业规范:
1. 教学目标须覆盖审美感知、艺术表现、创意实践、文化理解
2. 教学过程须体现感受-探索-表现-创造的学习进阶
3. 包含具体的聆听、演唱、律动等活动设计
4. 简谱使用标准记法（1-7 表示音高，横线延长，下划线减时）
5. 不确定的信息标注 [待确认]

{如果有 extraRequirements，追加：用户额外要求：{extraRequirements}}
```

教材版本显示名称：renyin -> "人音版（人民音乐出版社）"，renjiao -> "人教版（人民教育出版社）"

### lib/deepseek.ts -- DeepSeek API
- 调用 https://api.deepseek.com/chat/completions
- model: "deepseek-chat"
- stream: true
- Authorization: Bearer ${process.env.DEEPSEEK_API_KEY}
- 返回 Response 的 body（ReadableStream），调用方负责转发
- 同时返回一个 Promise<string>，在流结束后 resolve 完整文本（用 TransformStream 实现）

### app/api/auth/guest/route.ts -- 创建游客
POST 处理：
1. 创建 User(isGuest=true, quota=10, quotaUsed=0)
2. 用 iron-session 存 userId 到 cookie
3. 返回 { userId }

### app/api/textbooks/route.ts -- 教材数据
GET 处理：
- 返回所有 Textbook，按 version, grade, semester, unitNumber 排序
- 响应格式：{ textbooks: Textbook[] }

### app/api/generate/route.ts -- AI 生成（核心接口）

POST 处理，逻辑如下：

```
1. 从 session 读取 userId，未登录返回 401

2. 解析请求体：{ textbookId, sectionConfig, extraRequirements?, batchId, retryLessonPlanId? }

3. 如果有 retryLessonPlanId（重试模式）：
   - 查询该 LessonPlan，检查 userId 匹配且 status === "failed"
   - 不匹配返回 404，status 不是 failed 返回 409
   - 跳到步骤 5，不扣额度

4. 如果是新建模式：
   - 用 prisma.$transaction 原子执行：
     a. findUnique User，如果 quotaUsed >= quota，返回 403
     b. update User: quotaUsed += 1
     c. create LessonPlan: { userId, textbookId, batchId, sectionConfig, status: "pending",
                             inputSnapshot: { textbook信息, sectionConfig, extraRequirements },
                             modelName: "deepseek-chat", promptVersion: "v1" }
   - 记录 newPlan.id

5. 将 LessonPlan status 更新为 "generating"

6. 查询 Textbook 详情

7. 用 prompt-builder.ts 构建 prompt

8. 记录 startTime = Date.now()

9. 调用 deepseek.ts，获取 stream 和 fullTextPromise

10. 构建 TransformStream：
    - 转发流式 chunks 给前端（text/event-stream 或 text/plain）
    - 同时累积完整文本

11. 在流结束后（用 fullTextPromise 或 stream 的 flush）：
    - 成功：update LessonPlan: { markdownContent, status: "completed", durationMs: Date.now()-startTime, tokenCost: 估算 }
    - 失败：update LessonPlan: { status: "failed", errorMessage }

12. 返回 streaming Response
    Content-Type: text/plain; charset=utf-8
```

注意：在 vercel.json 中配置 maxDuration: 60（秒）给这个路由。

### app/api/lesson-plans/route.ts -- 批次查询

GET 处理（?batchId=xxx）：
1. 从 session 读 userId，未登录返回 401
2. 查询该 batchId 下属于该 userId 的所有 LessonPlan
3. 超时降级：对每条 status="generating" 且 updatedAt 距今 > 5 分钟的记录，更新为 status="failed", errorMessage="生成超时"
4. 返回更新后的 { plans: LessonPlan[] }

### app/api/lesson-plans/[id]/route.ts -- 单篇详情 + 编辑保存

GET 处理：
- 验证 userId，查询并返回 LessonPlan

PUT 处理：
- 请求体：{ markdownContent: string }
- 只允许 status="completed" 的记录被编辑
- 更新 markdownContent
- 返回更新后的记录

### lib/export-word.ts -- Word 导出

浏览器端，使用 docx 库：

```typescript
// 接收 markdownContent 字符串，转换为 .docx 并触发下载
export async function exportToWord(markdownContent: string, filename: string): Promise<void>

// 接收多篇 markdownContent 数组，合并为一个 .docx（每篇之间插入分页符）并触发下载
export async function exportAllToWord(plans: { title: string; content: string }[], filename: string): Promise<void>
```

实现方式：将 Markdown 按行解析，识别 # 标题、## 标题、普通段落、列表，生成对应的 docx Paragraph。不需要完美支持所有 Markdown 语法，能正确处理标题层级和段落即可。

---

## 六、前端页面实现

### app/layout.tsx
- 全局字体（Inter 或系统字体）
- 基础 meta
- 浅色系，背景 #f8fafc

### app/page.tsx -- 登录页
- 全屏居中布局
- 产品 Logo/名称："AI 音乐教案助手"
- 副标题："为音乐老师设计的 AI 教案生成工具"
- 主按钮："一键体验"（大，蓝色）-- 调用 POST /api/auth/guest，成功后 router.push('/generate')
- 灰色小字："邮箱登录（即将开放）"
- 底部特性说明：3 个小卡片，如"智能生成"、"自定义章节"、"一键导出 Word"
- 设计要清爽、有质感

### components/generator/StepIndicator.tsx
- 接收 currentStep: 1|2|3|4
- 显示 4 个步骤，当前步骤高亮，已完成步骤显示对勾
- 步骤名称：选课 / 配置章节 / 生成中 / 预览导出

### components/generator/TextbookCascader.tsx
- 接收 textbooks: Textbook[] 和 onSelect 回调
- 两个下拉：版本（人音版/人教版）+ 年级
- 版本/年级变化时过滤可用课文列表

### components/generator/LessonMultiSelect.tsx
- 接收可选课文列表，最多选 3 篇
- checkbox 列表展示，已选项以 Tag 方式显示在顶部，Tag 有删除按钮
- 超过 3 篇时提示并禁止继续选

### components/generator/SectionConfigurator.tsx
- 显示 8 个章节 checkbox（默认全选）
- 每个 checkbox 右侧有详略度下拉（简略/标准/详细，默认标准）
- 使用 react-hook-form 的 Controller

### components/generator/ExtraRequirements.tsx
- 可选文本框，placeholder："如：突出节奏训练、融入奥尔夫教学法..."

### components/generator/GenerateButton.tsx
- 接收 selectedCount、remainingQuota
- 显示"即将生成 N 篇教案，剩余额度 X 篇"
- 按钮"开始生成"
- remainingQuota < selectedCount 时按钮置灰并显示"额度不足"

### components/generator/ResultTabs.tsx
- 接收 plans: { id: string; title: string; status: string; content: string; errorMessage?: string }[]
- Tab 切换，每篇一个 Tab
- Tab 标签显示状态图标：pending=灰色圈, generating=旋转动画, completed=绿色对勾, failed=红色叉
- 接收 onRetry 回调（failed 时 Tab 内显示"重试"按钮）
- 接收 onContentChange 回调（Step 4 编辑时）

### components/generator/StreamingMarkdown.tsx
- 接收 content: string（流式更新的 Markdown 文本）
- 使用 react-markdown 渲染，自动滚动到底部

### components/generator/MarkdownEditor.tsx
- textarea，样式美观，字体 monospace
- 接收 value 和 onChange
- 下方有"保存修改"按钮，调用 PUT /api/lesson-plans/[id]

### components/generator/ExportButton.tsx
- 接收 plans: { title: string; content: string }[] 和 currentIndex: number
- "导出当前教案"按钮：调用 exportToWord(plans[currentIndex].content, filename)
- "打包导出全部"按钮：调用 exportAllToWord(plans, filename)
- 两个按钮，使用当前编辑器内容（不是数据库内容）

### app/generate/page.tsx -- 分步生成器（主页面）

状态管理（useState）：
```
currentStep: 1 | 2 | 3 | 4
selectedTextbooks: Textbook[]   // Step 1 选中的课文
sectionConfig: Record<string, "简略"|"标准"|"详细">  // Step 2 章节配置
extraRequirements: string
batchId: string  // Step 2 点击开始生成时生成
plans: {
  id: string
  textbook: Textbook
  status: "pending"|"generating"|"completed"|"failed"
  content: string  // 流式累积的内容，或编辑后的内容
  errorMessage?: string
}[]
quota: { quota: number; quotaUsed: number }
```

Step 1 逻辑：
- 加载 textbooks 列表
- TextbookCascader + LessonMultiSelect
- 下一步按钮：至少选 1 篇才可点击

Step 2 逻辑：
- SectionConfigurator + ExtraRequirements + GenerateButton
- 点击"开始生成"：
  1. batchId = crypto.randomUUID()
  2. plans = selectedTextbooks.map(t => ({ id: "", textbook: t, status: "pending", content: "" }))
  3. setCurrentStep(3)
  4. 开始逐篇串行生成

Step 3 逻辑（逐篇串行生成）：
```typescript
for (let i = 0; i < selectedTextbooks.length; i++) {
  // 更新当前篇状态为 generating
  // 调用 fetch POST /api/generate（带 batchId）
  // 用 ReadableStream 消费流，实时更新 plans[i].content
  // 流结束后查询 GET /api/lesson-plans?batchId 更新最终状态和 id
  // 下一篇
}
// 全部完成后 setCurrentStep(4)
```

重试逻辑：
- failed 的 Tab 点击"重试"：调用 POST /api/generate 并传 retryLessonPlanId
- 重新消费流，更新对应 plan

Step 4 逻辑：
- ResultTabs 切换查看
- MarkdownEditor 编辑（修改 plans[i].content，不立即保存）
- 保存时调用 PUT /api/lesson-plans/[id]
- ExportButton 导出（用 plans[i].content，即编辑器当前内容）

---

## 七、Vercel 配置

创建 vercel.json：
```json
{
  "functions": {
    "app/api/generate/route.ts": {
      "maxDuration": 60
    }
  }
}
```

创建 next.config.js（如果不存在）：
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {}
module.exports = nextConfig
```

---

## 八、状态机规则（严格执行）

LessonPlan.status 唯一合法流转：
- /api/generate 创建记录 -> "pending"
- 开始调用 DeepSeek -> "pending" -> "generating"
- 生成成功 -> "generating" -> "completed"
- 生成失败/超时 -> "generating" -> "failed"
- 用户重试 -> "failed" -> "generating"

严格禁止：
- "generating" 状态不允许再次触发（后端返回 409）
- "completed" 不允许重试（要重新生成就创建新记录，扣 1 额度）
- 不允许覆盖 completed 记录（编辑保存 markdownContent 除外）

超时降级：GET /api/lesson-plans?batchId 查询时，status="generating" 且 updatedAt 超过 5 分钟的自动改为 "failed"(errorMessage="生成超时")

---

## 九、验收指标（开发完成后逐项测试）

1. 进入速度: 首次打开到进入生成器 < 5 秒
2. 端到端耗时: 选 1 篇课文到看到完整结果 < 90 秒
3. 生成质量: 80% 的结果结构完整（所有选中章节均有内容），无明显跑题
4. 导出成功率: Word 导出成功率 > 95%（文件可正常打开）
5. 独立完成率: 测试老师能独立完成完整流程，不需要解释

---

## 十、执行顺序

请严格按以下 Phase 顺序执行，每个 Phase 完成后告诉我创建了哪些文件，等我确认后再继续：

**Phase 1: 项目初始化**
1. npx create-next-app@14 ai-music-lesson-plan --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*"
2. cd ai-music-lesson-plan
3. 安装依赖：npm install prisma @prisma/client iron-session docx react-markdown react-hook-form
4. npm install -D @types/react-markdown
5. npx prisma init
6. 初始化 shadcn/ui：npx shadcn-ui@latest init
7. 安装需要的 shadcn 组件：button、card、checkbox、select、tabs、badge、textarea、label
8. 创建 .env.example 和 .env.local（占位）
9. 创建 lib/db.ts

**Phase 2: 数据层**
10. 创建 prisma/schema.prisma（如上 Schema）
11. 创建 data/seed.json（如上 48 条数据）
12. 创建 prisma/seed.ts
13. package.json 添加 prisma.seed 配置

**Phase 3: 认证 + 教材接口**
14. 创建 lib/auth.ts
15. 创建 app/api/auth/guest/route.ts
16. 创建 app/api/textbooks/route.ts

**Phase 4: AI 生成核心**
17. 创建 lib/section-definitions.ts
18. 创建 lib/prompt-builder.ts
19. 创建 lib/deepseek.ts
20. 创建 app/api/generate/route.ts

**Phase 5: 教案 CRUD**
21. 创建 app/api/lesson-plans/route.ts（GET 批次查询）
22. 创建 app/api/lesson-plans/[id]/route.ts（GET + PUT）

**Phase 6: Word 导出**
23. 创建 lib/export-word.ts

**Phase 7: 前端组件**
24. 创建所有 components/generator/ 组件（共 10 个）

**Phase 8: 前端页面**
25. 创建 app/layout.tsx
26. 创建 app/page.tsx（登录页）
27. 创建 app/generate/page.tsx（分步生成器）

**Phase 9: 收尾**
28. 创建 vercel.json
29. 检查所有 TypeScript 类型，确保无 lint 错误
30. 运行 prisma generate

现在请从 Phase 1 开始执行。
