import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface VisualProps {
  accentColor: string;
}

const STAGE_CARD_STYLE: React.CSSProperties = {
  width: '100%',
  height: '100%',
  borderRadius: 32,
  backgroundColor: 'rgba(9, 14, 34, 0.72)',
  border: '1.5px solid rgba(148, 163, 184, 0.2)',
  boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
};

export const CosmosIntroVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const galaxyRot = frame * 0.25;

  const earthSeconds = frame / fps;
  const shipSeconds = (frame / fps) * 0.35;

  const earthSecAngle = earthSeconds * 60;
  const earthMinAngle = earthSeconds * 8;
  const shipSecAngle = shipSeconds * 60;
  const shipMinAngle = shipSeconds * 8;

  return (
    <div style={{ ...STAGE_CARD_STYLE, opacity: enter }}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Background Spiral Galaxy */}
        <g transform={`translate(480, 290) rotate(${galaxyRot.toFixed(2)})`} opacity={0.45}>
          <circle r={210} fill="none" stroke="#818CF8" strokeWidth={2} strokeDasharray="12 16" />
          <circle r={150} fill="none" stroke="#38BDF8" strokeWidth={2.5} strokeDasharray="18 12" />
          <circle r={92} fill="none" stroke={accentColor} strokeWidth={2} strokeDasharray="8 10" />
          <circle r={34} fill={accentColor} opacity={0.5} />
        </g>

        {/* Left Clock: Earth (Normal speed) */}
        <g transform="translate(260, 520)">
          <rect
            x={-175}
            y={-215}
            width={350}
            height={420}
            rx={28}
            fill="rgba(15, 23, 42, 0.88)"
            stroke="#38BDF8"
            strokeWidth={2.5}
          />
          <text
            x={0}
            y={-162}
            textAnchor="middle"
            fill="#38BDF8"
            fontSize={24}
            fontWeight={800}
          >
            TRÁI ĐẤT (1.0x)
          </text>
          <circle cx={0} cy={-10} r={112} fill="#070B1E" stroke="#38BDF8" strokeWidth={6} />
          {Array.from({ length: 12 }, (_, idx) => {
            const ang = (idx * 30 * Math.PI) / 180;
            return (
              <line
                key={idx}
                x1={Math.sin(ang) * 92}
                y1={-10 - Math.cos(ang) * 92}
                x2={Math.sin(ang) * 104}
                y2={-10 - Math.cos(ang) * 104}
                stroke="#94A3B8"
                strokeWidth={3}
              />
            );
          })}
          <line
            x1={0}
            y1={-10}
            x2={0}
            y2={-74}
            stroke="#E2E8F0"
            strokeWidth={6}
            strokeLinecap="round"
            transform={`rotate(${earthMinAngle.toFixed(2)} 0 -10)`}
          />
          <line
            x1={0}
            y1={-10}
            x2={0}
            y2={-94}
            stroke="#38BDF8"
            strokeWidth={4}
            strokeLinecap="round"
            transform={`rotate(${earthSecAngle.toFixed(2)} 0 -10)`}
          />
          <circle cx={0} cy={-10} r={8} fill="#38BDF8" />
          <text
            x={0}
            y={155}
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize={38}
            fontWeight={800}
          >
            {earthSeconds.toFixed(1)}s
          </text>
        </g>

        {/* Right Clock: Spaceship (Time dilated) */}
        <g transform="translate(700, 520)">
          <rect
            x={-175}
            y={-215}
            width={350}
            height={420}
            rx={28}
            fill="rgba(15, 23, 42, 0.88)"
            stroke={accentColor}
            strokeWidth={2.5}
          />
          <text
            x={0}
            y={-162}
            textAnchor="middle"
            fill={accentColor}
            fontSize={24}
            fontWeight={800}
          >
            TÀU VŨ TRỤ (0.35x)
          </text>
          <circle cx={0} cy={-10} r={112} fill="#070B1E" stroke={accentColor} strokeWidth={6} />
          {Array.from({ length: 12 }, (_, idx) => {
            const ang = (idx * 30 * Math.PI) / 180;
            return (
              <line
                key={idx}
                x1={Math.sin(ang) * 92}
                y1={-10 - Math.cos(ang) * 92}
                x2={Math.sin(ang) * 104}
                y2={-10 - Math.cos(ang) * 104}
                stroke="#94A3B8"
                strokeWidth={3}
              />
            );
          })}
          <line
            x1={0}
            y1={-10}
            x2={0}
            y2={-74}
            stroke="#E2E8F0"
            strokeWidth={6}
            strokeLinecap="round"
            transform={`rotate(${shipMinAngle.toFixed(2)} 0 -10)`}
          />
          <line
            x1={0}
            y1={-10}
            x2={0}
            y2={-94}
            stroke={accentColor}
            strokeWidth={4}
            strokeLinecap="round"
            transform={`rotate(${shipSecAngle.toFixed(2)} 0 -10)`}
          />
          <circle cx={0} cy={-10} r={8} fill={accentColor} />
          <text
            x={0}
            y={155}
            textAnchor="middle"
            fill={accentColor}
            fontSize={38}
            fontWeight={800}
          >
            {shipSeconds.toFixed(1)}s
          </text>
        </g>
      </svg>
    </div>
  );
};

export const NewtonWorldVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cycle = ((frame % Math.round(fps * 2.2)) / Math.round(fps * 2.2));
  const dropY = interpolate(cycle, [0, 0.85, 1], [310, 620, 620], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const masterAngle = (frame / fps) * 90;

  return (
    <div style={STAGE_CARD_STYLE}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Universal Clock at Top */}
        <g transform="translate(480, 140)">
          <rect
            x={-220}
            y={-74}
            width={440}
            height={110}
            rx={22}
            fill="rgba(30, 41, 59, 0.85)"
            stroke="#38BDF8"
            strokeWidth={2.5}
          />
          <circle cx={-155} cy={-19} r={34} fill="#070B1E" stroke="#38BDF8" strokeWidth={4} />
          <line
            x1={-155}
            y1={-19}
            x2={-155}
            y2={-44}
            stroke="#38BDF8"
            strokeWidth={3.5}
            strokeLinecap="round"
            transform={`rotate(${masterAngle.toFixed(2)} -155 -19)`}
          />
          <text x={35} y={-24} textAnchor="middle" fill="#F8FAFC" fontSize={26} fontWeight={800}>
            ĐỒNG HỒ VŨ TRỤ
          </text>
          <text x={35} y={12} textAnchor="middle" fill="#94A3B8" fontSize={21} fontWeight={600}>
            Chạy đều tuyệt đối mọi nơi
          </text>
        </g>

        {/* Isometric Fixed Space Box */}
        <g transform="translate(480, 480)">
          <polygon
            points="-260,-150 0,-250 260,-150 0,-50"
            fill="rgba(56, 189, 248, 0.08)"
            stroke="#38BDF8"
            strokeWidth={2.5}
          />
          <polygon
            points="-260,-150 0,-50 0,210 -260,110"
            fill="rgba(56, 189, 248, 0.05)"
            stroke="#38BDF8"
            strokeWidth={2.5}
          />
          <polygon
            points="260,-150 0,-50 0,210 260,110"
            fill="rgba(56, 189, 248, 0.12)"
            stroke="#38BDF8"
            strokeWidth={2.5}
          />
          <line x1={0} y1={-250} x2={0} y2={210} stroke="rgba(148,163,184,0.3)" strokeDasharray="8 8" strokeWidth={2} />
        </g>

        {/* Falling Sphere */}
        <line x1={480} y1={310} x2={480} y2={dropY} stroke={accentColor} strokeDasharray="6 6" strokeWidth={3} />
        <circle cx={480} cy={dropY} r={28} fill={accentColor} stroke="#FFFFFF" strokeWidth={3} />

        {/* Bottom Caption Badge */}
        <rect
          x={130}
          y={750}
          width={700}
          height={74}
          rx={18}
          fill="rgba(15, 23, 42, 0.9)"
          stroke="rgba(148, 163, 184, 0.35)"
          strokeWidth={2}
        />
        <text x={480} y={796} textAnchor="middle" fill="#E2E8F0" fontSize={26} fontWeight={700}>
          Cơ học Newton: Khung không gian bất biến
        </text>
      </svg>
    </div>
  );
};

export const LightSpeedConstVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cycle = ((frame % Math.round(fps * 2.2)) / Math.round(fps * 2.2));
  const beamX = interpolate(cycle, [0, 0.92, 1], [230, 860, 860], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shipX = interpolate(cycle, [0, 0.92, 1], [150, 520, 520], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={STAGE_CARD_STYLE}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Top Track: Stationary Observer */}
        <rect x={55} y={70} width={850} height={270} rx={24} fill="rgba(15, 23, 42, 0.8)" stroke="#38BDF8" strokeWidth={2} />
        <text x={90} y={118} fill="#38BDF8" fontSize={24} fontWeight={800}>
          1. NGƯỜI ĐỨNG YÊN (v = 0)
        </text>
        <line x1={90} y1={260} x2={870} y2={260} stroke="rgba(148, 163, 184, 0.3)" strokeWidth={3} />
        {/* Flashlight / Person */}
        <circle cx={155} cy={205} r={22} fill="#38BDF8" />
        <rect x={140} y={228} width={30} height={32} rx={8} fill="#38BDF8" />
        {/* Photon Beam */}
        <line x1={180} y1={215} x2={beamX} y2={215} stroke={accentColor} strokeWidth={8} strokeLinecap="round" opacity={0.75} />
        <circle cx={beamX} cy={215} r={16} fill={accentColor} />
        <text x={beamX - 20} y={182} textAnchor="middle" fill={accentColor} fontSize={24} fontWeight={800}>
          c
        </text>

        {/* Bottom Track: Fast Spaceship */}
        <rect x={55} y={385} width={850} height={270} rx={24} fill="rgba(15, 23, 42, 0.8)" stroke="#818CF8" strokeWidth={2} />
        <text x={90} y={433} fill="#A5B4FC" fontSize={24} fontWeight={800}>
          2. PHI THUYỀN PHÓNG NHANH (v = 0.8c)
        </text>
        <line x1={90} y1={575} x2={870} y2={575} stroke="rgba(148, 163, 184, 0.3)" strokeWidth={3} />
        {/* Spaceship */}
        <g transform={`translate(${shipX.toFixed(2)}, 525)`}>
          <polygon points="-55,-20 45,0 -55,20 -38,0" fill="#818CF8" stroke="#E0E7FF" strokeWidth={2} />
        </g>
        {/* Photon Beam — reaches the EXACT SAME X! */}
        <line x1={shipX + 45} y1={525} x2={beamX} y2={525} stroke={accentColor} strokeWidth={8} strokeLinecap="round" opacity={0.75} />
        <circle cx={beamX} cy={525} r={16} fill={accentColor} />

        {/* Vertical Alignment Guide proving equal light speed */}
        <line
          x1={beamX}
          y1={190}
          x2={beamX}
          y2={550}
          stroke={accentColor}
          strokeDasharray="8 8"
          strokeWidth={3}
        />

        {/* Constant c Summary Box */}
        <rect
          x={90}
          y={700}
          width={780}
          height={120}
          rx={22}
          fill="rgba(250, 204, 21, 0.14)"
          stroke={accentColor}
          strokeWidth={2.5}
        />
        <text x={480} y={750} textAnchor="middle" fill={accentColor} fontSize={32} fontWeight={800}>
          Tốc độ ánh sáng c = 300.000 km/s
        </text>
        <text x={480} y={794} textAnchor="middle" fill="#F8FAFC" fontSize={25} fontWeight={600}>
          Luôn bằng nhau — KHÔNG cộng thêm tốc độ tàu!
        </text>
      </svg>
    </div>
  );
};

export const LightClockVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalFrames = Math.round(fps * 4.5);
  const tSec = (frame % totalFrames) / fps;

  // Stationary clock: 1 full bounce every 1.1s
  const statPeriod = 1.1;
  const statCycles = tSec / statPeriod;
  const statPhase = statCycles % 1;
  const statY = statPhase < 0.5
    ? interpolate(statPhase, [0, 0.5], [140, 315])
    : interpolate(statPhase, [0.5, 1], [315, 140]);
  const statTicks = Math.floor(statCycles) + 1;

  // Moving clock: hypotenuse is ~1.8x longer -> 1 full bounce every 1.98s
  const movPeriod = 1.98;
  const movCycles = tSec / movPeriod;
  const movPhase = movCycles % 1;
  const movY = movPhase < 0.5
    ? interpolate(movPhase, [0, 0.5], [510, 685])
    : interpolate(movPhase, [0.5, 1], [685, 510]);
  const movTicks = Math.floor(movCycles) + 1;

  const mirrorX = interpolate(tSec, [0, 4.5], [150, 740], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Build zigzag trail points up to current tSec
  const trailPoints: string[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const sampleT = (tSec * i) / steps;
    const x = interpolate(sampleT, [0, 4.5], [150, 740]);
    const ph = (sampleT / movPeriod) % 1;
    const y = ph < 0.5
      ? interpolate(ph, [0, 0.5], [510, 685])
      : interpolate(ph, [0.5, 1], [685, 510]);
    trailPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <div style={STAGE_CARD_STYLE}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Top Half: Stationary Light Clock */}
        <rect x={45} y={40} width={870} height={330} rx={24} fill="rgba(15, 23, 42, 0.84)" stroke="#38BDF8" strokeWidth={2.5} />
        <text x={80} y={88} fill="#38BDF8" fontSize={25} fontWeight={800}>
          ĐỨNG YÊN: Tia sáng đi thẳng đứng
        </text>
        <rect x={710} y={58} width={175} height={46} rx={12} fill="rgba(56, 189, 248, 0.2)" />
        <text x={797} y={90} textAnchor="middle" fill="#38BDF8" fontSize={24} fontWeight={800}>
          Nhịp: {statTicks}
        </text>

        {/* Mirrors */}
        <rect x={370} y={124} width={160} height={14} rx={7} fill="#94A3B8" />
        <rect x={370} y={318} width={160} height={14} rx={7} fill="#94A3B8" />
        <line x1={450} y1={140} x2={450} y2={315} stroke="rgba(250, 204, 21, 0.35)" strokeWidth={4} strokeDasharray="6 6" />
        <circle cx={450} cy={statY} r={15} fill={accentColor} stroke="#FFFFFF" strokeWidth={3} />

        {/* Bottom Half: Moving Light Clock */}
        <rect x={45} y={405} width={870} height={350} rx={24} fill="rgba(15, 23, 42, 0.84)" stroke={accentColor} strokeWidth={2.5} />
        <text x={80} y={453} fill={accentColor} fontSize={25} fontWeight={800}>
          BAY 0.85c: Tia sáng phải đi đường chéo
        </text>
        <rect x={710} y={423} width={175} height={46} rx={12} fill="rgba(250, 204, 21, 0.2)" />
        <text x={797} y={455} textAnchor="middle" fill={accentColor} fontSize={24} fontWeight={800}>
          Nhịp: {movTicks}
        </text>

        {/* Zigzag light path */}
        {trailPoints.length > 1 ? (
          <polyline
            points={trailPoints.join(' ')}
            fill="none"
            stroke={accentColor}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.78}
          />
        ) : null}

        {/* Moving Mirrors */}
        <rect x={mirrorX - 70} y={494} width={140} height={14} rx={7} fill="#CBD5E1" />
        <rect x={mirrorX - 70} y={688} width={140} height={14} rx={7} fill="#CBD5E1" />
        <circle cx={mirrorX} cy={movY} r={15} fill={accentColor} stroke="#FFFFFF" strokeWidth={3} />

        {/* Bottom Insight */}
        <rect x={60} y={785} width={840} height={66} rx={16} fill="rgba(250, 204, 21, 0.14)" stroke={accentColor} strokeWidth={2} />
        <text x={480} y={827} textAnchor="middle" fill="#F8FAFC" fontSize={23} fontWeight={700}>
          Quãng đường dài hơn + tốc độ c không đổi → Tích tắc chậm đi!
        </text>
      </svg>
    </div>
  );
};

export const LengthContractionVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [fps * 0.4, Math.max(durationInFrames * 0.78, fps * 2)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  const vOverC = interpolate(progress, [0, 1], [0, 0.92]);
  const lorentzScale = Math.sqrt(Math.max(0.08, 1 - vOverC * vOverC));
  const perceivedLength = Math.round(100 * lorentzScale);

  return (
    <div style={STAGE_CARD_STYLE}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Speedometer Bar */}
        <rect x={90} y={70} width={780} height={115} rx={22} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={2} />
        <text x={125} y={114} fill="#94A3B8" fontSize={22} fontWeight={700}>
          TỐC ĐỘ PHI THUYỀN SO VỚI TRÁI ĐẤT
        </text>
        <text x={835} y={118} textAnchor="end" fill={accentColor} fontSize={32} fontWeight={800}>
          {vOverC.toFixed(2)}c
        </text>
        <rect x={125} y={138} width={710} height={18} rx={9} fill="rgba(148, 163, 184, 0.2)" />
        <rect x={125} y={138} width={710 * (vOverC / 0.92)} height={18} rx={9} fill={accentColor} />

        {/* Warp Speed Lines */}
        {[270, 320, 490, 540].map((y, idx) => {
          const offset = ((frame * (6 + idx * 2)) % 960);
          return (
            <line
              key={y}
              x1={960 - offset}
              y1={y}
              x2={960 - offset + 120}
              y2={y}
              stroke="rgba(56, 189, 248, 0.35)"
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        })}

        {/* Contracted Spaceship Centered at (480, 405) */}
        <g transform={`translate(480, 405) scale(${lorentzScale.toFixed(4)}, 1)`}>
          <ellipse cx={0} cy={0} rx={280} ry={66} fill="rgba(56, 189, 248, 0.22)" stroke="#38BDF8" strokeWidth={5} />
          <polygon points="180,-34 300,0 180,34" fill={accentColor} />
          <ellipse cx={80} cy={-16} rx={58} ry={22} fill="#0F172A" stroke="#7DD3FC" strokeWidth={3} />
          <rect x={-295} y={-24} width={45} height={48} rx={10} fill="#F97316" />
        </g>

        {/* Measuring Ruler Below */}
        <g transform="translate(480, 560)">
          <line
            x1={-280 * lorentzScale}
            y1={0}
            x2={280 * lorentzScale}
            y2={0}
            stroke={accentColor}
            strokeWidth={4}
          />
          <line x1={-280 * lorentzScale} y1={-18} x2={-280 * lorentzScale} y2={18} stroke={accentColor} strokeWidth={4} />
          <line x1={280 * lorentzScale} y1={-18} x2={280 * lorentzScale} y2={18} stroke={accentColor} strokeWidth={4} />
        </g>

        {/* Dynamic Length Readout */}
        <rect x={165} y={630} width={630} height={160} rx={24} fill="rgba(15, 23, 42, 0.9)" stroke={accentColor} strokeWidth={2.5} />
        <text x={480} y={685} textAnchor="middle" fill="#CBD5E1" fontSize={24} fontWeight={700}>
          CHIỀU DÀI QUAN SÁT TỪ TRÁI ĐẤT
        </text>
        <text x={480} y={756} textAnchor="middle" fill={accentColor} fontSize={58} fontWeight={800}>
          {perceivedLength} mét{' '}
          <tspan fill="#94A3B8" fontSize={28}>
            (gốc 100m)
          </tspan>
        </text>
      </svg>
    </div>
  );
};
