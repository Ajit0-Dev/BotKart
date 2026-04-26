import { useEffect, useState } from 'react'
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { MessageSquare, CheckCircle, UserCheck, TrendingUp, Calendar, Zap } from 'lucide-react'
import StatCard from '../components/StatCard'
import { getAnalytics } from '../lib/api'

const INTENT_COLORS = ['#6e5fff', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899']

const DATE_RANGES = [
    { label: '7D', value: 7 },
    { label: '14D', value: 14 },
    { label: '30D', value: 30 },
]

export default function Analytics() {
    const [analytics, setAnalytics] = useState(null)
    const [loading, setLoading] = useState(true)
    const [range, setRange] = useState(14)

    useEffect(() => {
        setLoading(true)
        getAnalytics()
            .then(data => setAnalytics(data))
            .catch(console.error)
            .finally(() => setLoading(false))
    }, [range])

    const filteredDaily = (analytics?.daily_conversations || []).slice(-(range))

    return (
        <div className="space-y-8 pb-10 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-display font-medium text-white tracking-tight">
                        Analytics Hub
                    </h2>
                    <p className="text-surface-400 mt-1 font-medium">
                        Measure your AI performance and conversation metrics.
                    </p>
                </div>
                <div className="flex bg-surface-900 p-1 rounded-xl border border-surface-800 shadow-sm">
                    {DATE_RANGES.map(r => (
                        <button
                            key={r.value}
                            onClick={() => setRange(r.value)}
                            className={`px-4 py-1.5 text-sm font-bold rounded-lg transition-all ${range === r.value
                                ? 'bg-surface-800 text-brand-500 shadow-sm'
                                : 'text-surface-500 hover:text-white hover:bg-surface-800'
                                }`}
                        >
                            {r.label}
                        </button>
                    ))}
                    <div className="flex items-center gap-2 pl-3 pr-2 border-l border-surface-800 ml-1 text-surface-500">
                        <Calendar className="w-4 h-4" />
                    </div>
                </div>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    loading={loading}
                    title="Total Conversations"
                    value={analytics?.total_conversations ?? 0}
                    sub={`Last ${range} days`}
                    icon={<MessageSquare className="w-5 h-5" />}
                    color="bg-brand-500/10 border border-brand-500/20"
                    iconColor="text-brand-500"
                />
                <StatCard
                    loading={loading}
                    title="Bot Resolution Rate"
                    value={`${analytics?.bot_resolution_rate ?? 0}%`}
                    sub={`${analytics?.bot_resolved ?? 0} auto-resolved`}
                    icon={<CheckCircle className="w-5 h-5" />}
                    color="bg-emerald-500/10 border border-emerald-500/20"
                    iconColor="text-emerald-500"
                />
                <StatCard
                    loading={loading}
                    title="Human Takeovers"
                    value={analytics?.human_takeovers ?? 0}
                    sub="Required escalation"
                    icon={<UserCheck className="w-5 h-5" />}
                    color="bg-amber-500/10 border border-amber-500/20"
                    iconColor="text-amber-500"
                />
                <StatCard
                    loading={loading}
                    title="Today's Active"
                    value={analytics?.today_conversations ?? 0}
                    sub="Since midnight"
                    icon={<TrendingUp className="w-5 h-5" />}
                    color="bg-purple-500/10 border border-purple-500/20"
                    iconColor="text-purple-500"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Line chart — conversations over time */}
                <div className="card p-6 flex flex-col min-h-[380px] bg-surface-900 border-surface-800">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-display font-medium text-white">Conversation Volume</h3>
                            <p className="text-sm font-medium text-surface-500">Daily messages over selected period</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-surface-800 flex items-center justify-center text-surface-400">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                    </div>

                    <div className="flex-1">
                        {loading ? (
                            <div className="skeleton w-full h-full rounded-xl bg-surface-800" />
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={filteredDaily} margin={{ left: -20, top: 10, bottom: 0, right: 10 }}>
                                    <CartesianGrid strokeDasharray="4 4" stroke="#262626" vertical={false} />
                                    <XAxis
                                        dataKey="date"
                                        tick={{ fontSize: 12, fill: '#737373' }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={v => v.slice(5).replace('-', '/')}
                                        dy={10}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 12, fill: '#737373' }}
                                        tickLine={false}
                                        axisLine={false}
                                        allowDecimals={false}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#171717', borderRadius: '12px', border: '1px solid #262626', boxShadow: '0 4px 20px rgba(0,0,0,0.5)', fontWeight: 'bold', color: '#fff' }}
                                        itemStyle={{ color: '#ff4405' }}
                                        formatter={v => [v, 'Conversations']}
                                        labelFormatter={l => `Date: ${l}`}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="count"
                                        stroke="#ff4405"
                                        strokeWidth={3}
                                        dot={{ r: 4, strokeWidth: 2, fill: '#171717', stroke: '#ff4405' }}
                                        activeDot={{ r: 6, strokeWidth: 0, fill: '#eb3000' }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Bar chart — intent breakdown */}
                <div className="card p-6 flex flex-col min-h-[380px] bg-surface-900 border-surface-800">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-display font-medium text-white">AI Intent Breakdown</h3>
                            <p className="text-sm font-medium text-surface-500">Top customer queries identified by AI</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-gradient-brand/10 border border-brand-500/20 flex items-center justify-center text-brand-500">
                            <Zap className="w-5 h-5" />
                        </div>
                    </div>

                    <div className="flex-1">
                        {loading ? (
                            <div className="skeleton w-full h-full rounded-xl bg-surface-800" />
                        ) : (analytics?.top_intents?.length ?? 0) === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-sm text-surface-500 animate-fade-in">
                                <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center mb-3">
                                    <Zap className="w-6 h-6 text-surface-600" />
                                </div>
                                No intent data yet — connect WhatsApp to begin.
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.top_intents} margin={{ left: -20, top: 10, bottom: 0, right: 10 }}>
                                    <CartesianGrid strokeDasharray="4 4" stroke="#262626" vertical={false} />
                                    <XAxis
                                        dataKey="intent"
                                        tick={{ fontSize: 11, fill: '#737373', fontWeight: 600 }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={v => v.replace('_', ' ').slice(0, 10) + (v.length > 10 ? '..' : '')}
                                        dy={10}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 12, fill: '#737373' }}
                                        tickLine={false}
                                        axisLine={false}
                                        allowDecimals={false}
                                    />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#171717', borderRadius: '12px', border: '1px solid #262626', boxShadow: '0 4px 20px rgba(0,0,0,0.5)', fontWeight: 'bold', color: '#fff' }}
                                        formatter={(v, n) => [v, 'Queries']}
                                        labelFormatter={l => l.replace('_', ' ').toUpperCase()}
                                        cursor={{ fill: '#262626', opacity: 0.4 }}
                                    />
                                    <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={40}>
                                        {(analytics.top_intents || []).map((_, i) => (
                                            <Cell key={i} fill={INTENT_COLORS[i % INTENT_COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            {/* Intent table */}
            {!loading && (analytics?.top_intents?.length ?? 0) > 0 && (
                <div className="card overflow-hidden bg-surface-900 border-surface-800">
                    <div className="px-6 py-5 border-b border-surface-800 bg-surface-950/50">
                        <h3 className="text-lg font-display font-medium text-white">Intent Analysis Detail</h3>
                    </div>
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-surface-800 bg-surface-900">
                                <th className="text-left px-6 py-4 text-[11px] font-bold text-surface-500 tracking-wider uppercase">Query Intent</th>
                                <th className="text-left px-6 py-4 text-[11px] font-bold text-surface-500 tracking-wider uppercase">Volume</th>
                                <th className="text-left px-6 py-4 text-[11px] font-bold text-surface-500 tracking-wider uppercase">Share</th>
                                <th className="text-left px-6 py-4 text-[11px] font-bold text-surface-500 tracking-wider uppercase">Distribution</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-800 bg-surface-900">
                            {analytics.top_intents.map((item, i) => (
                                <tr key={item.intent} className="hover:bg-surface-800/50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-white capitalize flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full shadow-glow-sm" style={{ background: INTENT_COLORS[i % INTENT_COLORS.length], shadowColor: INTENT_COLORS[i % INTENT_COLORS.length] }} />
                                        {item.intent.replace(/_/g, ' ')}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-surface-300">{item.count.toLocaleString()}</td>
                                    <td className="px-6 py-4 font-medium text-surface-300">{item.percentage}%</td>
                                    <td className="px-6 py-4 w-64">
                                        <div className="h-2 bg-surface-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full transition-all duration-1000 shadow-[inset_0_0_8px_rgba(255,255,255,0.2)]"
                                                style={{ width: `${item.percentage}%`, background: INTENT_COLORS[i % INTENT_COLORS.length] }}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}
