import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { NODE_REGISTRY } from '../../lib/nodeRegistry';

const BaseNode = ({ data, selected }) => {
    const nodeConfig = NODE_REGISTRY[data.type] || { label: 'Node', color: 'bg-surface-800', icon: () => null };
    const Icon = nodeConfig.icon;

    return (
        <div className={`
            relative min-w-[240px] group transition-all duration-500 ease-out
            ${selected ? 'scale-110 z-50' : 'hover:scale-105'}
        `}>
            {/* Neon Glow Layer */}
            {selected && (
                <div className={`absolute -inset-1 blur-2xl opacity-40 animate-pulse ${nodeConfig.color || 'bg-cyan-500'}`} />
            )}

            {/* Glass Capsule Body */}
            <div className={`
                relative flex items-center gap-3 p-4 bg-white/5 backdrop-blur-2xl border-2 rounded-[40px] shadow-2xl overflow-hidden
                ${selected ? 'border-white/40 ring-4 ring-white/10' : 'border-white/10 hover:border-white/25'}
            `}>
                {/* Node Icon Circle */}
                <div className={`
                    flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-inner
                    ${nodeConfig.color || 'bg-cyan-500'} bg-opacity-20 text-white border border-white/20
                `}>
                    <Icon className="w-5 h-5" />
                </div>

                {/* Text Content */}
                <div className="flex-1 min-w-0 pr-4">
                    <div className="text-[10px] font-black uppercase tracking-[2px] text-white/40 mb-0.5">
                        {nodeConfig.label}
                    </div>
                    <div className="text-sm font-bold text-white truncate">
                        {data.config?.label || data.config?.content || data.config?.question || "New Block"}
                    </div>
                </div>

                {/* Status Indicator */}
                <div className={`
                    w-1.5 h-1.5 rounded-full 
                    ${Object.keys(data.config || {}).length > 0 ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-white/20'}
                `} />
            </div>

            {/* Hidden Connector Handles (Small & Elegant) */}
            <Handle
                type="target"
                position={Position.Top}
                className="!w-4 !h-1 !bg-white/20 !border-none !rounded-full hover:!bg-neon-cyan !transition-all"
            />
            <Handle
                type="source"
                position={Position.Bottom}
                className="!w-4 !h-1 !bg-white/20 !border-none !rounded-full hover:!bg-neon-purple !transition-all"
            />
        </div>
    );
};

export default memo(BaseNode);
