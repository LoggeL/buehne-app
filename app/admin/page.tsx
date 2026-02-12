'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Stats {
  conversations: number
  messages: number
  characters: number
  memories: number
}

interface Play {
  id: number
  title: string
  uploaded_at: string
}

interface Memory {
  id: number
  character_name: string
  insight: string
  created_at: string
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [stats, setStats] = useState<Stats | null>(null)
  const [plays, setPlays] = useState<Play[]>([])
  const [memories, setMemories] = useState<Memory[]>([])
  const [uploading, setUploading] = useState(false)

  const login = () => {
    if (password === 'Käsekuchen') {
      setAuthenticated(true)
      loadData()
    } else {
      alert('Falsches Passwort')
    }
  }

  const loadData = () => {
    fetch('/api/admin/stats').then(r => r.json()).then(setStats)
    fetch('/api/admin/plays').then(r => r.json()).then(setPlays)
    fetch('/api/admin/memories').then(r => r.json()).then(setMemories)
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        alert('Stück erfolgreich hochgeladen!')
        loadData()
      } else {
        alert('Fehler beim Hochladen')
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Fehler beim Hochladen')
    } finally {
      setUploading(false)
    }
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-950 via-purple-950 to-gray-950 flex items-center justify-center">
        <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-8 w-full max-w-md">
          <h1 className="text-3xl font-bold mb-6 text-center text-purple-300">🎭 Admin-Panel</h1>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && login()}
            placeholder="Passwort eingeben"
            className="w-full bg-gray-900/50 border border-purple-500/30 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:border-purple-500"
          />
          <button
            onClick={login}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg transition"
          >
            Anmelden
          </button>
          <Link href="/" className="block text-center mt-4 text-purple-400 hover:text-purple-300">
            ← Zurück zur Startseite
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-purple-950 to-gray-950">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <Link href="/" className="text-purple-400 hover:text-purple-300 mb-4 inline-block">
            ← Zurück zur Startseite
          </Link>
          <h1 className="text-4xl font-bold mb-2 text-purple-300">🎭 Admin-Panel</h1>
        </header>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6">
              <div className="text-3xl font-bold text-purple-400">{stats.conversations}</div>
              <div className="text-gray-400">Gespräche</div>
            </div>
            <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6">
              <div className="text-3xl font-bold text-purple-400">{stats.messages}</div>
              <div className="text-gray-400">Nachrichten</div>
            </div>
            <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6">
              <div className="text-3xl font-bold text-purple-400">{stats.characters}</div>
              <div className="text-gray-400">Charaktere</div>
            </div>
            <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6">
              <div className="text-3xl font-bold text-purple-400">{stats.memories}</div>
              <div className="text-gray-400">Erinnerungen</div>
            </div>
          </div>
        )}

        {/* Upload */}
        <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4 text-purple-300">Stück hochladen</h2>
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={handleUpload}
            disabled={uploading}
            className="block w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700 file:cursor-pointer"
          />
          {uploading && <p className="mt-2 text-gray-400">Lädt hoch und analysiert...</p>}
        </div>

        {/* Plays */}
        <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4 text-purple-300">Hochgeladene Stücke</h2>
          {plays.length === 0 ? (
            <p className="text-gray-400">Keine Stücke vorhanden</p>
          ) : (
            <ul className="space-y-2">
              {plays.map(play => (
                <li key={play.id} className="border-b border-purple-500/20 pb-2">
                  <div className="font-semibold">{play.title}</div>
                  <div className="text-sm text-gray-400">
                    Hochgeladen: {new Date(play.uploaded_at).toLocaleString('de-DE')}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Memories */}
        <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4 text-purple-300">Memory Bank</h2>
          {memories.length === 0 ? (
            <p className="text-gray-400">Keine Erinnerungen gespeichert</p>
          ) : (
            <div className="space-y-4">
              {memories.map(mem => (
                <div key={mem.id} className="border-b border-purple-500/20 pb-4">
                  <div className="font-semibold text-purple-300">{mem.character_name}</div>
                  <div className="text-gray-300 my-2">{mem.insight}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(mem.created_at).toLocaleString('de-DE')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
