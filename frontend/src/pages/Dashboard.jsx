import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
    MessageSquare,
    Users,
    Activity,
    ArrowUpRight,
    ArrowDownRight,
    Zap,
    TrendingUp,
    Bot,
    Search,
    MessageCircle,
    Settings,
    UserCircle,
    BarChart3,
    Sparkles,
    Flame,
    Target
} from 'lucide-react'
import { getAnalytics } from '../lib/api'
import { useAuth } from '../hooks/useAuth'
import { useConversations } from '../hooks/useConversations'
import { formatDate } from '../lib/utils'

export default function Dashboard() {
    const { brand } = useAuth()
    const { conversations } = useConversations()
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [scrollY, setScrollY] = useState(0)

    useEffect(() => {
        getAnalytics()
            .then(setStats)
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    if (loading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-12 w-96 bg-surface-200 rounded-lg" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-surface-100 rounded-xl" />)}
                </div>
            </div>
        )
    }

    const recentConversations = conversations?.slice(0, 3) || []
    const topIntents = stats?.top_intents || []

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 relative overflow-hidden">
            {/* 3D Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-40 right-20 w-96 h-96 bg-primary-200/10 rounded-full blur-3xl" style={{
                    transform: `translateY(${scrollY * 0.3}px)`
                }} />
                <div className="absolute bottom-20 left-10 w-80 h-80 bg-brand-200/8 rounded-full blur-3xl" style={{
                    animation: 'blob 8s infinite 3s',
                    transform: `translateY(${scrollY * 0.2}px)`
                }} />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto p-6">
                <div className="space-y-8 pb-10">
                    {/* Header section */}
                    <div className="animate-fade-up">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-600 text-xs font-bold uppercase tracking-widest">
                                <Sparkles className="w-3.5 h-3.5" /> Performance
                            </div>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-2 leading-tight">
                            Welcome back, {brand?.name || 'Brand'} 👋
                        </h1>
                        <p className="text-gray-600 text-lg max-w-2xl">
                            Your AI chatbot is working around the clock. Here's what's happening right now.
                        </p>
                    </div>

                    {/* Key Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            {
                                label: 'Total Conversations',
                                value: stats?.total_conversations?.toLocaleString() || '0',
                                icon: MessageCircle,
                                trend: '+12%',
                                color: 'from-primary-50 to-primary-100',
                                textColor: 'text-primary-600',
                                delay: '0s'
                            },
                            {
                                label: 'Today\'s Chats',
                                value: stats?.today_conversations || '0',
                                icon: MessageSquare,
                                trend: '+8%',
                                color: 'from-brand-50 to-brand-100',
                                textColor: 'text-brand-600',
                                delay: '0.1s'
                            },
                            {
                                label: 'Avg. Response',
                                value: `${stats?.avg_response_time_seconds || '0'}s`,
                                icon: Zap,
                                trend: '↓ 2%',
                                color: 'from-emerald-50 to-emerald-100',
                                textColor: 'text-emerald-600',
                                delay: '0.2s'
                            },
                            {
                                label: 'Resolution Rate',
                                value: `${stats?.bot_resolution_rate || '0'}%`,
                                icon: TrendingUp,
                                trend: '+5%',
                                color: 'from-amber-50 to-amber-100',
                                textColor: 'text-amber-600',
                                delay: '0.3s'
                            },
                        ].map((stat, idx) => (
                            <div
                                key={idx}
                                className="card p-6 hover:shadow-lg transition-all duration-300 animate-fade-up border border-surface-200/50"
                                style={{ animationDelay: stat.delay }}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                                        <h3 className="text-3xl font-display font-bold text-gray-900">{stat.value}</h3>
                                    </div>
                                    <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} shadow-sm`}>
                                        <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {stat.trend.includes('↑') || stat.trend.includes('+') ? (
                                        <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600" />
                                    ) : (
                                        <ArrowDownRight className="w-3.5 h-3.5 text-emerald-600" />
                                    )}
                                    <span className="text-xs font-semibold text-emerald-600">{stat.trend}</span>
                                    <span className="text-xs text-gray-600">vs last week</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                        {/* Left Column (Hero + Recent) */}
                        <div className="lg:col-span-8 flex flex-col gap-6">

                            {/* Hero Card - Call to Action */}
                            <div className="relative w-full rounded-2xl overflow-hidden p-8 md:p-10 flex flex-col justify-between min-h-[280px] shadow-lg border border-surface-200 bg-gradient-hero animate-fade-up hover:shadow-xl transition-shadow duration-300" style={{ animationDelay: '0.4s' }}>
                                <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
                                    backgroundImage: 'radial-gradient(circle at 1px 1px, rgb(0,0,0) 1px, transparent 1px)',
                                    backgroundSize: '20px 20px'
                                }} />

                                <div className="relative z-10">
                                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-white/40 text-gray-900 text-xs font-semibold mb-6 hover:bg-white/80 transition-colors">
                                        <Flame className="w-4 h-4 text-brand-600" />
                                        AI-Powered Conversations
                                    </div>
                                    <h2 className="text-3xl md:text-4xl font-display font-bold text-gray-900 mb-4 leading-tight">
                                        Conversations that convert
                                    </h2>
                                    <p className="text-gray-700 text-lg max-w-md leading-relaxed">
                                        Your AI chatbot is handling <span className="font-bold text-brand-600">{stats?.today_conversations || 0}</span> conversations today. That's <span className="font-bold">{Math.round((stats?.today_conversations || 0) * 0.8)}</span> potential customers engaged.
                                    </p>
                                </div>

                                <div className="relative z-10 flex items-end justify-between flex-wrap gap-4 mt-6">
                                    <div className="flex gap-3">
                                        <Link to="/conversations" className="px-6 py-2.5 bg-gradient-brand text-white rounded-lg font-semibold hover:shadow-glow shadow-md transition-all text-sm group flex items-center gap-2">
                                            View All Conversations
                                            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                        </Link>
                                        <Link to="/analytics" className="px-6 py-2.5 bg-white/70 text-gray-900 rounded-lg font-semibold hover:bg-white transition-colors text-sm backdrop-blur-sm border border-white/40">
                                            View Analytics
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* Bottom Section (Recent Messages + Performance) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Recent Messages */}
                                <div
                                    className="card p-6 flex flex-col h-[360px] border border-surface-200/50 hover:shadow-lg transition-all duration-300 animate-fade-up"
                                    style={{ animationDelay: '0.5s' }}
                                >
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <h3 className="text-lg font-display font-bold text-gray-900">Recent Conversations</h3>
                                            <p className="text-sm text-gray-600 mt-0.5">Latest customer chats</p>
                                        </div>
                                        <Link to="/conversations" className="text-brand-600 text-sm font-semibold hover:text-brand-700 hover:underline transition-colors">View all</Link>
                                    </div>
                                    <div className="flex-1 overflow-y-auto space-y-1">
                                        {recentConversations.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                                <MessageSquare className="w-10 h-10 mb-3 opacity-20" />
                                                <p className="text-sm font-medium">No recent messages yet</p>
                                                <p className="text-xs text-gray-500 mt-1">Conversations will appear here</p>
                                            </div>
                                        ) : recentConversations.map((conv, idx) => (
                                            <Link
                                                key={conv.id}
                                                to="/conversations"
                                                state={{ convId: conv.id }}
                                                className="flex items-center justify-between hover:bg-surface-100 px-3 py-3 rounded-lg transition-colors cursor-pointer group border border-transparent hover:border-surface-200"
                                            >
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-200 to-brand-200 flex items-center justify-center text-xs font-bold text-gray-900 flex-shrink-0 shadow-sm">
                                                        {(conv.customer_name || conv.customer_phone || '?').slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-gray-900 text-sm font-semibold truncate group-hover:text-brand-600 transition-colors">
                                                            {conv.customer_name || conv.customer_phone}
                                                        </p>
                                                        <p className="text-gray-500 text-xs truncate">
                                                            {conv.last_message || 'Started a chat'}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-md flex-shrink-0 ml-2 ${conv.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-surface-100 text-surface-600'}`}>
                                                    {formatDate(conv.updated_at)}
                                                </span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>

                                {/* Performance Metrics */}
                                <div
                                    className="card p-6 flex flex-col h-[360px] border border-surface-200/50 hover:shadow-lg transition-all duration-300 animate-fade-up"
                                    style={{ animationDelay: '0.6s' }}
                                >
                                    <div className="mb-6">
                                        <h3 className="text-lg font-display font-bold text-gray-900">Performance Metrics</h3>
                                        <p className="text-sm text-gray-600 mt-0.5">Real-time indicators</p>
                                    </div>
                                    <div className="flex-1 flex flex-col justify-around gap-6">
                                        <div>
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <Zap className="w-4 h-4 text-brand-600" />
                                                    <span className="text-gray-700 font-semibold text-sm">Resolution Rate</span>
                                                </div>
                                                <span className="text-brand-600 font-bold text-sm">{stats?.bot_resolution_rate || 0}%</span>
                                            </div>
                                            <div className="w-full h-2.5 bg-surface-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-primary-500 to-brand-500 transition-all duration-1000 ease-out"
                                                    style={{ width: `${stats?.bot_resolution_rate || 0}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <Target className="w-4 h-4 text-emerald-600" />
                                                    <span className="text-gray-700 font-semibold text-sm">Response Time</span>
                                                </div>
                                                <span className="text-emerald-600 font-bold text-sm">{stats?.avg_response_time_seconds || 0}s</span>
                                            </div>
                                            <div className="w-full h-2.5 bg-surface-200 rounded-full overflow-hidden">
                                                <div className="h-full bg-emerald-500 transition-all duration-1000 ease-out" style={{ width: '92%' }} />
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <Users className="w-4 h-4 text-amber-600" />
                                                    <span className="text-gray-700 font-semibold text-sm">Satisfaction</span>
                                                </div>
                                                <span className="text-amber-600 font-bold text-sm">87%</span>
                                            </div>
                                            <div className="w-full h-2.5 bg-surface-200 rounded-full overflow-hidden">
                                                <div className="h-full bg-amber-500 transition-all duration-1000 ease-out" style={{ width: '87%' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Top Intents */}
                        <div
                            className="lg:col-span-4 flex flex-col gap-6 animate-fade-up"
                            style={{ animationDelay: '0.7s' }}
                        >
                            <div className="card p-6 flex flex-col h-full border border-surface-200/50 hover:shadow-lg transition-all duration-300">
                                <div className="mb-6">
                                    <h3 className="text-lg font-display font-bold text-gray-900">Top User Intents</h3>
                                    <p className="text-sm text-gray-600 mt-0.5">What users ask about most</p>
                                </div>

                                <div className="flex-1 space-y-1">
                                    {topIntents.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-full text-gray-500">
                                            <Target className="w-10 h-10 mb-3 opacity-20" />
                                            <p className="text-sm font-medium">Waiting for data...</p>
                                            <p className="text-xs text-gray-500 mt-1">Intents will appear as users chat</p>
                                        </div>
                                    ) : topIntents.map((item, i) => (
                                        <div key={i} className="p-4 hover:bg-surface-50 rounded-lg transition-colors border border-transparent hover:border-surface-200 group">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                                    <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-200 transition-colors">
                                                        <Zap className="w-4 h-4 text-primary-600" />
                                                    </div>
                                                    <p className="text-gray-900 font-semibold text-sm line-clamp-2 flex-1">{item.intent}</p>
                                                </div>
                                                <span className="text-brand-600 font-bold text-sm flex-shrink-0 ml-2">
                                                    {Math.round((item.count / topIntents.reduce((acc, x) => acc + x.count, 0)) * 100)}%
                                                </span>
                                            </div>
                                            <p className="text-gray-500 text-xs ml-11">{item.count} {item.count === 1 ? 'occurrence' : 'occurrences'}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Animation Styles */}
            <style dangerouslySetInnerHTML={{
                __html: `
                    @keyframes blob {
                        0%, 100% { transform: translate(0, 0) scale(1); }
                        33% { transform: translate(30px, -50px) scale(1.1); }
                        66% { transform: translate(-20px, 20px) scale(0.9); }
                    }

                    @keyframes fadeInUp {
                        from {
                            opacity: 0;
                            transform: translateY(20px);
                        }
                        to {
                            opacity: 1;
                            transform: translateY(0);
                        }
                    }

                    .animate-fade-up {
                        animation: fadeInUp 0.6s ease-out forwards;
                        opacity: 0;
                    }

                    .animate-blob {
                        animation: blob 8s infinite;
                    }
                `
            }} />
        </div>
    )
}

