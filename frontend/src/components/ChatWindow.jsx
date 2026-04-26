import { useRef, useEffect, useState } from 'react'
import { formatTime, statusBadgeClass } from '../lib/utils'
import { PhoneCall, Globe, UserCheck, CheckCircle, Send, Bot, Sparkles, MoreVertical, Search, Zap } from 'lucide-react'
import { resolveConversation, takeoverConversation, replyToConversation } from '../lib/api'
import { useMessages } from '../hooks/useConversations'

export default function ChatWindow({ conversation, onStatusChange }) {
    const { messages, loading } = useMessages(conversation?.id)
    const bottomRef = useRef(null)
    const [replyText, setReplyText] = useState('')
    const [sending, setSending] = useState(false)
    const [actionLoading, setActionLoading] = useState(null)

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const handleResolve = async () => {
        setActionLoading('resolve')
        try {
            await resolveConversation(conversation.id)
            onStatusChange(conversation.id, 'resolved')
        } catch (e) {
            alert('Failed to resolve conversation.')
        } finally {
            setActionLoading(null)
        }
    }

    const handleTakeover = async () => {
        setActionLoading('takeover')
        try {
            await takeoverConversation(conversation.id)
            onStatusChange(conversation.id, 'human_takeover')
        } catch (e) {
            alert('Failed to initiate takeover.')
        } finally {
            setActionLoading(null)
        }
    }

    const handleSendReply = async (e) => {
        e.preventDefault()
        if (!replyText.trim()) return
        setSending(true)
        try {
            await replyToConversation(conversation.id, replyText.trim())
            setReplyText('')
        } catch (e) {
            alert('Failed to send reply.')
        } finally {
            setSending(false)
        }
    }

    const isHumanTakeover = conversation.status === 'human_takeover'

    return (
        <div className="flex flex-col h-full bg-[#0a0a0a] relative">
            {/* Header (Glass) */}
            <header className="flex items-center justify-between px-6 py-4 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-surface-800 z-10 shrink-0 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-brand flex items-center justify-center shadow-glow-sm">
                        <span className="text-white text-lg font-bold tracking-tight">
                            {(conversation.customer_name || conversation.customer_phone || '?').slice(-2).toUpperCase()}
                        </span>
                    </div>
                    <div>
                        <h2 className="text-lg font-display font-medium text-white flex items-center gap-2">
                            {conversation.customer_name || conversation.customer_phone}
                            <span className={`badge ${statusBadgeClass(conversation.status)} ml-1`}>
                                {conversation.status === 'human_takeover' ? 'In Review' : conversation.status}
                            </span>
                        </h2>
                        <div className="flex items-center gap-3 mt-0.5 text-sm font-medium">
                            {conversation.channel === 'whatsapp' ? (
                                <span className="text-emerald-500 flex items-center gap-1">
                                    <PhoneCall className="w-3.5 h-3.5" /> WhatsApp
                                </span>
                            ) : (
                                <span className="text-brand-500 flex items-center gap-1">
                                    <Globe className="w-3.5 h-3.5" /> Web Widget
                                </span>
                            )}
                            <span className="text-surface-700">•</span>
                            <span className="text-surface-500">
                                User ID: <span className="font-mono text-surface-400">{conversation.id.slice(0, 8)}</span>
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Header Actions */}
                    <button className="w-9 h-9 rounded-xl flex items-center justify-center text-surface-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors">
                        <Search className="w-4 h-4" />
                    </button>
                    <div className="w-px h-6 bg-surface-800" />

                    {conversation.status !== 'human_takeover' && (
                        <button
                            onClick={handleTakeover}
                            disabled={!!actionLoading}
                            className="btn-secondary !py-2 shrink-0 group"
                        >
                            <UserCheck className="w-4 h-4 text-surface-400 group-hover:text-white transition-colors" />
                            Assign to me
                        </button>
                    )}
                    {conversation.status !== 'resolved' && (
                        <button
                            onClick={handleResolve}
                            disabled={!!actionLoading}
                            className="btn-primary !py-2 shrink-0"
                        >
                            {actionLoading === 'resolve' ? (
                                <span className="spinner w-4 h-4" />
                            ) : (
                                <CheckCircle className="w-4 h-4" />
                            )}
                            Mark Resolved
                        </button>
                    )}
                    <button className="w-9 h-9 rounded-xl flex items-center justify-center text-surface-400 hover:text-white transition-colors lg:hidden">
                        <MoreVertical className="w-5 h-5" />
                    </button>
                </div>
            </header>

            {/* Message Thread Area */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar">
                {/* Embedded Thread Info Pill */}
                <div className="flex justify-center mb-8">
                    <span className="px-3 py-1 bg-surface-800/50 text-surface-400 text-xs font-semibold rounded-full border border-surface-700/50 backdrop-blur-sm">
                        Conversation started today
                    </span>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center gap-4 py-20">
                        <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm font-semibold text-surface-500 animate-pulse">Syncing thread...</span>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-surface-500 animate-fade-up">
                        <div className="w-20 h-20 bg-surface-800 rounded-3xl flex items-center justify-center mb-6 shadow-sm border border-surface-700">
                            <Bot className="w-10 h-10 text-brand-500" />
                        </div>
                        <h3 className="text-xl font-display font-medium text-white mb-2">No messages yet</h3>
                        <p className="text-surface-400 text-center max-w-sm">
                            When {conversation.customer_name || 'the customer'} sends a message, it will appear here instantly.
                        </p>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isLastBot = msg.role === 'bot' && (index === messages.length - 1 || messages[index + 1].role !== 'bot')

                        return (
                            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-fade-in group`}>
                                {msg.role === 'user' ? (
                                    <div className="max-w-[75%]">
                                        <div className="msg-user">
                                            {msg.content}
                                        </div>
                                        <div className="flex justify-end mt-1.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-[11px] font-medium text-surface-500 uppercase tracking-widest">{formatTime(msg.created_at)}</span>
                                        </div>
                                    </div>
                                ) : msg.role === 'human_agent' ? (
                                    <div className="max-w-[75%]">
                                        <div className="flex items-end gap-2">
                                            <div className="msg-agent">
                                                {msg.content}
                                            </div>
                                        </div>
                                        <div className="flex justify-end gap-2 mt-1.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-[11px] font-bold text-emerald-500 uppercase tracking-widest">Team</span>
                                            <span className="text-[11px] font-medium text-surface-500">{formatTime(msg.created_at)}</span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="max-w-[75%]">
                                        <div className="flex items-end gap-2">
                                            {isLastBot ? (
                                                <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center flex-shrink-0 shadow-glow-sm z-10 mb-1 border border-brand-400">
                                                    <Bot className="w-4 h-4 text-white" />
                                                </div>
                                            ) : (
                                                <div className="w-8 flex-shrink-0" />
                                            )}
                                            <div className="msg-bot relative">
                                                {/* decorative notch */}
                                                {isLastBot && <div className="absolute -left-2 bottom-3 w-3 h-3 bg-surface-800 border-b border-l border-surface-700" style={{ clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }} />}
                                                {msg.content}
                                            </div>
                                        </div>

                                        {/* AI Metadata Pill */}
                                        {isLastBot && msg.intent && (
                                            <div className="flex items-center gap-3 ml-11 mt-2">
                                                <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-brand-500/10 border border-brand-500/20">
                                                    <Zap className="w-3 h-3 text-brand-400" />
                                                    <span className="text-[10px] uppercase font-bold text-brand-400 tracking-wider">
                                                        {msg.intent.replace(/_/g, ' ')}
                                                    </span>
                                                </div>
                                                <span className="text-[11px] font-medium text-surface-500 opacity-0 group-hover:opacity-100 transition-opacity">{formatTime(msg.created_at)}</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )
                    })
                )}

                {/* AI Typing Indicator (Mockup for visuals) */}
                {conversation.status === 'active' && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
                    <div className="flex items-start gap-2 max-w-[75%] animate-fade-in pl-1">
                        <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center flex-shrink-0 shadow-glow-sm z-10 border border-brand-400">
                            <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className="typing-indicator border border-surface-700 shadow-glass">
                            <div className="typing-dot" />
                            <div className="typing-dot" />
                            <div className="typing-dot" />
                        </div>
                    </div>
                )}

                <div ref={bottomRef} className="h-4" />
            </div>

            {/* Input Area */}
            {isHumanTakeover ? (
                <div className="p-4 bg-surface-900 border-t border-surface-800 shrink-0">
                    <form onSubmit={handleSendReply} className="relative flex items-end gap-2 max-w-4xl mx-auto">
                        <div className="flex-1 bg-[#0a0a0a] border border-surface-800 rounded-2xl p-2 shadow-sm focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 transition-all">
                            <textarea
                                className="w-full bg-transparent px-3 py-2 text-[15px] text-white resize-none focus:outline-none placeholder-surface-500 min-h-[44px] max-h-[120px]"
                                placeholder={`Reply to ${conversation.customer_name || 'customer'}...`}
                                value={replyText}
                                onChange={e => {
                                    setReplyText(e.target.value);
                                    e.target.style.height = 'auto';
                                    e.target.style.height = (e.target.scrollHeight) + 'px';
                                }}
                                disabled={sending}
                                rows={1}
                                onKeyDown={e => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendReply(e);
                                    }
                                }}
                            />
                            <div className="flex items-center justify-between px-2 pt-1 pb-1">
                                <div className="flex items-center gap-2">
                                    <button type="button" className="text-surface-500 hover:text-brand-500 p-1 transition-colors">
                                        <Sparkles className="w-4 h-4" />
                                    </button>
                                </div>
                                <span className="text-xs font-semibold text-surface-500">
                                    Shift + Enter to add a new line
                                </span>
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={!replyText.trim() || sending}
                            className="w-12 h-[44px] shrink-0 mb-3 ml-2 flex items-center justify-center bg-[#ff4405] text-white rounded-xl shadow-glow-sm hover:bg-[#eb3000] hover:shadow-glow hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none"
                        >
                            {sending ? <span className="spinner text-white w-5 h-5 border-2" /> : <Send className="w-5 h-5 ml-0.5" />}
                        </button>
                    </form>
                </div>
            ) : (
                <div className="p-4 bg-[#0a0a0a] border-t border-surface-800 shrink-0 flex justify-center">
                    <div className="px-5 py-3 bg-surface-900 border border-surface-700 rounded-full shadow-glow-sm flex items-center gap-3 animate-fade-up cursor-pointer hover:border-surface-600 transition-colors" onClick={handleTakeover}>
                        <Bot className="w-5 h-5 text-[#ff4405]" />
                        <span className="text-sm font-semibold text-surface-300">AI is handling this conversation.</span>
                        <span className="text-sm font-bold text-[#ff4405] ml-2">
                            Takeover manually
                        </span>
                    </div>
                </div>
            )}
        </div>
    )
}
