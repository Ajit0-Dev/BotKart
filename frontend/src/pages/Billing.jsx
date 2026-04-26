import { useEffect, useState } from 'react'
import { Zap, Check, AlertCircle, ExternalLink, Activity } from 'lucide-react'
import { getBillingStatus, createSubscription, cancelBillingSubscription } from '../lib/api'
import { cn } from '../lib/utils'

const PLAN_FEATURES = {
    free: [
        '500 AI conversations/month',
        '1 WhatsApp number',
        '1 agent seat',
        'Web chat widget',
        'Basic analytics',
    ],
    starter: [
        '3,000 AI conversations/month',
        '1 WhatsApp number',
        '3 agent seats',
        'Broadcast campaigns',
        'Abandoned cart recovery',
        'Priority email support',
    ],
    growth: [
        'Unlimited AI conversations',
        '2 WhatsApp numbers',
        '10 agent seats',
        'Visual flow builder',
        'Revenue attribution',
        'Live onboarding session',
    ],
}

const PLAN_PRICES = { free: 0, starter: 1999, growth: 4999 }

export default function Billing() {
    const [status, setStatus] = useState(null)
    const [loading, setLoading] = useState(true)
    const [upgrading, setUpgrading] = useState('')
    const [cancelling, setCancelling] = useState(false)
    const [toast, setToast] = useState('')
    const [showCancelConfirm, setShowCancelConfirm] = useState(false)

    const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 4000) }

    useEffect(() => {
        getBillingStatus()
            .then(setStatus)
            .catch(() => showToast('Failed to load billing info.'))
            .finally(() => setLoading(false))
    }, [])

    const handleUpgrade = async (plan) => {
        setUpgrading(plan)
        try {
            const result = await createSubscription(plan)
            window.open(result.payment_url, '_blank')
            showToast('✓ Payment page opened! Complete payment to activate plan.')
        } catch (e) {
            showToast(`✗ ${e.response?.data?.detail || 'Could not initiate upgrade.'}`)
        } finally {
            setUpgrading('')
        }
    }

    const handleCancel = async () => {
        setCancelling(true)
        try {
            await cancelBillingSubscription()
            showToast('✓ Subscription will cancel at end of billing cycle.')
            setShowCancelConfirm(false)
            const updated = await getBillingStatus()
            setStatus(updated)
        } catch (e) {
            showToast('✗ Could not cancel subscription.')
        } finally {
            setCancelling(false)
        }
    }

    const currentPlan = status?.plan || 'free'
    const quota = status?.quota

    return (
        <div className="p-4 sm:p-8 max-w-5xl mx-auto space-y-10 animate-fade-in pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-display font-medium text-white tracking-tight">Billing & Plans</h2>
                    <p className="text-surface-400 mt-1 font-medium">Manage your subscription, limits, and payment methods.</p>
                </div>
                {quota && (
                    <div className="flex items-center gap-3 px-4 py-2 bg-gradient-brand/10 rounded-xl border border-brand-500/20 pointer-events-none">
                        <div className="w-2 h-2 rounded-full bg-brand-500 shadow-glow-sm" />
                        <span className="text-sm font-bold text-surface-400 capitalize">
                            Current Plan: <span className="text-white">{quota.plan_name}</span>
                        </span>
                    </div>
                )}
            </div>

            {/* Toast */}
            {toast && (
                <div className={cn(
                    "px-5 py-3.5 rounded-xl border flex items-center gap-3 font-semibold shadow-sm animate-fade-in",
                    toast.startsWith('✓') ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
                )}>
                    {toast.startsWith('✓') ? <Check className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
                    {toast}
                </div>
            )}

            {/* Current Usage Card */}
            {!loading && quota && (
                <div className="card p-8 bg-surface-900 border-surface-800">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2.5 bg-brand-500/10 rounded-xl border border-brand-500/20 text-brand-500">
                            <Activity className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Monthly Usage</h3>
                            <p className="text-sm text-surface-500 font-medium">Resets automatically every billing cycle</p>
                        </div>
                    </div>

                    <div className="space-y-4 max-w-2xl">
                        <div className="flex justify-between items-end">
                            <div>
                                <span className="text-3xl font-display font-bold text-white">{quota.used.toLocaleString()}</span>
                                <span className="text-surface-500 font-medium ml-1">
                                    {quota.limit ? `/ ${quota.limit.toLocaleString()} AI messages` : 'AI messages'}
                                </span>
                            </div>
                            {quota.limit && (
                                <span className="text-sm font-medium text-surface-400">
                                    {quota.remaining?.toLocaleString()} left
                                </span>
                            )}
                        </div>

                        {quota.limit && (
                            <div className="relative pt-1">
                                <div className="w-full bg-[#0a0a0a] rounded-full h-3 overflow-hidden border border-surface-800">
                                    <div
                                        className={cn(
                                            "h-full rounded-full transition-all duration-1000",
                                            quota.percentage > 90 ? 'bg-red-500' : quota.percentage > 75 ? 'bg-amber-500' : 'bg-brand-500 bg-gradient-brand shadow-glow-sm'
                                        )}
                                        style={{ width: `${Math.min(quota.percentage, 100)}%` }}
                                    />
                                </div>
                                {quota.percentage > 90 && (
                                    <p className="text-xs font-bold text-red-400 mt-2 flex items-center gap-1.5">
                                        <AlertCircle className="w-3.5 h-3.5" /> Almost out of quota. Upgrade soon to avoid disruption.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Pricing Tiers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                {['free', 'starter', 'growth'].map((plan, idx) => {
                    const isCurrent = currentPlan === plan
                    const isPopular = plan === 'starter'

                    return (
                        <div
                            key={plan}
                            className={cn(
                                "relative card flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover border-surface-800 bg-surface-900",
                                isCurrent && "border-2 border-surface-600 ring-2 ring-surface-800/50",
                                isPopular && "border-2 border-brand-500 shadow-glow-sm pointer-events-auto"
                            )}
                            style={{ animationDelay: `${idx * 100}ms` }}
                        >
                            {/* Banners */}
                            {isPopular && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-white text-[11px] font-black tracking-widest uppercase px-4 py-1 rounded-full shadow-glow-sm z-10">
                                    Most Popular
                                </div>
                            )}
                            {isCurrent && (
                                <div className="absolute -top-3 right-6 bg-emerald-500 text-white text-[11px] font-black tracking-widest uppercase px-4 py-1 rounded-full shadow-sm z-10">
                                    Active Plan
                                </div>
                            )}

                            {/* Plan Header */}
                            <div className={cn(
                                "p-8 border-b rounded-t-[14px]",
                                isPopular ? 'bg-gradient-brand text-white border-transparent' : 'bg-surface-900 border-surface-800'
                            )}>
                                <h4 className={cn("font-bold text-xl capitalize", isPopular ? 'text-white' : 'text-white')}>{plan}</h4>
                                <div className="mt-4 flex items-baseline">
                                    <span className={cn("text-4xl font-display font-medium tracking-tight", isPopular ? 'text-white' : 'text-white')}>
                                        {PLAN_PRICES[plan] === 0 ? 'Free' : `₹${PLAN_PRICES[plan].toLocaleString()}`}
                                    </span>
                                    {PLAN_PRICES[plan] > 0 && <span className={cn("ml-1 font-bold", isPopular ? 'text-white/80' : 'text-surface-500')}>/mo</span>}
                                </div>
                                <p className={cn("text-sm font-medium mt-3 leading-snug", isPopular ? 'text-white/80' : 'text-surface-400')}>
                                    {plan === 'free' ? 'Perfect for trying out BotKart.' : plan === 'starter' ? 'Everything you need to grow sales.' : 'For scale-up D2C brands.'}
                                </p>
                            </div>

                            {/* Features List */}
                            <div className="p-8 flex-1 bg-surface-900 rounded-b-[14px] flex flex-col">
                                <ul className="space-y-4 flex-1 mb-8">
                                    {PLAN_FEATURES[plan].map(f => (
                                        <li key={f} className="flex items-start gap-3 text-[15px] font-medium text-surface-300">
                                            <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                            </div>
                                            {f}
                                        </li>
                                    ))}
                                </ul>

                                {/* CTA Button */}
                                {!isCurrent && plan !== 'free' && (
                                    <button
                                        onClick={() => handleUpgrade(plan)}
                                        disabled={!!upgrading}
                                        className={cn(
                                            "w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all",
                                            isPopular ? 'bg-[#ff4405] text-white shadow-glow-sm hover:bg-[#eb3000] hover:shadow-glow hover:-translate-y-0.5 disabled:opacity-50' : 'bg-[#0a0a0a] text-white hover:bg-black hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 border border-surface-800'
                                        )}
                                    >
                                        {upgrading === plan ? <span className="spinner w-5 h-5" /> : null}
                                        {upgrading === plan ? 'Opening...' : 'Upgrade Now'}
                                    </button>
                                )}
                                {isCurrent && plan !== 'free' && (
                                    <button
                                        onClick={() => setShowCancelConfirm(true)}
                                        className="w-full py-3 rounded-xl font-bold text-surface-500 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                                    >
                                        Cancel Subscription
                                    </button>
                                )}
                                {isCurrent && plan === 'free' && (
                                    <div className="w-full py-3.5 rounded-xl font-bold text-center bg-[#0a0a0a] text-surface-500 border border-surface-800">
                                        Current Plan
                                    </div>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Cancel confirm modal */}
            {
                showCancelConfirm && (
                    <div className="fixed inset-0 bg-[#0a0a0a]/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fade-in">
                        <div className="bg-surface-900 border border-surface-800 rounded-3xl shadow-glow lg max-w-md w-full overflow-hidden animate-scale-in">
                            <div className="p-8 text-center">
                                <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5 rotate-12">
                                    <AlertCircle className="w-8 h-8 text-red-500" />
                                </div>
                                <h3 className="text-2xl font-display font-medium text-white mb-3">Cancel Subscription?</h3>
                                <p className="text-surface-400 font-medium">
                                    Your current advanced features will remain active until the end of the billing cycle. Then you'll be downgraded to Free.
                                </p>
                            </div>
                            <div className="p-4 bg-[0a0a0a] border-t border-surface-800 flex gap-3">
                                <button onClick={() => setShowCancelConfirm(false)} className="btn-secondary flex-1 !py-3">Never mind</button>
                                <button
                                    onClick={handleCancel}
                                    disabled={cancelling}
                                    className="flex-1 btn-danger !py-3"
                                >
                                    {cancelling && <span className="spinner w-5 h-5" />}
                                    Yes, Cancel Plan
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    )
}
