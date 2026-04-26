import React, { useState } from 'react';
import {
    Building2,
    ShoppingBag,
    MessageSquare,
    ChevronRight,
    CheckCircle2,
    ArrowLeft,
    Loader2,
    Globe,
    ShieldCheck
} from 'lucide-react';
import { updateBrand, saveWhatsApp, saveShopify } from '../lib/api';

const Onboarding = () => {
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        brand_name: '',
        industry: '',
        shopify_url: '',
        wa_phone_id: '',
        wa_access_token: '',
        brand_color: '#f97316'
    });

    const steps = [
        { id: 1, title: 'Brand Profile', icon: Building2 },
        { id: 2, title: 'Shopify Store', icon: ShoppingBag },
        { id: 3, title: 'WhatsApp API', icon: MessageSquare }
    ];

    const nextStep = () => setStep(s => Math.min(s + 1, 3));
    const prevStep = () => setStep(s => Math.max(s - 1, 1));

    const handleComplete = async () => {
        setIsLoading(true);
        try {
            // 1. Save Brand Info
            await updateBrand({
                name: formData.brand_name,
                industry: formData.industry,
                brand_color: formData.brand_color
            });

            // 2. Save Shopify Info
            await saveShopify({
                shopify_domain: formData.shopify_url,
                shopify_access_token: 'temp_token' // Typically handled via OAuth, but using placeholder for manual setup
            });

            // 3. Save WhatsApp Info
            await saveWhatsApp({
                whatsapp_phone_id: formData.wa_phone_id,
                whatsapp_token: formData.wa_access_token
            });

            window.location.href = '/dashboard';
        } catch (err) {
            console.error('Onboarding failed:', err);
            alert('Failed to save settings. Please check your inputs.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />

            <div className="w-full max-w-2xl relative z-10">
                {/* Logo & Progress */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-500 rounded-2xl shadow-lg mb-4">
                        <ShieldCheck className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Setup Your BotKart</h1>
                    <p className="text-surface-400">Complete these 3 steps to launch your AI assistant.</p>
                </div>

                {/* Stepper Header */}
                <div className="flex items-center justify-between mb-12 relative">
                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-surface-800 -translate-y-1/2 z-0" />
                    {steps.map((s) => (
                        <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
                            <div className={`
                                w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500
                                ${step === s.id ? 'bg-orange-500 border-orange-500 scale-110 shadow-[0_0_20px_rgba(249,115,22,0.4)]' :
                                    step > s.id ? 'bg-green-500 border-green-500' : 'bg-surface-900 border-surface-800'}
                            `}>
                                {step > s.id ? <CheckCircle2 className="w-6 h-6" /> : <s.icon className="w-5 h-5" />}
                            </div>
                            <span className={`text-xs font-medium uppercase tracking-wider ${step === s.id ? 'text-white' : 'text-surface-500'}`}>
                                {s.title}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Step Content */}
                <div className="bg-surface-900/50 backdrop-blur-xl border border-surface-800 rounded-3xl p-8 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-surface-300">Brand Name</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Urban Threads"
                                    className="w-full bg-surface-950 border border-surface-800 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500/50 transition-all"
                                    value={formData.brand_name}
                                    onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-surface-300">Industry</label>
                                <select
                                    className="w-full bg-surface-950 border border-surface-800 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500/50 transition-all appearance-none"
                                    value={formData.industry}
                                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                                >
                                    <option value="">Select Industry</option>
                                    <option value="fashion">Fashion & Apparel</option>
                                    <option value="beauty">Beauty & Cosmetics</option>
                                    <option value="fitness">Fitness & Health</option>
                                    <option value="electronics">Electronics</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-surface-300">Primary Brand Color</label>
                                <div className="flex items-center gap-4 p-4 bg-surface-950 border border-surface-800 rounded-xl">
                                    <input
                                        type="color"
                                        className="w-12 h-12 bg-transparent border-none cursor-pointer"
                                        value={formData.brand_color}
                                        onChange={(e) => setFormData({ ...formData, brand_color: e.target.value })}
                                    />
                                    <span className="text-sm font-mono text-surface-400">{formData.brand_color.toUpperCase()}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6 text-center">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 text-blue-500 rounded-full mb-4">
                                <Globe className="w-8 h-8" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold">Connect your Shopify Store</h3>
                                <p className="text-surface-400 text-sm">We'll automatically sync your products and orders.</p>
                            </div>
                            <div className="relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-500 text-sm font-medium">https://</div>
                                <input
                                    type="text"
                                    placeholder="my-store.myshopify.com"
                                    className="w-full bg-surface-950 border border-surface-800 rounded-xl pl-16 pr-4 py-3 focus:outline-none focus:border-orange-500/50 transition-all"
                                    value={formData.shopify_url}
                                    onChange={(e) => setFormData({ ...formData, shopify_url: e.target.value })}
                                />
                            </div>
                            <div className="p-4 bg-blue-500/5 rounded-2xl border border-blue-500/10 flex items-start gap-4 text-left">
                                <div className="mt-1"><ShieldCheck className="w-4 h-4 text-blue-500" /></div>
                                <p className="text-xs text-blue-400/80 leading-relaxed">
                                    Your data is encrypted end-to-end. We use official Shopify APIs to ensure security.
                                </p>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/10 text-green-500 rounded-full mb-4">
                                    <MessageSquare className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-bold">WhatsApp Business Setup</h3>
                                <p className="text-surface-400 text-sm">Enter your Meta Developer credentials.</p>
                            </div>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-surface-300">Phone ID</label>
                                    <input
                                        type="text"
                                        placeholder="Enter Phone Number ID"
                                        className="w-full bg-surface-950 border border-surface-800 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500/50 transition-all"
                                        value={formData.wa_phone_id}
                                        onChange={(e) => setFormData({ ...formData, wa_phone_id: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-surface-300">Permanent Access Token</label>
                                    <input
                                        type="password"
                                        placeholder="Paste your API token"
                                        className="w-full bg-surface-950 border border-surface-800 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500/50 transition-all"
                                        value={formData.wa_access_token}
                                        onChange={(e) => setFormData({ ...formData, wa_access_token: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Footer Actions */}
                    <div className="flex items-center justify-between mt-12 pt-8 border-t border-surface-800">
                        <button
                            onClick={prevStep}
                            disabled={step === 1 || isLoading}
                            className={`flex items-center gap-2 text-sm font-medium transition-colors ${step === 1 ? 'opacity-0' : 'text-surface-500 hover:text-white'}`}
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </button>

                        {step < 3 ? (
                            <button
                                onClick={nextStep}
                                className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-xl font-bold hover:bg-surface-200 transition-all shadow-lg hover:translate-x-1"
                            >
                                Continue
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <button
                                onClick={handleComplete}
                                disabled={isLoading}
                                className="flex items-center gap-2 px-8 py-3 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-950/20 disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Launch Platform 🚀'}
                            </button>
                        )}
                    </div>
                </div>

                <p className="text-center text-surface-600 text-xs mt-8">
                    © 2024 BotKart Conversational AI. All rights reserved.
                </p>
            </div>
        </div>
    );
};

export default Onboarding;
