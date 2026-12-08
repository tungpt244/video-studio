import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ArrowLeftRight,
  CheckCircle2,
  Database,
  Layers,
  ShieldCheck,
  Sparkles,
  Wifi,
  XCircle,
  Zap,
} from 'lucide-react';
import { AnimatedPath } from '../../primitives/AnimatedPath';
import { StaggerReveal } from '../../primitives/StaggerReveal';
import { ClayDevLaptop, ClayIconPuck } from './ClayIcons';
import { PosAppMockup } from './PosAppMockup';

interface SceneVisualProps {
  accentColor: string;
  sceneDurationSec: number;
}

const LIGHT_CARD_STYLE: React.CSSProperties = {
  backgroundColor: 'rgba(255, 255, 255, 0.95)',
  borderRadius: 24,
  border: '1.5px solid rgba(148, 163, 184, 0.28)',
  boxShadow:
    '0 24px 60px -16px rgba(15, 23, 42, 0.12), 0 4px 16px rgba(15, 23, 42, 0.05)',
};

/* ============================================================================
 * SCENE 5: Cơ chế mới — Nối thẳng WebView tới máy Dev qua LAN (Light + Fiber Path)
 * ========================================================================== */
export const WvLanBridgeVisual: React.FC<SceneVisualProps> = () => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 20,
      }}
    >
      {/* Left: 3D Clay Developer Laptop */}
      <StaggerReveal delayMs={100} fromX={-24} fromY={0} style={{ flex: 0.92 }}>
        <div
          style={{
            ...LIGHT_CARD_STYLE,
            border: '2px solid rgba(16, 185, 129, 0.42)',
            padding: '22px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 13px',
              borderRadius: 999,
              backgroundColor: '#ECFDF5',
              border: '1px solid #A7F3D0',
              color: '#059669',
              fontSize: 14,
              fontWeight: 800,
            }}
          >
            <Zap size={14} strokeWidth={2.6} />
            <span>Máy Lập Trình Viên · Web Dev</span>
          </div>

          <ClayDevLaptop width={246} />

          <div
            style={{
              width: '100%',
              padding: '14px 16px',
              borderRadius: 14,
              backgroundColor: '#F0F9FF',
              border: '1.5px solid #BAE6FD',
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              textAlign: 'center',
            }}
          >
            <div
              style={{
                color: '#0369A1',
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.07em',
              }}
            >
              ĐỊA CHỈ MẠNG NỘI BỘ (LAN)
            </div>
            <div
              style={{
                color: '#0F172A',
                fontSize: 21,
                fontWeight: 900,
                letterSpacing: '-0.01em',
              }}
            >
              http://192.168.1.x:5173
            </div>
            <div style={{ color: '#059669', fontSize: 14, fontWeight: 700 }}>
              Phục vụ giao diện trực tiếp kèm Hot Reload
            </div>
          </div>
        </div>
      </StaggerReveal>

      {/* Center: Luminous @remotion/paths LAN Fiber Bridge */}
      <StaggerReveal
        delayMs={1400}
        fromScale={0.85}
        fromY={0}
        style={{
          width: 280,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <ClayIconPuck
          from="#38BDF8"
          to="#0284C7"
          shadowColor="rgba(2, 132, 199, 0.34)"
          size={58}
        >
          <Wifi size={28} strokeWidth={2.4} />
        </ClayIconPuck>

        <AnimatedPath
          d="M 10 32 C 82 6, 186 58, 258 32"
          width={270}
          height={64}
          stroke="#10B981"
          strokeWidth={5}
          startMs={1500}
          durationMs={1000}
          trackColor="rgba(2, 132, 199, 0.22)"
          packetCount={3}
          packetColor="#0EA5E9"
          packetRadius={6}
          packetPeriodSec={1.6}
          showArrowHead
        />

        <div
          style={{
            padding: '8px 16px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: '1.5px solid #BAE6FD',
            boxShadow: '0 8px 20px rgba(2, 132, 199, 0.12)',
            color: '#0369A1',
            fontSize: 15,
            fontWeight: 800,
            textAlign: 'center',
          }}
        >
          Nối thẳng qua Mạng nội bộ
        </div>
      </StaggerReveal>

      {/* Right: Real App Container Receiving Real Data + Latest Dev UI */}
      <StaggerReveal delayMs={2600} fromX={24} fromY={0} style={{ flex: 1.18 }}>
        <div
          style={{
            ...LIGHT_CARD_STYLE,
            border: '2px solid rgba(14, 165, 233, 0.42)',
            padding: 18,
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
              gap: 10,
              padding: '10px 14px',
              borderRadius: 14,
              backgroundColor: '#F0F9FF',
              border: '1px solid #BAE6FD',
            }}
          >
            <span style={{ color: '#0F172A', fontSize: 17, fontWeight: 800 }}>
              App Thật (WPF / Android)
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '4px 10px',
                  borderRadius: 999,
                  backgroundColor: '#ECFDF5',
                  color: '#059669',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                <CheckCircle2 size={14} strokeWidth={2.5} />
                Dữ liệu thật 100%
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '4px 10px',
                  borderRadius: 999,
                  backgroundColor: '#E0F2FE',
                  color: '#0284C7',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                <Sparkles size={14} strokeWidth={2.5} />
                UI mới nhất
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <PosAppMockup mode="normal" width={590} height={375} />
          </div>
        </div>
      </StaggerReveal>
    </div>
  );
};

/* ============================================================================
 * SCENE 6: Lưu code cập nhật tức thì + Thanh gạt TRƯỚC | SAU (Light Tactile)
 * ========================================================================== */
export const WvHotReloadVisual: React.FC<SceneVisualProps> = ({
  sceneDurationSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);
  const totalSec = sceneDurationSec;

  // Tactile Ctrl + S press around t = 1.6s .. 2.3s
  const keyPress = interpolate(t, [1.6, 1.95, 2.3], [0, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Shimmer sweep right after Save (t = 2.35s .. 3.3s)
  const flashProgress = interpolate(t, [2.35, 3.3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isUpdated = t >= 2.6;

  // Wipe slider smoothly reveals Before vs After from t = 4.5s to end
  const showSlider = t >= 4.4;
  const sliderPos = interpolate(
    t,
    [4.6, Math.max(totalSec - 0.9, 6.2)],
    [20, 84],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.25, 1, 0.5, 1),
    }
  );

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 32,
      }}
    >
      {/* Left: Light Code Tweak Card + 3D Mechanical Keycaps */}
      <StaggerReveal delayMs={80} fromX={-24} fromY={0} style={{ flex: 0.9 }}>
        <div
          style={{
            ...LIGHT_CARD_STYLE,
            height: 520,
            padding: 26,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ color: '#0284C7', fontSize: 16, fontWeight: 800 }}>
              1. Chỉnh giao diện trên máy Dev
            </div>
            <div
              style={{
                marginTop: 14,
                padding: 18,
                borderRadius: 16,
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                fontSize: 16,
              }}
            >
              <div style={{ color: '#64748B', fontWeight: 600 }}>
                Thay đổi trực quan:
              </div>
              <div style={{ color: '#0F172A', fontWeight: 700 }}>
                • Bo góc thẻ món: 8px → 15px
              </div>
              <div style={{ color: '#059669', fontWeight: 800 }}>
                • Nút đặt món: Xám → Xanh nổi bật
              </div>
              <div style={{ color: '#0F172A', fontWeight: 700 }}>
                • Khoảng cách thoáng &amp; dễ chạm hơn
              </div>
            </div>
          </div>

          {/* 3D Tactile White Keycaps */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              padding: '20px 18px',
              borderRadius: 18,
              backgroundColor: isUpdated ? '#ECFDF5' : '#F8FAFC',
              border: `1.5px solid ${isUpdated ? '#6EE7B7' : '#E2E8F0'}`,
            }}
          >
            <div style={{ color: '#334155', fontSize: 16, fontWeight: 800 }}>
              2. Bấm Lưu (Save)
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                transform: `translate3d(0, ${(keyPress * 6).toFixed(1)}px, 0) scale(${(1 - keyPress * 0.04).toFixed(3)})`,
              }}
            >
              {['Ctrl', 'S'].map((k) => (
                <div
                  key={k}
                  style={{
                    minWidth: k === 'Ctrl' ? 96 : 68,
                    height: 60,
                    borderRadius: 14,
                    background:
                      'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)',
                    border: `2px solid ${keyPress > 0.2 ? '#10B981' : '#CBD5E1'}`,
                    boxShadow:
                      keyPress > 0.2
                        ? '0 2px 0 #10B981, 0 0 20px rgba(16, 185, 129, 0.35)'
                        : '0 7px 0 #CBD5E1, 0 12px 20px rgba(15, 23, 42, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#0F172A',
                    fontSize: 22,
                    fontWeight: 900,
                  }}
                >
                  {k}
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                color: isUpdated ? '#059669' : '#64748B',
                fontSize: 15,
                fontWeight: 800,
              }}
            >
              <Zap size={16} strokeWidth={2.5} />
              <span>
                {isUpdated
                  ? 'Đã cập nhật ngay tại màn hình đang đứng!'
                  : 'Đợi bấm lưu để kích hoạt Hot Reload...'}
              </span>
            </div>
          </div>
        </div>
      </StaggerReveal>

      {/* Right: Live Updating POS + Before/After Wipe Slider */}
      <StaggerReveal
        delayMs={240}
        fromX={24}
        fromY={0}
        style={{
          flex: 1.15,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <div style={{ position: 'relative', width: 720, height: 470 }}>
          {showSlider ? (
            <>
              {/* Base: BEFORE (Normal) */}
              <div style={{ position: 'absolute', inset: 0 }}>
                <PosAppMockup mode="normal" width={720} height={470} />
              </div>

              {/* Clipped Overlay: AFTER (Updated) */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  clipPath: `inset(0 ${(100 - sliderPos).toFixed(2)}% 0 0)`,
                }}
              >
                <PosAppMockup mode="updated" width={720} height={470} />
              </div>

              {/* Crisp Vertical Divider + Circular Handle */}
              <div
                style={{
                  position: 'absolute',
                  top: -8,
                  bottom: -8,
                  left: `${sliderPos.toFixed(2)}%`,
                  width: 4,
                  marginLeft: -2,
                  backgroundColor: '#10B981',
                  boxShadow: '0 0 18px rgba(16, 185, 129, 0.65)',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    border: '3px solid #10B981',
                    boxShadow: '0 8px 20px rgba(15, 23, 42, 0.18)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#059669',
                  }}
                >
                  <ArrowLeftRight size={20} strokeWidth={2.6} />
                </div>
              </div>

              {/* Top Pills: SAU / TRƯỚC (floating cleanly above POS bar) */}
              <div
                style={{
                  position: 'absolute',
                  top: -18,
                  left: 16,
                  padding: '5px 14px',
                  borderRadius: 999,
                  backgroundColor: '#10B981',
                  color: '#FFFFFF',
                  fontSize: 13,
                  fontWeight: 800,
                  boxShadow: '0 6px 14px rgba(16, 185, 129, 0.35)',
                }}
              >
                SAU KHI LƯU
              </div>
              <div
                style={{
                  position: 'absolute',
                  top: -18,
                  right: 16,
                  padding: '5px 14px',
                  borderRadius: 999,
                  backgroundColor: '#475569',
                  color: '#FFFFFF',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                TRƯỚC KHI SỬA
              </div>
            </>
          ) : (
            <PosAppMockup
              mode={isUpdated ? 'updated' : 'normal'}
              flashProgress={flashProgress}
              width={720}
              height={470}
            />
          )}
        </div>

        <div
          style={{
            display: 'flex',
            gap: 14,
            fontSize: 15,
            fontWeight: 700,
          }}
        >
          {['Không đóng gói lại', 'Không mở lại app', 'Đối chiếu tức thì'].map(
            (chip) => (
              <span
                key={chip}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 16px',
                  borderRadius: 999,
                  backgroundColor: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  color: '#047857',
                }}
              >
                <CheckCircle2 size={15} strokeWidth={2.6} />
                <span>{chip}</span>
              </span>
            )
          )}
        </div>
      </StaggerReveal>
    </div>
  );
};

/* ============================================================================
 * SCENE 7: 3 Bước triển khai & An toàn Production (Balanced Light Cards)
 * ========================================================================== */
export const WvScopeSafeVisual: React.FC<SceneVisualProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(fps, 1);

  const togglePos = interpolate(t, [2.2, 3.0], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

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
      {/* Top 3 Operational Step Cards with Animated Connectors */}
      <div
        style={{
          display: 'flex',
          alignItems: 'stretch',
          gap: 14,
          flex: 1,
        }}
      >
        {/* Step 1 */}
        <StaggerReveal delayMs={150} style={{ flex: 1, display: 'flex' }}>
          <div
            style={{
              ...LIGHT_CARD_STYLE,
              flex: 1,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  backgroundColor: '#E0F2FE',
                  color: '#0284C7',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                BƯỚC 1
              </span>
              <ClayIconPuck
                from="#38BDF8"
                to="#0284C7"
                shadowColor="rgba(2, 132, 199, 0.3)"
                size={48}
              >
                <Wifi size={23} strokeWidth={2.4} />
              </ClayIconPuck>
            </div>

            <div>
              <div style={{ color: '#0F172A', fontSize: 23, fontWeight: 800 }}>
                Chạy Web Dev qua LAN
              </div>
              <div
                style={{
                  marginTop: 10,
                  padding: '10px 14px',
                  borderRadius: 12,
                  backgroundColor: '#F1F5F9',
                  border: '1px solid #E2E8F0',
                  color: '#0369A1',
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                http://192.168.1.x:5173
              </div>
            </div>

            <div style={{ color: '#475569', fontSize: 16, lineHeight: 1.45 }}>
              Khởi chạy môi trường web dev trên máy lập trình viên và chia sẻ
              trong mạng nội bộ.
            </div>
          </div>
        </StaggerReveal>

        {/* Connector 1 -> 2 */}
        <div style={{ display: 'flex', alignItems: 'center', width: 42 }}>
          <AnimatedPath
            d="M 2 16 L 38 16"
            width={42}
            height={32}
            stroke="#0EA5E9"
            strokeWidth={3.5}
            startMs={1200}
            durationMs={600}
            showArrowHead
          />
        </div>

        {/* Step 2 */}
        <StaggerReveal delayMs={1500} style={{ flex: 1, display: 'flex' }}>
          <div
            style={{
              ...LIGHT_CARD_STYLE,
              flex: 1,
              border: '1.5px solid rgba(16, 185, 129, 0.42)',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  backgroundColor: '#ECFDF5',
                  color: '#059669',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                BƯỚC 2
              </span>
              <ClayIconPuck
                from="#34D399"
                to="#059669"
                shadowColor="rgba(16, 185, 129, 0.32)"
                size={48}
              >
                <ArrowLeftRight size={23} strokeWidth={2.4} />
              </ClayIconPuck>
            </div>

            <div style={{ color: '#0F172A', fontSize: 23, fontWeight: 800 }}>
              Trỏ WebView vào LAN
            </div>

            <div
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              <span style={{ color: togglePos < 0.5 ? '#0F172A' : '#94A3B8' }}>
                File tĩnh
              </span>
              <div
                style={{
                  width: 54,
                  height: 28,
                  borderRadius: 999,
                  backgroundColor: togglePos > 0.5 ? '#10B981' : '#CBD5E1',
                  padding: 3,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    boxShadow: '0 2px 6px rgba(15, 23, 42, 0.2)',
                    transform: `translate3d(${(togglePos * 26).toFixed(1)}px, 0, 0)`,
                  }}
                />
              </div>
              <span style={{ color: togglePos > 0.5 ? '#059669' : '#94A3B8' }}>
                Địa chỉ LAN
              </span>
            </div>

            <div style={{ color: '#475569', fontSize: 16, lineHeight: 1.45 }}>
              Chuyển nguồn ở chế độ phát triển để kích hoạt Hot Reload khi lưu.
            </div>
          </div>
        </StaggerReveal>

        {/* Connector 2 -> 3 */}
        <div style={{ display: 'flex', alignItems: 'center', width: 42 }}>
          <AnimatedPath
            d="M 2 16 L 38 16"
            width={42}
            height={32}
            stroke="#10B981"
            strokeWidth={3.5}
            startMs={2800}
            durationMs={600}
            showArrowHead
          />
        </div>

        {/* Step 3 */}
        <StaggerReveal delayMs={3200} style={{ flex: 1, display: 'flex' }}>
          <div
            style={{
              ...LIGHT_CARD_STYLE,
              flex: 1,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  padding: '4px 12px',
                  borderRadius: 999,
                  backgroundColor: '#EEF2FF',
                  color: '#4F46E5',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                BƯỚC 3
              </span>
              <ClayIconPuck
                from="#818CF8"
                to="#4F46E5"
                shadowColor="rgba(79, 70, 229, 0.3)"
                size={48}
              >
                <Database size={23} strokeWidth={2.4} />
              </ClayIconPuck>
            </div>

            <div style={{ color: '#0F172A', fontSize: 23, fontWeight: 800 }}>
              Tắt dữ liệu mẫu
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#DC2626',
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                Dữ liệu mẫu (Mock): TẮT
              </div>
              <div
                style={{
                  padding: '8px 14px',
                  borderRadius: 10,
                  backgroundColor: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  color: '#059669',
                  fontSize: 14,
                  fontWeight: 800,
                }}
              >
                Dữ liệu thật từ App: BẬT
              </div>
            </div>

            <div style={{ color: '#475569', fontSize: 16 }}>
              Giữ nguyên chế độ development để dễ kiểm tra và debug.
            </div>
          </div>
        </StaggerReveal>
      </div>

      {/* Bottom 2 Scope & Production Safety Banners (Beat 2 at t = 6.2s) */}
      <StaggerReveal delayMs={6000} fromY={22}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 22,
          }}
        >
          <div
            style={{
              ...LIGHT_CARD_STYLE,
              backgroundColor: '#ECFDF5',
              border: '2px solid #6EE7B7',
              padding: '20px 26px',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <ClayIconPuck
              from="#34D399"
              to="#059669"
              shadowColor="rgba(16, 185, 129, 0.3)"
              size={52}
            >
              <ShieldCheck size={26} strokeWidth={2.4} />
            </ClayIconPuck>
            <div>
              <div style={{ color: '#065F46', fontSize: 20, fontWeight: 800 }}>
                An toàn tuyệt đối với bản phát hành
              </div>
              <div style={{ color: '#047857', fontSize: 16, marginTop: 3 }}>
                Chỉ bật ở bước phát triển — không ảnh hưởng bản Production.
              </div>
            </div>
          </div>

          <div
            style={{
              ...LIGHT_CARD_STYLE,
              backgroundColor: '#F0F9FF',
              border: '2px solid #7DD3FC',
              padding: '20px 26px',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <ClayIconPuck
              from="#38BDF8"
              to="#0284C7"
              shadowColor="rgba(2, 132, 199, 0.3)"
              size={52}
            >
              <Layers size={26} strokeWidth={2.4} />
            </ClayIconPuck>
            <div>
              <div style={{ color: '#0C4A6E', fontSize: 20, fontWeight: 800 }}>
                Phạm vi áp dụng hiện tại
              </div>
              <div style={{ color: '#0369A1', fontSize: 16, marginTop: 3 }}>
                Các dự án mới dùng <strong>Vue</strong> và có sẵn{' '}
                <strong>build tool</strong>.
              </div>
            </div>
          </div>
        </div>
      </StaggerReveal>
    </div>
  );
};

/* ============================================================================
 * SCENE 8: Tổng kết So sánh Quy trình cũ vs. Nối thẳng Web Dev (Clean Light)
 * ========================================================================== */
const SUMMARY_ROWS = [
  {
    criteria: 'Cập nhật giao diện',
    oldWay: 'Build lại + đẩy vào App + mở lại bấm từng bước',
    newWay: 'Lưu code là tự cập nhật ngay tại màn hình đang đứng',
  },
  {
    criteria: 'Dữ liệu kiểm tra',
    oldWay: 'Chạy trình duyệt ngoài bị thiếu dữ liệu thật từ App',
    newWay: 'Giữ trọn 100% dữ liệu thật do App truyền xuống',
  },
  {
    criteria: 'Tốc độ & An toàn',
    oldWay: 'Lặp lại thủ công nhiều lần, tốn thời gian căn chỉnh',
    newWay: 'So sánh trước sau tức thì · Không ảnh hưởng Production',
  },
];

export const WvSummaryVisual: React.FC<SceneVisualProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      {/* Header Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '0.68fr 1fr 1.15fr',
          gap: 20,
          padding: '0 16px',
        }}
      >
        <div
          style={{
            color: '#64748B',
            fontSize: 16,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.07em',
          }}
        >
          Tiêu chí
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: '#DC2626',
            fontSize: 18,
            fontWeight: 800,
            textTransform: 'uppercase',
          }}
        >
          <XCircle size={20} strokeWidth={2.5} />
          <span>Quy trình cũ</span>
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            color: '#059669',
            fontSize: 18,
            fontWeight: 800,
            textTransform: 'uppercase',
          }}
        >
          <CheckCircle2 size={20} strokeWidth={2.5} />
          <span>Nối thẳng Web Dev (LAN)</span>
        </div>
      </div>

      {/* Comparison Rows */}
      {SUMMARY_ROWS.map((row, idx) => {
        const delayFrames = Math.round(fps * (0.2 + idx * 0.5));
        const rowSpring = spring({
          frame: Math.max(0, frame - delayFrames),
          fps,
          config: { damping: 18, stiffness: 145 },
        });
        const translateY = interpolate(rowSpring, [0, 1], [24, 0]);

        return (
          <div
            key={row.criteria}
            style={{
              ...LIGHT_CARD_STYLE,
              display: 'grid',
              gridTemplateColumns: '0.68fr 1fr 1.15fr',
              gap: 20,
              alignItems: 'center',
              padding: '20px 26px',
              opacity: rowSpring,
              transform: `translate3d(0, ${translateY.toFixed(1)}px, 0)`,
            }}
          >
            <div style={{ color: '#0F172A', fontSize: 20, fontWeight: 800 }}>
              {row.criteria}
            </div>
            <div
              style={{
                padding: '13px 18px',
                borderRadius: 14,
                backgroundColor: '#FFF7ED',
                border: '1.5px solid #FDBA74',
                color: '#9A3412',
                fontSize: 17,
                fontWeight: 600,
              }}
            >
              {row.oldWay}
            </div>
            <div
              style={{
                padding: '13px 18px',
                borderRadius: 14,
                backgroundColor: '#ECFDF5',
                border: '1.5px solid #6EE7B7',
                color: '#065F46',
                fontSize: 17,
                fontWeight: 800,
                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.1)',
              }}
            >
              {row.newWay}
            </div>
          </div>
        );
      })}

      {/* Bottom Production Safety & Scope Pill */}
      <StaggerReveal delayMs={1800} fromY={18}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            marginTop: 4,
          }}
        >
          <div
            style={{
              ...LIGHT_CARD_STYLE,
              backgroundColor: '#ECFDF5',
              border: '1.5px solid #6EE7B7',
              padding: '14px 22px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <ClayIconPuck
              from="#34D399"
              to="#059669"
              shadowColor="rgba(16, 185, 129, 0.28)"
              size={42}
            >
              <ShieldCheck size={22} strokeWidth={2.4} />
            </ClayIconPuck>
            <div style={{ color: '#065F46', fontSize: 17, fontWeight: 800 }}>
              Chỉ bật ở bước phát triển · Không ảnh hưởng bản Production
            </div>
          </div>

          <div
            style={{
              ...LIGHT_CARD_STYLE,
              backgroundColor: '#F0F9FF',
              border: '1.5px solid #7DD3FC',
              padding: '14px 22px',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <ClayIconPuck
              from="#38BDF8"
              to="#0284C7"
              shadowColor="rgba(2, 132, 199, 0.28)"
              size={42}
            >
              <Layers size={22} strokeWidth={2.4} />
            </ClayIconPuck>
            <div style={{ color: '#0C4A6E', fontSize: 17, fontWeight: 800 }}>
              Áp dụng cho các dự án mới sử dụng Vue có sẵn build tool
            </div>
          </div>
        </div>
      </StaggerReveal>
    </div>
  );
};
