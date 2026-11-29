import React, { useRef, memo } from 'react';
import { Minus, Square, Copy, X, Layers } from 'lucide-react';
import { AppId, UiLanguage, WindowInstance } from '../types/desktaw';
import { getT } from '../i18n/translations';
import { TawAppIcon } from './TawMarks';

interface WindowFrameProps {
  win: WindowInstance;
  isActive: boolean;
  isPortrait: boolean;
  monitorScale: number;
  logicalWidth: number;
  logicalHeight: number;
  uiLanguage: UiLanguage;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onToggleMaximize: (id: string) => void;
  onToggleFloatingMode: (id: string) => void;
  onMoveResize: (
    id: string,
    rect: Partial<Pick<WindowInstance, 'x' | 'y' | 'width' | 'height'>>
  ) => void;
  children: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = memo(
  ({
    win,
    isActive,
    isPortrait,
    monitorScale,
    logicalWidth,
    logicalHeight,
    uiLanguage,
    onFocus,
    onClose,
    onMinimize,
    onToggleMaximize,
    onToggleFloatingMode,
    onMoveResize,
    children,
  }) => {
    const t = getT(uiLanguage);
    const frameRef = useRef<HTMLElement>(null);
    const rafRef = useRef<number | null>(null);

    const dragRef = useRef<{
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      lastDx: number;
      lastDy: number;
    } | null>(null);

    const resizeRef = useRef<{
      startX: number;
      startY: number;
      origW: number;
      origH: number;
      lastW: number;
      lastH: number;
    } | null>(null);

    if (win.minimized) return null;

    const safeScale = Math.max(0.15, monitorScale);
    const minW = isPortrait ? Math.min(280, logicalWidth - 16) : 340;
    const minH = isPortrait ? Math.min(200, logicalHeight - 16) : 240;

    // Safely clamp floating window dimensions & origin inside current Display bounds
    const clampedW = Math.max(minW, Math.min(win.width, Math.max(minW, logicalWidth - 16)));
    const clampedH = Math.max(minH, Math.min(win.height, Math.max(minH, logicalHeight - 16)));
    const clampedX = Math.max(8, Math.min(win.x, Math.max(8, logicalWidth - clampedW - 8)));
    const clampedY = Math.max(8, Math.min(win.y, Math.max(8, logicalHeight - clampedH - 8)));

    const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button')) return;
      onFocus(win.id);
      if (win.maximized) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origX: clampedX,
        origY: clampedY,
        lastDx: 0,
        lastDy: 0,
      };
    };

    const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current || !frameRef.current) return;
      const dx = (e.clientX - dragRef.current.startX) / safeScale;
      const dy = (e.clientY - dragRef.current.startY) / safeScale;
      const clampDx = Math.max(
        -dragRef.current.origX,
        Math.min(logicalWidth - clampedW - dragRef.current.origX, dx)
      );
      const clampDy = Math.max(
        -dragRef.current.origY,
        Math.min(logicalHeight - 44 - dragRef.current.origY, dy)
      );

      dragRef.current.lastDx = clampDx;
      dragRef.current.lastDy = clampDy;

      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = null;
          if (frameRef.current && dragRef.current) {
            frameRef.current.style.transform = `translate3d(${dragRef.current.lastDx}px, ${dragRef.current.lastDy}px, 0)`;
          }
        });
      }
    };

    const handleHeaderPointerUp = () => {
      if (!dragRef.current) return;
      const { origX, origY, lastDx, lastDy } = dragRef.current;
      dragRef.current = null;
      if (frameRef.current) {
        frameRef.current.style.transform = '';
      }
      if (lastDx !== 0 || lastDy !== 0) {
        onMoveResize(win.id, {
          x: Math.round(origX + lastDx),
          y: Math.round(origY + lastDy),
        });
      }
    };

    const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      e.stopPropagation();
      onFocus(win.id);
      if (win.maximized) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      resizeRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origW: clampedW,
        origH: clampedH,
        lastW: clampedW,
        lastH: clampedH,
      };
    };

    const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!resizeRef.current || !frameRef.current) return;
      const dx = (e.clientX - resizeRef.current.startX) / safeScale;
      const dy = (e.clientY - resizeRef.current.startY) / safeScale;
      const nextW = Math.max(minW, Math.min(logicalWidth - clampedX, resizeRef.current.origW + dx));
      const nextH = Math.max(minH, Math.min(logicalHeight - clampedY, resizeRef.current.origH + dy));
      resizeRef.current.lastW = nextW;
      resizeRef.current.lastH = nextH;

      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = null;
          if (frameRef.current && resizeRef.current) {
            frameRef.current.style.width = `${resizeRef.current.lastW}px`;
            frameRef.current.style.height = `${resizeRef.current.lastH}px`;
          }
        });
      }
    };

    const handleResizePointerUp = () => {
      if (!resizeRef.current) return;
      const { lastW, lastH } = resizeRef.current;
      resizeRef.current = null;
      onMoveResize(win.id, {
        width: Math.round(lastW),
        height: Math.round(lastH),
      });
    };

    const style: React.CSSProperties = win.maximized
      ? {
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          zIndex: win.zIndex,
        }
      : {
          left: clampedX,
          top: clampedY,
          width: clampedW,
          height: clampedH,
          zIndex: win.zIndex,
        };

    return (
      <section
        ref={frameRef}
        aria-label={win.title}
        onMouseDown={() => onFocus(win.id)}
        style={style}
        className={`absolute flex flex-col overflow-hidden will-change-transform ${
          win.maximized ? 'rounded-none' : 'rounded-xl'
        } ${
          isActive
            ? 'border border-[#d4b175]/60 shadow-[0_14px_34px_rgba(2,6,20,0.68),0_0_12px_rgba(212,177,117,0.14)]'
            : 'border border-[#d4b175]/22 shadow-[0_8px_20px_rgba(2,6,20,0.5)] opacity-95'
        } bg-[#0d1c47]`}
      >
        {/* Window Title Bar */}
        <div
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={handleHeaderPointerUp}
          onDoubleClick={() => onToggleMaximize(win.id)}
          className={`flex items-center justify-between gap-2 px-3 py-1.5 select-none cursor-grab active:cursor-grabbing border-b ${
            isActive
              ? 'bg-gradient-to-r from-[#163072] via-[#12265c] to-[#163072] border-[#d4b175]/32'
              : 'bg-[#0b183d] border-white/10'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <TawAppIcon appId={win.appId as AppId} size="sm" />
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-xs font-semibold text-slate-100 truncate">{win.title}</h2>
              <span className="hidden sm:inline text-[11px] text-[#d4b175]/85">
                {win.mode === 'floating' ? t.floating : t.desktop}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFloatingMode(win.id)}
              title={win.mode === 'floating' ? t.switchToDesktopWin : t.switchToFloatingWin}
              aria-label={t.switchToFloatingWin}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                win.mode === 'floating'
                  ? 'text-[#f3dfb8] bg-[#d4b175]/20'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              <Layers size={13} />
            </button>
            <button
              type="button"
              onClick={() => onMinimize(win.id)}
              aria-label={t.minimize}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <Minus size={14} />
            </button>
            <button
              type="button"
              onClick={() => onToggleMaximize(win.id)}
              aria-label={t.fullscreen}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              {win.maximized ? <Copy size={12} /> : <Square size={12} />}
            </button>
            <button
              type="button"
              onClick={() => onClose(win.id)}
              aria-label={t.close}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:bg-rose-500/80 hover:text-white transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Window Content Surface */}
        <div className="relative flex-1 overflow-hidden bg-gradient-to-b from-[#11265c] to-[#0c1b44]">
          {children}
        </div>

        {/* Resize Grip */}
        {!win.maximized && (
          <div
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
            className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize flex items-end justify-end p-1 opacity-65 hover:opacity-100"
          >
            <svg width="11" height="11" viewBox="0 0 10 10" className="text-[#d4b175]">
              <path
                d="M9 1L1 9M9 5L5 9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}
      </section>
    );
  }
);
WindowFrame.displayName = 'WindowFrame';
