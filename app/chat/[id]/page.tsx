'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface Character {
  id: number
  name: string
  description: string
}

export default function ChatPage() {
  const params = useParams()
  const characterId = params.id as string
  const [character, setCharacter] = useState<Character | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch(`/api/characters/${characterId}`)
      .then(res => res.json())
      .then(setCharacter)
  }, [characterId])

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          characterId: parseInt(characterId),
          messages: [...messages, { role: 'user', content: userMessage }],
        }),
      })

      const data = await response.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }])
    } catch (error) {
      console.error('Chat error:', error)
      alert('Fehler beim Senden der Nachricht')
    } finally {
      setLoading(false)
    }
  }

  if (!character) {
    return <div className="min-h-screen flex items-center justify-center">Lädt...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-purple-950 to-gray-950">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="mb-8">
          <Link href="/" className="text-purple-400 hover:text-purple-300 mb-4 inline-block">
            ← Zurück zur Übersicht
          </Link>
          <h1 className="text-4xl font-bold mb-2 text-purple-300">🎭 {character.name}</h1>
          <p className="text-gray-400">{character.description}</p>
        </header>

        <div className="bg-gray-900/50 backdrop-blur border border-purple-500/30 rounded-lg p-6 mb-4 h-[500px] overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-gray-500 text-center">
              Stelle Fragen über {character.name}, um die Rolle besser zu verstehen...
            </p>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-lg ${
                    msg.role === 'user'
                      ? 'bg-purple-600/20 ml-12'
                      : 'bg-gray-800/50 mr-12'
                  }`}
                >
                  <div className="font-semibold mb-1 text-sm text-purple-300">
                    {msg.role === 'user' ? 'Du' : character.name}
                  </div>
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                </div>
              ))}
              {loading && (
                <div className="text-center text-gray-500">
                  <span className="animate-pulse">Denkt nach...</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="Stelle eine Frage..."
            className="flex-1 bg-gray-900/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg transition"
          >
            Senden
          </button>
        </div>
      </div>
    </div>
  )
}
