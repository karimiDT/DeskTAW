import React, { useEffect, useRef, useState } from 'react';
import { UiLanguage } from '../types/desktaw';

const LANDSCAPE_LOGICAL_WIDTH = 1024;
const LANDSCAPE_LOGICAL_HEIGHT = 576; // Exact 16:9 standard computer monitor ratio

export interface MonitorBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface VirtualMonitorViewportProps {
  uiLanguage: UiLanguage;
  isPortrait: boolean;
  onScaleChange?: (scale: number) => void;
  onBoundsChange?: (bounds: MonitorBounds) => void;
  children: (monitorInfo: {
    logicalWidth: number;
    logicalHeight: number;
    scale: number;
  }) => React.ReactNode;
}

export const VirtualMonitorViewport: React.FC<VirtualMonitorViewportProps> = ({
  uiLanguage,
  isPortrait,
  onScaleChange,
  onBoundsChange,
  children,
}) => {
  const bayRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [baySize, setBaySize] = useState({ w: 800, h: 450 });

  useEffect(() => {
    const el = bayRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBaySize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Landscape: strict 16:9 standard computer monitor maximizing usable space without distortion
  // Portrait: full edge-to-edge width & height above keyboard/touchpad (no decorative frame)
  const pad = isPortrait ? 0 : 8;
  const availW = Math.max(160, baySize.w - pad);
  const availH = Math.max(140, baySize.h - pad);

  const logicalWidth = isPortrait ? Math.round(baySize.w) : LANDSCAPE_LOGICAL_WIDTH;
  const logicalHeight = isPortrait ? Math.round(baySize.h) : LANDSCAPE_LOGICAL_HEIGHT;
  const effectiveScale = isPortrait
    ? 1
    : Math.max(0.2, Math.min(availW / LANDSCAPE_LOGICAL_WIDTH, availH / LANDSCAPE_LOGICAL_HEIGHT));

  const scaledW = isPortrait ? Math.round(baySize.w) : Math.round(logicalWidth * effectiveScale);
  const scaledH = isPortrait ? Math.round(baySize.h) : Math.round(logicalHeight * effectiveScale);

  useEffect(() => {
    onScaleChange?.(effectiveScale);
  }, [effectiveScale, onScaleChange]);

  useEffect(() => {
    const el = screenRef.current;
    if (!el || !onBoundsChange) return;
    const report = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        onBoundsChange({
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
        });
      }
    };
    const raf = window.requestAnimationFrame(report);
    return () => window.cancelAnimationFrame(raf);
  }, [scaledW, scaledH, isPortrait, onBoundsChange, baySize.w, baySize.h]);

  return (
    <div
      ref={bayRef}
      className={`relative flex-1 flex items-center justify-center overflow-hidden min-w-0 min-h-0 ${
        isPortrait ? 'bg-[#050c20]' : 'bg-[#030713] p-1'
      }`}
    >
      {/* Display Surface */}
      <div
        ref={screenRef}
        dir="ltr"
        style={{
          width: isPortrait ? '100%' : scaledW,
          height: isPortrait ? '100%' : scaledH,
        }}
        className={`relative overflow-hidden ${
          isPortrait
            ? 'w-full h-full'
            : 'shrink-0 rounded-lg border border-[#d4b175]/45 shadow-[0_12px_36px_rgba(0,0,0,0.75)]'
        }`}
      >
        <div
          dir={uiLanguage === 'fa' ? 'rtl' : 'ltr'}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: isPortrait ? '100%' : logicalWidth,
            height: isPortrait ? '100%' : logicalHeight,
            transform: isPortrait ? undefined : `scale(${effectiveScale})`,
            transformOrigin: 'top left',
          }}
          className="overflow-hidden"
        >
          {children({
            logicalWidth,
            logicalHeight,
            scale: effectiveScale,
          })}
        </div>
      </div>
    </div>
  );
};
