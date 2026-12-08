import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';

export type PosMockupMode = 'normal' | 'updated' | 'empty-error' | 'login-flow';

interface PosAppMockupProps {
  mode: PosMockupMode;
  loginStep?: 0 | 1 | 2 | 3;
  flashProgress?: number;
  width?: number;
  height?: number;
}

const MENU_ITEMS = [
  { name: 'Phở Bò Đặc Biệt', price: '65.000đ', tag: 'Bán chạy', tint: '#E0F2FE', dot: '#0284C7' },
  { name: 'Cơm Tấm Sườn Bì', price: '55.000đ', tag: 'Món chính', tint: '#EEF2FF', dot: '#6366F1' },
  { name: 'Trà Đào Cam Sả', price: '38.000đ', tag: 'Đồ uống', tint: '#FEF3C7', dot: '#D97706' },
  { name: 'Cà Phê Sữa Đá', price: '29.000đ', tag: 'Đồ uống', tint: '#ECFDF5', dot: '#059669' },
];

export const PosAppMockup: React.FC<PosAppMockupProps> = ({
  mode,
  loginStep = 3,
  flashProgress = 0,
  width = 480,
  height = 380,
}) => {
  const isUpdated = mode === 'updated';

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius: 20,
        backgroundColor: '#FFFFFF',
        border: `2px solid ${
          mode === 'empty-error'
            ? 'rgba(239, 68, 68, 0.45)'
            : isUpdated
              ? 'rgba(16, 185, 129, 0.7)'
              : 'rgba(148, 163, 184, 0.32)'
        }`,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: isUpdated
          ? '0 24px 56px -12px rgba(16, 185, 129, 0.22), 0 6px 18px rgba(15, 23, 42, 0.08)'
          : '0 24px 56px -14px rgba(15, 23, 42, 0.14), 0 6px 16px rgba(15, 23, 42, 0.06)',
      }}
    >
      {/* Top App Bar */}
      <div
        style={{
          padding: '11px 18px',
          backgroundColor: '#F8FAFC',
          borderBottom: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 14,
          fontWeight: 700,
          color: '#0F172A',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 8,
              backgroundColor: isUpdated ? '#DCFCE7' : '#E0F2FE',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isUpdated ? '#059669' : '#0284C7',
            }}
          >
            <UtensilsCrossed size={15} strokeWidth={2.4} />
          </div>
          <span>POS · Danh sách món</span>
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 11px',
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 700,
            backgroundColor:
              mode === 'empty-error' ? '#FEF2F2' : '#ECFDF5',
            border: `1px solid ${
              mode === 'empty-error' ? '#FECACA' : '#A7F3D0'
            }`,
            color: mode === 'empty-error' ? '#DC2626' : '#059669',
          }}
        >
          {mode === 'empty-error' ? (
            <AlertTriangle size={13} strokeWidth={2.5} />
          ) : (
            <CheckCircle2 size={13} strokeWidth={2.5} />
          )}
          {mode === 'empty-error' ? 'Cấu hình: Thiếu' : 'Dữ liệu thật: OK'}
        </span>
      </div>

      {/* Body */}
      {mode === 'empty-error' ? (
        <div
          style={{
            flex: 1,
            padding: 20,
            backgroundColor: '#FFFDFD',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
            }}
          >
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                style={{
                  height: 76,
                  borderRadius: 14,
                  backgroundColor: '#FEF2F2',
                  border: '1.5px dashed #FCA5A5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#94A3B8',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Không có dữ liệu
              </div>
            ))}
          </div>

          <div
            style={{
              width: '100%',
              padding: '12px 16px',
              borderRadius: 12,
              backgroundColor: '#FEF2F2',
              border: '1.5px solid #FCA5A5',
              color: '#B91C1C',
              fontSize: 14,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <AlertTriangle size={17} strokeWidth={2.4} />
            <span>Thiếu danh sách món & cấu hình do App cung cấp</span>
          </div>
        </div>
      ) : mode === 'login-flow' && loginStep < 3 ? (
        <div
          style={{
            flex: 1,
            padding: 22,
            backgroundColor: '#FFFBF7',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              backgroundColor: '#FFEDD5',
              color: '#C2410C',
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            Bước {loginStep + 1} / 4 · Bấm lại từ đầu
          </div>
          <div
            style={{
              width: '84%',
              padding: '20px 18px',
              borderRadius: 16,
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #FDBA74',
              boxShadow: '0 10px 26px rgba(249, 115, 22, 0.12)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <div style={{ color: '#0F172A', fontSize: 19, fontWeight: 800 }}>
              {loginStep === 0
                ? '1. Đăng nhập nhân viên'
                : loginStep === 1
                  ? '2. Chọn chi nhánh / Trang chủ'
                  : '3. Chọn Bàn số 08'}
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 22px',
                borderRadius: 10,
                backgroundColor: '#F97316',
                color: '#FFFFFF',
                fontSize: 14,
                fontWeight: 800,
                boxShadow: '0 6px 16px rgba(249, 115, 22, 0.32)',
              }}
            >
              <span>
                {loginStep === 0
                  ? 'Đăng nhập'
                  : loginStep === 1
                    ? 'Vào khu vực bàn'
                    : 'Mở Danh sách món'}
              </span>
              <ArrowRight size={15} strokeWidth={2.6} />
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            flex: 1,
            padding: isUpdated ? 16 : 14,
            backgroundColor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: isUpdated ? 13 : 10,
            }}
          >
            {MENU_ITEMS.map((item) => (
              <div
                key={item.name}
                style={{
                  padding: isUpdated ? '11px 14px' : '9px 11px',
                  borderRadius: isUpdated ? 15 : 8,
                  backgroundColor: isUpdated ? '#F0FDF4' : '#F8FAFC',
                  border: isUpdated
                    ? '1.5px solid #6EE7B7'
                    : '1px solid #E2E8F0',
                  boxShadow: isUpdated
                    ? '0 6px 16px rgba(16, 185, 129, 0.08)'
                    : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      backgroundColor: isUpdated ? '#10B981' : item.dot,
                    }}
                  />
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: isUpdated ? '#059669' : '#64748B',
                      textTransform: 'uppercase',
                    }}
                  >
                    {item.tag}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 800,
                    color: '#0F172A',
                  }}
                >
                  {item.name}
                </div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: isUpdated ? '#0284C7' : '#475569',
                  }}
                >
                  {item.price}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Action Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: isUpdated ? '10px 14px' : '8px 12px',
              borderRadius: isUpdated ? 14 : 8,
              backgroundColor: isUpdated ? '#F8FAFC' : '#F1F5F9',
              border: isUpdated ? '1.5px solid #BAE6FD' : '1px solid #E2E8F0',
            }}
          >
            <div style={{ color: '#0F172A', fontSize: 14, fontWeight: 700 }}>
              3 món · 158.000đ
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: isUpdated ? '8px 18px' : '6px 14px',
                borderRadius: isUpdated ? 999 : 6,
                backgroundColor: isUpdated ? '#10B981' : '#64748B',
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 800,
                boxShadow: isUpdated
                  ? '0 8px 20px rgba(16, 185, 129, 0.35)'
                  : 'none',
              }}
            >
              {isUpdated ? <Sparkles size={14} strokeWidth={2.5} /> : null}
              <span>{isUpdated ? 'Xác nhận đặt món' : 'Đặt món'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Hot Reload Shimmer Sweep */}
      {flashProgress > 0 && flashProgress < 1 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(110deg, transparent 22%, rgba(16, 185, 129, 0.34) 50%, transparent 78%)',
            transform: `translate3d(${(-100 + flashProgress * 220).toFixed(1)}%, 0, 0)`,
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </div>
  );
};
