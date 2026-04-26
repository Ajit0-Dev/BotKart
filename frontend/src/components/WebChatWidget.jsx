import { useState, useRef, useEffect } from 'react'

/**
 * Self-contained embeddable web chat widget.
 * Uses only inline CSS — no Tailwind — so it works when embedded on any site.
 *
 * @param {object} props
 * @param {string} props.brandId - Brand UUID for API calls.
 * @param {string} [props.botName] - Display name shown in the header.
 * @param {string} [props.accentColor] - Hex color for the widget accent.
 * @param {string} [props.apiUrl] - Override base API URL.
 */
export default function WebChatWidget({
    brandId,
    botName = 'Support Bot',
    accentColor = '#4f46e5',
    apiUrl,
}) {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState([
        { role: 'assistant', content: `Hi! I'm ${botName}. How can I help you today? 🙏` }
    ])
    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const [sessionId] = useState(() => `web_${Date.now()}_${Math.random().toString(36).slice(2)}`)
    const [error, setError] = useState(null)
    const bottomRef = useRef(null)
    const BASE = apiUrl || (import.meta.env?.VITE_API_URL || 'http://localhost:8000')

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, isTyping])

    const sendMessage = async () => {
        const text = input.trim()
        if (!text || isTyping) return
        setInput('')
        setError(null)
        setMessages(prev => [...prev, { role: 'user', content: text }])
        setIsTyping(true)
        try {
            const res = await fetch(`${BASE}/api/v1/widget/message`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    brand_id: brandId,
                    session_id: sessionId,
                    message: text
                }),
            })
            if (!res.ok) throw new Error('Server error')
            const data = await res.json()
            setMessages(prev => [...prev, { role: 'assistant', content: data.response }])
        } catch (err) {
            setError('Something went wrong. Please try again.')
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "Sorry, I'm having trouble right now. Please try again in a moment."
            }])
        } finally {
            setIsTyping(false)
        }
    }

    const handleKey = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    const s = {
        // Floating button
        fab: {
            position: 'fixed', bottom: 24, right: 24, width: 56, height: 56,
            borderRadius: '50%', background: accentColor, color: '#fff',
            border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center',
            justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
            fontSize: 24, zIndex: 9999, transition: 'transform 0.2s',
        },
        window: {
            position: 'fixed', bottom: 92, right: 24, width: 350, height: 500,
            background: '#fff', borderRadius: 16, boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
            display: 'flex', flexDirection: 'column', overflow: 'hidden',
            zIndex: 9998, fontFamily: 'Inter, system-ui, sans-serif', fontSize: 14,
        },
        header: {
            background: accentColor, color: '#fff', padding: '14px 16px',
            display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
        },
        avatar: {
            width: 32, height: 32, borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
        },
        msgList: { flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 },
        msgUser: {
            alignSelf: 'flex-end', background: accentColor, color: '#fff',
            padding: '8px 12px', borderRadius: '16px 16px 4px 16px', maxWidth: '80%',
            fontSize: 13, lineHeight: 1.5,
        },
        msgBot: {
            alignSelf: 'flex-start', background: '#f3f4f6', color: '#111827',
            padding: '8px 12px', borderRadius: '16px 16px 16px 4px', maxWidth: '80%',
            fontSize: 13, lineHeight: 1.5, border: '1px solid #e5e7eb',
        },
        typingWrap: {
            alignSelf: 'flex-start', background: '#f3f4f6', border: '1px solid #e5e7eb',
            padding: '10px 14px', borderRadius: '16px 16px 16px 4px',
            display: 'flex', gap: 4, alignItems: 'center',
        },
        dot: { width: 7, height: 7, borderRadius: '50%', background: accentColor },
        inputArea: {
            display: 'flex', gap: 8, padding: '10px 12px',
            borderTop: '1px solid #e5e7eb', background: '#fff', flexShrink: 0,
        },
        inputEl: {
            flex: 1, border: '1px solid #d1d5db', borderRadius: 20,
            padding: '8px 14px', fontSize: 13, outline: 'none',
            fontFamily: 'inherit',
        },
        sendBtn: {
            width: 36, height: 36, borderRadius: '50%', background: accentColor,
            border: 'none', color: '#fff', cursor: 'pointer', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0,
        },
    }

    const dotAnimStyle = (delay) => ({
        ...s.dot,
        animation: `bounceDot 1.4s ${delay}s infinite ease-in-out`,
    })

    return (
        <>
            <style>{`
        @keyframes bounceDot {
          0%, 80%, 100% { transform: scale(0); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>

            {/* Floating button */}
            <button
                style={s.fab}
                onClick={() => setIsOpen(o => !o)}
                title={isOpen ? 'Close chat' : 'Open chat'}
            >
                {isOpen ? '✕' : '💬'}
            </button>

            {/* Chat window */}
            {isOpen && (
                <div style={s.window}>
                    <div style={s.header}>
                        <div style={s.avatar}>🤖</div>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{botName}</div>
                            <div style={{ fontSize: 11, opacity: 0.8 }}>Online · Usually replies instantly</div>
                        </div>
                    </div>

                    <div style={s.msgList}>
                        {messages.map((msg, i) => (
                            <div key={i} style={msg.role === 'user' ? s.msgUser : s.msgBot}>
                                {msg.content}
                            </div>
                        ))}
                        {isTyping && (
                            <div style={s.typingWrap}>
                                <div style={dotAnimStyle(-0.32)} />
                                <div style={dotAnimStyle(-0.16)} />
                                <div style={dotAnimStyle(0)} />
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    <div style={s.inputArea}>
                        <input
                            style={s.inputEl}
                            type="text"
                            placeholder="Type a message..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKey}
                            disabled={isTyping}
                        />
                        <button style={s.sendBtn} onClick={sendMessage} disabled={!input.trim() || isTyping}>
                            ➤
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
