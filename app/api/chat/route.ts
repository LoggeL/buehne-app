import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { chat, Message } from '@/lib/openrouter'

export async function POST(request: Request) {
  const { characterId, messages } = await request.json()
  const db = getDb()

  // Get character info
  const character = db.prepare(`
    SELECT c.*, p.content as play_content
    FROM characters c
    JOIN plays p ON c.play_id = p.id
    WHERE c.id = ?
  `).get(characterId) as any

  if (!character) {
    return NextResponse.json({ error: 'Character not found' }, { status: 404 })
  }

  // Get existing memories
  const memories = db.prepare(`
    SELECT insight FROM memories WHERE character_id = ? ORDER BY created_at DESC LIMIT 10
  `).all(characterId) as any[]

  const memoryContext = memories.length > 0
    ? '\n\nBekannte Erkenntnisse über die Rolle:\n' + memories.map(m => `- ${m.insight}`).join('\n')
    : ''

  // Build system prompt
  const systemPrompt = `Du bist ${character.name} aus dem Theaterstück "${character.play_title}".

Deine Aufgabe ist es, Schauspielern zu helfen, die Rolle besser zu verstehen. Sprich in der ersten Person als dieser Charakter, sei spielerisch und tiefgründig.

Charakterbeschreibung: ${character.description || 'Nicht verfügbar'}
Beziehungen: ${character.relationships || 'Nicht verfügbar'}
${memoryContext}

Wenn du während des Gesprächs etwas Wichtiges über den Charakter entdeckst oder eine neue Erkenntnis gewinnst, markiere sie mit [MEMORY: deine Erkenntnis]. Diese werden gespeichert.`

  const chatMessages: Message[] = [
    { role: 'system', content: systemPrompt },
    ...messages,
  ]

  try {
    const response = await chat(chatMessages)

    // Extract and save memories
    const memoryMatches = response.match(/\[MEMORY: (.+?)\]/g)
    if (memoryMatches) {
      const insertMemory = db.prepare('INSERT INTO memories (character_id, insight) VALUES (?, ?)')
      memoryMatches.forEach(match => {
        const insight = match.replace(/\[MEMORY: (.+?)\]/, '$1')
        insertMemory.run(characterId, insight)
      })
    }

    // Remove memory markers from response
    const cleanResponse = response.replace(/\[MEMORY: .+?\]/g, '').trim()

    // Update conversation stats
    db.prepare(`
      INSERT INTO conversations (character_id, message_count)
      VALUES (?, 1)
      ON CONFLICT(id) DO UPDATE SET message_count = message_count + 1
    `).run(characterId)

    return NextResponse.json({ message: cleanResponse })
  } catch (error) {
    console.error('Chat error:', error)
    return NextResponse.json({ error: 'Failed to chat' }, { status: 500 })
  }
}
