import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
    ReactFlow,
    Controls,
    Background,
    applyNodeChanges,
    applyEdgeChanges,
    addEdge,
    MiniMap,
    Panel
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
    Save,
    Plus,
    Play,
    Trash2,
    Settings2,
    X,
    ChevronRight,
    Search,
    Loader2,
    LayoutTemplate,
    Sparkles,
    MousePointer2,
    Trash
} from 'lucide-react';
import { NODE_REGISTRY } from '../lib/nodeRegistry';
import { FLOW_TEMPLATES } from '../lib/flowTemplates';
import { saveFlow, getFlows } from '../lib/api';
import BaseNode from '../components/FlowBuilder/BaseNode';
import ThreadEdge from '../components/FlowBuilder/ThreadEdge';
import FlowSimulator from '../components/FlowBuilder/FlowSimulator';

const nodeTypes = {
    start: BaseNode,
    message: BaseNode,
    question: BaseNode,
    branch: BaseNode,
    shopify: BaseNode,
    handoff: BaseNode,
    default: BaseNode,
};

const edgeTypes = {
    thread: ThreadEdge,
};

const initialNodes = [
    {
        id: 'node-1',
        type: 'start',
        data: { label: 'Start Flow', type: 'start', config: {} },
        position: { x: 250, y: 5 },
    },
];

const FlowBuilder = () => {
    const [nodes, setNodes] = useState(initialNodes);
    const [edges, setEdges] = useState([]);
    const [selectedNode, setSelectedNode] = useState(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
    const [flowName, setFlowName] = useState('New Chatbot Flow');
    const [isSaving, setIsSaving] = useState(false);
    const [customNodes, setCustomNodes] = useState(() => {
        const saved = localStorage.getItem('botkart_custom_nodes');
        return saved ? JSON.parse(saved) : {};
    });
    const [isNodeDesignerOpen, setIsNodeDesignerOpen] = useState(false);
    const [newNodeDef, setNewNodeDef] = useState({ label: '', icon: 'MessageSquare', color: 'bg-blue-500', fields: [] });

    // Merge Registry
    const FULL_REGISTRY = useMemo(() => ({ ...NODE_REGISTRY, ...customNodes }), [customNodes]);

    const saveCustomNode = () => {
        if (!newNodeDef.label) return;
        const key = newNodeDef.label.toLowerCase().replace(/\s+/g, '_');
        const updated = { ...customNodes, [key]: { ...newNodeDef, icon: Sparkles } };
        setCustomNodes(updated);
        localStorage.setItem('botkart_custom_nodes', JSON.stringify(updated));
        setIsNodeDesignerOpen(false);
        setNewNodeDef({ label: '', icon: 'MessageSquare', color: 'bg-blue-500', fields: [] });
    };

    // ZERO-LAG OPTIMIZATION: Memoize node changes
    const onNodesChange = useCallback(
        (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
        []
    );
    const onEdgesChange = useCallback(
        (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
        []
    );
    const onConnect = useCallback(
        (params) => setEdges((eds) => addEdge(params, eds)),
        []
    );

    const onNodeClick = (event, node) => {
        setSelectedNode(node);
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await saveFlow({
                name: flowName,
                graph_json: { nodes, edges },
                is_active: true
            });
            alert('Flow saved successfully! ✨');
        } catch (err) {
            console.error('Save failed:', err);
            alert('Failed to save flow.');
        } finally {
            setIsSaving(false);
        }
    };

    const updateNodeConfig = (nodeId, key, value) => {
        setNodes((nds) => {
            const index = nds.findIndex((n) => n.id === nodeId);
            if (index === -1) return nds;
            const newNodes = [...nds];
            newNodes[index] = {
                ...newNodes[index],
                data: {
                    ...newNodes[index].data,
                    config: { ...newNodes[index].data.config, [key]: value }
                }
            };
            return newNodes;
        });

        setSelectedNode(prev => {
            if (prev?.id !== nodeId) return prev;
            return {
                ...prev,
                data: {
                    ...prev.data,
                    config: { ...prev.data.config, [key]: value }
                }
            };
        });
    };

    const importTemplate = (template) => {
        setNodes(template.graph.nodes);
        setEdges(template.graph.edges);
        setFlowName(template.name);
        setIsTemplatesOpen(false);
    };

    const addNode = (type) => {
        const newNode = {
            id: `node-${Date.now()}`,
            type: type,
            data: {
                label: FULL_REGISTRY[type]?.label || 'New Block',
                type: type,
                config: {}
            },
            position: { x: Math.random() * 400, y: Math.random() * 400 },
        };
        setNodes((nds) => nds.concat(newNode));
    };

    return (
        <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-[#0A0B14] text-white font-sans selection:bg-neon-cyan selection:text-black">
            {/* Sidebar: Hyper-Neon Toolkit */}
            {isSidebarOpen && (
                <div className="w-80 border-r border-white/5 bg-black/40 backdrop-blur-3xl flex flex-col z-20 shadow-[20px_0_50px_rgba(0,0,0,0.3)] animate-in slide-in-from-left duration-500">
                    <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                        <div>
                            <h2 className="font-black flex items-center gap-2 text-[10px] uppercase tracking-[3px] text-neon-cyan">
                                <Sparkles className="w-4 h-4" />
                                Logic Studio
                            </h2>
                            <p className="text-[10px] text-white/30 font-bold mt-1 uppercase tracking-widest">v2.0 Beta</p>
                        </div>
                        <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-white/5 rounded-full text-white/40 hover:text-white transition-all">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-6">
                        <div className="relative group">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-2xl opacity-20 group-hover:opacity-40 blur transition-all" />
                            <div className="relative bg-[#0A0B14] rounded-2xl">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                                <input
                                    type="text"
                                    placeholder="Search logics..."
                                    className="w-full bg-transparent border-none rounded-2xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-0 text-white placeholder:text-white/20 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            {Object.entries(FULL_REGISTRY).map(([key, node]) => (
                                <button
                                    key={key}
                                    onClick={() => addNode(key)}
                                    className="w-full relative group p-1 transition-all"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 to-white/0 group-hover:from-neon-cyan/10 group-hover:to-neon-purple/10 rounded-[20px] transition-all" />
                                    <div className="relative flex items-center gap-4 p-4 bg-white/[0.03] border border-white/5 rounded-[20px] group-hover:border-white/20 transition-all">
                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${node.color || 'bg-blue-500'} bg-opacity-20 text-white shadow-xl border border-white/10 group-hover:scale-110 transition-transform`}>
                                            {React.createElement(node.icon || Sparkles, { className: 'w-5 h-5' })}
                                        </div>
                                        <div className="text-left flex-1">
                                            <div className="text-[13px] font-black tracking-tight text-white/90 group-hover:text-white transition-colors">{node.label}</div>
                                            <div className="text-[9px] text-white/30 uppercase font-black tracking-[2px]">Component</div>
                                        </div>
                                        <Plus className="w-4 h-4 text-white/10 group-hover:text-neon-cyan transition-colors" />
                                    </div>
                                </button>
                            ))}

                            <button
                                onClick={() => setIsNodeDesignerOpen(true)}
                                className="w-full mt-4 flex items-center justify-center gap-3 p-4 bg-white/5 border-2 border-dashed border-white/10 rounded-[24px] hover:bg-white/10 hover:border-white/20 text-white/40 hover:text-white transition-all group"
                            >
                                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                                <span className="text-[10px] font-black uppercase tracking-[3px]">Custom Logic</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Canvas Area */}
            <div className="flex-1 relative flex flex-col">
                {/* Header Bar */}
                <div className="h-20 bg-[#0A0B14]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-8 z-30">
                    <div className="flex items-center gap-6">
                        {!isSidebarOpen && (
                            <button
                                onClick={() => setIsSidebarOpen(true)}
                                className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group"
                            >
                                <Settings2 className="w-5 h-5 text-neon-cyan group-hover:rotate-180 transition-transform duration-700" />
                            </button>
                        )}
                        <div className="flex flex-col">
                            <input
                                type="text"
                                value={flowName}
                                onChange={(e) => setFlowName(e.target.value)}
                                className="bg-transparent border-none text-2xl font-black tracking-tighter focus:outline-none focus:ring-0 text-white min-w-[300px] placeholder:text-white/10"
                                placeholder="Untitled Experience"
                            />
                            <div className="flex items-center gap-2 text-[10px] font-black text-white/20 uppercase tracking-[2px]">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                                Live Editing Active
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/5">
                            <button
                                onClick={() => setIsTemplatesOpen(true)}
                                className="px-5 py-2.5 rounded-xl hover:bg-white/5 text-[10px] font-black uppercase tracking-[2px] transition-all flex items-center gap-2"
                            >
                                <LayoutTemplate className="w-4 h-4 text-blue-400" />
                                Assets
                            </button>
                            <button
                                onClick={() => setIsPreviewOpen(true)}
                                className="px-5 py-2.5 rounded-xl bg-neon-blue/10 text-neon-blue border border-neon-blue/20 text-[10px] font-black uppercase tracking-[2px] transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(0,112,255,0.2)]"
                            >
                                <Play className="w-4 h-4 fill-current" />
                                Run Logic
                            </button>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="bg-white text-black px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-[3px] hover:bg-neon-cyan transition-all disabled:opacity-50 hover:shadow-[0_0_30px_rgba(0,243,255,0.4)] transform active:scale-95"
                        >
                            {isSaving ? "Encrypting..." : "Sync Experience"}
                        </button>
                    </div>
                </div>

                <div className="flex-1 relative">
                    <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onNodeClick={onNodeClick}
                        nodeTypes={nodeTypes}
                        edgeTypes={edgeTypes}
                        defaultEdgeOptions={{
                            type: 'thread',
                            animated: true
                        }}
                        fitView
                        className="bg-[#0A0B14]"
                    >
                        <Background
                            color="#ffffff"
                            gap={32}
                            size={1}
                            variant="lines"
                            style={{ opacity: 0.03 }}
                        />
                        
                        <Controls className="!bg-black/60 !backdrop-blur-3xl !border-white/10 !rounded-[24px] !shadow-2xl m-8 !flex !flex-col !gap-2 !p-2" />
                    </ReactFlow>
                </div>

                {/* Glassmorphism Floating Properties Panel */}
                {selectedNode && (
                    <div className="absolute right-8 top-24 bottom-24 w-[400px] bg-black/40 backdrop-blur-3xl border border-white/10 rounded-[40px] shadow-[0_40px_100px_rgba(0,0,0,0.6)] flex flex-col z-50 animate-in fade-in slide-in-from-right-12 duration-500">
                        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.02] rounded-t-[40px]">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${FULL_REGISTRY[selectedNode.data.type]?.color || 'bg-blue-500'} bg-opacity-20 text-white shadow-inner border border-white/10`}>
                                    {React.createElement(FULL_REGISTRY[selectedNode.data.type]?.icon || Sparkles, { className: 'w-6 h-6' })}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black uppercase tracking-[3px] text-neon-cyan">Configuration</span>
                                    <span className="font-black text-xl tracking-tight leading-tight text-white">{selectedNode.data.label}</span>
                                </div>
                            </div>
                            <button onClick={() => setSelectedNode(null)} className="p-2.5 hover:bg-white/5 rounded-full text-white/20 hover:text-white transition-all">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                            <div className="space-y-8">
                                {FULL_REGISTRY[selectedNode.data.type]?.fields?.map((field) => (
                                    <div key={field.name} className="space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
                                        <label className="text-[10px] font-black uppercase tracking-[3px] text-white/30 ml-1">{field.label}</label>

                                        {field.type === 'text' && (
                                            <div className="relative group">
                                                <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-2xl opacity-0 group-focus-within:opacity-20 blur transition-all" />
                                                <input
                                                    type="text"
                                                    placeholder={field.placeholder}
                                                    value={selectedNode.data.config?.[field.name] || ''}
                                                    onChange={(e) => updateNodeConfig(selectedNode.id, field.name, e.target.value)}
                                                    className="relative w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4.5 text-sm focus:outline-none focus:border-neon-cyan/50 transition-all text-white placeholder:text-white/10 shadow-inner"
                                                />
                                            </div>
                                        )}

                                        {field.type === 'textarea' && (
                                            <div className="relative group">
                                                <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-2xl opacity-0 group-focus-within:opacity-20 blur transition-all" />
                                                <textarea
                                                    placeholder={field.placeholder}
                                                    rows={6}
                                                    value={selectedNode.data.config?.[field.name] || ''}
                                                    onChange={(e) => updateNodeConfig(selectedNode.id, field.name, e.target.value)}
                                                    className="relative w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4.5 text-sm focus:outline-none focus:border-neon-cyan/50 transition-all text-white placeholder:text-white/10 resize-none leading-relaxed shadow-inner"
                                                />
                                            </div>
                                        )}

                                        {field.type === 'select' && (
                                            <div className="relative group">
                                                <div className="absolute -inset-0.5 bg-gradient-to-r from-neon-cyan to-neon-purple rounded-2xl opacity-0 group-focus-within:opacity-20 blur transition-all" />
                                                <select
                                                    value={selectedNode.data.config?.[field.name] || ''}
                                                    onChange={(e) => updateNodeConfig(selectedNode.id, field.name, e.target.value)}
                                                    className="relative w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4.5 text-sm focus:outline-none focus:border-neon-cyan/50 transition-all text-white appearance-none cursor-pointer shadow-inner"
                                                >
                                                    {field.options?.map(opt => (
                                                        <option key={opt} value={opt.toLowerCase()} className="bg-[#0A0B14] text-white py-2">{opt}</option>
                                                    ))}
                                                </select>
                                                <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 rotate-90 pointer-events-none" />
                                            </div>
                                        )}

                                        {field.type === 'boolean' && (
                                            <label className="flex items-center justify-between p-5 bg-white/[0.02] border border-white/5 rounded-2xl cursor-pointer hover:bg-white/[0.05] transition-all group">
                                                <span className="text-sm font-bold text-white/60 group-hover:text-white transition-colors">Enabled Action</span>
                                                <div className="relative inline-flex items-center">
                                                    <input
                                                        type="checkbox"
                                                        checked={!!selectedNode.data.config?.[field.name]}
                                                        onChange={(e) => updateNodeConfig(selectedNode.id, field.name, e.target.checked)}
                                                        className="sr-only peer"
                                                    />
                                                    <div className="w-14 h-7 bg-white/10 rounded-full peer peer-checked:bg-gradient-to-r peer-checked:from-neon-cyan peer-checked:to-neon-blue after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-7 shadow-inner"></div>
                                                </div>
                                            </label>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-8 border-t border-white/5 bg-white/[0.01] rounded-b-[40px]">
                            <button
                                onClick={() => {
                                    setNodes(nds => nds.filter(n => n.id !== selectedNode.id));
                                    setSelectedNode(null);
                                }}
                                className="w-full flex items-center justify-center gap-3 py-4.5 bg-red-500/5 text-red-500/60 border border-red-500/10 rounded-2xl hover:bg-red-500 hover:text-white transition-all text-[10px] font-black uppercase tracking-[3px] hover:shadow-[0_0_30px_rgba(239,68,68,0.2)]"
                            >
                                <Trash className="w-4 h-4" />
                                Terminate Block
                            </button>
                        </div>
                    </div>
                )}

                {/* Templates Library Modal */}
                {isTemplatesOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-black/80 backdrop-blur-2xl animate-in fade-in duration-500">
                        <div className="w-full max-w-5xl bg-[#0A0B14] border border-white/10 rounded-[48px] shadow-[0_0_150px_rgba(0,0,0,1)] overflow-hidden flex flex-col max-h-[90vh]">
                            <div className="p-10 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                                <div className="flex items-center gap-6">
                                    <div className="w-16 h-16 bg-neon-blue/20 rounded-[24px] flex items-center justify-center text-neon-blue shadow-[0_0_30px_rgba(0,112,255,0.2)] border border-neon-blue/20">
                                        <LayoutTemplate className="w-8 h-8" />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black tracking-tighter text-white">Experience Library</h2>
                                        <p className="text-[10px] text-white/30 font-black mt-1 uppercase tracking-[4px]">Advanced Logic Templates</p>
                                    </div>
                                </div>
                                <button onClick={() => setIsTemplatesOpen(false)} className="p-3 hover:bg-white/5 rounded-full transition-colors text-surface-400">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {FLOW_TEMPLATES.map((tpl) => (
                                    <div
                                        key={tpl.id}
                                        className="group p-6 bg-white/[0.02] border border-white/5 rounded-[32px] hover:border-blue-500/40 hover:bg-white/[0.04] transition-all flex flex-col gap-5 relative overflow-hidden cursor-pointer"
                                        onClick={() => importTemplate(tpl)}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="p-4 bg-white/[0.05] rounded-2xl group-hover:bg-blue-500 group-hover:text-white transition-all shadow-lg">
                                                <Settings2 className="w-6 h-6" />
                                            </div>
                                            <div className="px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full text-[10px] font-black uppercase tracking-widest">Popular</div>
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black tracking-tight mb-1">{tpl.name}</h3>
                                            <p className="text-sm text-surface-500 leading-relaxed font-medium">{tpl.description}</p>
                                        </div>
                                        <button className="mt-auto flex items-center gap-2 py-3.5 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest group-hover:bg-blue-500 group-hover:text-white transition-all">
                                            Import Template
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Node Designer Modal */}
                {isNodeDesignerOpen && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl animate-in zoom-in duration-300">
                        <div className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-[40px] shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col">
                            <div className="p-8 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-black tracking-tight">Block Designer</h2>
                                    <p className="text-[10px] text-surface-500 font-black uppercase tracking-widest mt-1">Create unique node properties</p>
                                </div>
                                <button onClick={() => setIsNodeDesignerOpen(false)} className="text-surface-400 p-2 hover:bg-white/5 rounded-full">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-8 space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-surface-500">Block Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Email Collector"
                                        value={newNodeDef.label}
                                        onChange={e => setNewNodeDef({ ...newNodeDef, label: e.target.value })}
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-orange-500/50"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-surface-500">Default Fields</label>
                                    <div className="space-y-2">
                                        <button
                                            onClick={() => setNewNodeDef({ ...newNodeDef, fields: [...newNodeDef.fields, { name: 'f' + Date.now(), type: 'text', label: 'New Input' }] })}
                                            className="w-full py-3 border border-dashed border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all text-surface-400"
                                        >
                                            + Add Property Field
                                        </button>
                                        {newNodeDef.fields.map((f, i) => (
                                            <div key={i} className="flex gap-2">
                                                <input
                                                    value={f.label}
                                                    onChange={e => {
                                                        const fds = [...newNodeDef.fields];
                                                        fds[i].label = e.target.value;
                                                        setNewNodeDef({ ...newNodeDef, fields: fds });
                                                    }}
                                                    placeholder="Field Label"
                                                    className="flex-1 bg-white/[0.03] border border-white/10 rounded-xl px-3 py-2 text-xs"
                                                />
                                                <button
                                                    onClick={() => {
                                                        const fds = newNodeDef.fields.filter((_, idx) => idx !== i);
                                                        setNewNodeDef({ ...newNodeDef, fields: fds });
                                                    }}
                                                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                                                >
                                                    <Trash className="w-3 h-3" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={saveCustomNode}
                                    className="w-full py-4 bg-orange-600 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-orange-500 transition-all hover:-translate-y-1"
                                >
                                    Register Block Type
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <FlowSimulator
                    isOpen={isPreviewOpen}
                    onClose={() => setIsPreviewOpen(false)}
                    nodes={nodes}
                    edges={edges}
                />
            </div>
        </div>
    );
};

export default FlowBuilder;
