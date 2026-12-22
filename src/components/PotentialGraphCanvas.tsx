import React, { useMemo, useState } from 'react';
import type { GraphEdge, GraphNode, GraphNodeType, ModuleId } from '../types/humanity';

const NODE_META: Record<GraphNodeType, { label: string; color: string; ring: string; bg: string }> = {
  person: { label: 'People', color: '#0B1220', ring: '#2563EB', bg: '#EFF6FF' },
  skill: { label: 'Skills', color: '#1E40AF', ring: '#3B82F6', bg: '#DBEAFE' },
  idea: { label: 'Ideas', color: '#0F766E', ring: '#0D9488', bg: '#CCFBF1' },
  problem: { label: 'Problems', color: '#9A3412', ring: '#EA580C', bg: '#FFEDD5' },
  resource: { label: 'Resources', color: '#334155', ring: '#64748B', bg: '#F1F5F9' },
  opportunity: { label: 'Opportunities', color: '#1D4ED8', ring: '#2563EB', bg: '#EFF6FF' },
};

interface PotentialGraphCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  height?: number;
  compact?: boolean;
  onNavigate?: (module: ModuleId) => void;
}

export const PotentialGraphCanvas: React.FC<PotentialGraphCanvasProps> = ({
  nodes,
  edges,
  height = 460,
  compact = false,
  onNavigate,
}) => {
  const [filterType, setFilterType] = useState<'all' | GraphNodeType>('all');
  const [selectedId, setSelectedId] = useState<string | null>(nodes[0]?.id || null);

  const visibleNodes = useMemo(
    () => (filterType === 'all' ? nodes : nodes.filter((n) => n.type === filterType || n.isUserOwned)),
    [nodes, filterType]
  );

  // Deterministic radial layout grouped by node type around the center anchor
  const positions = useMemo(() => {
    const cx = 460;
    const cy = 240;
    const pos = new Map<string, { x: number; y: number }>();

    const centerNode = visibleNodes.find((n) => n.isUserOwned && n.type === 'person') || visibleNodes[0];
    if (centerNode) {
      pos.set(centerNode.id, { x: cx, y: cy });
    }

    const others = visibleNodes.filter((n) => n.id !== centerNode?.id);
    const total = Math.max(others.length, 1);

    others.forEach((node, idx) => {
      const angle = (idx / total) * Math.PI * 2 - Math.PI / 2;
      const ringBias =
        node.type === 'skill' || node.type === 'idea'
          ? 145
          : node.type === 'problem' || node.type === 'person'
          ? 200
          : 225;
      const rx = ringBias * 1.48;
      const ry = ringBias * 0.85;
      pos.set(node.id, {
        x: Math.round(cx + Math.cos(angle) * rx),
        y: Math.round(cy + Math.sin(angle) * ry),
      });
    });

    return pos;
  }, [visibleNodes]);

  const visibleEdges = useMemo(() => {
    const idSet = new Set(visibleNodes.map((n) => n.id));
    return edges.filter((e) => idSet.has(e.from) && idSet.has(e.to));
  }, [edges, visibleNodes]);

  const selectedNode = useMemo(
    () => visibleNodes.find((n) => n.id === selectedId) || visibleNodes[0] || null,
    [visibleNodes, selectedId]
  );

  const connectedEdges = useMemo(
    () =>
      selectedNode
        ? visibleEdges.filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
        : [],
    [visibleEdges, selectedNode]
  );

  const typeCounts = useMemo(() => {
    const counts: Record<GraphNodeType, number> = {
      person: 0,
      skill: 0,
      idea: 0,
      problem: 0,
      resource: 0,
      opportunity: 0,
    };
    nodes.forEach((n) => {
      counts[n.type] += 1;
    });
    return counts;
  }, [nodes]);

  const targetModuleForType = (type: GraphNodeType): ModuleId => {
    switch (type) {
      case 'person':
        return 'matching';
      case 'skill':
        return 'potential-map';
      case 'idea':
        return 'idea-engine';
      case 'problem':
        return 'problems';
      case 'resource':
        return 'resources';
      case 'opportunity':
        return 'opportunity-radar';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              filterType === 'all'
                ? 'bg-[#0B1220] text-white'
                : 'text-slate-600 hover:text-[#0B1220] hover:bg-slate-200/70'
            }`}
          >
            All ({nodes.length})
          </button>
          {(Object.keys(NODE_META) as GraphNodeType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterType === type
                  ? 'bg-[#0B1220] text-white'
                  : 'text-slate-600 hover:text-[#0B1220] hover:bg-slate-200/70'
              }`}
            >
              {NODE_META[type].label} ({typeCounts[type]})
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 whitespace-nowrap shrink-0">
          Select any node to inspect connections
        </span>
      </div>

      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-3'}`}>
        <div className={`${compact ? '' : 'lg:col-span-2'} relative bg-[#FAF9F6] overflow-x-auto`}>
          <svg
            viewBox="0 0 920 480"
            className="w-full min-w-[640px] block"
            style={{ height: `${height}px` }}
            role="img"
            aria-label="Interactive Human Potential Graph visualization"
          >
            {/* Subtle concentric grid guides */}
            <ellipse cx="460" cy="240" rx="215" ry="125" fill="none" stroke="#E2E8F0" strokeDasharray="3 5" />
            <ellipse cx="460" cy="240" rx="330" ry="190" fill="none" stroke="#E2E8F0" strokeDasharray="3 5" />

            {/* Edges */}
            {visibleEdges.map((edge) => {
              const p1 = positions.get(edge.from);
              const p2 = positions.get(edge.to);
              if (!p1 || !p2) return null;
              const active = selectedNode && (edge.from === selectedNode.id || edge.to === selectedNode.id);
              return (
                <line
                  key={edge.id}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={edge.complementary ? '#0D9488' : active ? '#2563EB' : '#CBD5E1'}
                  strokeWidth={active ? 2.2 : edge.complementary ? 1.8 : 1.2}
                  strokeDasharray={edge.complementary ? '6 4' : undefined}
                  opacity={selectedNode && !active ? 0.35 : 0.9}
                />
              );
            })}

            {/* Nodes */}
            {visibleNodes.map((node) => {
              const p = positions.get(node.id);
              if (!p) return null;
              const meta = NODE_META[node.type];
              const isSelected = selectedNode?.id === node.id;
              const isCenter = Boolean(node.isUserOwned && node.type === 'person');
              const radius = isCenter ? 28 : isSelected ? 21 : 16;
              const shortLabel = node.label.length > 22 ? `${node.label.slice(0, 21)}…` : node.label;

              return (
                <g
                  key={node.id}
                  transform={`translate(${p.x}, ${p.y})`}
                  onClick={() => setSelectedId(node.id)}
                  style={{ cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                  aria-label={`${meta.label}: ${node.label}`}
                >
                  {isSelected && (
                    <circle r={radius + 7} fill={meta.ring} opacity={0.14} />
                  )}
                  <circle
                    r={radius}
                    fill={isCenter ? '#0B1220' : '#FFFFFF'}
                    stroke={isSelected || isCenter ? meta.ring : '#94A3B8'}
                    strokeWidth={isSelected || isCenter ? 2.5 : 1.5}
                  />
                  <circle r={isCenter ? 6 : 5} fill={isCenter ? '#60A5FA' : meta.ring} />
                  <text
                    y={radius + 16}
                    textAnchor="middle"
                    fontSize={isCenter ? 12 : 11}
                    fontWeight={isSelected || isCenter ? 700 : 500}
                    fill={isSelected || isCenter ? '#0B1220' : '#334155'}
                    style={{ fontFamily: 'DM Sans, system-ui, sans-serif' }}
                  >
                    {shortLabel}
                  </text>
                  <text
                    y={radius + 29}
                    textAnchor="middle"
                    fontSize={9.5}
                    fill="#64748B"
                    style={{ fontFamily: 'IBM Plex Mono, monospace' }}
                  >
                    {meta.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className={`p-5 bg-white ${compact ? 'border-t' : 'border-t lg:border-t-0 lg:border-l'} border-slate-200 flex flex-col justify-between`}>
          {selectedNode ? (
            <div>
              <div className="text-xs font-medium text-slate-500 mb-1.5">
                {NODE_META[selectedNode.type].label}
                {selectedNode.visibility ? ` · ${selectedNode.visibility}` : ''}
              </div>
              <h4 className="text-lg font-bold text-[#0B1220] leading-snug">
                {selectedNode.label}
              </h4>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {selectedNode.summary}
              </p>

              <div className="mt-5 pt-4 border-t border-slate-200">
                <div className="text-xs font-semibold text-slate-700 mb-2.5">
                  Relationships ({connectedEdges.length})
                </div>
                {connectedEdges.length === 0 ? (
                  <p className="text-xs text-slate-500">No direct links shown in this filter view.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {connectedEdges.slice(0, 6).map((edge) => {
                      const otherId = edge.from === selectedNode.id ? edge.to : edge.from;
                      const other = nodes.find((n) => n.id === otherId);
                      if (!other) return null;
                      return (
                        <li key={edge.id} className="text-xs flex items-start justify-between gap-2 pb-2 border-b border-slate-100 last:border-0">
                          <div>
                            <button
                              type="button"
                              onClick={() => setSelectedId(other.id)}
                              className="font-semibold text-[#0B1220] hover:text-blue-700 text-left"
                            >
                              {other.label}
                            </button>
                            <div className="text-slate-500 mt-0.5">
                              {edge.relationship}
                              {edge.complementary ? ' · Complementary bridge' : ''}
                            </div>
                          </div>
                          <span className="text-slate-400 shrink-0">{NODE_META[other.type].label}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Select a node on the graph to explore its connections.</p>
          )}

          <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">Dashed teal lines mark complementary bridges</span>
            {onNavigate && selectedNode && (
              <button
                type="button"
                onClick={() => onNavigate(targetModuleForType(selectedNode.type))}
                className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                Open module →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
