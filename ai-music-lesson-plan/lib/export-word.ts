import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  PageBreak,
} from 'docx'
import { saveAs } from 'file-saver'

function markdownToParagraphs(markdown: string): Paragraph[] {
  const lines = markdown.split('\n')
  const paragraphs: Paragraph[] = []

  for (const line of lines) {
    if (line.startsWith('# ')) {
      paragraphs.push(
        new Paragraph({
          text: line.slice(2).trim(),
          heading: HeadingLevel.HEADING_1,
        })
      )
    } else if (line.startsWith('## ')) {
      paragraphs.push(
        new Paragraph({
          text: line.slice(3).trim(),
          heading: HeadingLevel.HEADING_2,
        })
      )
    } else if (line.startsWith('### ')) {
      paragraphs.push(
        new Paragraph({
          text: line.slice(4).trim(),
          heading: HeadingLevel.HEADING_3,
        })
      )
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      paragraphs.push(
        new Paragraph({
          text: line.slice(2).trim(),
          bullet: { level: 0 },
        })
      )
    } else if (/^\d+\. /.test(line)) {
      paragraphs.push(
        new Paragraph({
          text: line.replace(/^\d+\. /, '').trim(),
          numbering: { reference: 'default-numbering', level: 0 },
        })
      )
    } else if (line.trim() === '') {
      paragraphs.push(new Paragraph({ text: '' }))
    } else {
      // Handle bold (**text**) and italic (*text*) inline
      const runs = parseInlineMarkdown(line.trim())
      paragraphs.push(new Paragraph({ children: runs }))
    }
  }

  return paragraphs
}

function parseInlineMarkdown(text: string): TextRun[] {
  const runs: TextRun[] = []
  // Simple regex to handle **bold** and *italic*
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|(.+?)(?=\*|$))/g
  let match
  let lastIndex = 0

  while ((match = regex.exec(text)) !== null) {
    if (match[2]) {
      runs.push(new TextRun({ text: match[2], bold: true }))
    } else if (match[3]) {
      runs.push(new TextRun({ text: match[3], italics: true }))
    } else if (match[4]) {
      runs.push(new TextRun({ text: match[4] }))
    }
    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    runs.push(new TextRun({ text: text.slice(lastIndex) }))
  }

  if (runs.length === 0) {
    runs.push(new TextRun({ text }))
  }

  return runs
}

export async function exportToWord(
  markdownContent: string,
  filename: string
): Promise<void> {
  const paragraphs = markdownToParagraphs(markdownContent)

  const doc = new Document({
    sections: [{ properties: {}, children: paragraphs }],
  })

  const blob = await Packer.toBlob(doc)
  saveAs(blob, filename)
}

export async function exportAllToWord(
  plans: { title: string; content: string }[],
  filename: string
): Promise<void> {
  const children: Paragraph[] = []

  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i]
    children.push(
      new Paragraph({
        text: plan.title,
        heading: HeadingLevel.TITLE,
      })
    )
    children.push(...markdownToParagraphs(plan.content))
    if (i < plans.length - 1) {
      children.push(new Paragraph({ children: [new PageBreak()] }))
    }
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  })

  const blob = await Packer.toBlob(doc)
  saveAs(blob, filename)
}
