const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!
const MODEL = 'google/gemini-flash-1.5'

export interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export async function chat(messages: Message[]): Promise<string> {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://buehne.logge.top',
      'X-Title': 'Bühne - Rollencoach',
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.statusText}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}
