import React, { forwardRef } from 'react';
import {
  Globe,
  Code2,
  FileText,
  FolderOpen,
  Settings,
  LayoutGrid,
  Calculator,
  Calendar,
  Music2,
  Cpu,
} from 'lucide-react';
import { AppId } from '../types/desktaw';

export const TawAppIcon: React.FC<{
  appId: AppId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ appId, size = 'md', className = '' }) => {
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 28 : 20;

  const palette: Record<
    AppId,
    { bg: string; fg: string; Icon: React.ComponentType<{ size?: number; className?: string }> }
  > = {
    browser: {
      bg: 'from-[#1f48a8] to-[#0e2257]',
      fg: 'text-[#f3dfb8]',
      Icon: Globe,
    },
    studio: {
      bg: 'from-[#1a3a82] to-[#0b1942]',
      fg: 'text-[#93c5fd]',
      Icon: Code2,
    },
    notes: {
      bg: 'from-[#2d457d] to-[#132047]',
      fg: 'text-[#f3dfb8]',
      Icon: FileText,
    },
    files: {
      bg: 'from-[#22438a] to-[#0e204d]',
      fg: 'text-[#bfdbfe]',
      Icon: FolderOpen,
    },
    settings: {
      bg: 'from-[#283861] to-[#101833]',
      fg: 'text-[#e2e8f0]',
      Icon: Settings,
    },
    apps: {
      bg: 'from-[#3b301f] to-[#161a30]',
      fg: 'text-[#d4b175]',
      Icon: LayoutGrid,
    },
    calculator: {
      bg: 'from-[#293d6b] to-[#111c3d]',
      fg: 'text-[#fde68a]',
      Icon: Calculator,
    },
    calendar: {
      bg: 'from-[#1e4280] to-[#0d2047]',
      fg: 'text-[#93c5fd]',
      Icon: Calendar,
    },
    media: {
      bg: 'from-[#382f22] to-[#161a30]',
      fg: 'text-[#fbbf24]',
      Icon: Music2,
    },
    android_bridge: {
      bg: 'from-[#144245] to-[#0b1e30]',
      fg: 'text-[#6ee7b7]',
      Icon: Cpu,
    },
  };

  const entry = palette[appId] || palette.apps;
  const { Icon } = entry;

  const boxClass =
    size === 'sm'
      ? 'w-7 h-7 rounded-lg'
      : size === 'lg'
        ? 'w-14 h-14 rounded-2xl'
        : 'w-9 h-9 rounded-xl';

  return (
    <div
      className={`${boxClass} bg-gradient-to-br ${entry.bg} border border-[#d4b175]/40 shadow-[0_4px_12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(243,223,184,0.24)] flex items-center justify-center shrink-0 ${className}`}
    >
      <Icon size={iconSize} className={entry.fg} />
    </div>
  );
};

/**
 * Custom architectural TAW logotype SVG:
 * Interlocking geometric T-stem, sculpted A-chevron, and W-wings.
 */
export const TawCustomLogoSvg: React.FC<{
  className?: string;
  goldGradient?: boolean;
  uid?: string;
}> = ({ className = 'w-6 h-6', goldGradient = true, uid = 'taw-logo' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {goldGradient && (
      <defs>
        <linearGradient id={`${uid}-grad`} x1="10" y1="12" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF4D9" />
          <stop offset="48%" stopColor="#D4B175" />
          <stop offset="100%" stopColor="#8E6728" />
        </linearGradient>
      </defs>
    )}
    {/* Upper T architectural bar with beveled wing tips */}
    <path
      d="M11 17H53L49.5 22.5H35.5V47.5L32 51.5L28.5 47.5V22.5H14.5L11 17Z"
      fill={goldGradient ? `url(#${uid}-grad)` : 'currentColor'}
    />
    {/* Interlocking A-W geometric wings */}
    <path
      d="M16.5 29L24.5 47L32 33.5L39.5 47L47.5 29"
      stroke={goldGradient ? `url(#${uid}-grad)` : 'currentColor'}
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Precision apex diamond */}
    <path
      d="M32 10.5L35 13.5L32 16.5L29 13.5Z"
      fill={goldGradient ? '#FFF4D9' : 'currentColor'}
    />
  </svg>
);

const TAW_LOGO_URL = '/assets/aistudio/IMG_20261129_101844_172cc9c0.png';

export const TawStartOrbButton = forwardRef<
  HTMLButtonElement,
  {
    active: boolean;
    onClick: () => void;
    size?: 'sm' | 'md';
    ariaLabel?: string;
  }
>(({ active, onClick, size = 'md', ariaLabel = 'TAW Start Orb' }, ref) => {
  const dim = size === 'sm' ? 'w-10 h-10' : 'w-11 h-11';
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-expanded={active}
      data-taw-interactive="true"
      className={`group relative ${dim} rounded-full flex items-center justify-center shrink-0 transition-transform duration-150 active:scale-92 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3dfb8]`}
      style={{
        background:
          'conic-gradient(from 210deg at 50% 50%, #7f5d24 0deg, #f3dfb8 85deg, #b28846 170deg, #5d4319 255deg, #d4b175 330deg, #7f5d24 360deg)',
        padding: '2.5px',
        boxShadow: active
          ? '0 0 22px rgba(212, 177, 117, 0.65), 0 4px 12px rgba(0,0,0,0.7)'
          : '0 4px 12px rgba(2, 6, 20, 0.78), 0 0 10px rgba(212, 177, 117, 0.24)',
      }}
    >
      {/* Inner sapphire glass sphere */}
      <span
        className="relative w-full h-full rounded-full flex items-center justify-center overflow-hidden p-1"
        style={{
          background: active
            ? 'radial-gradient(circle at 35% 28%, #2e4fa6 0%, #132559 55%, #060d24 100%)'
            : 'radial-gradient(circle at 34% 26%, #244191 0%, #0e1e4d 55%, #050a1e 100%)',
          boxShadow:
            'inset 0 2px 4px rgba(255, 248, 224, 0.34), inset 0 -4px 8px rgba(0, 0, 0, 0.78)',
        }}
      >
        {/* Top glass crescent reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 left-1.5 right-1.5 h-3 rounded-full opacity-45"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0) 100%)',
          }}
        />
        {/* Bottom rim champagne bounce */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0.5 left-2.5 right-2.5 h-1.5 rounded-full opacity-45"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(243,223,184,0.75) 0%, transparent 75%)',
          }}
        />
        <img
          src={TAW_LOGO_URL}
          alt="TAW"
          draggable={false}
          className={`relative z-10 w-[86%] h-[86%] object-contain transition-transform duration-150 ${
            active ? 'scale-105' : 'group-hover:scale-105'
          }`}
          style={{
            filter:
              'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 4px rgba(243, 223, 184, 0.3))',
          }}
        />
      </span>
    </button>
  );
});
TawStartOrbButton.displayName = 'TawStartOrbButton';

/**
 * Large subtle TAW watermark covering ~75% of the Touchpad useful surface (pointer-events-none)
 */
export const TawEngravedTouchpadMark: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none select-none absolute inset-0 flex items-center justify-center p-2"
  >
    <img
      src={TAW_LOGO_URL}
      alt=""
      draggable={false}
      className="w-[78%] h-[78%] object-contain opacity-[0.15]"
      style={{
        filter:
          'drop-shadow(0 1px 1px rgba(243, 223, 184, 0.2)) drop-shadow(0 -1px 2px rgba(0, 0, 0, 0.9))',
      }}
    />
  </div>
);

export const DesktawPointer = forwardRef<
  HTMLDivElement,
  {
    initialX: number;
    initialY: number;
    clicking: boolean;
    hoveringInteractive: boolean;
  }
>(({ initialX, initialY, clicking, hoveringInteractive }, ref) => {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[9999] will-change-transform"
      style={{
        transform: `translate3d(${initialX}px, ${initialY}px, 0)`,
      }}
    >
      {clicking && (
        <span className="absolute -top-2 -left-2 w-5 h-5 rounded-full border border-[#f3dfb8]/80 bg-[#d4b175]/20" />
      )}
      <svg
        width="20"
        height="22"
        viewBox="0 0 20 22"
        fill="none"
        style={{
          transform: `scale(${clicking ? 0.88 : hoveringInteractive ? 1.08 : 1})`,
          transition: 'transform 70ms cubic-bezier(0.16, 1, 0.3, 1)',
          filter: hoveringInteractive
            ? 'drop-shadow(0 2px 5px rgba(212, 177, 117, 0.45))'
            : 'drop-shadow(0 2px 3px rgba(0, 0, 0, 0.65))',
        }}
      >
        <path
          d="M2.2 1.8L17.4 10.6L10.3 12.2L7.2 19.2L2.2 1.8Z"
          fill={hoveringInteractive ? '#f3dfb8' : '#0b183d'}
          stroke="#f3dfb8"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M4.2 4.6L13.2 9.9L9.1 10.9L7.1 15.3L4.2 4.6Z"
          fill={hoveringInteractive ? '#152b66' : '#d4b175'}
          fillOpacity={hoveringInteractive ? '0.9' : '0.38'}
        />
      </svg>
    </div>
  );
});
DesktawPointer.displayName = 'DesktawPointer';
