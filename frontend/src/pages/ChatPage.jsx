import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Send, User, Bot, Sparkles, Mic, TrendingUp, HelpCircle, BookOpen, ThumbsUp } from 'lucide-react'
import api from '../services/api'

const QUICK_ACTIONS = [
  { id: 'exercise', label_ar: 'أريد تمرين', label_en: 'I want exercise', icon: Mic },
  { id: 'assessment', label_ar: 'تقييمي', label_en: 'My assessment', icon: TrendingUp },
  { id: 'advice', label_ar: 'نصيحة', label_en: 'Advice', icon: BookOpen },
  { id: 'encourage', label_ar: 'شجعني', label_en: 'Encourage me', icon: ThumbsUp },
]

export default function ChatPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const isAr = i18n.language === 'ar'
  const bottomRef = useRef()

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: isAr
        ? 'مرحباً! أنا د. نُطقي 👨‍⚕️، أخصائي التخاطب الذكي. كيف يمكنني مساعدتك اليوم؟\n\nيمكنك أن تسألني عن:\n• تمارين لحرف معين\n• تقييم نطقك\n• نصائح للتحسن'
        : 'Hello! I am Dr. NutqAI 👨‍⚕️, your AI speech therapist. How can I help you today?\n\nYou can ask me about:\n• Exercises for a specific sound\n• Pronunciation assessment\n• Tips to improve',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const messageText = text || input.trim()
    if (!messageText || loading) return

    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: messageText }])
    setLoading(true)

    try {
      const { data } = await api.post('/chat/message', {
        message: messageText,
        language: i18n.language,
      })

      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    } catch {
      toast.error(isAr ? 'خطأ في الاتصال' : 'Connection error')
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: isAr
            ? 'عذراً، حدث خطأ. حاول مرة أخرى لاحقاً.'
            : 'Sorry, an error occurred. Please try again later.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleQuickAction = (action) => {
    let message = ''
    switch (action.id) {
      case 'exercise':
        message = isAr ? 'أريد تمرين لحرف صعب' : 'I want an exercise for a difficult sound'
        break
      case 'assessment':
        message = isAr ? 'ما تقييمي الحالي؟' : 'What is my current assessment?'
        break
      case 'advice':
        message = isAr ? 'أعطني نصيحة لتحسين النطق' : 'Give me advice to improve pronunciation'
        break
      case 'encourage':
        message = isAr ? 'أشعر بإحباط، شجعني' : 'I feel frustrated, encourage me'
        break
    }
    sendMessage(message)
  }

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col bg-gradient-to-br from-indigo-50 to-purple-50 animate-fade-in">
      {/* Chat Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-indigo-100 px-6 py-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
          <Bot size={20} className="text-white" />
        </div>
        <div className="flex-1">
          <h2 className="font-bold text-gray-800">{isAr ? 'د. نُطقي' : 'Dr. NutqAI'}</h2>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs text-green-600">{isAr ? 'متصل' : 'Online'}</span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
              msg.role === 'user'
                ? 'bg-gradient-to-br from-emerald-400 to-teal-500'
                : 'bg-gradient-to-br from-indigo-500 to-purple-600'
            }`}>
              {msg.role === 'user' ? <User size={14} className="text-white" /> : <Sparkles size={14} className="text-white" />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
              msg.role === 'user'
                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg'
                : 'bg-white shadow-md border border-indigo-50 text-gray-700'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Sparkles size={14} className="text-white animate-spin" />
            </div>
            <div className="bg-white shadow-md border border-indigo-50 rounded-2xl px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Actions */}
      <div className="bg-white/80 backdrop-blur-md border-t border-indigo-100 px-4 pt-3">
        <div className="max-w-3xl mx-auto flex gap-2 overflow-x-auto pb-2">
          {QUICK_ACTIONS.map(action => (
            <button
              key={action.id}
              onClick={() => handleQuickAction(action)}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-medium hover:bg-indigo-100 transition-colors whitespace-nowrap disabled:opacity-50"
            >
              <action.icon size={14} />
              {isAr ? action.label_ar : action.label_en}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="bg-white/80 backdrop-blur-md border-t border-indigo-100 px-4 py-4">
        <div className="max-w-3xl mx-auto flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isAr ? 'اكتب رسالتك هنا...' : 'Type your message...'}
            className="flex-1 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            dir={isAr ? 'rtl' : 'ltr'}
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl px-5 py-3 hover:shadow-lg disabled:opacity-50 transition-all"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

