import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function GET() {
  const db = getDb()
  const characters = db.prepare(`
    SELECT c.*, p.title as play_title
    FROM characters c
    JOIN plays p ON c.play_id = p.id
    ORDER BY c.id DESC
  `).all()

  return NextResponse.json(characters)
}
