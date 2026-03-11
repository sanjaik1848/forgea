'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Send, Sparkles, Code2 } from 'lucide-react'

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

export default function AIBuddyPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [loading, setLoading] = useState(false)

  const sendMessage = async () => {
    const question = input.trim()
    if (!question || loading) return

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: question },
    ]

    setMessages(updatedMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('/api/ai-buddy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [
            {
              role: 'system',
              content:
                'You are an AI coding buddy for Tech Forge users. Help them with code, debugging, learning algorithms, and interview-style questions. Be concise and friendly.',
            },
            ...updatedMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          ],
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              data.error ||
              'Sorry, I could not get a response from the AI service.',
          },
        ])
        return
      }

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply || 'No response content.' },
      ])
    } catch (error: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Error contacting AI buddy: ${
            error?.message || 'Unknown error'
          }`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-100 pt-20">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
              <Sparkles className="text-dark-100" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-primary">AI Buddy</h1>
              <p className="text-text-muted text-sm">
                Chat with your personal coding assistant for help, explanations, and tips.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Code2 className="text-primary" size={18} />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-2 rounded-lg bg-dark-200 border border-primary/30 text-text-primary text-sm focus:outline-none focus:border-primary"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="dsa">DSA / Algorithms</option>
              <option value="interview">Interview Prep</option>
            </select>
          </div>
        </motion.div>

        {/* Chat Panel */}
        <motion.div
          className="bg-dark-200 border border-primary/20 rounded-2xl flex flex-col h-[70vh] max-h-[720px]"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between px-4 py-3 bg-dark-100 border-b border-primary/20 rounded-t-2xl">
            <div className="flex items-center gap-2">
              <MessageCircle className="text-primary" size={18} />
              <span className="text-sm font-semibold text-text-primary">
                Chat with AI Buddy
              </span>
            </div>
            <span className="text-[11px] text-text-muted">
              Mode: {language}
            </span>
          </div>

          <div className="flex-1 p-4 space-y-3 overflow-auto text-sm">
            {messages.length === 0 ? (
              <div className="text-text-muted text-xs">
                <p>Examples you can try:</p>
                <ul className="mt-2 space-y-1 list-disc list-inside">
                  <li>“Explain JavaScript closures with a simple example.”</li>
                  <li>“Give me a Python solution for Two Sum.”</li>
                  <li>“Prepare me for an array DSA interview question.”</li>
                </ul>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`max-w-[80%] rounded-lg px-3 py-2 whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'ml-auto bg-primary/20 text-text-primary'
                      : 'mr-auto bg-dark-300 text-text-muted border border-primary/20'
                  }`}
                >
                  <span className="block text-[10px] uppercase tracking-wide mb-1 opacity-60">
                    {m.role === 'user' ? 'You' : 'AI Buddy'}
                  </span>
                  {m.content}
                </div>
              ))
            )}
          </div>

          <div className="px-4 py-3 bg-dark-100 border-t border-primary/20 rounded-b-2xl">
            <div className="flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage()
                  }
                }}
                className="flex-1 max-h-24 min-h-[40px] bg-dark-200 text-text-primary text-xs rounded-lg border border-primary/30 px-3 py-2 focus:outline-none focus:border-primary resize-none"
                placeholder="Ask anything about coding, DSA, or interviews (press Enter to send)..."
                spellCheck={false}
              />
              <button
                type="button"
                onClick={sendMessage}
                disabled={loading}
                className="flex items-center gap-1 px-3 py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-dark-100 text-xs font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Send size={14} />
                {loading ? 'Thinking…' : 'Send'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

