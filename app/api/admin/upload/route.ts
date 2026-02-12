import { NextResponse } from 'next/server'
import getDb from '@/lib/db'
import { chat } from '@/lib/openrouter'
import pdf from 'pdf-parse'

export async function POST(request: Request) {
  try {
    const db = getDb()
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Read file content
    let content = ''
    if (file.name.endsWith('.pdf')) {
      const buffer = Buffer.from(await file.arrayBuffer())
      const data = await pdf(buffer)
      content = data.text
    } else {
      content = await file.text()
    }

    // Extract play title from filename
    const title = file.name.replace(/\.(pdf|txt)$/, '')

    // Use AI to parse the play and extract characters
    const analysisPrompt = `Analysiere dieses Theaterstück und extrahiere die wichtigsten Informationen im JSON-Format:

{
  "characters": [
    {
      "name": "Charaktername",
      "description": "Kurze Beschreibung der Rolle, Persönlichkeit, Motivationen",
      "relationships": "Beziehungen zu anderen Charakteren"
    }
  ]
}

Theaterstück:
${content.substring(0, 15000)}

Gib NUR das JSON zurück, ohne zusätzlichen Text.`

    const analysisResponse = await chat([
      { role: 'user', content: analysisPrompt }
    ])

    // Parse AI response
    let parsedData
    try {
      // Extract JSON from response (in case AI adds extra text)
      const jsonMatch = analysisResponse.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error('No JSON found in response')
      parsedData = JSON.parse(jsonMatch[0])
    } catch (error) {
      console.error('Failed to parse AI response:', error)
      return NextResponse.json({ error: 'Failed to parse play analysis' }, { status: 500 })
    }

    // Insert play into database
    const insertPlay = db.prepare('INSERT INTO plays (title, content) VALUES (?, ?)')
    const playResult = insertPlay.run(title, content)
    const playId = playResult.lastInsertRowid

    // Insert characters
    const insertCharacter = db.prepare(`
      INSERT INTO characters (play_id, name, description, relationships)
      VALUES (?, ?, ?, ?)
    `)

    if (parsedData.characters && Array.isArray(parsedData.characters)) {
      for (const char of parsedData.characters) {
        insertCharacter.run(
          playId,
          char.name,
          char.description || '',
          char.relationships || ''
        )
      }
    }

    return NextResponse.json({ success: true, playId, characters: parsedData.characters?.length || 0 })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Failed to process upload' }, { status: 500 })
  }
}
