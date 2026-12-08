import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AmbientParticles } from '../../primitives/AmbientParticles';
import type { SceneItem } from '../../core/types';

interface ReactTreeDiagramSceneProps {
  scene: SceneItem;
  accentColor: string;
}

interface TreeNodeSpec {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  isStateOwnerAfter?: boolean;
}

interface TreeEdgeSpec {
  from: string;
  to: string;
  activeAfter: boolean;
}

const NODES: TreeNodeSpec[] = [
  { id: 'app', label: '<App />', x: 470, y: 70, w: 196, h: 68 },
  { id: 'header', label: '<Header />', x: 240, y: 230, w: 210, h: 66 },
  { id: 'main', label: '<Main />', x: 700, y: 230, w: 200, h: 66 },
  { id: 'list', label: '<List />', x: 170, y: 405, w: 185, h: 64 },
  { id: 'card', label: '<Card />', x: 420, y: 405, w: 185, h: 64 },
  {
    id: 'counter',
    label: '<Counter />',
    x: 680,
    y: 405,
    w: 224,
    h: 68,
    isStateOwnerAfter: true,
  },
  { id: 'footer', label: '<Footer />', x: 830, y: 555, w: 185, h: 64 },
];

const EDGES: TreeEdgeSpec[] = [
  { from: 'app', to: 'header', activeAfter: false },
  { from: 'app', to: 'main', activeAfter: false },
  { from: 'header', to: 'list', activeAfter: false },
  { from: 'main', to: 'card', activeAfter: false },
  { from: 'main', to: 'counter', activeAfter: true },
  { from: 'main', to: 'footer', activeAfter: false },
];

const NODE_MAP = new Map<string, TreeNodeSpec>(NODES.map((n) => [n.id, n]));

export const ReactTreeDiagramScene: React.FC<ReactTreeDiagramSceneProps> = ({
  scene,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const headerEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const switchFrame = Math.round(durationInFrames * 0.48);
  const isAfterPhase = frame >= switchFrame;

  const phasePulse = isAfterPhase
    ? spring({
        frame: frame - switchFrame,
        fps,
        config: { damping: 16, stiffness: 140 },
      })
    : 1;

  const pulseCycle = ((frame % Math.round(fps * 0.85)) / Math.round(fps * 0.85));
  const beforeCounter = isAfterPhase
    ? 1
    : Math.min(7, 1 + Math.floor((frame / Math.max(switchFrame * 0.72, 1)) * 7));

  const phaseColor = isAfterPhase ? '#10B981' : '#EF4444';
  const phaseTitle = isAfterPhase
    ? 'SAU: Tách State xuống <Counter />'
    : 'TRƯỚC: State đặt ở <App />';

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 20%, #172554 0%, #090D1A 55%, #04070F 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Tech grid background */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(148, 163, 184, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.06) 1px, transparent 1px)',
          backgroundSize: '68px 68px',
        }}
      />

      <AmbientParticles accentColor={isAfterPhase ? '#10B981' : accentColor} />

      {/* Top Header */}
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 64,
          right: 64,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 14,
          opacity: headerEnter,
          transform: `translate3d(0, ${interpolate(headerEnter, [0, 1], [-24, 0]).toFixed(2)}px, 0)`,
        }}
      >
        {scene.badge ? (
          <div
            style={{
              backgroundColor: accentColor,
              color: '#060A14',
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              padding: '9px 22px',
              borderRadius: 999,
            }}
          >
            {scene.badge}
          </div>
        ) : null}

        <div
          style={{
            color: '#FFFFFF',
            fontSize: 56,
            fontWeight: 800,
            lineHeight: 1.18,
          }}
        >
          {scene.headline ?? 'Tách State đúng chỗ'}
        </div>
      </div>

      {/* Phase Status Pill & Re-render Counter */}
      <div
        style={{
          position: 'absolute',
          top: 390,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          padding: '18px 26px',
          borderRadius: 22,
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          border: `2px solid ${phaseColor}88`,
          transform: `scale(${interpolate(phasePulse, [0, 1], [0.95, 1]).toFixed(4)})`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: '50%',
              backgroundColor: phaseColor,
              boxShadow: `0 0 14px ${phaseColor}`,
            }}
          />
          <span
            style={{
              color: '#F8FAFC',
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            {phaseTitle}
          </span>
        </div>

        <div
          style={{
            padding: '8px 18px',
            borderRadius: 14,
            backgroundColor: `${phaseColor}22`,
            border: `1px solid ${phaseColor}77`,
            color: phaseColor,
            fontSize: 24,
            fontWeight: 800,
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
          }}
        >
          Re-renders: {beforeCounter}
        </div>
      </div>

      {/* Interactive SVG Component Tree */}
      <div
        style={{
          position: 'absolute',
          top: 495,
          left: 40,
          right: 40,
          height: 670,
          borderRadius: 32,
          backgroundColor: 'rgba(8, 13, 26, 0.72)',
          border: '1.5px solid rgba(148, 163, 184, 0.2)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
        }}
      >
        <svg width={1000} height={670} viewBox="0 0 960 660">
          {/* Edges & Traveling Signal Pulses */}
          {EDGES.map((edge) => {
            const fromNode = NODE_MAP.get(edge.from);
            const toNode = NODE_MAP.get(edge.to);
            if (!fromNode || !toNode) {
              return null;
            }

            const x1 = fromNode.x;
            const y1 = fromNode.y + fromNode.h / 2;
            const x2 = toNode.x;
            const y2 = toNode.y - toNode.h / 2;
            const midY = (y1 + y2) / 2;
            const pathD = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;

            const isEdgeHot = !isAfterPhase || edge.activeAfter;
            const strokeColor = !isAfterPhase
              ? '#EF4444'
              : edge.activeAfter
                ? '#10B981'
                : 'rgba(148, 163, 184, 0.28)';

            const px = interpolate(pulseCycle, [0, 1], [x1, x2]);
            const py = interpolate(pulseCycle, [0, 1], [y1, y2]);

            return (
              <g key={`${edge.from}-${edge.to}`}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isEdgeHot ? 4 : 2.5}
                  strokeDasharray={isEdgeHot ? undefined : '8 8'}
                  opacity={isEdgeHot ? 0.9 : 0.6}
                />
                {isEdgeHot ? (
                  <circle
                    cx={px}
                    cy={py}
                    r={7}
                    fill={isAfterPhase ? '#34D399' : '#FCA5A5'}
                  />
                ) : null}
              </g>
            );
          })}

          {/* Component Nodes */}
          {NODES.map((node, index) => {
            const nodeSpring = spring({
              frame: Math.max(0, frame - index * 3),
              fps,
              config: { damping: 18, stiffness: 140 },
            });

            const isHot = !isAfterPhase || Boolean(node.isStateOwnerAfter);
            const blink = isHot ? 0.72 + 0.28 * Math.sin(frame * 0.28 + index) : 1;

            const borderColor = !isAfterPhase
              ? '#EF4444'
              : node.isStateOwnerAfter
                ? '#10B981'
                : '#38BDF8';

            const bgColor = !isAfterPhase
              ? 'rgba(127, 29, 29, 0.55)'
              : node.isStateOwnerAfter
                ? 'rgba(6, 78, 59, 0.75)'
                : 'rgba(15, 23, 42, 0.88)';

            const left = node.x - node.w / 2;
            const top = node.y - node.h / 2;

            return (
              <g
                key={node.id}
                opacity={nodeSpring * blink}
                transform={`translate(${node.x}, ${node.y}) scale(${interpolate(nodeSpring, [0, 1], [0.85, 1]).toFixed(3)}) translate(${-node.x}, ${-node.y})`}
              >
                <rect
                  x={left}
                  y={top}
                  width={node.w}
                  height={node.h}
                  rx={16}
                  fill={bgColor}
                  stroke={borderColor}
                  strokeWidth={isHot ? 3 : 2}
                />
                <text
                  x={node.x}
                  y={node.y + 8}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={24}
                  fontWeight={700}
                >
                  {node.label}
                </text>

                {/* Status Badge on Node */}
                {isAfterPhase && !node.isStateOwnerAfter ? (
                  <g transform={`translate(${left + node.w - 16}, ${top + 4})`}>
                    <circle r={12} fill="#0F172A" stroke="#38BDF8" strokeWidth={2} />
                    <path
                      d="M -5 0 L -1 4 L 6 -4"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
