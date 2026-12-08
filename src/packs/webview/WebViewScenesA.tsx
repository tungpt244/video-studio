import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  Battery,
  CheckCircle2,
  Code2,
  Eye,
  FileCode2,
  Globe,
  Minus,
  Monitor,
  MousePointerClick,
  Package,
  RefreshCw,
  Repeat,
  ShieldCheck,
  Sliders,
  Square,
  Terminal,
  Unplug,
  Upload,
  UtensilsCrossed,
  Wifi,
  X,
} from 'lucide-react';
import { AnimatedCursor } from '../../primitives/AnimatedCursor';
import { AnimatedPath } from '../../primitives/AnimatedPath';
import { StaggerReveal } from '../../primitives/StaggerReveal';
import {
  ClayBuildGears,
  ClayCubeIllustration,
  ClayIconPuck,
} from './ClayIcons';
import { PosAppMockup } from './PosAppMockup';

interface SceneVisualProps {
  accentColor: string;
  sceneDurationSec: number;
}

const LIGHT_CARD_STYLE: React.CSSProperties = {
  backgroundColor: 'rgba(255, 255, 255, 0.94)',
  borderRadius: 24,
  border: '1.5px solid rgba(148, 163, 184, 0.28)',
  boxShadow:
    '0 24px 60px -16px rgba(15, 23, 42, 0.12), 0 4px 16px rgba(15, 23, 42, 0.05)',
};

/** Authentic Windows 11 window caption controls (Minimize / Maximize / Close). */
const WindowsCaptionButtons: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
    <div
      style={{
        width: 34,
        height: 26,
        borderRadius: 6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#475569',
      }}
    >
      <Minus size={14} strokeWidth={2.2} />
    </div>
    <div
      style={{
        width: 34,
        height: 26,
        borderRadius: 6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#475569',
      }}
    >
      <Square size={12} strokeWidth={2.2} />
    </div>
    <div
      style={{
        width: 34,
        height: 26,
        borderRadius: 6,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#DC2626',
      }}
    >
      <X size={14} strokeWidth={2.4} />
    </div>
  </div>
);

/** Classic 4-pane Windows logo SVG for authentic Windows WPF titlebar. */
const WindowsLogoBadge: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
    <rect x={1} y={1} width={8.2} height={8.2} rx={1.5} fill="#0284C7" />
    <rect x={10.8} y={1} width={8.2} height={8.2} rx={1.5} fill="#0EA5E9" />
    <rect x={1} y={10.8} width={8.2} height={8.2} rx={1.5} fill="#0EA5E9" />
    <rect x={10.8} y={10.8} width={8.2} height={8.2} rx={1.5} fill="#38BDF8" />
  </svg>
);

/* ============================================================================
 * SCENE 1: Bản chất WebView (Authentic Windows WPF App + Android Tablet)
 * ========================================================================== */
export const WvIntroVisual: React.FC<SceneVisualProps> = ({ accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);

  const explode = interpolate(t, [0.7, 2.3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const nativeX = interpolate(explode, [0, 1], [0, -34]);
  const nativeY = interpolate(explode, [0, 1], [0, -56]);
  const webX = interpolate(explode, [0, 1], [0, 32]);
  const webY = interpolate(explode, [0, 1], [0, 58]);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 44,
      }}
    >
      {/* Left: Authentic Windows 11 WPF Desktop Window + Floating WebView */}
      <StaggerReveal
        delayMs={80}
        fromY={28}
        style={{
          flex: 1.22,
          height: 580,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Back Layer: Windows 11 WPF App Window */}
        <div
          style={{
            position: 'absolute',
            width: 710,
            height: 460,
            borderRadius: 12,
            backgroundColor: '#FFFFFF',
            border: '1.5px solid #CBD5E1',
            boxShadow:
              '0 24px 60px -16px rgba(15, 23, 42, 0.16), 0 4px 14px rgba(15, 23, 42, 0.06)',
            overflow: 'hidden',
            transform: `translate3d(${nativeX.toFixed(1)}px, ${nativeY.toFixed(1)}px, 0)`,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Authentic Windows Titlebar */}
          <div
            style={{
              height: 44,
              padding: '0 12px 0 16px',
              backgroundColor: '#F1F5F9',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <WindowsLogoBadge size={18} />
              <span
                style={{
                  color: '#0F172A',
                  fontSize: 15,
                  fontWeight: 800,
                }}
              >
                POSDesktop.exe — Windows WPF App (Vỏ Native)
              </span>
            </div>
            <WindowsCaptionButtons />
          </div>

          {/* Windows Native Capabilities Strip */}
          <div
            style={{
              padding: '10px 18px',
              backgroundColor: '#EEF2FF',
              borderBottom: '1px solid #E0E7FF',
              color: '#3730A3',
              fontSize: 14,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <Monitor size={15} strokeWidth={2.4} />
            <span>
              Vỏ Windows cung cấp: Phần cứng máy in · Dữ liệu hệ thống · Danh
              sách món
            </span>
          </div>

          {/* Subtle empty interior representing native container */}
          <div
            style={{
              flex: 1,
              backgroundColor: '#F8FAFC',
            }}
          />
        </div>

        {/* Front Floating Layer: Embedded WebView */}
        <div
          style={{
            position: 'absolute',
            transform: `translate3d(${webX.toFixed(1)}px, ${webY.toFixed(1)}px, 0)`,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div
            style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '7px 16px',
              borderRadius: 999,
              background: `linear-gradient(135deg, ${accentColor} 0%, #0EA5E9 100%)`,
              color: '#FFFFFF',
              fontSize: 15,
              fontWeight: 800,
              boxShadow: '0 10px 24px rgba(2, 132, 199, 0.32)',
            }}
          >
            <Globe size={16} strokeWidth={2.5} />
            <span>WebView = Trang web nhúng bên trong</span>
          </div>
          <PosAppMockup mode="normal" width={630} height={360} />
        </div>
      </StaggerReveal>

      {/* Right: Authentic Landscape Android Tablet + Beat-synced Static Bundle Callout */}
      <div
        style={{
          flex: 0.8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: 22,
        }}
      >
        <StaggerReveal delayMs={320} fromX={26} fromY={0}>
          {/* Hardware Android Tablet Shell */}
          <div style={{ position: 'relative' }}>
            {/* Top hardware volume & power buttons */}
            <div
              style={{
                position: 'absolute',
                top: -4,
                right: 92,
                width: 44,
                height: 5,
                borderRadius: '4px 4px 0 0',
                backgroundColor: '#334155',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: -4,
                right: 48,
                width: 28,
                height: 5,
                borderRadius: '4px 4px 0 0',
                backgroundColor: '#475569',
              }}
            />

            {/* Dark Matte Tablet Bezel */}
            <div
              style={{
                borderRadius: 28,
                background:
                  'linear-gradient(145deg, #1E293B 0%, #0F172A 100%)',
                padding: '14px 24px 14px 28px',
                boxShadow:
                  '0 24px 54px -14px rgba(15, 23, 42, 0.34), inset 0 1px 2px rgba(255, 255, 255, 0.16)',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {/* Front landscape camera lens on left bezel */}
              <div
                style={{
                  position: 'absolute',
                  left: 11,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: '#334155',
                  border: '1.5px solid #475569',
                }}
              />

              {/* Bright Android Tablet Display */}
              <div
                style={{
                  width: '100%',
                  borderRadius: 16,
                  backgroundColor: '#FFFFFF',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Android Status Bar */}
                <div
                  style={{
                    height: 28,
                    padding: '0 14px',
                    backgroundColor: '#F8FAFC',
                    borderBottom: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#334155',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  <span>14:30 · Android Tablet</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Wifi size={13} strokeWidth={2.4} />
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 3 }}
                    >
                      <Battery size={14} strokeWidth={2.3} />
                      <span>94%</span>
                    </div>
                  </div>
                </div>

                {/* Inner Embedded WebView UI */}
                <div
                  style={{
                    padding: '14px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span
                      style={{
                        padding: '4px 11px',
                        borderRadius: 999,
                        backgroundColor: '#ECFDF5',
                        border: '1px solid #A7F3D0',
                        color: '#059669',
                        fontSize: 13,
                        fontWeight: 800,
                      }}
                    >
                      Android App · WebView
                    </span>
                    <span
                      style={{
                        color: '#64748B',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      Cùng chung UI Web
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    {['Phở Bò', 'Cơm Tấm', 'Trà Đào'].map((m) => (
                      <div
                        key={m}
                        style={{
                          flex: 1,
                          padding: '16px 8px',
                          borderRadius: 12,
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          color: '#0F172A',
                          fontSize: 14,
                          fontWeight: 800,
                          textAlign: 'center',
                        }}
                      >
                        {m}
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      padding: '8px 12px',
                      borderRadius: 10,
                      backgroundColor: '#E0F2FE',
                      color: '#0369A1',
                      fontSize: 13,
                      fontWeight: 700,
                      textAlign: 'center',
                    }}
                  >
                    HTML / CSS / Vue hiển thị trực tiếp trong khung Tablet
                  </div>
                </div>

                {/* Android 3-Button Navigation Bar */}
                <div
                  style={{
                    height: 30,
                    backgroundColor: '#F1F5F9',
                    borderTop: '1px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 48,
                    color: '#64748B',
                  }}
                >
                  {/* Back triangle */}
                  <svg width={12} height={12} viewBox="0 0 12 12">
                    <path
                      d="M9 2 L3 6 L9 10 Z"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth={1.8}
                      strokeLinejoin="round"
                    />
                  </svg>
                  {/* Home circle */}
                  <div
                    style={{
                      width: 11,
                      height: 11,
                      borderRadius: '50%',
                      border: '1.8px solid #64748B',
                    }}
                  />
                  {/* Recents square */}
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 2,
                      border: '1.8px solid #64748B',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </StaggerReveal>

        {/* Beat 2 (appears when voice mentions "đổi nguồn hiển thị") */}
        <StaggerReveal delayMs={5200} fromY={24}>
          <div
            style={{
              ...LIGHT_CARD_STYLE,
              backgroundColor: '#F0F9FF',
              border: '1.5px solid rgba(14, 165, 233, 0.38)',
              padding: '15px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <ClayCubeIllustration size={84} variant="sky" floatSeed="s1-cube" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div
                style={{
                  color: '#0284C7',
                  fontSize: 13,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                Chìa khoá tối ưu
              </div>
              <div
                style={{
                  color: '#0F172A',
                  fontSize: 17,
                  fontWeight: 700,
                  lineHeight: 1.38,
                }}
              >
                Thay vì đọc file đóng gói cố định, có thể{' '}
                <span style={{ color: '#0284C7' }}>đổi nguồn hiển thị</span>{' '}
                sang máy Dev.
              </div>
            </div>
          </div>
        </StaggerReveal>
      </div>
    </div>
  );
};

/* ============================================================================
 * SCENE 2: Vòng lặp thủ công 5 bước động (Coding -> Build -> Push -> Restart -> Check)
 * ========================================================================== */
const LOOP_STEPS = [
  { label: '1. Sửa code', Icon: Code2 },
  { label: '2. Đóng gói', Icon: Package },
  { label: '3. Đẩy vào App', Icon: Upload },
  { label: '4. Mở lại App', Icon: MousePointerClick },
  { label: '5. Kiểm tra', Icon: Eye },
];

export const WvOldLoopVisual: React.FC<SceneVisualProps> = ({
  sceneDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);

  // Explicit time windows mapped cleanly across the ~14.3s scene
  const s1End = sceneDurationSec * 0.18; // ~2.6s: Coding
  const s2End = sceneDurationSec * 0.38; // ~5.4s: Build
  const s3End = sceneDurationSec * 0.54; // ~7.7s: Push to App
  const s4End = sceneDurationSec * 0.84; // ~12.0s: Restart App & click through

  const activeStep: 0 | 1 | 2 | 3 | 4 =
    t < s1End ? 0 : t < s2End ? 1 : t < s3End ? 2 : t < s4End ? 3 : 4;

  // Step 1: Typing progress in code editor
  const typedChars = Math.round(
    interpolate(t, [0.3, s1End - 0.5], [0, 28], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const editedLine = 'background: #10B981; // Mới'.slice(0, typedChars);

  // Step 2: Build progress 0 -> 100%
  const buildProgress = interpolate(t, [s1End + 0.15, s2End - 0.25], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Step 3: Package flying from Dev to App (0 -> 1)
  const pushProgress = interpolate(t, [s2End + 0.2, s3End - 0.25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Step 4: Quick App restart splash (0.8s) -> 3 manual clicks
  const isRestarting = t >= s3End && t < s3End + 0.85;
  const restartSpin = ((t - s3End) * 360) % 360;

  const click1Sec = s3End + 1.4;
  const click2Sec = s3End + 2.4;
  const click3Sec = s3End + 3.4;

  const loginStep: 0 | 1 | 2 | 3 =
    t < click1Sec ? 0 : t < click2Sec ? 1 : t < click3Sec ? 2 : 3;

  const loopCount = activeStep < 2 ? 1 : activeStep === 2 ? 2 : activeStep === 3 ? 5 : 10;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 22,
      }}
    >
      {/* Top 5-step Animated Progress Pipeline */}
      <div
        style={{
          ...LIGHT_CARD_STYLE,
          padding: '15px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        {LOOP_STEPS.map(({ label, Icon }, idx) => {
          const isActive = idx === activeStep;
          const isDone = idx < activeStep;
          return (
            <React.Fragment key={label}>
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '12px 12px',
                  borderRadius: 14,
                  backgroundColor: isActive
                    ? '#FFF7ED'
                    : isDone
                      ? '#ECFDF5'
                      : '#F8FAFC',
                  border: `2px solid ${
                    isActive ? '#F97316' : isDone ? '#6EE7B7' : '#E2E8F0'
                  }`,
                  color: isActive
                    ? '#C2410C'
                    : isDone
                      ? '#047857'
                      : '#64748B',
                  fontSize: 16,
                  fontWeight: isActive ? 800 : 700,
                  transform: isActive ? 'scale(1.04)' : 'scale(1)',
                  boxShadow: isActive
                    ? '0 10px 22px rgba(249, 115, 22, 0.22)'
                    : 'none',
                }}
              >
                {isDone ? (
                  <CheckCircle2 size={18} strokeWidth={2.5} color="#10B981" />
                ) : (
                  <Icon
                    size={18}
                    strokeWidth={2.4}
                    color={isActive ? '#EA580C' : '#94A3B8'}
                  />
                )}
                <span>{label}</span>
              </div>

              {idx < LOOP_STEPS.length - 1 ? (
                <div
                  style={{
                    width: 28,
                    height: 4,
                    borderRadius: 999,
                    backgroundColor: '#E2E8F0',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: isDone ? '100%' : isActive ? '55%' : '0%',
                      height: '100%',
                      backgroundColor: isDone ? '#10B981' : '#F97316',
                    }}
                  />
                </div>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      {/* Bottom Split: Left Dynamic Step Visualizer | Right Live App Container */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'stretch',
          gap: 26,
        }}
      >
        {/* Left Card switches dynamically across Coding -> Build -> Push -> Loop Pain */}
        <div
          style={{
            ...LIGHT_CARD_STYLE,
            flex: 0.94,
            padding: '24px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          {/* Card Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div
                style={{
                  color: '#EA580C',
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: '0.07em',
                  textTransform: 'uppercase',
                }}
              >
                Đang ở bước {activeStep + 1} / 5
              </div>
              <div
                style={{
                  color: '#0F172A',
                  fontSize: 25,
                  fontWeight: 800,
                  marginTop: 4,
                }}
              >
                {activeStep === 0
                  ? 'Sửa 1 chi tiết nhỏ trong Code'
                  : activeStep === 1
                    ? 'Đóng gói (Build) lại toàn bộ'
                    : activeStep === 2
                      ? 'Đẩy bộ file đóng gói vào App'
                      : activeStep === 3
                        ? 'Khởi động lại App & bấm lại'
                        : 'Sửa nhiều lần → Lặp vô tận'}
              </div>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 14px',
                borderRadius: 999,
                backgroundColor: '#FEF2F2',
                border: '1.5px solid #FCA5A5',
                color: '#DC2626',
                fontSize: 19,
                fontWeight: 900,
              }}
            >
              <Repeat size={18} strokeWidth={2.6} />
              <span>×{loopCount}</span>
            </div>
          </div>

          {/* Dynamic Center Illustration Area */}
          {activeStep === 0 ? (
            /* STEP 1: Live Code Editor Typing */
            <div
              style={{
                borderRadius: 16,
                backgroundColor: '#0F172A',
                padding: '18px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontFamily: 'monospace',
                boxShadow: '0 14px 32px rgba(15, 23, 42, 0.18)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: '#94A3B8',
                  fontSize: 13,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <FileCode2 size={14} color="#38BDF8" />
                  OrderButton.vue
                </span>
                <span style={{ color: '#34D399', fontWeight: 700 }}>
                  Đang chỉnh sửa...
                </span>
              </div>
              <div style={{ color: '#64748B', fontSize: 15 }}>
                {'.btn-confirm {'}
              </div>
              <div
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(16, 185, 129, 0.16)',
                  borderLeft: '3px solid #10B981',
                  color: '#A7F3D0',
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                {'  '}
                {editedLine}
                <span style={{ color: '#38BDF8' }}>|</span>
              </div>
              <div style={{ color: '#64748B', fontSize: 15 }}>{'}'}</div>
            </div>
          ) : activeStep === 1 ? (
            /* STEP 2: Spinning Clay Gears + Build Progress */
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                padding: '12px 16px',
                borderRadius: 16,
                backgroundColor: '#FFFBF7',
                border: '1.5px solid #FED7AA',
              }}
            >
              <ClayBuildGears size={126} />
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    color: '#0F172A',
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  <Terminal size={16} color="#EA580C" />
                  <span>npm run build → dist/</span>
                </div>
                <div
                  style={{
                    height: 14,
                    borderRadius: 999,
                    backgroundColor: '#FFEDD5',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${buildProgress}%`,
                      height: '100%',
                      borderRadius: 999,
                      background:
                        'linear-gradient(90deg, #FB923C 0%, #EA580C 100%)',
                    }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 14,
                    fontWeight: 700,
                    color: '#C2410C',
                  }}
                >
                  <span>Đang gom &amp; nén toàn bộ dự án...</span>
                  <span>{Math.round(buildProgress)}%</span>
                </div>
              </div>
            </div>
          ) : activeStep === 2 ? (
            /* STEP 3: dist/ Cube Flying along AnimatedPath into App */
            <div
              style={{
                padding: '20px 18px',
                borderRadius: 16,
                backgroundColor: '#FFFBF7',
                border: '1.5px solid #FED7AA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'relative',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <div
                  style={{
                    padding: '10px 16px',
                    borderRadius: 12,
                    backgroundColor: '#FFFFFF',
                    border: '1.5px solid #FDBA74',
                    color: '#C2410C',
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  Thư mục dist/
                </div>
                <span style={{ color: '#64748B', fontSize: 13 }}>
                  Máy Dev
                </span>
              </div>

              <div style={{ position: 'relative', width: 220, height: 80 }}>
                <AnimatedPath
                  d="M 10 46 C 75 10, 145 10, 206 46"
                  width={220}
                  height={80}
                  stroke="#F97316"
                  strokeWidth={4}
                  startMs={Math.round(s2End * 1000)}
                  durationMs={800}
                  trackColor="rgba(249, 115, 22, 0.22)"
                  showArrowHead
                />
                {/* Flying 3D Clay Bundle Cube */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${interpolate(pushProgress, [0, 1], [6, 140]).toFixed(1)}px`,
                    top: `${interpolate(
                      Math.sin(pushProgress * Math.PI),
                      [0, 1],
                      [18, -14]
                    ).toFixed(1)}px`,
                  }}
                >
                  <ClayCubeIllustration
                    size={58}
                    variant="coral"
                    floatSeed="s2-fly"
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <ClayIconPuck
                  from="#818CF8"
                  to="#4F46E5"
                  shadowColor="rgba(79, 70, 229, 0.28)"
                  size={54}
                >
                  <Monitor size={25} strokeWidth={2.4} />
                </ClayIconPuck>
                <span
                  style={{ color: '#312E81', fontSize: 13, fontWeight: 800 }}
                >
                  App (WPF/Android)
                </span>
              </div>
            </div>
          ) : (
            /* STEP 4 & 5: Time Lost & Repetitive Cycle Meter */
            <div
              style={{
                padding: '18px 20px',
                borderRadius: 16,
                backgroundColor: '#FEF2F2',
                border: '1.5px solid #FECACA',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
              }}
            >
              <ClayIconPuck
                from="#F87171"
                to="#DC2626"
                shadowColor="rgba(220, 38, 38, 0.3)"
                size={60}
              >
                <Repeat size={28} strokeWidth={2.5} />
              </ClayIconPuck>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div
                  style={{ color: '#991B1B', fontSize: 19, fontWeight: 800 }}
                >
                  {activeStep === 3
                    ? 'App mở lại từ đầu → Phải bấm lại từng bước'
                    : 'Chưa ưng ý? Quay lại Bước 1 làm lại từ đầu!'}
                </div>
                <div style={{ color: '#B91C1C', fontSize: 15, fontWeight: 600 }}>
                  Mỗi lần căn chỉnh nhỏ lại mất thêm vài phút chờ đợi.
                </div>
              </div>
            </div>
          )}

          {/* Bottom Summary Strip */}
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 14,
              backgroundColor: '#FFF7ED',
              border: '1px solid #FDBA74',
              color: '#9A3412',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            Sửa code → Build → Đẩy vào App → Mở lại &amp; bấm lại → Kiểm tra
          </div>
        </div>

        {/* Right Side: Live App Window reacting to Push, Restart, Clicks, Check */}
        <div
          style={{
            flex: 1.06,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {activeStep < 3 ? (
            /* Before Step 4: Waiting App Shell */
            <div style={{ position: 'relative' }}>
              <PosAppMockup mode="normal" width={690} height={440} />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 20,
                  backgroundColor: 'rgba(248, 250, 252, 0.72)',
                  backdropFilter: 'blur(2px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <div
                  style={{
                    padding: '14px 24px',
                    borderRadius: 16,
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #FDBA74',
                    boxShadow: '0 14px 32px rgba(249, 115, 22, 0.16)',
                    color: '#C2410C',
                    fontSize: 18,
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <Package size={20} strokeWidth={2.5} />
                  <span>
                    {activeStep === 0
                      ? 'App vẫn chạy bản đóng gói cũ...'
                      : activeStep === 1
                        ? 'Đang chờ Build xong bản mới...'
                        : 'Đang nạp bản đóng gói mới vào App...'}
                  </span>
                </div>
              </div>
            </div>
          ) : isRestarting ? (
            /* Step 4a: App Restarting Splash */
            <div
              style={{
                width: 690,
                height: 440,
                borderRadius: 20,
                backgroundColor: '#FFFFFF',
                border: '2px solid #F97316',
                boxShadow: '0 20px 50px rgba(249, 115, 22, 0.16)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
              }}
            >
              <div
                style={{
                  transform: `rotate(${restartSpin.toFixed(1)}deg)`,
                  color: '#EA580C',
                }}
              >
                <RefreshCw size={54} strokeWidth={2.4} />
              </div>
              <div style={{ color: '#0F172A', fontSize: 22, fontWeight: 800 }}>
                Đang khởi động lại ứng dụng...
              </div>
              <div style={{ color: '#64748B', fontSize: 15, fontWeight: 600 }}>
                Mất trạng thái màn hình đang đứng trước đó
              </div>
            </div>
          ) : (
            /* Step 4b & 5: Manual clicks back to target screen -> Check */
            <>
              <PosAppMockup
                mode={activeStep === 4 ? 'normal' : 'login-flow'}
                loginStep={loginStep}
                width={690}
                height={440}
              />
              {activeStep === 3 && loginStep < 3 ? (
                <AnimatedCursor
                  waypoints={[
                    { frame: Math.round((s3End + 0.9) * fps), x: 260, y: 210 },
                    { frame: Math.round(click1Sec * fps), x: 355, y: 278, click: true },
                    { frame: Math.round((click2Sec - 0.3) * fps), x: 355, y: 278 },
                    { frame: Math.round(click2Sec * fps), x: 355, y: 278, click: true },
                    { frame: Math.round((click3Sec - 0.3) * fps), x: 355, y: 278 },
                    { frame: Math.round(click3Sec * fps), x: 355, y: 278, click: true },
                  ]}
                />
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * SCENE 3: Chạy run serve mặc định trên trình duyệt Windows (Thiếu dữ liệu thật)
 * ========================================================================== */
export const WvBrowserLimitVisual: React.FC<SceneVisualProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);

  const pulse = 0.72 + Math.sin(t * 5.5) * 0.28;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
      }}
    >
      {/* Left: Authentic Windows Browser (Chrome/Edge) running npm run serve */}
      <StaggerReveal delayMs={100} fromX={-24} fromY={0} style={{ flex: 1.14 }}>
        <div
          style={{
            borderRadius: 14,
            backgroundColor: '#FFFFFF',
            border: '2px solid rgba(239, 68, 68, 0.38)',
            boxShadow:
              '0 24px 60px -16px rgba(15, 23, 42, 0.14), 0 4px 16px rgba(15, 23, 42, 0.05)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Windows Browser Tab Strip */}
          <div
            style={{
              height: 40,
              padding: '0 10px 0 14px',
              backgroundColor: '#E2E8F0',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                padding: '7px 16px',
                borderRadius: '10px 10px 0 0',
                backgroundColor: '#FFFFFF',
                color: '#0F172A',
                fontSize: 13,
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
              }}
            >
              <Globe size={14} color="#0284C7" strokeWidth={2.4} />
              <span>POS Web · localhost:8080</span>
            </div>
            <div style={{ paddingBottom: 6 }}>
              <WindowsCaptionButtons />
            </div>
          </div>

          {/* Browser URL Bar with npm run serve badge */}
          <div
            style={{
              padding: '9px 14px',
              backgroundColor: '#FFFFFF',
              borderBottom: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                flex: 1,
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: '#F1F5F9',
                border: '1px solid #E2E8F0',
                color: '#334155',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              http://localhost:8080
            </div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 12px',
                borderRadius: 999,
                backgroundColor: '#FFF7ED',
                border: '1px solid #FDBA74',
                color: '#C2410C',
                fontSize: 13,
                fontWeight: 800,
              }}
            >
              <Terminal size={13} strokeWidth={2.5} />
              <span>npm run serve (Mặc định)</span>
            </span>
          </div>

          {/* Browser Viewport */}
          <div style={{ padding: 14, backgroundColor: '#F8FAFC' }}>
            <PosAppMockup mode="empty-error" width={640} height={396} />
          </div>
        </div>
      </StaggerReveal>

      {/* Center: Animated Broken Cable + Clay Unplug Puck */}
      <StaggerReveal
        delayMs={1800}
        fromScale={0.8}
        fromY={0}
        style={{
          width: 215,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div style={{ position: 'relative', width: 200, height: 64 }}>
          <AnimatedPath
            d="M 8 32 C 35 32, 50 32, 72 32"
            width={200}
            height={64}
            stroke="#EF4444"
            strokeWidth={5}
            startMs={1900}
            durationMs={600}
            style={{ position: 'absolute', inset: 0 }}
          />
          <AnimatedPath
            d="M 192 32 C 165 32, 150 32, 128 32"
            width={200}
            height={64}
            stroke="#6366F1"
            strokeWidth={5}
            startMs={1900}
            durationMs={600}
            style={{ position: 'absolute', inset: 0 }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              opacity: pulse,
            }}
          >
            <ClayIconPuck
              from="#F87171"
              to="#DC2626"
              shadowColor="rgba(220, 38, 38, 0.38)"
              size={62}
            >
              <Unplug size={28} strokeWidth={2.5} />
            </ClayIconPuck>
          </div>
        </div>

        <div
          style={{
            padding: '10px 14px',
            borderRadius: 14,
            backgroundColor: '#FEF2F2',
            border: '1.5px solid #FECACA',
            color: '#B91C1C',
            fontSize: 15,
            fontWeight: 800,
            textAlign: 'center',
            lineHeight: 1.35,
          }}
        >
          Chạy độc lập → Không có dữ liệu thật từ App
        </div>
      </StaggerReveal>

      {/* Right: 3D Clay App Native Data Vault */}
      <StaggerReveal delayMs={3200} fromX={24} fromY={0} style={{ flex: 0.92 }}>
        <div
          style={{
            ...LIGHT_CARD_STYLE,
            border: '2px solid rgba(99, 102, 241, 0.3)',
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <ClayCubeIllustration
              size={84}
              variant="indigo"
              floatSeed="s3-vault"
            />
            <div>
              <div
                style={{
                  color: '#4F46E5',
                  fontSize: 13,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                }}
              >
                Ứng dụng Native (WPF / Android)
              </div>
              <div
                style={{
                  color: '#0F172A',
                  fontSize: 24,
                  fontWeight: 800,
                  marginTop: 4,
                }}
              >
                Nơi giữ dữ liệu thật
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              {
                Icon: UtensilsCrossed,
                title: 'Danh sách món & Giá bán',
                desc: 'Đồng bộ từ hệ thống bán hàng',
                tint: '#E0F2FE',
                color: '#0284C7',
              },
              {
                Icon: Sliders,
                title: 'Cấu hình hệ thống',
                desc: 'Tham số chi nhánh, máy in, thuế',
                tint: '#EEF2FF',
                color: '#4F46E5',
              },
              {
                Icon: ShieldCheck,
                title: 'Phiên làm việc thực tế',
                desc: 'Quyền nhân viên & luồng nghiệp vụ',
                tint: '#ECFDF5',
                color: '#059669',
              },
            ].map(({ Icon, title, desc, tint, color }) => (
              <div
                key={title}
                style={{
                  padding: '13px 16px',
                  borderRadius: 14,
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: tint,
                    color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={20} strokeWidth={2.3} />
                </div>
                <div>
                  <div
                    style={{ color: '#0F172A', fontSize: 17, fontWeight: 800 }}
                  >
                    {title}
                  </div>
                  <div style={{ color: '#64748B', fontSize: 14, marginTop: 2 }}>
                    {desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </StaggerReveal>
    </div>
  );
};

/* ============================================================================
 * SCENE 4: Bản đóng gói bị gom nén khó soi (Light + Clay Layers → Sealed Cube)
 * ========================================================================== */
const SOURCE_FILES = [
  { name: 'MenuCard.vue', desc: 'Bố cục thẻ món', color: '#0284C7', bg: '#E0F2FE' },
  { name: 'OrderButton.vue', desc: 'Màu nút & Padding', color: '#4F46E5', bg: '#EEF2FF' },
  { name: 'HeaderBar.vue', desc: 'Thanh tiêu đề', color: '#059669', bg: '#ECFDF5' },
  { name: 'ThemeVars.css', desc: 'Khoảng cách & Font', color: '#D97706', bg: '#FEF3C7' },
];

export const WvBundleLimitVisual: React.FC<SceneVisualProps> = ({
  sceneDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);

  const compress = interpolate(t, [1.2, 3.2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const lensX = interpolate(
    t,
    [2.0, Math.max(sceneDurationSec - 0.8, 4)],
    [-130, 130],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );
  const lensY = Math.sin(t * 2.8) * 24;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 28,
      }}
    >
      {/* Left: Clear Floating Source Component Cards */}
      <StaggerReveal delayMs={100} fromX={-24} fromY={0} style={{ flex: 0.92 }}>
        <div
          style={{
            ...LIGHT_CARD_STYLE,
            padding: 26,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            transform: `translate3d(${(compress * 20).toFixed(1)}px, 0, 0) scale(${(1 - compress * 0.04).toFixed(3)})`,
          }}
        >
          <div style={{ color: '#0284C7', fontSize: 19, fontWeight: 800 }}>
            Mã nguồn gốc (Tách rõ từng phần)
          </div>
          {SOURCE_FILES.map((item, idx) => {
            const itemSpring = spring({
              frame: Math.max(0, frame - Math.round(fps * (0.15 + idx * 0.12))),
              fps,
              config: { damping: 18, stiffness: 160 },
            });
            return (
              <div
                key={item.name}
                style={{
                  padding: '13px 16px',
                  borderRadius: 14,
                  backgroundColor: '#F8FAFC',
                  border: '1.5px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  opacity: itemSpring,
                  transform: `translate3d(0, ${interpolate(itemSpring, [0, 1], [14, 0]).toFixed(1)}px, 0)`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 10,
                      backgroundColor: item.bg,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FileCode2 size={18} strokeWidth={2.4} />
                  </div>
                  <span
                    style={{ color: '#0F172A', fontSize: 17, fontWeight: 800 }}
                  >
                    {item.name}
                  </span>
                </div>
                <span
                  style={{ color: '#64748B', fontSize: 14, fontWeight: 600 }}
                >
                  {item.desc}
                </span>
              </div>
            );
          })}
        </div>
      </StaggerReveal>

      {/* Center: Animated Compression Arrow */}
      <div
        style={{
          width: 150,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <AnimatedPath
          d="M 10 24 L 132 24"
          width={144}
          height={48}
          stroke="#F97316"
          strokeWidth={5}
          startMs={900}
          durationMs={900}
          trackColor="rgba(249, 115, 22, 0.25)"
          showArrowHead
          packetCount={2}
          packetColor="#F97316"
          packetRadius={5}
        />
        <span
          style={{
            padding: '5px 12px',
            borderRadius: 999,
            backgroundColor: '#FFF7ED',
            border: '1px solid #FDBA74',
            color: '#C2410C',
            fontSize: 14,
            fontWeight: 800,
          }}
        >
          Gom &amp; Nén
        </span>
      </div>

      {/* Right: Sealed Minified Cube + Sweeping Glass Magnifier */}
      <StaggerReveal delayMs={1100} fromX={24} fromY={0} style={{ flex: 1.12 }}>
        <div
          style={{
            ...LIGHT_CARD_STYLE,
            height: 475,
            position: 'relative',
            border: '2px solid rgba(249, 115, 22, 0.38)',
            padding: 26,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <ClayCubeIllustration
                size={68}
                variant="coral"
                floatSeed="s4-bundle"
              />
              <div>
                <div
                  style={{ color: '#C2410C', fontSize: 20, fontWeight: 800 }}
                >
                  Bản đóng gói (dist / bundle.min)
                </div>
                <div style={{ color: '#64748B', fontSize: 14, fontWeight: 600 }}>
                  Gom thành 1 khối duy nhất sau khi build
                </div>
              </div>
            </div>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#DC2626',
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              Đã nén kín
            </span>
          </div>

          {/* Blurred Minified Lines */}
          <div
            style={{
              padding: '22px 24px',
              borderRadius: 16,
              backgroundColor: '#F8FAFC',
              border: '1px solid #E2E8F0',
              display: 'flex',
              flexDirection: 'column',
              gap: 11,
              filter: 'blur(2.6px)',
              opacity: 0.72,
            }}
          >
            {[0, 1, 2, 3, 4].map((line) => (
              <div
                key={line}
                style={{
                  height: 20,
                  width: `${76 + (line % 3) * 9}%`,
                  borderRadius: 6,
                  backgroundColor: line % 2 === 0 ? '#CBD5E1' : '#E2E8F0',
                }}
              />
            ))}
          </div>

          {/* Sweeping 3D Glass Magnifier */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '52%',
              transform: `translate3d(${(lensX - 66).toFixed(1)}px, ${(lensY - 66).toFixed(1)}px, 0)`,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 16px 24px rgba(249, 115, 22, 0.28))',
            }}
          >
            <svg width={132} height={132} viewBox="0 0 132 132">
              <circle
                cx={54}
                cy={54}
                r={40}
                fill="rgba(255, 247, 237, 0.72)"
                stroke="#F97316"
                strokeWidth={6}
              />
              <path
                d="M 32 36 A 28 28 0 0 1 64 26"
                stroke="#FFFFFF"
                strokeWidth={4}
                strokeLinecap="round"
                fill="none"
                opacity={0.85}
              />
              <line
                x1={84}
                y1={84}
                x2={116}
                y2={116}
                stroke="#EA580C"
                strokeWidth={10}
                strokeLinecap="round"
              />
              <text
                x={54}
                y={64}
                textAnchor="middle"
                fill="#EA580C"
                fontSize={30}
                fontWeight={900}
              >
                ?
              </text>
            </svg>
          </div>

          <div
            style={{
              padding: '14px 18px',
              borderRadius: 14,
              backgroundColor: '#FFF7ED',
              border: '1.5px solid #FDBA74',
              color: '#9A3412',
              fontSize: 17,
              fontWeight: 700,
              textAlign: 'center',
            }}
          >
            Khó soi nhanh từng phần tử &amp; đối chiếu thay đổi nhỏ trên màn hình
          </div>
        </div>
      </StaggerReveal>
    </div>
  );
};
