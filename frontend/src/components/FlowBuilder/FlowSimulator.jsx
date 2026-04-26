import React, { useState, useEffect } from 'react';
import { Send, User, Bot, X, Smartphone } from 'lucide-react';

const FlowSimulator = ({ isOpen, onClose, nodes, edges }) => {
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hey! I am your flow simulator. Click "Start" to begin the conversation.' }
    ]);
    const [input, setInput] = useState('');
    const [currentNodeId, setCurrentNodeId] = useState(null);

    const startSimulation = () => {
        const startNode = nodes.find(n => n.type === 'start');
        if (startNode) {
            const nextEdge = edges.find(e => e.source === startNode.id);
            if (nextEdge) {
                const nextNode = nodes.find(n => n.id === nextEdge.target);
                if (nextNode) {
                    processNode(nextNode);
                }
            } else {
                setMessages(prev => [...prev, { role: 'bot', text: 'Flow started, but no next node connected!' }]);
            }
        } else {
            setMessages(prev => [...prev, { role: 'bot', text: 'No "Start" node found in your flow!' }]);
        }
    };

    const processNode = (node) => {
        setCurrentNodeId(node.id);
        const content = node.data.config?.content || node.data.config?.question || `[${node.data.label}] Logic executed.`;
        setMessages(prev => [...prev, { role: 'bot', text: content }]);
    };

    const handleSend = () => {
        if (!input.trim()) return;
        setMessages(prev => [...prev, { role: 'user', text: input }]);
        const currentInput = input;
        setInput('');

        // Find next node based on current node and user input
        const nextEdge = edges.find(e => e.source === currentNodeId);
        if (nextEdge) {
            const nextNode = nodes.find(n => n.id === nextEdge.target);
            if (nextNode) {
                setTimeout(() => processNode(nextNode), 600);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-surface-900 border-l border-surface-800 shadow-2xl flex flex-col z-[100] animate-in slide-in-from-right duration-300">
            <div className="p-4 border-b border-surface-800 flex items-center justify-between bg-surface-950">
                <div className="flex items-center gap-2 text-green-500">
                    <Smartphone className="w-4 h-4" />
                    <span className="font-bold text-sm tracking-tight uppercase">WhatsApp Preview</span>
                </div>
                <button onClick={onClose} className="text-surface-400 hover:text-white">
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0b141a] bg-opacity-95">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-2.5 rounded-xl text-sm shadow-sm ${msg.role === 'user'
                                ? 'bg-[#005c4b] text-white rounded-tr-none'
                                : 'bg-[#202c33] text-white rounded-tl-none border border-white/5'
                            }`}>
                            {msg.text}
                        </div>
                    </div>
                ))}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-surface-950 border-t border-surface-800">
                {messages.length === 1 ? (
                    <button
                        onClick={startSimulation}
                        className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-xs uppercase tracking-widest transition-colors"
                    >
                        Start Simulation
                    </button>
                ) : (
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Type a message..."
                            className="flex-1 bg-surface-900 border border-surface-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-green-500/50"
                        />
                        <button
                            onClick={handleSend}
                            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FlowSimulator;
