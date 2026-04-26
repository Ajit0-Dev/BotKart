import { useState, useEffect } from 'react'
import { Plus, Megaphone, Send, Trash2, Search, TrendingUp, Clock, CheckCircle2, AlertCircle, X } from 'lucide-react'
import { getCampaigns, createCampaign, sendCampaign } from '../lib/api'

export default function Campaigns() {
    const [campaigns, setCampaigns] = useState([])
    const [loading, setLoading] = useState(true)
    const [showBuilder, setShowBuilder] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')

    // Form state
    const [name, setName] = useState('')
    const [messageTemplate, setMessageTemplate] = useState('')
    const [audience, setAudience] = useState('all')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const loadCampaigns = () => {
        setLoading(true)
        getCampaigns()
            .then(setCampaigns)
            .catch(console.error)
            .finally(() => setLoading(false))
    }

    useEffect(() => {
        loadCampaigns()
    }, [])

    const handleCreate = async () => {
        if (!name || !messageTemplate) {
            setError("Name and Message are required.")
            return
        }
        setSaving(true)
        setError('')
        try {
            await createCampaign({ name, message_template: messageTemplate, audience_type: audience })
            setShowBuilder(false)
            setName('')
            setMessageTemplate('')
            setAudience('all')
            loadCampaigns()
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to create campaign.")
        } finally {
            setSaving(false)
        }
    }

    const handleSend = async (id) => {
        try {
            await sendCampaign(id)
            loadCampaigns()
        } catch (err) {
            alert(err.response?.data?.detail || "Failed to start sending.")
        }
    }

    const filtered = campaigns.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()))

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="section-header">
                <h2 className="section-title">Broadcast Campaigns</h2>
                <p className="section-subtitle">Create and manage bulk messaging campaigns</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="stat-card-gradient bg-gradient-to-br from-blue-500 to-cyan-500 p-6 text-white">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                            <Megaphone className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-white/80 text-sm">Total Campaigns</p>
                            <p className="text-2xl font-bold">{campaigns.length}</p>
                        </div>
                    </div>
                </div>

                <div className="stat-card-gradient bg-gradient-to-br from-purple-500 to-pink-500 p-6 text-white">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                            <Send className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-white/80 text-sm">Messages Sent</p>
                            <p className="text-2xl font-bold">{campaigns.reduce((sum, c) => sum + (c.stats_sent || 0), 0).toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="stat-card-gradient bg-gradient-to-br from-green-500 to-emerald-500 p-6 text-white">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-white/80 text-sm">Read Rate</p>
                            <p className="text-2xl font-bold">
                                {campaigns.length > 0
                                    ? Math.round((campaigns.reduce((sum, c) => sum + (c.stats_read || 0), 0) / Math.max(campaigns.reduce((sum, c) => sum + (c.stats_sent || 0), 0), 1)) * 100)
                                    : 0}%
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search & Create */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400 group-focus-within:text-brand-500 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search campaigns..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input pl-12 w-full"
                    />
                </div>

                <button onClick={() => setShowBuilder(true)} className="btn-primary w-full md:w-auto">
                    <Plus className="w-5 h-5" />
                    New Campaign
                </button>
            </div>

            {/* Campaigns List */}
            <div className="space-y-3">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="spinner"></div>
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-16 text-center bg-surface-900/50 border border-surface-800 rounded-2xl border-dashed">
                        <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center mb-4">
                            <Megaphone className="w-8 h-8 text-surface-400" />
                        </div>
                        <h3 className="text-xl font-display font-medium text-white mb-2">No campaigns found</h3>
                        <p className="text-surface-400 mb-6 max-w-sm">Create your first broadcast campaign to engage your customers.</p>
                        <button onClick={() => setShowBuilder(true)} className="btn-secondary">Create Campaign</button>
                    </div>
                ) : (
                    filtered.map((campaign, idx) => (
                        <div
                            key={campaign.id}
                            className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-surface-900 border border-surface-800 rounded-2xl hover:border-surface-700 transition-colors gap-6 group"
                            style={{ animation: `fadeUp 0.4s ease-out ${idx * 50}ms both` }}
                        >
                            <div className="flex items-start gap-4 flex-1">
                                <div className="w-12 h-12 shrink-0 rounded-xl bg-gradient-to-br from-surface-800 to-surface-900 border border-surface-700 flex items-center justify-center shadow-inner">
                                    <Megaphone className="w-6 h-6 text-brand-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white mb-1 group-hover:text-brand-400 transition-colors">{campaign.name}</h3>
                                    <p className="text-surface-400 text-sm line-clamp-1 mb-3 max-w-lg">{campaign.message_template}</p>

                                    <div className="flex items-center gap-3 text-xs font-medium">
                                        <span className={`px-2 py-0.5 rounded-full border ${
                                            campaign.status === 'completed' ? 'bg-green-500/10 border-green-500/20 text-green-400' :
                                            campaign.status === 'sending' ? 'bg-brand-500/10 border-brand-500/20 text-brand-400 animate-pulse' :
                                            campaign.status === 'scheduled' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
                                            'bg-surface-800 border-surface-700 text-surface-400'
                                        }`}>
                                            {campaign.status.toUpperCase()}
                                        </span>
                                        <span className="text-surface-500 flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5" />
                                            {new Date(campaign.created_at).toLocaleDateString()}
                                        </span>
                                        <span className="text-surface-500 px-2 py-0.5 rounded-lg bg-surface-800">
                                            Audience: {campaign.audience_type}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-8 md:border-l border-surface-800 md:pl-8">
                                <div className="flex space-x-6">
                                    <div className="flex flex-col">
                                        <span className="text-surface-400 text-xs font-bold uppercase tracking-wider mb-1">Sent</span>
                                        <span className="text-xl font-display font-medium text-white">{campaign.stats_sent}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-surface-400 text-xs font-bold uppercase tracking-wider mb-1">Delivered</span>
                                        <span className="text-xl font-display font-medium text-white">{campaign.stats_delivered}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-surface-400 text-xs font-bold uppercase tracking-wider mb-1">Read</span>
                                        <span className="text-xl font-display font-medium text-brand-400">{campaign.stats_read}</span>
                                    </div>
                                </div>

                                {campaign.status === 'draft' && (
                                    <button onClick={() => handleSend(campaign.id)} className="btn-primary p-2.5 shrink-0" title="Send Campaign">
                                        <Send className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Create Campaign Modal */}
            {showBuilder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="bg-[#0c0c0c] border border-surface-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                        <div className="p-6 border-b border-surface-800 flex justify-between items-center bg-surface-900/50">
                            <div>
                                <h2 className="text-2xl font-display font-bold text-white">Create Campaign</h2>
                                <p className="text-surface-400 text-sm mt-1">Compose your message and select audience</p>
                            </div>
                            <button onClick={() => setShowBuilder(false)} className="w-8 h-8 rounded-full bg-surface-800 flex items-center justify-center hover:bg-surface-700 text-surface-400 transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
                            {error && (
                                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium flex gap-2">
                                    <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-bold text-surface-400 uppercase tracking-wider mb-2">Campaign Name</label>
                                <input
                                    className="input bg-[#171717] border-surface-800 text-white placeholder-surface-600 focus:border-brand-500"
                                    placeholder="e.g. Diwali Mega Sale"
                                    value={name} onChange={e => setName(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-surface-400 uppercase tracking-wider mb-2">Target Audience</label>
                                <select
                                    className="input bg-[#171717] border-surface-800 text-white focus:border-brand-500 appearance-none"
                                    value={audience} onChange={e => setAudience(e.target.value)}
                                >
                                    <option value="all">All Contacts</option>
                                    <option value="active">Active in last 24h</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-surface-400 uppercase tracking-wider mb-2 flex justify-between">
                                    <span>Message Body</span>
                                    <span className="text-surface-500 font-normal normal-case">{messageTemplate.length} chars</span>
                                </label>
                                <textarea
                                    className="w-full bg-[#171717] border border-surface-800 rounded-xl p-4 text-white placeholder-surface-600 focus:outline-none focus:border-brand-500 resize-none h-48 custom-scrollbar"
                                    placeholder="Type your WhatsApp message here..."
                                    value={messageTemplate} onChange={e => setMessageTemplate(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="p-5 border-t border-surface-800 bg-surface-900/80 flex justify-end gap-3">
                            <button onClick={() => setShowBuilder(false)} className="px-5 py-2.5 rounded-xl font-bold text-surface-400 hover:text-white transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleCreate} disabled={saving} className="btn-primary flex items-center gap-2">
                                {saving ? <span className="spinner border-t-white/20 w-4 h-4" /> : <CheckCircle2 className="w-5 h-5" />}
                                Save Draft
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
