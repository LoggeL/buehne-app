import { NextResponse } from 'next/server'
import getDb from '@/lib/db'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const db = getDb()
  const character = db.prepare('SELECT * FROM characters WHERE id = ?').get(id)

  if (!character) {
    return NextResponse.json({ error: 'Character not found' }, { status: 404 })
  }

  return NextResponse.json(character)
}
