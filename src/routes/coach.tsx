import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../components/AuthContext'
import { getChatHistory, askCoach } from '../server/actions.js'
import { MessageSquare, Send, Sparkles, AlertCircle, HelpCircle, Shield } from 'lucide-react'

export const Route = createFileRoute('/coach')({
  component: CoachModule,
})

function CoachModule() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate({ to: '/auth' })
    }
  }, [user])

  const [messages, setMessages] = useState<any[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(true)

  const chatEndRef = useRef<HTMLDivElement>(null)

  const fetchHistory = async () => {
    if (!user) return
    try {
      const h = await getChatHistory({ data: { userId: user.id } })
      setMessages(h)
    } catch (err) {
      console.error("Error fetching chat history:", err)
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [user])

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSend = async (textToSend: string) => {
    if (!user || !textToSend.trim() || loading) return

    const userMsg = textToSend.trim()
    setInput('')
    setLoading(true)

    // Append user message immediately locally for instant visual feedback
    setMessages(prev => [...prev, { sender: 'user', message: userMsg, createdAt: new Date() }])

    try {
      const result = await askCoach({
        data: {
          userId: user.id,
          message: userMsg
        }
      })
      
      // Append AI response
      setMessages(prev => [...prev, { sender: 'ai', message: result.response, createdAt: new Date() }])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const suggestedQuestions = [
    "Why is my fasting blood sugar high?",
    "Can I eat mangoes on a diabetes diet?",
    "What should my blood sugar be after meals?",
    "How can I lower my HbA1c naturally?"
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 h-[calc(100vh-8rem)] flex flex-col justify-between gap-4">
      {/* Module Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 flex-shrink-0">
        <div className="space-y-0.5">
          <h1 className="text-xl font-black text-slate-800 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-teal-600 fill-teal-100 animate-pulse" />
            DiaWise AI Clinical Coach
          </h1>
          <p className="text-xs text-slate-400">Deep clinical guidance on glycemic index, guidelines, and habits.</p>
        </div>
        <div className="flex items-center gap-1 bg-teal-50 border border-teal-100 px-3 py-1 rounded-full text-[10px] text-teal-800 font-bold">
          <Shield className="w-3.5 h-3.5" /> Context Synced
        </div>
      </div>

      {/* Chat History Pane */}
      <div className="flex-1 overflow-y-auto bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4 min-h-0">
        {historyLoading ? (
          <div className="text-center text-slate-400 py-12">Retrieving clinical conversations...</div>
        ) : messages.length > 0 ? (
          <div className="space-y-4">
            {/* Disclaimer card as the first element inside the chat box */}
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 text-xs text-amber-800 leading-relaxed flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p>
                <strong>Educational Notice:</strong> DiaWise AI Coach provides guideline-based educational support based on your logged metrics. It does not replace professional diagnosis, treatment, or dose-adjustments of your medical provider.
              </p>
            </div>

            {messages.map((m, idx) => {
              const isAi = m.sender === 'ai'
              return (
                <div key={idx} className={`flex items-start gap-3 ${isAi ? 'justify-start' : 'justify-end'}`}>
                  {isAi && (
                    <div className="w-8 h-8 rounded-2xl bg-teal-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                      AI
                    </div>
                  )}
                  <div className={`rounded-3xl p-4 max-w-[85%] text-sm leading-relaxed whitespace-pre-line ${
                    isAi 
                      ? 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100' 
                      : 'bg-teal-600 text-white rounded-tr-none shadow-md shadow-teal-100'
                  }`}>
                    {m.message}
                  </div>
                  {!isAi && (
                    <div className="w-8 h-8 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0">
                      {profile?.fullName?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-teal-50 flex items-center justify-center text-teal-600 shadow-inner">
              <MessageSquare className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="font-extrabold text-slate-800">Your Personal Clinical Coach</h3>
              <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                Ask about glucose spikes, South Asian diets (rotis, rice, dates), physical exercises, or A1c goals. I have secure, real-time access to your logged metrics.
              </p>
            </div>

            {/* Suggested Questions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md w-full">
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(q)}
                  className="p-3 text-left border border-slate-200 hover:border-teal-500 hover:bg-teal-50/20 text-xs font-bold text-slate-600 rounded-2xl transition-all flex items-center gap-2"
                >
                  <HelpCircle className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>{q}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-2xl bg-teal-500 text-white flex items-center justify-center font-bold text-xs shrink-0 animate-pulse">
              AI
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-3xl rounded-tl-none p-4 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75"></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150"></span>
            </div>
          </div>
        )}

        <div ref={chatEndRef}></div>
      </div>

      {/* Input panel */}
      <div className="bg-white rounded-2xl border border-slate-100 p-2.5 flex items-center gap-2 shadow-sm flex-shrink-0">
        <input
          type="text"
          placeholder="Ask about diet, glucose, medications, or HbA1c..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend(input)
          }}
          className="flex-1 bg-slate-50 border-none rounded-xl py-3 px-4 text-xs font-medium focus:outline-none focus:bg-slate-100"
          disabled={loading}
        />
        <button
          onClick={() => handleSend(input)}
          disabled={loading || !input.trim()}
          className="bg-teal-600 hover:bg-teal-700 text-white p-3 rounded-xl transition-colors disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
