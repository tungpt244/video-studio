import React from 'react';
import {
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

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

export const SimultaneityTrainVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cycleFrames = Math.round(fps * 3.8);
  const t = (frame % cycleFrames) / fps;

  // Train moves right at v_train, light expands from flashOrigin at c
  const flashOriginX = 420;
  const trainCenterX = 420 + t * 88;
  const trainHalfW = 240;
  const rearWallX = trainCenterX - trainHalfW;
  const frontWallX = trainCenterX + trainHalfW;

  const lightSpeed = 200;
  const leftLightX = flashOriginX - t * lightSpeed;
  const rightLightX = flashOriginX + t * lightSpeed;

  const rearHit = leftLightX <= rearWallX;
  const frontHit = rightLightX >= frontWallX;

  return (
    <div style={STAGE_CARD_STYLE}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Track */}
        <line x1={50} y1={520} x2={910} y2={520} stroke="#475569" strokeWidth={6} />
        <text x={480} y={105} textAnchor="middle" fill="#94A3B8" fontSize={24} fontWeight={700}>
          GÓC NHÌN TỪ SÂN GA: ĐOÀN TÀU ĐANG LAO SANG PHẢI →
        </text>

        {/* Flash Origin Marker */}
        <line
          x1={flashOriginX}
          y1={230}
          x2={flashOriginX}
          y2={520}
          stroke="rgba(250, 204, 21, 0.35)"
          strokeDasharray="6 6"
          strokeWidth={2.5}
        />

        {/* Glass Train Car */}
        <rect
          x={rearWallX}
          y={275}
          width={trainHalfW * 2}
          height={210}
          rx={22}
          fill="rgba(56, 189, 248, 0.12)"
          stroke="#38BDF8"
          strokeWidth={4}
        />
        <circle cx={rearWallX + 70} cy={502} r={18} fill="#94A3B8" />
        <circle cx={frontWallX - 70} cy={502} r={18} fill="#94A3B8" />

        {/* Rear & Front Wall Sensors */}
        <rect
          x={rearWallX - 6}
          y={330}
          width={14}
          height={100}
          rx={6}
          fill={rearHit ? '#10B981' : '#64748B'}
        />
        <rect
          x={frontWallX - 8}
          y={330}
          width={14}
          height={100}
          rx={6}
          fill={frontHit ? accentColor : '#64748B'}
        />

        {/* Light Waves Left & Right */}
        <line
          x1={flashOriginX}
          y1={380}
          x2={Math.max(rearWallX, leftLightX)}
          y2={380}
          stroke={accentColor}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <line
          x1={flashOriginX}
          y1={380}
          x2={Math.min(frontWallX, rightLightX)}
          y2={380}
          stroke={accentColor}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <circle cx={Math.max(rearWallX, leftLightX)} cy={380} r={12} fill={accentColor} />
        <circle cx={Math.min(frontWallX, rightLightX)} cy={380} r={12} fill={accentColor} />
        <circle cx={flashOriginX} cy={380} r={14} fill="#FFFFFF" />

        {/* Hit Status Badges */}
        {rearHit ? (
          <g transform={`translate(${rearWallX}, 225)`}>
            <rect x={-95} y={-28} width={190} height={46} rx={12} fill="#10B981" />
            <text x={0} y={3} textAnchor="middle" fill="#04120C" fontSize={22} fontWeight={800}>
              CHẠM TRƯỚC!
            </text>
          </g>
        ) : null}

        {frontHit ? (
          <g transform={`translate(${frontWallX}, 225)`}>
            <rect x={-90} y={-28} width={180} height={46} rx={12} fill={accentColor} />
            <text x={0} y={3} textAnchor="middle" fill="#050816" fontSize={22} fontWeight={800}>
              CHẠM SAU!
            </text>
          </g>
        ) : null}

        {/* Explanation Card */}
        <rect
          x={80}
          y={620}
          width={800}
          height={175}
          rx={24}
          fill="rgba(15, 23, 42, 0.9)"
          stroke="rgba(148, 163, 184, 0.3)"
          strokeWidth={2}
        />
        <text x={480} y={678} textAnchor="middle" fill={accentColor} fontSize={28} fontWeight={800}>
          Đuôi tàu tiến tới đón tia sáng — Đầu tàu chạy ra xa
        </text>
        <text x={480} y={726} textAnchor="middle" fill="#E2E8F0" fontSize={24} fontWeight={600}>
          &quot;Đồng thời&quot; trên tàu lại thành &quot;Trước – Sau&quot; dưới sân ga!
        </text>
      </svg>
    </div>
  );
};

export const TwinParadoxVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [fps * 0.4, Math.max(durationInFrames * 0.78, fps * 2)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const earthAge = Math.round(interpolate(progress, [0, 1], [25, 70]));
  const shipAge = Math.round(interpolate(progress, [0, 1], [25, 35]));
  const earthRot = frame * 1.4;
  const shipProgress = Math.sin(progress * Math.PI);
  const shipOffsetY = -shipProgress * 120;

  return (
    <div style={STAGE_CARD_STYLE}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Left Card: Twin on Earth */}
        <rect x={55} y={75} width={400} height={540} rx={28} fill="rgba(15, 23, 42, 0.88)" stroke="#38BDF8" strokeWidth={2.5} />
        <text x={255} y={132} textAnchor="middle" fill="#38BDF8" fontSize={26} fontWeight={800}>
          Ở LẠI TRÁI ĐẤT
        </text>
        <g transform={`translate(255, 315) rotate(${earthRot.toFixed(2)})`}>
          <circle r={88} fill="#1D4ED8" stroke="#38BDF8" strokeWidth={4} />
          <ellipse cx={-25} cy={-20} rx={34} ry={22} fill="#10B981" opacity={0.85} />
          <ellipse cx={30} cy={26} rx={28} ry={20} fill="#10B981" opacity={0.85} />
        </g>
        <text x={255} y={485} textAnchor="middle" fill="#CBD5E1" fontSize={24} fontWeight={600}>
          Thời gian trôi nhanh
        </text>
        <text x={255} y={562} textAnchor="middle" fill="#F8FAFC" fontSize={54} fontWeight={800}>
          {earthAge} tuổi
        </text>

        {/* Right Card: Twin on Spaceship */}
        <rect x={505} y={75} width={400} height={540} rx={28} fill="rgba(15, 23, 42, 0.88)" stroke={accentColor} strokeWidth={2.5} />
        <text x={705} y={132} textAnchor="middle" fill={accentColor} fontSize={26} fontWeight={800}>
          BAY TÀU 0.95c
        </text>
        <path
          d="M 595 360 Q 705 190 815 360"
          fill="none"
          stroke="rgba(250, 204, 21, 0.3)"
          strokeDasharray="8 8"
          strokeWidth={3}
        />
        <g transform={`translate(705, ${(350 + shipOffsetY).toFixed(2)})`}>
          <polygon points="0,-42 32,26 0,12 -32,26" fill={accentColor} stroke="#FFFFFF" strokeWidth={2.5} />
        </g>
        <text x={705} y={485} textAnchor="middle" fill="#CBD5E1" fontSize={24} fontWeight={600}>
          Thời gian giãn nở chậm
        </text>
        <text x={705} y={562} textAnchor="middle" fill={accentColor} fontSize={54} fontWeight={800}>
          {shipAge} tuổi
        </text>

        {/* Reunion Difference Banner */}
        <rect x={95} y={670} width={770} height={125} rx={24} fill="rgba(250, 204, 21, 0.14)" stroke={accentColor} strokeWidth={2.5} />
        <text x={480} y={725} textAnchor="middle" fill={accentColor} fontSize={34} fontWeight={800}>
          Chênh lệch khi gặp lại: +{earthAge - shipAge} năm!
        </text>
        <text x={480} y={768} textAnchor="middle" fill="#F8FAFC" fontSize={24} fontWeight={600}>
          Thời gian là trải nghiệm riêng của từng người
        </text>
      </svg>
    </div>
  );
};

export const SpacetimeFabricVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const orbitAngle = frame * 0.04;
  const planetX = 480 + Math.cos(orbitAngle) * 260;
  const planetY = 420 + Math.sin(orbitAngle) * 95;

  const horizontalLines = [210, 275, 340, 405, 470, 535, 600];
  const verticalLines = [140, 250, 360, 480, 600, 710, 820];

  return (
    <div style={STAGE_CARD_STYLE}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Warped 4D Spacetime Grid */}
        {horizontalLines.map((y) => {
          const dist = Math.abs(y - 405);
          const sag = Math.max(0, 145 - dist * 0.55);
          return (
            <path
              key={`h-${y}`}
              d={`M 90 ${y} Q 480 ${y + sag} 870 ${y}`}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={2}
              opacity={0.48}
            />
          );
        })}

        {verticalLines.map((x) => {
          const dist = Math.abs(x - 480);
          const pull = Math.max(0, 85 - dist * 0.22);
          const dir = x < 480 ? 1 : x > 480 ? -1 : 0;
          return (
            <path
              key={`v-${x}`}
              d={`M ${x} 170 Q ${x + dir * pull} 420 ${x} 640`}
              fill="none"
              stroke="#818CF8"
              strokeWidth={2}
              opacity={0.48}
            />
          );
        })}

        {/* Orbit Ring */}
        <ellipse
          cx={480}
          cy={420}
          rx={260}
          ry={95}
          fill="none"
          stroke={accentColor}
          strokeDasharray="8 8"
          strokeWidth={2.5}
          opacity={0.65}
        />

        {/* Central Star */}
        <circle cx={480} cy={435} r={54} fill={accentColor} opacity={0.28} />
        <circle cx={480} cy={435} r={36} fill={accentColor} stroke="#FFFFFF" strokeWidth={3} />

        {/* Orbiting Planet */}
        <circle cx={planetX} cy={planetY} r={18} fill="#38BDF8" stroke="#FFFFFF" strokeWidth={2.5} />

        {/* Formula Banner */}
        <rect x={95} y={690} width={770} height={120} rx={24} fill="rgba(15, 23, 42, 0.9)" stroke="#818CF8" strokeWidth={2.5} />
        <text x={480} y={742} textAnchor="middle" fill="#A5B4FC" fontSize={30} fontWeight={800}>
          3D Không gian + 1D Thời gian = Không-Thời gian 4D
        </text>
        <text x={480} y={784} textAnchor="middle" fill="#E2E8F0" fontSize={23} fontWeight={600}>
          Không thể tách rời thời gian khỏi bức tranh vũ trụ
        </text>
      </svg>
    </div>
  );
};

export const LightConeVisual: React.FC<VisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cycle = ((frame % Math.round(fps * 2.6)) / Math.round(fps * 2.6));
  const photonX = interpolate(cycle, [0, 1], [270, 480]);
  const photonY = interpolate(cycle, [0, 1], [630, 405]);

  return (
    <div style={STAGE_CARD_STYLE}>
      <svg width={960} height={880} viewBox="0 0 960 880">
        {/* Time Axis */}
        <line x1={480} y1={720} x2={480} y2={80} stroke="#94A3B8" strokeWidth={3} />
        <polygon points="480,66 470,88 490,88" fill="#94A3B8" />
        <text x={505} y={96} fill="#CBD5E1" fontSize={22} fontWeight={800}>
          THỜI GIAN ↑
        </text>

        {/* Future Light Cone (Top) */}
        <polygon
          points="480,405 270,180 690,180"
          fill="rgba(56, 189, 248, 0.18)"
          stroke="#38BDF8"
          strokeWidth={3}
        />
        <ellipse cx={480} cy={180} rx={210} ry={34} fill="rgba(56, 189, 248, 0.2)" stroke="#38BDF8" strokeWidth={3} />
        <text x={480} y={187} textAnchor="middle" fill="#7DD3FC" fontSize={24} fontWeight={800}>
          NÓN TƯƠNG LAI
        </text>

        {/* Past Light Cone (Bottom) */}
        <polygon
          points="480,405 270,630 690,630"
          fill="rgba(250, 204, 21, 0.16)"
          stroke={accentColor}
          strokeWidth={3}
        />
        <ellipse cx={480} cy={630} rx={210} ry={34} fill="rgba(250, 204, 21, 0.16)" stroke={accentColor} strokeWidth={3} />
        <text x={480} y={638} textAnchor="middle" fill={accentColor} fontSize={24} fontWeight={800}>
          NÓN QUÁ KHỨ
        </text>

        {/* Present Plane */}
        <ellipse cx={480} cy={405} rx={260} ry={42} fill="rgba(148, 163, 184, 0.1)" stroke="rgba(148, 163, 184, 0.45)" strokeDasharray="6 6" strokeWidth={2} />
        <circle cx={480} cy={405} r={14} fill="#FFFFFF" stroke="#38BDF8" strokeWidth={4} />
        <text x={600} y={412} fill="#FFFFFF" fontSize={23} fontWeight={800}>
          HIỆN TẠI
        </text>

        {/* Traveling Starlight from Past to Present */}
        <circle cx={270} cy={630} r={12} fill={accentColor} />
        <circle cx={photonX} cy={photonY} r={10} fill="#FFFFFF" stroke={accentColor} strokeWidth={4} />

        {/* Footer Facts */}
        <rect x={85} y={715} width={790} height={110} rx={22} fill="rgba(15, 23, 42, 0.9)" stroke={accentColor} strokeWidth={2} />
        <text x={480} y={762} textAnchor="middle" fill={accentColor} fontSize={25} fontWeight={800}>
          Mặt Trời ta thấy: 8 phút trước · Sao xa: Hàng nghìn năm trước
        </text>
        <text x={480} y={802} textAnchor="middle" fill="#CBD5E1" fontSize={22} fontWeight={600}>
          Nhìn lên bầu trời đêm chính là đang nhìn ngược về quá khứ
        </text>
      </svg>
    </div>
  );
};

export const CosmosOutroVisual: React.FC<VisualProps & { checklist: string[] }> = ({
  accentColor,
  checklist,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = checklist.slice(0, 4);
  const popInterval = Math.round(fps * 0.55);
  const popStart = Math.round(fps * 0.35);

  return (
    <div
      style={{
        ...STAGE_CARD_STYLE,
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '36px 42px',
        gap: 22,
      }}
    >
      {items.map((item, idx) => {
        const triggerFrame = popStart + idx * popInterval;
        const cardSpring = spring({
          frame: Math.max(0, frame - triggerFrame),
          fps,
          config: { damping: 16, stiffness: 145 },
        });

        return (
          <React.Fragment key={item}>
            <Sequence from={triggerFrame} durationInFrames={Math.round(fps * 0.25)}>
              <Audio src={staticFile('assets/sfx/pop.wav')} volume={0.14} />
            </Sequence>
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '24px 28px',
                borderRadius: 24,
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                border: `2px solid ${accentColor}66`,
                opacity: cardSpring,
                transform: `translate3d(${interpolate(cardSpring, [0, 1], [-48, 0]).toFixed(2)}px, 0, 0)`,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  backgroundColor: accentColor,
                  color: '#050816',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 26,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {idx + 1}
              </div>
              <div
                style={{
                  color: '#F8FAFC',
                  fontSize: 31,
                  fontWeight: 700,
                  lineHeight: 1.32,
                }}
              >
                {item}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
