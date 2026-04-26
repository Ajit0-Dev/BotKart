import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login, register } from '../lib/api'
import { useAuth } from '../hooks/useAuth'
import { Bot, Zap, Globe, Sparkles, Shield, ArrowRight, Mail, Lock, User, Building2, ChevronLeft } from 'lucide-react'

export default function Login() {
    const [isRegister, setIsRegister] = useState(false)
    const [form, setForm] = useState({ email: '', password: '', name: '', brand_name: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [scrollY, setScrollY] = useState(0)
    const { setAuth } = useAuth()
    const navigate = useNavigate()

    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
        if (isRegister && (!form.name || !form.brand_name)) { setError('Please fill in all fields.'); return }
        setLoading(true)
        try {
            let data
            if (isRegister) {
                data = await register(form.name, form.email, form.password, form.brand_name)
            } else {
                data = await login(form.email, form.password)
            }
            setAuth(data.access_token, data.brand)
            navigate('/dashboard')
        } catch (err) {
            setError(err.response?.data?.detail || 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 overflow-hidden">
            {/* 3D Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200/20 rounded-full blur-3xl animate-blob" style={{
                    transform: `translateY(${scrollY * 0.5}px)`
                }} />
                <div className="absolute top-40 right-10 w-72 h-72 bg-brand-200/15 rounded-full blur-3xl" style={{
                    animation: 'blob 7s infinite 2s',
                    transform: `translateY(${scrollY * 0.3}px)`
                }} />
            </div>

            {/* Back to Landing */}
            <Link to="/" className="fixed top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 font-medium transition-colors hover:bg-white/50 rounded-lg backdrop-blur-sm">
                <ChevronLeft className="w-4 h-4" />
                Back
            </Link>

            <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
                <div className="w-full max-w-5xl">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        {/* Left side - Value Props (Desktop) */}
                        <div className="hidden lg:flex flex-col justify-center">
                            <div className="mb-8 animate-fade-up">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-600 text-xs font-bold uppercase tracking-widest mb-6">
                                    <Sparkles className="w-3.5 h-3.5" /> AI WhatsApp
                                </div>
                                <h1 className="text-4xl font-display font-bold text-gray-900 mb-4">
                                    {isRegister ? 'Launch your AI assistant' : 'Welcome back'}
                                </h1>
                                <p className="text-lg text-gray-600 mb-8">
                                    {isRegister 
                                        ? 'Set up your WhatsApp chatbot in minutes and start converting customers 24/7.'
                                        : 'Sign in to manage your conversations and grow your business.'}
                                </p>
                            </div>

                            {/* Feature highlights */}
                            <div className="space-y-4">
                                {[
                                    { icon: Zap, label: '< 2s Response', desc: 'Lightning fast AI' },
                                    { icon: Globe, label: 'Hinglish Native', desc: 'Speaks your customers\' language' },
                                    { icon: Shield, label: '99.9% Uptime', desc: 'Enterprise reliability' }
                                ].map((feature, idx) => (
                                    <div key={idx} className="flex items-center gap-4 p-4 rounded-lg bg-white/50 backdrop-blur-sm border border-surface-200 hover:border-primary-300 hover:bg-white/80 transition-all" style={{
                                        animation: `fadeInUp 0.6s ease-out ${0.2 + idx * 0.1}s both`
                                    }}>
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-100 to-brand-100 flex items-center justify-center flex-shrink-0">
                                            <feature.icon className="w-5 h-5 text-primary-600" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900 text-sm">{feature.label}</p>
                                            <p className="text-gray-600 text-xs">{feature.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right side - Form Card */}
                        <div className="w-full max-w-md mx-auto lg:mx-0 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                            {/* Form Card */}
                            <div className="rounded-2xl border border-surface-200 bg-white/80 backdrop-blur-md shadow-xl p-8 hover:shadow-2xl transition-shadow duration-300">
                                {/* Header */}
                                <div className="mb-8 text-center lg:text-left">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-brand flex items-center justify-center shadow-glow-sm">
                                            <Bot className="w-6 h-6 text-white" />
                                        </div>
                                        <span className="text-xl font-display font-bold text-gray-900">BotKart</span>
                                    </div>
                                    <h2 className="text-2xl font-display font-bold text-gray-900 mb-1">
                                        {isRegister ? 'Create account' : 'Sign in'}
                                    </h2>
                                    <p className="text-gray-600 text-sm">
                                        {isRegister ? 'Join thousands of brands using BotKart' : 'Access your workspace'}
                                    </p>
                                </div>

                                {/* Form */}
                                <form onSubmit={handleSubmit} className="space-y-4 mb-6">
                                    {isRegister && (
                                        <div className="grid grid-cols-2 gap-4">
                                            {/* Name */}
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <User className="w-4 h-4" />
                                                        Full Name
                                                    </div>
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Rahul Sharma"
                                                    value={form.name}
                                                    onChange={set('name')}
                                                    className="w-full px-4 py-2.5 bg-gray-50 border border-surface-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                                />
                                            </div>
                                            {/* Brand */}
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                    <div className="flex items-center gap-2">
                                                        <Building2 className="w-4 h-4" />
                                                        Brand Name
                                                    </div>
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Acme Corp"
                                                    value={form.brand_name}
                                                    onChange={set('brand_name')}
                                                    className="w-full px-4 py-2.5 bg-gray-50 border border-surface-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Email */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            <div className="flex items-center gap-2">
                                                <Mail className="w-4 h-4" />
                                                Email Address
                                            </div>
                                        </label>
                                        <input
                                            type="email"
                                            placeholder="you@company.com"
                                            value={form.email}
                                            onChange={set('email')}
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-surface-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                        />
                                    </div>

                                    {/* Password */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            <div className="flex items-center gap-2">
                                                <Lock className="w-4 h-4" />
                                                Password
                                            </div>
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="••••••••"
                                            value={form.password}
                                            onChange={set('password')}
                                            className="w-full px-4 py-2.5 bg-gray-50 border border-surface-300 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                        />
                                    </div>

                                    {/* Error Message */}
                                    {error && (
                                        <div className="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3 animate-fade-in">
                                            <Shield className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                            <p className="text-sm font-medium text-red-700">{error}</p>
                                        </div>
                                    )}

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-3 bg-gradient-brand text-white rounded-lg font-semibold shadow-glow-sm hover:shadow-glow transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group mt-2"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                {isRegister ? 'Creating account...' : 'Signing in...'}
                                            </>
                                        ) : (
                                            <>
                                                <span>{isRegister ? 'Create Account' : 'Sign In'}</span>
                                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </button>
                                </form>

                                {/* Divider */}
                                <div className="relative my-6">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-surface-200" />
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-2 bg-white text-gray-600">or</span>
                                    </div>
                                </div>

                                {/* Toggle */}
                                <p className="text-center text-sm text-gray-600">
                                    {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsRegister(!isRegister)
                                            setError('')
                                            setForm({ email: '', password: '', name: '', brand_name: '' })
                                        }}
                                        className="text-brand-600 font-semibold hover:text-brand-700 hover:underline transition-colors"
                                    >
                                        {isRegister ? 'Sign in instead' : 'Create account'}
                                    </button>
                                </p>

                                {/* Footer */}
                                <div className="mt-6 pt-6 border-t border-surface-200 text-center text-xs text-gray-600">
                                    <p>By continuing, you agree to our{' '}
                                        <a href="#" className="text-brand-600 hover:underline">Terms</a>
                                        {' '}and{' '}
                                        <a href="#" className="text-brand-600 hover:underline">Privacy Policy</a>
                                    </p>
                                </div>
                            </div>

                            {/* Mobile Feature Highlights */}
                            <div className="mt-6 lg:hidden space-y-3">
                                {[
                                    { icon: Zap, label: '< 2s Response' },
                                    { icon: Globe, label: 'Hinglish Native' },
                                    { icon: Shield, label: '99.9% Uptime' }
                                ].map((feature, idx) => (
                                    <div key={idx} className="flex items-center gap-3 text-sm text-gray-600">
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-100 to-brand-100 flex items-center justify-center flex-shrink-0">
                                            <feature.icon className="w-4 h-4 text-primary-600" />
                                        </div>
                                        <span className="font-medium">{feature.label}</span>
                                    </div>
                                ))}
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

                    @keyframes fadeIn {
                        from { opacity: 0; }
                        to { opacity: 1; }
                    }

                    .animate-blob {
                        animation: blob 7s infinite;
                    }

                    .animate-fade-up {
                        animation: fadeInUp 0.6s ease-out forwards;
                        opacity: 0;
                    }

                    .animate-fade-in {
                        animation: fadeIn 0.3s ease-out;
                    }
                `
            }} />
        </div>
    )
}
