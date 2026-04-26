import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
    LayoutDashboard,
    MessageSquare,
    BarChart3,
    Megaphone,
    GitBranch,
    Settings,
    LogOut,
    Bell,
    Bot,
    CreditCard,
    Sparkles,
    Search,
    Menu,
    X
} from 'lucide-react'
import { useState } from 'react'
import { getInitials } from '../lib/utils'
import { useAuth } from '../hooks/useAuth'

const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/dashboard/conversations', label: 'Conversations', icon: MessageSquare },
    { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/dashboard/campaigns', label: 'Campaigns', icon: Megaphone },
    { to: '/dashboard/flows', label: 'Flows', icon: GitBranch },
    { to: '/dashboard/billing', label: 'Billing & Plan', icon: CreditCard },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export default function Layout() {
    const { brand, logout } = useAuth()
    const location = useLocation()
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const navigate = useNavigate()

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {/* Top Navigation Bar */}
            <nav className="bg-white border-b border-surface-200 sticky top-0 z-40">
                <div className="px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-brand flex items-center justify-center shadow-glow-sm">
                                <Bot className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <span className="text-gray-900 font-display font-bold text-lg tracking-tight">
                                    BotKart
                                </span>
                            </div>
                        </div>

                        {/* Desktop Navigation */}
                        <div className="hidden lg:flex items-center gap-1">
                            {navItems.map(({ to, label, icon: Icon, end }) => {
                                const isActive = end ? location.pathname === to : location.pathname.startsWith(to)
                                return (
                                    <NavLink
                                        key={to}
                                        to={to}
                                        end={end}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                                            isActive
                                                ? 'text-brand-600 bg-brand-50'
                                                : 'text-surface-600 hover:text-gray-900 hover:bg-surface-100'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {label}
                                    </NavLink>
                                )
                            })}
                        </div>

                        {/* Right Side Actions */}
                        <div className="flex items-center gap-4">
                            {brand?.plan === 'free' && (
                                <button 
                                    onClick={() => navigate('/dashboard/billing')}
                                    className="hidden md:inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-50 text-brand-600 text-sm font-semibold hover:bg-brand-100 transition-colors"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    Upgrade
                                </button>
                            )}
                            
                            {/* User Menu Button */}
                            <div className="flex items-center gap-2 pl-4 border-l border-surface-200">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-semibold text-gray-900">
                                        {brand?.name || 'Brand'}
                                    </p>
                                    <p className="text-xs text-surface-500 capitalize">
                                        {brand?.plan || 'Free'} Plan
                                    </p>
                                </div>
                                <div className="w-9 h-9 rounded-lg bg-surface-200 border border-surface-300 flex items-center justify-center text-gray-900 text-sm font-bold">
                                    {getInitials(brand?.name || 'B')}
                                </div>
                                <button
                                    onClick={() => {
                                        logout()
                                        navigate('/login')
                                    }}
                                    className="p-2 hover:bg-surface-100 rounded-lg transition-colors"
                                    title="Logout"
                                >
                                    <LogOut className="w-4 h-4 text-surface-600" />
                                </button>
                            </div>

                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="lg:hidden p-2 hover:bg-surface-100 rounded-lg transition-colors"
                            >
                                {mobileMenuOpen ? (
                                    <X className="w-5 h-5 text-gray-900" />
                                ) : (
                                    <Menu className="w-5 h-5 text-gray-900" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Navigation Menu */}
                    {mobileMenuOpen && (
                        <div className="lg:hidden mt-4 space-y-1 border-t border-surface-200 pt-4">
                            {navItems.map(({ to, label, icon: Icon, end }) => {
                                const isActive = end ? location.pathname === to : location.pathname.startsWith(to)
                                return (
                                    <NavLink
                                        key={to}
                                        to={to}
                                        end={end}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`block px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                                            isActive
                                                ? 'text-brand-600 bg-brand-50'
                                                : 'text-surface-600 hover:text-gray-900 hover:bg-surface-100'
                                        }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {label}
                                    </NavLink>
                                )
                            })}
                        </div>
                    )}
                </div>
            </nav>

            {/* Main Content Area */}
            <main className="flex-1 overflow-auto">
                <div className="px-6 py-8 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}
