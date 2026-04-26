import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, MessageSquareDashed, MessageSquare, Clock, CheckCircle2, AlertCircle } from 'lucide-react'
import ConversationList from '../components/ConversationList'
import ChatWindow from '../components/ChatWindow'
import { useConversations } from '../hooks/useConversations'

const STATUS_TABS = [
    { label: 'All', value: 'all', icon: MessageSquare, color: 'from-blue-500 to-cyan-500' },
    { label: 'Active', value: 'active', icon: AlertCircle, color: 'from-orange-500 to-red-500' },
    { label: 'Takeover', value: 'human_takeover', icon: Clock, color: 'from-purple-500 to-pink-500' },
    { label: 'Resolved', value: 'resolved', icon: CheckCircle2, color: 'from-green-500 to-emerald-500' },
]

export default function Conversations() {
    const { conversations, loading, status, setStatus } = useConversations()
    const [selected, setSelected] = useState(null)
    const [search, setSearch] = useState('')
    const location = useLocation()

    useEffect(() => {
        if (location.state?.convId && conversations.length) {
            const conv = conversations.find(c => c.id === location.state.convId)
            if (conv) setSelected(conv)
        }
    }, [location.state, conversations])

    const filtered = conversations.filter(c => {
        if (!search.trim()) return true
        const q = search.toLowerCase()
        return (
            (c.customer_name || '').toLowerCase().includes(q) ||
            (c.customer_phone || '').toLowerCase().includes(q) ||
            (c.last_message || '').toLowerCase().includes(q)
        )
    })

    const handleStatusChange = (convId, newStatus) => {
        if (selected?.id === convId) {
            setSelected(prev => ({ ...prev, status: newStatus }))
        }
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="section-header">
                <h2 className="section-title">Conversations</h2>
                <p className="section-subtitle">Manage all your customer interactions in one place</p>
            </div>

            {/* Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {STATUS_TABS.map((tab, idx) => {
                    const count = conversations.filter(c => tab.value === 'all' || c.status === tab.value).length
                    const Icon = tab.icon
                    return (
                        <div
                            key={tab.value}
                            onClick={() => setStatus(tab.value)}
                            className={`stat-card cursor-pointer group transform hover:scale-105 transition-all duration-300 ${
                                status === tab.value ? 'ring-2 ring-brand-500' : ''
                            }`}
                            style={{ animationDelay: `${idx * 50}ms` }}
                        >
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tab.color} flex items-center justify-center mb-3 group-hover:shadow-lg transition-all`}>
                                <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div className="text-2xl font-bold text-gray-900">{count}</div>
                            <div className="text-sm text-gray-600 mt-1">{tab.label}</div>
                        </div>
                    )
                })}
            </div>

            {/* Main Content */}
            <div className="flex gap-6 h-[calc(100vh-380px)] rounded-2xl overflow-hidden card-elevated">
                {/* Left Sidebar */}
                <div className="w-full md:w-80 flex flex-col bg-white border-r border-surface-200 flex-shrink-0">
                    {/* Search */}
                    <div className="p-4 border-b border-surface-200">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500 group-focus-within:text-brand-500 transition-colors" />
                            <input
                                className="input pl-9 w-full"
                                placeholder="Search conversations..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* List */}
                    <div className="flex-1 overflow-y-auto">
                        {loading ? (
                            <div className="p-6 text-center">
                                <div className="spinner mx-auto mb-2"></div>
                                <p className="text-sm text-surface-600">Loading...</p>
                            </div>
                        ) : filtered.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-state-icon">
                                    <MessageSquareDashed className="w-8 h-8" />
                                </div>
                                <h3 className="font-semibold text-gray-900 mb-1">No conversations</h3>
                                <p className="text-sm text-surface-600">Start a new conversation with a customer</p>
                            </div>
                        ) : (
                            <ConversationList
                                conversations={filtered}
                                selectedId={selected?.id}
                                onSelect={setSelected}
                                loading={loading}
                            />
                        )}
                    </div>
                </div>

                {/* Right Chat Area */}
                <div className="flex-1 bg-gray-50 flex flex-col">
                    {selected ? (
                        <ChatWindow
                            key={selected.id}
                            conversation={selected}
                            onStatusChange={handleStatusChange}
                        />
                    ) : (
                        <div className="empty-state w-full">
                            <div className="empty-state-icon">
                                <MessageSquareDashed className="w-8 h-8" />
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1">Select a conversation</h3>
                            <p className="text-sm text-surface-600">Choose from the list to view messages and respond</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
