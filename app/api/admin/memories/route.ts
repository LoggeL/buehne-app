import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function GET() {
  const db = getDb()
  const memories = db.prepare(`
    SELECT m.*, c.name as character_name
    FROM memories m
    JOIN characters c ON m.character_id = c.id
    ORDER BY m.created_at DESC
    LIMIT 100
  `).all()

  return NextResponse.json(memories)
}
