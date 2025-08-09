import React, { useState, useRef, useEffect } from 'react'

const Message = ({ role, content }) => (
  <div className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
    <div className={`max-w-[80%] card p-3 mb-3 ${role === 'user' ? 'bg-slate-900 text-white' : ''}`}>
      <p className="whitespace-pre-wrap">{content}</p>
    </div>
  </div>
)

export default function App(){
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I can help you find GAAP code sections. Ask me about revenue recognition, leases, inventory, etc.'}
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function sendMessage(e){
    e.preventDefault()
    if(!input.trim()) return
    const newMessages = [...messages, { role: 'user', content: input }]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
    try {
      const res = await fetch('/.netlify/functions/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages.slice(-8) })
      })
      const data = await res.json()
      setMessages(m => [...m, { role: 'assistant', content: data.reply }])
    } catch (err){
      setMessages(m => [...m, { role: 'assistant', content: 'Sorry, something went wrong.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 backdrop-blur bg-white/70 border-b border-slate-200">
        <div className="mx-auto max-w-5xl px-4 py-3 flex items-center gap-3">
          <img src="/logo.png" alt="GAAP" className="w-8 h-8"/>
          <div className="font-semibold text-slate-800">GAAP Agent</div>
          <div className="ml-auto text-sm text-slate-500">Netlify • Functions-enabled</div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 w-full flex-1 grid md:grid-cols-[280px_1fr] gap-6">
        <aside className="card p-4 h-fit">
          <h2 className="text-sm font-semibold text-slate-600 mb-2">Quick links</h2>
          <ul className="text-sm space-y-2 list-disc pl-5">
            <li>ASC 606 — Revenue</li>
            <li>ASC 842 — Leases</li>
            <li>ASC 330 — Inventory</li>
            <li>ASC 805 — Business Combinations</li>
            <li>ASC 740 — Income Taxes</li>
          </ul>
          <p className="text-xs text-slate-500 mt-4">With `OPENAI_API_KEY` set, answers come from AI. Otherwise we fall back to a local GAAP keyword matcher.</p>
        </aside>

        <section className="card p-4 flex flex-col">
          <div className="flex-1 overflow-y-auto pr-1">
            {messages.map((m, i) => <Message key={i} role={m.role} content={m.content}/>)}
            <div ref={endRef}/>
          </div>
          <form onSubmit={sendMessage} className="mt-3 flex gap-2">
            <input
              className="flex-1 border border-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-300"
              placeholder="Ask about GAAP topics (e.g., revenue recognition for SaaS)"
              value={input}
              onChange={e=>setInput(e.target.value)}
            />
            <button className="btn" disabled={loading}>{loading ? 'Thinking…' : 'Ask'}</button>
          </form>
        </section>
      </main>

      <footer className="text-center text-xs text-slate-400 py-6">© 2025 GAAP Agent • Netlify Functions</footer>
    </div>
  )
}
