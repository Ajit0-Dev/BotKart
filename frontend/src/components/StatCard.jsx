import { cn } from '../lib/utils'

/**
 * A metric card for the dashboard and analytics pages.
 */
export default function StatCard({ title, value, sub, icon, color = 'bg-brand-50', iconColor = 'text-brand-600', loading = false }) {
    if (loading) {
        return (
            <div className="card p-6 animate-pulse border-surface-200">
                <div className="flex items-center justify-between mb-4">
                    <div className="skeleton h-4 w-28 rounded-md bg-surface-200" />
                    <div className="skeleton w-12 h-12 rounded-lg bg-surface-200" />
                </div>
                <div className="skeleton h-10 w-24 rounded-lg mb-2 bg-surface-200" />
                <div className="skeleton h-3 w-32 rounded-md bg-surface-200" />
            </div>
        )
    }

    return (
        <div className="card p-6 relative overflow-hidden group">
            {/* Subtle hover gradient */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-radial from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 -mr-16 -mt-16" />

            <div className="relative z-10 flex items-center justify-between mb-4">
                <p className="text-sm font-bold text-gray-600 uppercase tracking-widest">{title}</p>
                {icon && (
                    <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110', color)}>
                        <span className={iconColor}>{icon}</span>
                    </div>
                )}
            </div>

            <div className="relative z-10">
                <p className="text-4xl font-display font-bold text-gray-900 tracking-tight">
                    {typeof value === 'number' ? value.toLocaleString() : (value ?? '—')}
                </p>
                {sub && (
                    <p className="mt-2 text-sm font-medium text-gray-600">
                        {sub}
                    </p>
                )}
            </div>
        </div>
    )
}
