'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Character {
  id: number
  name: string
  description: string
}

export default function HomePage() {
  const [characters, setCharacters] = useState<Character[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/characters')
      .then(res => res.json())
      .then(data => {
        setCharacters(data)
        setLoading(false)
      })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-purple-950 to-gray-950">
      <div className="container mx-auto px-4 py-12">
        <header className="text-center mb-12">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            🎭 Bühne
          </h1>
          <p className="text-xl text-gray-300">
            Entdecke deine Theaterrolle durch KI-gestützte Gespräche
          </p>
        </header>

        {loading ? (
          <div className="text-center text-gray-400">Lädt Charaktere...</div>
        ) : characters.length === 0 ? (
          <div className="text-center">
            <p className="text-gray-400 mb-6">
              Noch keine Stücke hochgeladen. Gehe zum Admin-Panel, um ein Stück hinzuzufügen.
            </p>
            <Link
              href="/admin"
              className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition"
            >
              Zum Admin-Panel
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {characters.map(char => (
              <Link
                key={char.id}
                href={`/chat/${char.id}`}
                className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6 hover:border-purple-500 transition transform hover:scale-105"
              >
                <h2 className="text-2xl font-bold mb-2 text-purple-300">{char.name}</h2>
                <p className="text-gray-400 line-clamp-3">{char.description || 'Keine Beschreibung'}</p>
              </Link>
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link href="/admin" className="text-purple-400 hover:text-purple-300 transition">
            Admin-Panel →
          </Link>
        </div>
      </div>
    </div>
  )
}
