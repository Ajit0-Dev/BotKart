import { useState, useEffect } from 'react'
import { getFaqs, addFaq, updateFaq, deleteFaq, updateBrand } from '../lib/api'
import { Pencil, Trash2, Plus, Check, X } from 'lucide-react'

/**
 * Bot configuration panel with language, greeting, and FAQ management.
 *
 * @param {object} props
 * @param {object} props.brand - Current brand data.
 * @param {function} props.onSave - Called with updated data after successful save.
 */
export default function BotConfig({ brand, onSave }) {
    const [botName, setBotName] = useState(brand?.bot_name || '')
    const [language, setLanguage] = useState(brand?.bot_language || 'hinglish')
    const [greeting, setGreeting] = useState(brand?.bot_greeting || '')
    const [saving, setSaving] = useState(false)
    const [saveMsg, setSaveMsg] = useState('')

    const [faqs, setFaqs] = useState([])
    const [faqLoading, setFaqLoading] = useState(true)
    const [editingFaq, setEditingFaq] = useState(null)
    const [newQ, setNewQ] = useState('')
    const [newA, setNewA] = useState('')
    const [addingFaq, setAddingFaq] = useState(false)

    useEffect(() => {
        setBotName(brand?.bot_name || '')
        setLanguage(brand?.bot_language || 'hinglish')
        setGreeting(brand?.bot_greeting || '')
        setTone(brand?.bot_voice_tone ?? 0.5)
        setThreshold(brand?.sentiment_threshold ?? 0.3)
        loadFaqs()
    }, [brand])

    const loadFaqs = async () => {
        setFaqLoading(true)
        try {
            const data = await getFaqs()
            setFaqs(data)
        } catch (e) {
            console.error(e)
        } finally {
            setFaqLoading(false)
        }
    }

    const handleSaveBotConfig = async () => {
        setSaving(true)
        setSaveMsg('')
        try {
            const updated = await updateBrand({ 
                bot_name: botName, 
                bot_language: language, 
                bot_greeting: greeting,
                bot_voice_tone: tone,
                sentiment_threshold: threshold
            })
            onSave?.(updated)
            setSaveMsg('✓ Saved successfully!')
        } catch (e) {
            setSaveMsg('✗ Failed to save.')
        } finally {
            setSaving(false)
            setTimeout(() => setSaveMsg(''), 3000)
        }
    }

    const handleAddFaq = async () => {
        if (!newQ.trim() || !newA.trim()) return
        try {
            const faq = await addFaq(newQ.trim(), newA.trim())
            setFaqs(prev => [...prev, faq])
            setNewQ('')
            setNewA('')
            setAddingFaq(false)
        } catch (e) {
            alert('Failed to add FAQ.')
        }
    }

    const handleUpdateFaq = async (faq) => {
        try {
            const updated = await updateFaq(faq.id, faq.question, faq.answer)
            setFaqs(prev => prev.map(f => f.id === faq.id ? updated : f))
            setEditingFaq(null)
        } catch (e) {
            alert('Failed to update FAQ.')
        }
    }

    const handleDeleteFaq = async (id) => {
        if (!confirm('Delete this FAQ?')) return
        try {
            await deleteFaq(id)
            setFaqs(prev => prev.filter(f => f.id !== id))
        } catch (e) {
            alert('Failed to delete FAQ.')
        }
    }

    return (
        <div className="space-y-6">
            {/* Bot settings */}
            <div className="card bg-surface-900 border-surface-800 p-8 space-y-8 shadow-xl">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-display font-medium text-white">AI Personalization</h3>
                    <div className="px-3 py-1 bg-brand-500/10 text-brand-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-brand-500/20 shadow-glow-sm">Advanced</div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div>
                            <label className="label !text-surface-400">Bot Name</label>
                            <input className="input !bg-[#0a0a0a] !border-surface-800 !text-white" value={botName} onChange={e => setBotName(e.target.value)} placeholder="Support Bot" />
                        </div>
                        <div>
                            <label className="label !text-surface-400">Primary Language</label>
                            <select className="input !bg-[#0a0a0a] !border-surface-800 !text-white" value={language} onChange={e => setLanguage(e.target.value)}>
                                <option value="english">English (Global)</option>
                                <option value="hindi">Hindi (Domestic)</option>
                                <option value="hinglish">Hinglish (Conversational)</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="label !text-surface-400 !mb-0">Voice Tone Tuning</label>
                                <span className="text-[10px] font-black text-brand-500 uppercase tracking-widest">
                                    {tone < 0.4 ? 'Professional' : tone > 0.7 ? 'Enthusiastic' : 'Balanced'}
                                </span>
                            </div>
                            <input 
                                type="range" 
                                min="0" max="1" step="0.1" 
                                value={tone} 
                                onChange={e => setTone(parseFloat(e.target.value))}
                                className="w-full h-2 bg-surface-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
                            />
                            <div className="flex justify-between text-[10px] text-surface-600 mt-2 font-black uppercase tracking-widest">
                                <span>Strict</span>
                                <span>Hype</span>
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="label !text-surface-400 !mb-0">Handoff Sensitivity</label>
                                <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">
                                    {threshold < 0.2 ? 'Patient' : threshold > 0.6 ? 'Aggressive' : 'Normal'}
                                </span>
                            </div>
                            <input 
                                type="range" 
                                min="0" max="0.8" step="0.05" 
                                value={threshold} 
                                onChange={e => setThreshold(parseFloat(e.target.value))}
                                className="w-full h-2 bg-surface-800 rounded-lg appearance-none cursor-pointer accent-red-500"
                            />
                            <div className="flex justify-between text-[10px] text-surface-600 mt-2 font-black uppercase tracking-widest">
                                <span>Low</span>
                                <span>High</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div>
                    <label className="label !text-surface-400">Default Greeting</label>
                    <textarea
                        className="input min-h-[100px] resize-y !bg-[#0a0a0a] !border-surface-800 !text-white leading-relaxed"
                        value={greeting}
                        onChange={e => setGreeting(e.target.value)}
                        placeholder="Namaste! How can we assist you with your order today?"
                    />
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={handleSaveBotConfig} disabled={saving} className="btn-primary shadow-glow-sm">
                        {saving ? <span className="spinner w-4 h-4 border-t-white/30" /> : null}
                        Save Bot Config
                    </button>
                    {saveMsg && (
                        <span className={`text-sm font-medium ${saveMsg.startsWith('✓') ? 'text-emerald-500' : 'text-red-500'}`}>
                            {saveMsg}
                        </span>
                    )}
                </div>
            </div>

            {/* FAQs */}
            <div className="card bg-surface-900 border-surface-800 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-medium text-white">FAQs ({faqs.length})</h3>
                    <button onClick={() => setAddingFaq(true)} className="btn-secondary !bg-surface-800 hover:!bg-surface-700 !text-white !border-surface-700 text-xs shadow-sm">
                        <Plus className="w-3.5 h-3.5" /> Add FAQ
                    </button>
                </div>

                {faqLoading ? (
                    <div className="space-y-2">
                        {[1, 2, 3].map(i => <div key={i} className="bg-surface-800 animate-pulse h-12 rounded-lg" />)}
                    </div>
                ) : (
                    <div className="space-y-2">
                        {faqs.map(faq => (
                            <div key={faq.id} className="border border-surface-800 bg-[#0a0a0a] rounded-lg p-3">
                                {editingFaq?.id === faq.id ? (
                                    <div className="space-y-2">
                                        <input
                                            className="input text-sm !bg-surface-900 !border-surface-700 !text-white"
                                            value={editingFaq.question}
                                            onChange={e => setEditingFaq(prev => ({ ...prev, question: e.target.value }))}
                                        />
                                        <textarea
                                            className="input text-sm min-h-[60px] !bg-surface-900 !border-surface-700 !text-white"
                                            value={editingFaq.answer}
                                            onChange={e => setEditingFaq(prev => ({ ...prev, answer: e.target.value }))}
                                        />
                                        <div className="flex gap-2">
                                            <button onClick={() => handleUpdateFaq(editingFaq)} className="btn-primary text-xs py-1 shadow-glow-sm">
                                                <Check className="w-3.5 h-3.5" /> Save
                                            </button>
                                            <button onClick={() => setEditingFaq(null)} className="btn-secondary !bg-surface-800 hover:!bg-surface-700 !text-white !border-surface-700 text-xs py-1 shadow-sm">
                                                <X className="w-3.5 h-3.5" /> Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-white truncate">{faq.question}</p>
                                            <p className="text-xs text-surface-400 mt-0.5 line-clamp-2">{faq.answer}</p>
                                        </div>
                                        <div className="flex gap-1 flex-shrink-0">
                                            <button onClick={() => setEditingFaq(faq)} className="p-1.5 hover:bg-surface-800 rounded text-surface-400 hover:text-white transition-colors">
                                                <Pencil className="w-3.5 h-3.5" />
                                            </button>
                                            <button onClick={() => handleDeleteFaq(faq.id)} className="p-1.5 hover:bg-red-500/10 rounded text-red-500 transition-colors">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Add FAQ form */}
                {addingFaq && (
                    <div className="mt-4 border border-surface-800 rounded-lg p-3 bg-[#0a0a0a] space-y-2 shadow-inner">
                        <input
                            className="input text-sm !bg-surface-900 !border-surface-700 !text-white"
                            placeholder="Question..."
                            value={newQ}
                            onChange={e => setNewQ(e.target.value)}
                        />
                        <textarea
                            className="input text-sm min-h-[60px] !bg-surface-900 !border-surface-700 !text-white"
                            placeholder="Answer..."
                            value={newA}
                            onChange={e => setNewA(e.target.value)}
                        />
                        <div className="flex gap-2 pt-1">
                            <button onClick={handleAddFaq} className="btn-primary text-xs py-1 shadow-glow-sm">
                                <Plus className="w-3.5 h-3.5" /> Add
                            </button>
                            <button onClick={() => { setAddingFaq(false); setNewQ(''); setNewA('') }} className="btn-secondary !bg-surface-800 hover:!bg-surface-700 !text-white !border-surface-700 text-xs py-1 shadow-sm">
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
