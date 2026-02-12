import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function GET() {
  const db = getDb()
  const stats = {
    conversations: (db.prepare('SELECT COUNT(*) as count FROM conversations').get() as any).count,
    messages: (db.prepare('SELECT SUM(message_count) as count FROM conversations').get() as any).count || 0,
    characters: (db.prepare('SELECT COUNT(*) as count FROM characters').get() as any).count,
    memories: (db.prepare('SELECT COUNT(*) as count FROM memories').get() as any).count,
  }

  return NextResponse.json(stats)
}
