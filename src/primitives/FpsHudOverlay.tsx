import React from 'react';
import {
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { HudType } from '../types/storyboard';

interface FpsHudOverlayProps {
  mode: HudType;
  accentColor: string;
  checklist?: string[];
}

const FpsDropGauge: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 140 },
  });

  const dropProgress = interpolate(
    frame,
    [Math.round(fps * 0.35), Math.max(Math.round(durationInFrames * 0.55), Math.round(fps * 1.4))],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    }
  );

  const currentFps = Math.round(interpolate(dropProgress, [0, 1], [60, 18]));
  const isCritical = currentFps <= 28;
  const activeColor = isCritical ? '#EF4444' : '#38BDF8';

  const jitterX = isCritical ? Math.sin(frame * 0.85) * 3.5 : 0;
  const jitterY = isCritical ? Math.cos(frame * 1.05) * 2.5 : 0;
  const alertBlink = isCritical ? 0.68 + 0.32 * Math.sin(frame * 0.35) : 1;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const fillRatio = interpolate(currentFps, [0, 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dashOffset = circumference * (1 - fillRatio);

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        right: 64,
        bottom: 430,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity: enter,
        transform: `translate3d(${jitterX.toFixed(2)}px, ${(
          interpolate(enter, [0, 1], [32, 0]) + jitterY
        ).toFixed(2)}px, 0)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 32,
          padding: '26px 36px',
          borderRadius: 28,
          backgroundColor: 'rgba(9, 13, 24, 0.84)',
          border: `2px solid ${activeColor}88`,
          boxShadow: `0 20px 50px rgba(0, 0, 0, 0.55), 0 0 36px ${activeColor}26`,
        }}
      >
        <div style={{ position: 'relative', width: 156, height: 156 }}>
          <svg width={156} height={156} viewBox="0 0 156 156">
            <circle
              cx={78}
              cy={78}
              r={radius}
              fill="none"
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth={12}
            />
            <circle
              cx={78}
              cy={78}
              r={radius}
              fill="none"
              stroke={activeColor}
              strokeWidth={12}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 78 78)"
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontSize: 44,
                fontWeight: 800,
                color: activeColor,
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {currentFps}
            </span>
            <span
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: '#CBD5E1',
                letterSpacing: '0.08em',
                marginTop: 4,
              }}
            >
              FPS
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              opacity: alertBlink,
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: activeColor,
                boxShadow: `0 0 12px ${activeColor}`,
              }}
            />
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.08em',
                color: activeColor,
              }}
            >
              {isCritical ? 'RE-RENDER OVERLOAD' : 'MONITORING'}
            </span>
          </div>

          <div
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: '#F8FAFC',
              lineHeight: 1.25,
            }}
          >
            {isCritical ? 'Khung hình tụt sâu' : 'Đang đo hiệu năng'}
          </div>
          <div
            style={{
              fontSize: 24,
              fontWeight: 500,
              color: '#94A3B8',
            }}
          >
            {isCritical ? 'Render thừa toàn bộ tree' : 'React Commit Profiler'}
          </div>
        </div>
      </div>
    </div>
  );
};

const FpsBoostHud: React.FC<{ accentColor: string; checklist: string[] }> = ({
  accentColor,
  checklist,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const curveLength = 340;
  const curveDraw = interpolate(frame, [Math.round(fps * 0.2), Math.round(fps * 1.1)], [curveLength, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const displayFps = Math.round(
    interpolate(frame, [Math.round(fps * 0.2), Math.round(fps * 0.9)], [24, 60], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  const items = checklist.slice(0, 3);
  const popIntervalFrames = Math.round(fps * 0.45);
  const popStartBase = Math.round(fps * 0.45);

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        right: 64,
        bottom: 430,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        pointerEvents: 'none',
        opacity: cardEnter,
        transform: `translate3d(0, ${interpolate(cardEnter, [0, 1], [36, 0]).toFixed(2)}px, 0)`,
      }}
    >
      {/* 60 FPS Steady Graph Card */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '22px 30px',
          borderRadius: 24,
          backgroundColor: 'rgba(9, 13, 24, 0.84)',
          border: '2px solid rgba(16, 185, 129, 0.55)',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.48)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span
            style={{
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: '0.08em',
              color: '#34D399',
            }}
          >
            OPTIMIZED PIPELINE
          </span>
          <span
            style={{
              fontSize: 44,
              fontWeight: 800,
              color: '#F8FAFC',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {displayFps} <span style={{ fontSize: 26, color: '#34D399' }}>FPS</span>
          </span>
        </div>

        <svg width={320} height={84} viewBox="0 0 320 84">
          <defs>
            <linearGradient id="fpsLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={accentColor} />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          <path
            d="M 10 68 C 70 66, 105 26, 165 22 C 225 18, 260 18, 310 18"
            fill="none"
            stroke="rgba(16, 185, 129, 0.2)"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <path
            d="M 10 68 C 70 66, 105 26, 165 22 C 225 18, 260 18, 310 18"
            fill="none"
            stroke="url(#fpsLineGrad)"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={curveLength}
            strokeDashoffset={curveDraw}
          />
        </svg>
      </div>

      {/* Checklist Cards with Pop SFX */}
      {items.map((item, idx) => {
        const triggerFrame = popStartBase + idx * popIntervalFrames;
        const itemEnter = spring({
          frame: Math.max(0, frame - triggerFrame),
          fps,
          config: { damping: 16, stiffness: 150 },
        });

        return (
          <React.Fragment key={item}>
            <Sequence from={triggerFrame} durationInFrames={Math.round(fps * 0.25)}>
              <Audio src={staticFile('assets/sfx/pop.wav')} volume={0.16} />
            </Sequence>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                padding: '18px 26px',
                borderRadius: 20,
                backgroundColor: 'rgba(15, 23, 42, 0.86)',
                border: `1.5px solid ${accentColor}55`,
                opacity: itemEnter,
                transform: `translate3d(${interpolate(itemEnter, [0, 1], [-48, 0]).toFixed(2)}px, 0, 0)`,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  backgroundColor: '#10B981',
                  color: '#04120C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                ✓
              </div>
              <span
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  color: '#F8FAFC',
                  lineHeight: 1.3,
                }}
              >
                {item}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const FpsHudOverlay: React.FC<FpsHudOverlayProps> = ({
  mode,
  accentColor,
  checklist = [],
}) => {
  if (mode === 'fps-drop') {
    return <FpsDropGauge />;
  }
  return <FpsBoostHud accentColor={accentColor} checklist={checklist} />;
};
