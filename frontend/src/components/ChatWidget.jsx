import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, X, Bot, User, Smartphone } from 'lucide-react';
import axios from 'axios';

const ChatWidget = ({ brandId, bubbleColor = '#f97316' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hey! How can I help you today? 👋' }
    ]);
    const [input, setInput] = useState('');
    const [sessionId] = useState(`web_${Math.random().toString(36).substr(2, 9)}`);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        try {
            // Call our special widget endpoint
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/v1/widget/message`, {
                brand_id: brandId,
                session_id: sessionId,
                message: userMsg.text
            });

            if (res.data && res.data.response) {
                setMessages(prev => [...prev, { role: 'bot', text: res.data.response }]);
            }
        } catch (err) {
            console.error('Widget error:', err);
            setMessages(prev => [...prev, { role: 'bot', text: 'Sorry, I am having trouble connecting.' }]);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-[9999] font-sans">
            {/* Bubble Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    style={{ backgroundColor: bubbleColor }}
                    className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-110 transition-transform duration-300 animate-bounce-slow"
                >
                    <MessageCircle className="w-8 h-8" />
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="w-[380px] h-[550px] bg-white rounded-2xl shadow-[-10px_10px_40px_rgba(0,0,0,0.2)] flex flex-col overflow-hidden border border-gray-100 animate-in slide-in-from-bottom-6 fade-in duration-300">
                    {/* Header */}
                    <div
                        style={{ backgroundColor: bubbleColor }}
                        className="p-4 flex items-center justify-between text-white shadow-md"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                <Bot className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="font-bold">Assistant</div>
                                <div className="text-[10px] opacity-80 uppercase tracking-widest font-medium">Online</div>
                            </div>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform duration-300">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                                        ? 'bg-blue-600 text-white rounded-tr-none'
                                        : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-4 bg-white border-t border-gray-100 flex gap-2">
                        <input
                            type="text"
                            placeholder="Type a message..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            className="flex-1 bg-gray-100 border-none rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500/20 focus:outline-none placeholder-gray-400"
                        />
                        <button
                            onClick={handleSend}
                            style={{ backgroundColor: bubbleColor }}
                            className="p-2 text-white rounded-xl shadow-lg hover:brightness-110 active:scale-95 transition-all"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Branding footer */}
                    <div className="p-2 text-center bg-white">
                        <p className="text-[10px] text-gray-400 font-medium tracking-tight">
                            Powered by <span className="text-orange-500 font-bold">BotKart</span>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatWidget;
