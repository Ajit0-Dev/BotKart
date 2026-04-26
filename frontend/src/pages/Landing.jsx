import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
    Zap,
    MessageCircle,
    TrendingUp,
    Users,
    ArrowRight,
    CheckCircle,
    Sparkles,
    Globe,
    Shield,
    Bot,
    Menu,
    X
} from 'lucide-react'

export default function Landing() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
    const [scrollY, setScrollY] = useState(0)

    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const features = [
        {
            icon: Zap,
            title: '< 2s Response Time',
            desc: 'Lightning-fast AI replies powered by cutting-edge LLMs'
        },
        {
            icon: MessageCircle,
            title: 'Hinglish Native',
            desc: 'Naturally communicate in Hindi, English, and Hinglish'
        },
        {
            icon: TrendingUp,
            title: 'RAG Powered',
            desc: 'Understands your product catalog instantly'
        },
        {
            icon: Shield,
            title: 'Enterprise Secure',
            desc: 'Bank-level encryption for all customer data'
        },
        {
            icon: Globe,
            title: 'Multi-Language',
            desc: 'Support conversations in 10+ languages'
        },
        {
            icon: Users,
            title: 'Team Collaboration',
            desc: 'Seamless handoffs between AI and human agents'
        }
    ]

    const plans = [
        {
            name: 'Starter',
            price: '₹999',
            period: '/month',
            desc: 'Perfect for growing brands',
            features: [
                '1,000 conversations/month',
                'Basic AI responses',
                'Email support',
                'Single brand'
            ],
            cta: 'Start Free Trial',
            highlighted: false
        },
        {
            name: 'Professional',
            price: '₹4,999',
            period: '/month',
            desc: 'For scaling businesses',
            features: [
                '10,000 conversations/month',
                'Advanced AI & RAG',
                'Priority support',
                'Multiple brands',
                'Custom flows',
                'Analytics dashboard'
            ],
            cta: 'Start Free Trial',
            highlighted: true
        },
        {
            name: 'Enterprise',
            price: 'Custom',
            period: 'pricing',
            desc: 'For high-volume brands',
            features: [
                'Unlimited conversations',
                'Custom LLM integration',
                '24/7 dedicated support',
                'White-label options',
                'API access',
                'SLA guarantees'
            ],
            cta: 'Contact Sales',
            highlighted: false
        }
    ]

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 overflow-hidden">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-surface-200">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-10 h-10 rounded-lg bg-gradient-brand flex items-center justify-center shadow-glow-sm">
                            <Bot className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-display font-bold text-gray-900">BotKart</span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#features" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Features</a>
                        <a href="#pricing" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Pricing</a>
                        <a href="#" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">Docs</a>
                        <Link to="/login" className="px-4 py-2 text-brand-600 font-semibold hover:text-brand-700 transition-colors">Sign in</Link>
                        <Link to="/login" className="px-6 py-2.5 bg-brand-500 text-white rounded-lg font-semibold hover:bg-brand-600 transition-colors shadow-glow-sm">Get Started</Link>
                    </div>

                    {/* Mobile Menu */}
                    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 text-gray-900">
                        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile Menu Dropdown */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-white border-t border-surface-200 py-4 px-6 space-y-3">
                        <a href="#features" className="block text-gray-600 hover:text-gray-900 font-medium">Features</a>
                        <a href="#pricing" className="block text-gray-600 hover:text-gray-900 font-medium">Pricing</a>
                        <Link to="/login" className="block w-full px-4 py-2 bg-brand-500 text-white rounded-lg font-semibold hover:bg-brand-600 transition-colors text-center">Get Started</Link>
                    </div>
                )}
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-6 relative overflow-hidden">
                {/* 3D Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200/30 rounded-full blur-3xl animate-blob" style={{
                        transform: `translateY(${scrollY * 0.5}px)`
                    }} />
                    <div className="absolute top-40 right-10 w-72 h-72 bg-brand-200/20 rounded-full blur-3xl animate-blob" style={{
                        animationDelay: '2s',
                        transform: `translateY(${scrollY * 0.3}px)`
                    }} />
                    <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-yellow-200/10 rounded-full blur-3xl animate-blob" style={{
                        animationDelay: '4s',
                        transform: `translateY(${scrollY * 0.7}px)`
                    }} />
                </div>

                <div className="max-w-5xl mx-auto relative z-10">
                    <div className="text-center mb-8 animate-fade-up">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 border border-brand-200 text-brand-600 text-sm font-bold mb-6 backdrop-blur-sm">
                            <Sparkles className="w-4 h-4" />
                            Introducing BotKart Pro
                        </div>
                    </div>

                    <h1 className="text-6xl md:text-7xl font-display font-bold text-gray-900 mb-6 leading-tight animate-fade-up" style={{ animationDelay: '0.1s' }}>
                        Conversational AI that
                        <span className="block bg-gradient-to-r from-primary-600 to-brand-600 text-transparent bg-clip-text">
                            converts customers
                        </span>
                    </h1>

                    <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8 animate-fade-up" style={{ animationDelay: '0.2s' }}>
                        Transform your WhatsApp into a 24/7 sales engine. Our AI handles product queries, recovers abandoned carts, and drives real revenue—all in Hinglish.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-up" style={{ animationDelay: '0.3s' }}>
                        <Link to="/login" className="px-8 py-4 bg-gradient-brand text-white rounded-lg font-semibold text-lg shadow-glow-sm hover:shadow-glow transition-all duration-300 flex items-center justify-center gap-2 group">
                            Start Free Trial
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <button className="px-8 py-4 bg-white text-gray-900 rounded-lg font-semibold text-lg border-2 border-surface-200 hover:border-gray-300 transition-colors">
                            Schedule Demo
                        </button>
                    </div>

                    {/* 3D Hero Card */}
                    <div className="relative animate-float" style={{
                        perspective: '1000px',
                        transform: `rotateX(${scrollY * 0.05}deg) rotateZ(${scrollY * 0.02}deg)`
                    }}>
                        <div className="relative rounded-2xl overflow-hidden border border-surface-200 shadow-2xl bg-white/50 backdrop-blur-md p-1">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-brand-500/10" />
                            <div className="relative bg-white rounded-xl p-8 md:p-12">
                                <div className="grid grid-cols-3 gap-8">
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-gray-900">50M+</div>
                                        <div className="text-sm text-gray-600 mt-2">Messages processed</div>
                                    </div>
                                    <div className="text-center border-l border-r border-surface-200">
                                        <div className="text-3xl font-bold text-gray-900">10K+</div>
                                        <div className="text-sm text-gray-600 mt-2">Active brands</div>
                                    </div>
                                    <div className="text-center">
                                        <div className="text-3xl font-bold text-gray-900">₹1Cr+</div>
                                        <div className="text-sm text-gray-600 mt-2">Revenue generated</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 px-6 bg-gray-50/50">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-5xl font-display font-bold text-gray-900 mb-4">Powerful features,</h2>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto">Everything you need to scale your business on WhatsApp</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, idx) => (
                            <div
                                key={idx}
                                className="group rounded-2xl border border-surface-200 bg-white p-8 hover:shadow-xl transition-all duration-300 hover:border-primary-200"
                                style={{
                                    transform: `translateY(${scrollY * 0.1}px)`,
                                    animation: `fadeInUp 0.6s ease-out ${idx * 0.1}s both`
                                }}
                            >
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-100 to-brand-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <feature.icon className="w-6 h-6 text-primary-600" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                                <p className="text-gray-600">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20 px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-5xl font-display font-bold text-gray-900 mb-4">How it works</h2>
                        <p className="text-xl text-gray-600">Get started in 3 simple steps</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { num: '01', title: 'Connect', desc: 'Link your Shopify store and WhatsApp business account' },
                            { num: '02', title: 'Configure', desc: 'Teach the AI about your products and brand voice' },
                            { num: '03', title: 'Launch', desc: 'Deploy and start capturing customers 24/7' }
                        ].map((step, idx) => (
                            <div key={idx} className="relative">
                                <div className="text-6xl font-bold text-primary-100 mb-4">{step.num}</div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-2">{step.title}</h3>
                                <p className="text-gray-600">{step.desc}</p>
                                {idx < 2 && <div className="hidden md:block absolute top-16 -right-4 w-8 h-1 bg-gradient-brand" />}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-20 px-6 bg-gradient-to-b from-gray-50/50 to-white">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-5xl font-display font-bold text-gray-900 mb-4">Simple, transparent pricing</h2>
                        <p className="text-xl text-gray-600">Choose the perfect plan for your business</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-6">
                        {plans.map((plan, idx) => (
                            <div
                                key={idx}
                                className={`relative rounded-2xl border transition-all duration-300 p-8 ${
                                    plan.highlighted
                                        ? 'border-primary-500 bg-gradient-to-br from-primary-50/50 to-brand-50/50 scale-105 shadow-2xl'
                                        : 'border-surface-200 bg-white hover:border-surface-300'
                                }`}
                            >
                                {plan.highlighted && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-brand text-white text-sm font-bold rounded-full">
                                        Most Popular
                                    </div>
                                )}
                                <h3 className="text-2xl font-bold text-gray-900 mb-1">{plan.name}</h3>
                                <p className="text-gray-600 mb-6">{plan.desc}</p>
                                <div className="mb-6">
                                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                                    <span className="text-gray-600 ml-1">/{plan.period}</span>
                                </div>

                                <button className={`w-full py-3 rounded-lg font-semibold mb-8 transition-colors ${
                                    plan.highlighted
                                        ? 'bg-gradient-brand text-white hover:opacity-90'
                                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                                }`}>
                                    {plan.cta}
                                </button>

                                <div className="space-y-3">
                                    {plan.features.map((feature, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                                            <span className="text-gray-700">{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-6">
                <div className="max-w-4xl mx-auto">
                    <div className="relative rounded-3xl overflow-hidden border border-surface-200 p-12 md:p-16">
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 to-brand-600/10" />
                        <div className="relative text-center">
                            <h2 className="text-4xl md:text-5xl font-display font-bold text-gray-900 mb-6">
                                Ready to transform your customer support?
                            </h2>
                            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                                Join thousands of brands using BotKart to scale their business. Start your free trial today.
                            </p>
                            <Link to="/login" className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-brand text-white rounded-lg font-semibold text-lg shadow-glow-sm hover:shadow-glow transition-all duration-300 group">
                                Start Your Free Trial
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-surface-200 bg-gray-50 py-12 px-6">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <h4 className="font-bold text-gray-900 mb-4">Product</h4>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li><a href="#" className="hover:text-gray-900">Features</a></li>
                                <li><a href="#" className="hover:text-gray-900">Pricing</a></li>
                                <li><a href="#" className="hover:text-gray-900">Security</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 mb-4">Company</h4>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li><a href="#" className="hover:text-gray-900">About</a></li>
                                <li><a href="#" className="hover:text-gray-900">Blog</a></li>
                                <li><a href="#" className="hover:text-gray-900">Careers</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 mb-4">Developers</h4>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li><a href="#" className="hover:text-gray-900">API Docs</a></li>
                                <li><a href="#" className="hover:text-gray-900">Guides</a></li>
                                <li><a href="#" className="hover:text-gray-900">Status</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 mb-4">Legal</h4>
                            <ul className="space-y-2 text-sm text-gray-600">
                                <li><a href="#" className="hover:text-gray-900">Privacy</a></li>
                                <li><a href="#" className="hover:text-gray-900">Terms</a></li>
                                <li><a href="#" className="hover:text-gray-900">Contact</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-surface-200 pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center gap-2 mb-4 md:mb-0">
                            <Bot className="w-5 h-5" />
                            <span>© 2026 BotKart. All rights reserved.</span>
                        </div>
                        <div className="flex gap-6">
                            <a href="#" className="hover:text-gray-900">Twitter</a>
                            <a href="#" className="hover:text-gray-900">LinkedIn</a>
                            <a href="#" className="hover:text-gray-900">GitHub</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* 3D Animation Styles */}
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

                    @keyframes float {
                        0%, 100% { transform: translateY(0px); }
                        50% { transform: translateY(-20px); }
                    }

                    .animate-blob {
                        animation: blob 7s infinite;
                    }

                    .animate-float {
                        animation: float 6s ease-in-out infinite;
                    }

                    .animate-fade-up {
                        animation: fadeInUp 0.6s ease-out forwards;
                        opacity: 0;
                    }
                `
            }} />
        </div>
    )
}
