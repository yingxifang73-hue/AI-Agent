export async function callDeepSeek(prompt: string): Promise<{
  stream: ReadableStream<Uint8Array>
  fullTextPromise: Promise<string>
}> {
  const response = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      stream: true,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    }),
  })

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.status} ${response.statusText}`)
  }

  if (!response.body) {
    throw new Error('No response body from DeepSeek API')
  }

  let resolveFullText!: (text: string) => void
  const fullTextPromise = new Promise<string>((resolve) => {
    resolveFullText = resolve
  })

  const decoder = new TextDecoder()
  let fullText = ''
  let buffer = ''

  // Parse SSE stream and emit only content text chunks
  const stream = response.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6).trim()
            if (data === '[DONE]') continue
            try {
              const parsed = JSON.parse(data)
              const content: string = parsed.choices?.[0]?.delta?.content ?? ''
              if (content) {
                fullText += content
                controller.enqueue(new TextEncoder().encode(content))
              }
            } catch {
              // ignore malformed SSE lines
            }
          }
        }
      },
      flush(controller) {
        if (buffer.startsWith('data: ')) {
          const data = buffer.slice(6).trim()
          if (data !== '[DONE]') {
            try {
              const parsed = JSON.parse(data)
              const content: string = parsed.choices?.[0]?.delta?.content ?? ''
              if (content) {
                fullText += content
                controller.enqueue(new TextEncoder().encode(content))
              }
            } catch {
              // ignore
            }
          }
        }
        resolveFullText(fullText)
      },
    })
  )

  return { stream, fullTextPromise }
}
