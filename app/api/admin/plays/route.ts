import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function GET() {
  const db = getDb()
  const plays = db.prepare('SELECT id, title, uploaded_at FROM plays ORDER BY uploaded_at DESC').all()
  return NextResponse.json(plays)
}
