import { formatDate, truncate, statusBadgeClass } from '../lib/utils'
import { MessageSquareDashed, Globe, PhoneCall } from 'lucide-react'

export default function ConversationList({ conversations, selectedId, onSelect, loading }) {
    if (loading) {
        return (
            <div className="space-y-px">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="p-4 animate-pulse flex items-center gap-3 border-b border-surface-800">
                        <div className="w-12 h-12 rounded-full bg-surface-800 shrink-0" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3.5 w-24 bg-surface-800 rounded" />
                            <div className="h-3 w-40 bg-surface-800 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (!conversations.length) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="w-12 h-12 rounded-full bg-surface-800 flex items-center justify-center mb-3">
                    <MessageSquareDashed className="w-6 h-6 text-surface-500" />
                </div>
                <p className="text-sm font-semibold text-surface-400">No conversations found</p>
            </div>
        )
    }

    return (
        <div className="divide-y divide-surface-800">
            {conversations.map(conv => {
                const isSelected = conv.id === selectedId
                const initials = conv.customer_name
                    ? conv.customer_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
                    : conv.customer_phone?.slice(-4) || '??'

                return (
                    <button
                        key={conv.id}
                        onClick={() => onSelect(conv)}
                        className={`w-full text-left p-4 transition-all duration-200 relative group
                            ${isSelected
                                ? 'bg-[#0a0a0a] shadow-[inset_4px_0_0_#ff4405] z-10'
                                : 'hover:bg-surface-800'
                            }
                        `}
                    >
                        <div className="flex items-start gap-3 pl-1">
                            {/* Avatar */}
                            <div className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold transition-colors
                                ${isSelected
                                    ? 'bg-gradient-brand text-white shadow-glow-sm'
                                    : 'bg-surface-800 text-surface-400 group-hover:bg-surface-700 group-hover:text-surface-200'
                                }
                            `}>
                                {initials}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0 pt-0.5">
                                <div className="flex items-center justify-between gap-2 border-b border-transparent">
                                    <p className={`text-sm font-bold truncate ${isSelected ? 'text-white' : 'text-surface-300 group-hover:text-white'}`}>
                                        {conv.customer_name || conv.customer_phone}
                                    </p>
                                    <span className={`text-[11px] font-semibold tracking-wide shrink-0 ${isSelected ? 'text-brand-500' : 'text-surface-500'}`}>
                                        {formatDate(conv.updated_at)}
                                    </span>
                                </div>
                                <div className="mt-1 flex items-center justify-between gap-2">
                                    <p className={`text-[13px] truncate leading-snug w-[180px] ${isSelected ? 'text-surface-400 font-medium' : 'text-surface-500'}`}>
                                        {conv.last_message || 'No messages yet'}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className={`badge ${statusBadgeClass(conv.status)} text-[10px] px-2 py-0.5`}>
                                        {conv.status === 'human_takeover' ? 'Takeover' : conv.status}
                                    </span>
                                    {conv.channel === 'whatsapp' ? (
                                        <PhoneCall className="w-3.5 h-3.5 text-emerald-500 ml-auto" />
                                    ) : (
                                        <Globe className="w-3.5 h-3.5 text-brand-500 ml-auto" />
                                    )}
                                </div>
                            </div>
                        </div>
                    </button>
                )
            })}
        </div>
    )
}
