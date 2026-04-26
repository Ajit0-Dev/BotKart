import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { saveWhatsApp, saveShopify, syncCatalogue } from '../lib/api'
import BotConfig from '../components/BotConfig'
import WebChatWidget from '../components/WebChatWidget'
import { copyToClipboard, cn } from '../lib/utils'
import { Copy, RefreshCw, CheckCircle, Smartphone, ShoppingBag, Bot, MessageSquare, ExternalLink } from 'lucide-react'

const TABS = [
    { id: 'WhatsApp', icon: Smartphone },
    { id: 'Shopify', icon: ShoppingBag },
    { id: 'Bot Config', icon: Bot },
    { id: 'Web Widget', icon: MessageSquare },
]
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Settings() {
    const { brand, refreshBrand } = useAuth()
    const [activeTab, setActiveTab] = useState('WhatsApp')
    const [toast, setToast] = useState('')

    // WhatsApp form
    const [waPhoneId, setWaPhoneId] = useState('')
    const [waToken, setWaToken] = useState('')
    const [waSaving, setWaSaving] = useState(false)

    // Shopify form
    const [shopDomain, setShopDomain] = useState(brand?.shopify_domain || '')
    const [shopToken, setShopToken] = useState('')
    const [shopSaving, setShopSaving] = useState(false)
    const [syncing, setSyncing] = useState(false)
    const [syncResult, setSyncResult] = useState(null)

    // Widget
    const [accentColor, setAccentColor] = useState('#6e5fff')
    const [copied, setCopied] = useState(false)

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3000) }

    const handleSaveWA = async () => {
        if (!waPhoneId || !waToken) { showToast('Please fill in both fields.'); return }
        setWaSaving(true)
        try {
            await saveWhatsApp({ whatsapp_phone_id: waPhoneId, whatsapp_token: waToken })
            await refreshBrand()
            showToast('✓ WhatsApp credentials saved!')
        } catch (e) {
            showToast('✗ Failed to save WhatsApp credentials.')
        } finally {
            setWaSaving(false)
        }
    }

    const handleSaveShopify = async () => {
        if (!shopDomain || !shopToken) { showToast('Please fill in both fields.'); return }
        setShopSaving(true)
        try {
            await saveShopify({ shopify_domain: shopDomain, shopify_access_token: shopToken })
            await refreshBrand()
            showToast('✓ Shopify credentials saved!')
        } catch (e) {
            showToast('✗ Failed to save Shopify credentials.')
        } finally {
            setShopSaving(false)
        }
    }

    const handleSync = async () => {
        setSyncing(true)
        setSyncResult(null)
        try {
            const result = await syncCatalogue()
            setSyncResult(result)
            await refreshBrand()
            showToast(`✓ Synced ${result.products_indexed} products!`)
        } catch (e) {
            showToast('✗ Sync failed. Check Shopify credentials.')
        } finally {
            setSyncing(false)
        }
    }

    const handleCopyEmbed = async () => {
        const code = `<script src="https://cdn.botkart.in/widget.js" data-brand-id="${brand?.id}"></script>`
        await copyToClipboard(code)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const webhookUrl = `${BASE_URL}/api/v1/webhook`

    return (
        <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-display font-extrabold text-surface-950 tracking-tight">Workspace Settings</h2>
                <p className="text-surface-500 mt-1 font-medium">Manage integrations, bot behavior, and widget appearance.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8">
                {/* Vertical Tab Bar */}
                <div className="w-full md:w-64 flex flex-col gap-2 shrink-0">
                    {TABS.map(({ id, icon: Icon }) => {
                        const isActive = activeTab === id
                        return (
                            <button
                                key={id}
                                onClick={() => setActiveTab(id)}
                                className={cn(
                                    "flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200",
                                    isActive
                                        ? "bg-brand-500/10 text-brand-500 shadow-sm border border-brand-500/20 shadow-glow-sm"
                                        : "text-surface-500 hover:bg-surface-800 hover:text-white border border-transparent"
                                )}
                            >
                                <Icon className={cn("w-5 h-5", isActive ? "text-brand-500" : "text-surface-400")} />
                                {id}
                            </button>
                        )
                    })}
                </div>

                {/* Content Area */}
                <div className="flex-1 min-w-0">
                    {/* Toast */}
                    {toast && (
                        <div className={cn(
                            "mb-6 text-sm px-4 py-3 rounded-xl border flex items-center gap-2 font-medium shadow-sm animate-fade-in",
                            toast.startsWith('✓') ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                        )}>
                            {toast}
                        </div>
                    )}

                    {/* ─────────── WhatsApp ─────────── */}
                    {activeTab === 'WhatsApp' && (
                        <div className="card p-8 space-y-6 bg-surface-900 border-surface-800">
                            <div>
                                <h3 className="text-xl font-display font-medium text-white flex items-center gap-2">
                                    <Smartphone className="w-6 h-6 text-brand-500" />
                                    WhatsApp Cloud API
                                </h3>
                                <p className="text-sm text-surface-400 mt-1">
                                    Connect your Meta developer account to enable WhatsApp messaging.{' '}
                                    <a href="https://developers.facebook.com" target="_blank" rel="noopener" className="text-brand-500 hover:text-brand-400 font-medium inline-flex items-center gap-1 transition-colors">
                                        Open Dashboard <ExternalLink className="w-3 h-3" />
                                    </a>
                                </p>
                            </div>

                            <div className="space-y-5 pt-4">
                                <div>
                                    <label className="label !text-surface-400">Phone Number ID</label>
                                    <input className="input !bg-[#0a0a0a] !border-surface-800 !text-white" placeholder="1234567890123" value={waPhoneId} onChange={e => setWaPhoneId(e.target.value)} />
                                </div>
                                <div>
                                    <label className="label !text-surface-400">System User Access Token</label>
                                    <input className="input font-mono text-sm !bg-[#0a0a0a] !border-surface-800 !text-white" type="password" placeholder="EAAxxxxx..." value={waToken} onChange={e => setWaToken(e.target.value)} />
                                </div>

                                <div className="p-5 bg-[#0a0a0a] rounded-xl border border-surface-800 space-y-4 shadow-inner">
                                    <h4 className="font-medium text-white text-sm">Webhook Configuration</h4>
                                    <div>
                                        <label className="label !text-xs !text-surface-500 uppercase tracking-widest">Verify Token</label>
                                        <input className="input font-mono text-sm !bg-surface-900 !border-surface-700 !text-white" readOnly value="botkart_webhook_verify_2024" />
                                    </div>
                                    <div>
                                        <label className="label !text-xs !text-surface-500 uppercase tracking-widest">Callback URL</label>
                                        <div className="flex gap-2">
                                            <input className="input flex-1 font-mono text-xs !bg-surface-900 !border-surface-700 !text-white" readOnly value={webhookUrl} />
                                            <button onClick={() => copyToClipboard(webhookUrl).then(() => showToast('✓ Copied to clipboard!'))} className="btn-secondary !bg-surface-800 hover:!bg-surface-700 !text-white !border-surface-700 px-3 shrink-0">
                                                <Copy className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2">
                                    <button onClick={handleSaveWA} disabled={waSaving} className="btn-primary w-full sm:w-auto shadow-glow-sm">
                                        {waSaving && <span className="spinner w-4 h-4 border-t-white/30" />} Save Connection
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ─────────── Shopify ─────────── */}
                    {activeTab === 'Shopify' && (
                        <div className="card p-8 space-y-6 bg-surface-900 border-surface-800">
                            <div>
                                <h3 className="text-xl font-display font-medium text-white flex items-center gap-2">
                                    <ShoppingBag className="w-6 h-6 text-brand-500" />
                                    Shopify Integration
                                </h3>
                                <p className="text-sm text-surface-400 mt-1">Connect your store to let the AI answer product questions and process orders.</p>
                            </div>

                            <div className="space-y-5 pt-4">
                                <div>
                                    <label className="label !text-surface-400">Store Domain</label>
                                    <input className="input !bg-[#0a0a0a] !border-surface-800 !text-white" placeholder="mystore.myshopify.com" value={shopDomain} onChange={e => setShopDomain(e.target.value)} />
                                </div>
                                <div>
                                    <label className="label !text-surface-400">Custom App Admin API Token</label>
                                    <input className="input font-mono text-sm !bg-[#0a0a0a] !border-surface-800 !text-white" type="password" placeholder="shpat_xxxxx..." value={shopToken} onChange={e => setShopToken(e.target.value)} />
                                </div>

                                <div className="flex gap-3 flex-col sm:flex-row pt-4">
                                    <button onClick={handleSaveShopify} disabled={shopSaving} className="btn-primary flex-1 sm:flex-none shadow-glow-sm">
                                        {shopSaving && <span className="spinner w-4 h-4 border-t-white/30" />} Save Credentials
                                    </button>
                                    <button onClick={handleSync} disabled={syncing || !brand?.shopify_domain} className="btn-secondary !bg-surface-800 !border-surface-700 !text-white hover:!bg-surface-700 flex-1 sm:flex-none">
                                        {syncing ? <span className="spinner w-4 h-4 border-surface-500 border-t-brand-500" /> : <RefreshCw className="w-4 h-4 text-brand-500" />}
                                        {syncing ? 'Syncing Catalog...' : 'Trigger Manual Sync'}
                                    </button>
                                </div>

                                {brand?.catalogue_synced_at && (
                                    <div className="p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20 flex items-start gap-3">
                                        <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-sm font-bold text-emerald-500">Catalogue is in sync</p>
                                            <p className="text-xs text-emerald-500/70 font-medium mt-0.5">
                                                Last updated: {new Date(brand.catalogue_synced_at).toLocaleString('en-IN')}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {syncResult && (
                                    <div className="text-sm font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-4 py-3">
                                        ✓ AI Vector DB was updated with {syncResult.products_indexed} products and {syncResult.faqs_indexed} FAQs.
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* ─────────── Bot Config ─────────── */}
                    {activeTab === 'Bot Config' && (
                        <div className="space-y-6">
                            <BotConfig brand={brand} onSave={() => refreshBrand()} />
                        </div>
                    )}

                    {/* ─────────── Web Widget ─────────── */}
                    {activeTab === 'Web Widget' && (
                        <div className="space-y-6">
                            <div className="card p-8 space-y-6 bg-surface-900 border-surface-800">
                                <div>
                                    <h3 className="text-xl font-display font-medium text-white flex items-center gap-2">
                                        <MessageSquare className="w-6 h-6 text-brand-500" />
                                        Web Chat Widget
                                    </h3>
                                    <p className="text-sm text-surface-400 mt-1">Install the bot on your website to chat with visitors.</p>
                                </div>

                                <div className="space-y-5 pt-4">
                                    <div>
                                        <label className="label !text-surface-400">Installation Code</label>
                                        <p className="text-xs text-surface-500 mb-2">Paste this right before the closing <code>&lt;/body&gt;</code> tag of your website.</p>
                                        <div className="relative group">
                                            <pre className="input font-mono text-sm bg-surface-950 text-surface-300 p-4 rounded-xl whitespace-pre-wrap break-all border-surface-800 shadow-inner">
                                                {`<script src="https://cdn.botkart.in/widget.js" data-brand-id="${brand?.id}"></script>`}
                                            </pre>
                                            <button
                                                onClick={handleCopyEmbed}
                                                className="absolute top-3 right-3 p-2 bg-surface-800 text-surface-300 rounded-lg hover:bg-surface-700 hover:text-white transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 border border-surface-700 shadow-xl"
                                            >
                                                {copied ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="label !text-surface-400">Widget Styling</label>
                                        <div className="flex items-center gap-4 bg-[#0a0a0a] p-4 rounded-xl border border-surface-800 shadow-inner">
                                            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-surface-700 shrink-0 shadow-sm cursor-pointer shadow-glow-sm">
                                                <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-white">Brand Color</p>
                                                <p className="text-xs font-mono text-surface-500 uppercase">{accentColor}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="card p-8 bg-surface-900 border-surface-800">
                                <h3 className="text-base font-medium text-white mb-4">Live Preview</h3>
                                <div className="relative bg-[#0a0a0a] rounded-2xl border border-surface-800 overflow-hidden shadow-inner" style={{ minHeight: 450 }}>
                                    {/* Mock website background */}
                                    <div className="absolute inset-0 p-8 pointer-events-none opacity-40">
                                        <div className="w-1/3 h-8 bg-surface-800/50 rounded-lg mb-8" />
                                        <div className="w-2/3 h-4 bg-surface-800/50 rounded mb-4" />
                                        <div className="w-1/2 h-4 bg-surface-800/50 rounded mb-4" />
                                        <div className="w-3/4 h-4 bg-surface-800/50 rounded mb-12" />
                                        <div className="grid grid-cols-3 gap-6">
                                            <div className="h-40 bg-surface-800/50 rounded-xl" />
                                            <div className="h-40 bg-surface-800/50 rounded-xl" />
                                            <div className="h-40 bg-surface-800/50 rounded-xl" />
                                        </div>
                                    </div>

                                    {brand?.id && (
                                        <WebChatWidget
                                            brandId={brand.id}
                                            botName={brand.bot_name || 'Support Team'}
                                            accentColor={accentColor}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
