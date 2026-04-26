import { useEffect, useState } from 'react'
import { BarChart3, MessageSquare, Users, TrendingUp, Calendar, Filter } from 'lucide-react'
import { getAnalytics } from '../lib/api'

export default function Analytics() {
    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [period, setPeriod] = useState('7d')

    useEffect(() => {
        setLoading(true)
        getAnalytics()
            .then(setStats)
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [])

    if (loading) {
        return (
            <div className="space-y-6 animate-fade-in">
                <div className="h-12 w-48 bg-surface-200 rounded-lg animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-32 bg-surface-100 rounded-2xl animate-pulse" />
                    ))}
                </div>
            </div>
        )
    }

    const metrics = [
        {
            label: 'Total Conversations',
            value: stats?.total_conversations?.toLocaleString() || '0',
            icon: MessageSquare,
            trend: '+12%',
            color: 'from-blue-500 to-cyan-500',
        },
        {
            label: 'Active Users',
            value: stats?.active_users?.toLocaleString() || '0',
            icon: Users,
            trend: '+8%',
            color: 'from-purple-500 to-pink-500',
        },
        {
            label: 'Avg Response Time',
            value: stats?.avg_response_time || '0s',
            icon: TrendingUp,
            trend: '-5%',
            color: 'from-orange-500 to-red-500',
        },
        {
            label: 'Satisfaction',
            value: stats?.satisfaction_score || '0%',
            icon: BarChart3,
            trend: '+3%',
            color: 'from-green-500 to-emerald-500',
        },
    ]

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="section-header">
                <h2 className="section-title">Analytics</h2>
                <p className="section-subtitle">Real-time insights into your bot performance</p>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-3">
                <Filter className="w-5 h-5 text-surface-600" />
                <div className="flex gap-2">
                    {['24h', '7d', '30d', '90d'].map(p => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${
                                period === p
                                    ? 'bg-gradient-brand text-white shadow-lg'
                                    : 'bg-white text-gray-600 border border-surface-200 hover:border-surface-300'
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.map((metric, idx) => {
                    const Icon = metric.icon
                    return (
                        <div
                            key={idx}
                            className="stat-card-gradient bg-gradient-to-br p-6 text-white transform hover:scale-105 transition-all duration-300"
                            style={{
                                backgroundImage: `linear-gradient(135deg, var(--tw-gradient-stops))`,
                                '--tw-gradient-from': metric.color.split(' ')[1],
                                '--tw-gradient-to': metric.color.split(' ')[3],
                                animation: `fadeUp 0.4s ease-out ${idx * 50}ms both`
                            }}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <p className="text-white/80 text-sm font-medium">{metric.label}</p>
                                    <p className="text-3xl font-bold mt-1">{metric.value}</p>
                                </div>
                                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur">
                                    <Icon className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-white/90 text-sm">
                                <TrendingUp className="w-4 h-4" />
                                <span>{metric.trend} vs last period</span>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Conversations Trend */}
                <div className="card p-8 animate-fade-up" style={{ animationDelay: '200ms' }}>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Conversations Trend</h3>
                            <p className="text-sm text-surface-600 mt-1">Last 7 days activity</p>
                        </div>
                        <div className="w-12 h-12 bg-brand-50 rounded-lg flex items-center justify-center">
                            <MessageSquare className="w-6 h-6 text-brand-600" />
                        </div>
                    </div>
                    <div className="space-y-4">
                        {[65, 78, 72, 85, 92, 88, 95].map((val, i) => (
                            <div key={i} className="flex items-center gap-4">
                                <span className="text-xs text-surface-600 w-8">Day {i + 1}</span>
                                <div className="flex-1 h-2 bg-surface-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-brand rounded-full transition-all duration-500"
                                        style={{ width: `${(val / 100) * 100}%` }}
                                    />
                                </div>
                                <span className="text-sm font-semibold text-gray-900 w-12 text-right">{val}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Top Intents */}
                <div className="card p-8 animate-fade-up" style={{ animationDelay: '250ms' }}>
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Top Intents</h3>
                            <p className="text-sm text-surface-600 mt-1">Most common customer queries</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
                            <BarChart3 className="w-6 h-6 text-purple-600" />
                        </div>
                    </div>
                    <div className="space-y-3">
                        {(stats?.top_intents || [
                            { intent: 'Order Status', count: 234 },
                            { intent: 'Product Info', count: 189 },
                            { intent: 'Returns', count: 145 },
                            { intent: 'Shipping', count: 98 },
                            { intent: 'General Help', count: 67 },
                        ]).slice(0, 5).map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                                <div className="w-full">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm font-medium text-gray-900">{item.intent}</span>
                                        <span className="text-xs text-surface-600">{item.count}</span>
                                    </div>
                                    <div className="h-2 bg-surface-200 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                                            style={{ width: `${Math.min((item.count / 234) * 100, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bot Performance */}
            <div className="card p-8 animate-fade-up" style={{ animationDelay: '300ms' }}>
                <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Bot Performance</h3>
                    <p className="text-sm text-surface-600">Detailed metrics overview</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { label: 'Queries Handled', value: '98%', color: 'text-green-600' },
                        { label: 'Avg Resolution Time', value: '2.3m', color: 'text-blue-600' },
                        { label: 'Customer Satisfaction', value: '4.8/5', color: 'text-yellow-600' },
                        { label: 'Escalation Rate', value: '2%', color: 'text-orange-600' },
                    ].map((metric, idx) => (
                        <div key={idx} className="p-4 bg-surface-50 rounded-xl">
                            <p className="text-sm text-surface-600 mb-2">{metric.label}</p>
                            <p className={`text-2xl font-bold ${metric.color}`}>{metric.value}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
