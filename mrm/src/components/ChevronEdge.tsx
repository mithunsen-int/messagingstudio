import { BaseEdge, EdgeLabelRenderer, getBezierPath, useReactFlow } from '@xyflow/react';
import { ChevronRight, X } from 'lucide-react';
import { useState } from 'react';

export default function ChevronEdge({ id, sourceX, sourceY, targetX, targetY, style }) {
  const [hovered, setHovered] = useState(false);
  const { setEdges } = useReactFlow();

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
  });

  const handleDoubleClick = () => {
    setEdges((eds) => eds.filter((e) => e.id !== id));
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setEdges((eds) => eds.filter((e) => e.id !== id));
  };

  // Calculate angle for chevron direction
  const angle = hovered ? 0 : (Math.atan2(targetY - sourceY, targetX - sourceX) * 180) / Math.PI;

  return (
    <>
      <g
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onDoubleClick={handleDoubleClick}
        style={{ cursor: 'pointer' }}
      >
        <BaseEdge path={edgePath} style={style} />
      </g>
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px) rotate(${angle}deg)`,
            pointerEvents: hovered ? 'all' : 'none',
            cursor: hovered ? 'pointer' : 'default',
            background: 'transparent',
            borderRadius: '9999px',
            padding: '2px',
            boxShadow: '0 0 2px rgba(0,0,0,0.2)',
            zIndex: -1,
          }}
        >
          {hovered ? <X size={14} /> : <ChevronRight size={14} color="#9e9c9c" />}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
