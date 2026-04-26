import React from 'react';
import { getBezierPath, EdgeLabelRenderer, BaseEdge } from '@xyflow/react';

export default function ThreadEdge({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
}) {
    const [edgePath, labelX, labelY] = getBezierPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    return (
        <>
            {/* Background Glow */}
            <path
                id={id + '_glow'}
                style={{
                    ...style,
                    strokeWidth: 4,
                    stroke: '#f97316',
                    opacity: 0.1,
                    filter: 'blur(4px)',
                }}
                className="react-flow__edge-path"
                d={edgePath}
            />

            {/* Main Thread */}
            <BaseEdge
                path={edgePath}
                markerEnd={markerEnd}
                style={{
                    ...style,
                    strokeWidth: 2,
                    stroke: '#f97316',
                    strokeOpacity: 0.8
                }}
            />

            {/* Animated Pulse (Marching Ants effect but with a gradient pulse) */}
            <circle r="3" fill="#fb923c">
                <animateMotion
                    dur="2s"
                    repeatCount="indefinite"
                    path={edgePath}
                />
                <filter id="glow">
                    <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
                    <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </circle>
        </>
    );
}
