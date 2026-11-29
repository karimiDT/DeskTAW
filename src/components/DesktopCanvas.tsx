import React, { useState, useEffect, useRef, memo } from 'react';
import {
  Plus,
  X,
  Maximize2,
  Settings,
  Layers,
  Trash2,
  Star,
  Clock,
  Cpu,
  StickyNote,
  Calendar as CalendarIcon,
} from 'lucide-react';
import {
  AppId,
  DesktawApp,
  DesktopWidget,
  UiLanguage,
  WidgetSize,
  WidgetType,
} from '../types/desktaw';
import { WALLPAPERS } from '../data/defaults';
import { getT } from '../i18n/translations';
import { TawAppIcon } from './TawMarks';

const ClockWidgetBody = memo<{ uiLanguage: UiLanguage; compact?: boolean }>(
  ({ uiLanguage, compact }) => {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
      const timer = window.setInterval(() => setNow(new Date()), 1000);
      return () => window.clearInterval(timer);
    }, []);

    const locale = uiLanguage === 'fa' ? 'fa-IR' : undefined;

    return (
      <div>
        <div
          className={`${
            compact ? 'text-xl' : 'text-2xl'
          } font-semibold text-white font-mono-tabular tracking-tight`}
        >
          {now.toLocaleTimeString(locale, {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </div>
        <p className="mt-1 text-xs text-slate-300">
          {now.toLocaleDateString(locale, {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          })}
        </p>
      </div>
    );
  }
);
ClockWidgetBody.displayName = 'ClockWidgetBody';

interface DesktopCanvasProps {
  wallpaperId: string;
  apps: DesktawApp[];
  favorites: AppId[];
  widgets: DesktopWidget[];
  isPortrait: boolean;
  monitorScale: number;
  logicalWidth: number;
  logicalHeight: number;
  uiLanguage: UiLanguage;
  onLaunchApp: (appId: AppId, modeOverride?: 'floating' | 'desktop') => void;
  onMoveAppIcon: (appId: AppId, pos: { x: number; y: number }) => void;
  onRemoveAppFromDesktop: (appId: AppId) => void;
  onToggleFavorite: (appId: AppId) => void;
  onAddWidget: (type: WidgetType) => void;
  onMoveWidget: (id: string, pos: { x: number; y: number }) => void;
  onResizeWidget: (id: string, size: WidgetSize) => void;
  onUpdateWidgetNote: (id: string, text: string) => void;
  onRemoveWidget: (id: string) => void;
  onOpenSettings: () => void;
}

export const DesktopCanvas: React.FC<DesktopCanvasProps> = memo(
  ({
    wallpaperId,
    apps,
    favorites,
    widgets,
    isPortrait,
    monitorScale,
    logicalWidth,
    logicalHeight,
    uiLanguage,
    onLaunchApp,
    onMoveAppIcon,
    onRemoveAppFromDesktop,
    onToggleFavorite,
    onAddWidget,
    onMoveWidget,
    onResizeWidget,
    onUpdateWidgetNote,
    onRemoveWidget,
    onOpenSettings,
  }) => {
    const t = getT(uiLanguage);
    const wallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) || WALLPAPERS[0];
    const [selectedIcon, setSelectedIcon] = useState<AppId | null>(null);
    const [contextMenu, setContextMenu] = useState<{
      x: number;
      y: number;
      appId?: AppId;
    } | null>(null);
    const [widgetPickerOpen, setWidgetPickerOpen] = useState(false);

    const [batteryInfo, setBatteryInfo] = useState<{ level: number; charging: boolean } | null>(
      null
    );
    const [isOnline, setIsOnline] = useState(() => navigator.onLine);
    const canvasRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const onOnline = () => setIsOnline(true);
      const onOffline = () => setIsOnline(false);
      window.addEventListener('online', onOnline);
      window.addEventListener('offline', onOffline);

      const navAny = navigator as Navigator & {
        getBattery?: () => Promise<{
          level: number;
          charging: boolean;
          addEventListener: (ev: string, cb: () => void) => void;
        }>;
      };
      if (typeof navAny.getBattery === 'function') {
        navAny.getBattery()
          .then((bat) => {
            const update = () =>
              setBatteryInfo({ level: Math.round(bat.level * 100), charging: bat.charging });
            update();
            bat.addEventListener('levelchange', update);
            bat.addEventListener('chargingchange', update);
          })
          .catch(() => {});
      }

      return () => {
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
      };
    }, []);

    const safeScale = Math.max(0.1, monitorScale);

    const toLogicalCoords = (clientX: number, clientY: number) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return { x: 24, y: 24 };
      return {
        x: (clientX - rect.left) / safeScale,
        y: (clientY - rect.top) / safeScale,
      };
    };

    const dragIconRef = useRef<{
      appId: AppId;
      el: HTMLDivElement | null;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      dx: number;
      dy: number;
      moved: boolean;
    } | null>(null);

    const dragWidgetRef = useRef<{
      id: string;
      el: HTMLDivElement | null;
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      dx: number;
      dy: number;
    } | null>(null);

    const desktopApps = apps.filter((a) => a.pinnedToDesktop);

    const cycleSize = (current: WidgetSize): WidgetSize => {
      if (current === 'sm') return 'md';
      if (current === 'md') return 'lg';
      return 'sm';
    };

    const getWidgetWidthClass = (size: WidgetSize) => {
      if (size === 'sm') return 'w-[252px]';
      if (size === 'lg') return 'w-[340px]';
      return 'w-[292px]';
    };

    const widgetTitle = (w: DesktopWidget) => {
      if (uiLanguage === 'en') {
        if (w.type === 'clock') return 'TAW World Clock';
        if (w.type === 'system') return 'Device Telemetry';
        if (w.type === 'note') return 'Quick Scratchpad';
        if (w.type === 'calendar') return 'Calendar';
      }
      if (w.type === 'clock') return t.widgetClock;
      if (w.type === 'system') return t.widgetTelemetry;
      if (w.type === 'note') return t.widgetNote;
      if (w.type === 'calendar') return t.widgetCalendar;
      return w.title;
    };

    const today = new Date();
    const locale = uiLanguage === 'fa' ? 'fa-IR' : undefined;

    const renderWidgetInner = (widget: DesktopWidget) => (
      <>
        {widget.type === 'clock' && (
          <ClockWidgetBody uiLanguage={uiLanguage} compact={isPortrait} />
        )}

        {widget.type === 'system' && (
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">{t.network}</span>
              <span className="font-medium text-slate-100">
                {isOnline ? t.connected : t.offline}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">{t.battery}</span>
              <span className="font-mono-tabular text-[#f3dfb8]">
                {batteryInfo
                  ? `${batteryInfo.level}%${batteryInfo.charging ? ` · ${t.charging}` : ''}`
                  : t.acHost}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">{t.logicalDisplay}</span>
              <span dir="ltr" className="font-mono-tabular text-slate-100">
                {logicalWidth} × {logicalHeight}
              </span>
            </div>
          </div>
        )}

        {widget.type === 'note' && (
          <textarea
            dir="auto"
            value={widget.noteText || ''}
            onChange={(e) => onUpdateWidgetNote(widget.id, e.target.value)}
            rows={isPortrait ? 2 : widget.size === 'lg' ? 4 : 3}
            placeholder={t.writeQuickNote}
            className="w-full bg-[#07112b]/70 border border-[#d4b175]/22 rounded-xl p-2 text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#d4b175]/60 resize-none"
          />
        )}

        {widget.type === 'calendar' && (
          <div className="text-xs">
            <div className="flex items-center justify-between text-[#f3dfb8] font-medium mb-1.5">
              <span>
                {today.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
              </span>
              <span className="tabular-nums">{today.getDate()}</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-slate-400">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1 mt-1 text-center text-[11px] tabular-nums">
              {Array.from({ length: 14 }, (_, i) => {
                const day = Math.max(1, today.getDate() - 4 + i);
                const isToday = day === today.getDate();
                return (
                  <span
                    key={i}
                    className={`py-0.5 rounded ${
                      isToday ? 'bg-[#d4b175] text-[#07112b] font-bold' : 'text-slate-200'
                    }`}
                  >
                    {day <= 30 ? day : day - 30}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </>
    );

    return (
      <div
        ref={canvasRef}
        className="relative w-full h-full overflow-hidden select-none"
        style={{ background: wallpaper.background }}
        onClick={() => {
          setSelectedIcon(null);
          setContextMenu(null);
          setWidgetPickerOpen(false);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          const pt = toLogicalCoords(e.clientX, e.clientY);
          setContextMenu({ x: pt.x, y: pt.y });
        }}
      >
        {/* Subtle Luminous Desktop Radial Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 62% at 50% 45%, rgba(255, 255, 255, 0.1) 0%, rgba(212, 177, 117, 0.05) 48%, transparent 82%)',
          }}
        />

        {/* Compact Add Widget Trigger (bottom-right in Landscape to stay clear of desktop icons & widgets) */}
        <div
          className={`absolute z-10 flex items-center gap-2 ${
            isPortrait
              ? `top-2.5 ${uiLanguage === 'fa' ? 'left-3' : 'right-3'}`
              : 'bottom-4 right-4'
          }`}
        >
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setWidgetPickerOpen((v) => !v);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0e2052]/85 hover:bg-[#163075] border border-[#d4b175]/35 text-xs font-medium text-[#f3dfb8] shadow-lg transition-colors whitespace-nowrap"
            >
              <Plus size={14} />
              <span>{t.addWidget}</span>
            </button>

            {widgetPickerOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className={`absolute w-56 rounded-2xl taw-glass-panel p-2 z-30 space-y-1 ${
                  isPortrait
                    ? `mt-2 top-full ${uiLanguage === 'fa' ? 'left-0' : 'right-0'}`
                    : 'mb-2 bottom-full right-0'
                }`}
              >
                {(
                  [
                    { type: 'clock', label: t.widgetClock, Icon: Clock },
                    { type: 'system', label: t.widgetTelemetry, Icon: Cpu },
                    { type: 'note', label: t.widgetNote, Icon: StickyNote },
                    { type: 'calendar', label: t.widgetCalendar, Icon: CalendarIcon },
                  ] as const
                ).map(({ type, label, Icon }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      onAddWidget(type);
                      setWidgetPickerOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-100 hover:bg-white/10 transition-colors"
                  >
                    <Icon size={14} className="text-[#d4b175]" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Portrait Flow Layout vs Landscape Freeform Desktop Canvas */}
        {isPortrait ? (
          <div className="relative w-full h-full overflow-y-auto taw-scroll px-3 pt-12 pb-3 space-y-3">
            {/* Responsive Icon Grid */}
            <div className="grid grid-cols-4 gap-1.5">
              {desktopApps.map((app) => {
                const isSelected = selectedIcon === app.id;
                const label = uiLanguage === 'fa' ? app.persianName : app.name;
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIcon(app.id);
                      onLaunchApp(app.id);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedIcon(app.id);
                      const pt = toLogicalCoords(e.clientX, e.clientY);
                      setContextMenu({ x: pt.x, y: pt.y, appId: app.id });
                    }}
                    className={`flex flex-col items-center gap-1.5 p-2 rounded-xl transition-colors ${
                      isSelected
                        ? 'bg-[#1c3982]/80 border border-[#d4b175]/60'
                        : 'hover:bg-white/10 border border-transparent'
                    }`}
                  >
                    <TawAppIcon appId={app.id} size="md" />
                    <span className="text-[11px] font-medium text-slate-100 text-center leading-tight line-clamp-2">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Responsive Portrait Widgets Stack */}
            {widgets.length > 0 && (
              <div className="grid grid-cols-1 gap-2.5">
                {widgets.map((widget) => (
                  <div
                    key={widget.id}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full rounded-2xl taw-glass-panel p-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 mb-2 border-b border-[#d4b175]/20">
                      <span className="text-xs font-semibold text-[#f3dfb8] truncate">
                        {widgetTitle(widget)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveWidget(widget.id)}
                        aria-label={t.close}
                        className="p-1 rounded hover:bg-rose-500/25 text-slate-300 hover:text-rose-200"
                      >
                        <X size={13} />
                      </button>
                    </div>
                    {renderWidgetInner(widget)}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="relative w-full h-full">
            {/* Landscape App Icons on 1024x576 16:9 Grid */}
            {desktopApps.map((app) => {
              const isSelected = selectedIcon === app.id;
              const label = uiLanguage === 'fa' ? app.persianName : app.name;
              const clampedX = Math.max(8, Math.min(logicalWidth - 104, app.desktopPos.x));
              const clampedY = Math.max(8, Math.min(logicalHeight - 104, app.desktopPos.y));

              return (
                <div
                  key={app.id}
                  style={{ left: clampedX, top: clampedY }}
                  onPointerDown={(e) => {
                    if (e.button !== 0) return;
                    e.stopPropagation();
                    setSelectedIcon(app.id);
                    e.currentTarget.setPointerCapture(e.pointerId);
                    dragIconRef.current = {
                      appId: app.id,
                      el: e.currentTarget,
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: clampedX,
                      origY: clampedY,
                      dx: 0,
                      dy: 0,
                      moved: false,
                    };
                  }}
                  onPointerMove={(e) => {
                    if (!dragIconRef.current || dragIconRef.current.appId !== app.id) return;
                    const dx = (e.clientX - dragIconRef.current.startX) / safeScale;
                    const dy = (e.clientY - dragIconRef.current.startY) / safeScale;
                    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                      dragIconRef.current.moved = true;
                      dragIconRef.current.dx = dx;
                      dragIconRef.current.dy = dy;
                      if (dragIconRef.current.el) {
                        dragIconRef.current.el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
                      }
                    }
                  }}
                  onPointerUp={() => {
                    if (!dragIconRef.current || dragIconRef.current.appId !== app.id) return;
                    const { moved, el, origX, origY, dx, dy } = dragIconRef.current;
                    dragIconRef.current = null;
                    if (el) el.style.transform = '';
                    if (moved) {
                      onMoveAppIcon(app.id, {
                        x: Math.max(8, Math.min(logicalWidth - 104, Math.round(origX + dx))),
                        y: Math.max(8, Math.min(logicalHeight - 104, Math.round(origY + dy))),
                      });
                    }
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIcon(app.id);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onLaunchApp(app.id);
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedIcon(app.id);
                    const pt = toLogicalCoords(e.clientX, e.clientY);
                    setContextMenu({ x: pt.x, y: pt.y, appId: app.id });
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onLaunchApp(app.id);
                    }
                  }}
                  className={`absolute w-[96px] flex flex-col items-center gap-1.5 p-2 rounded-2xl cursor-pointer transition-colors will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3dfb8] ${
                    isSelected
                      ? 'bg-[#1c3982]/80 border border-[#d4b175]/60 shadow-lg'
                      : 'hover:bg-white/10 border border-transparent'
                  }`}
                >
                  <TawAppIcon appId={app.id} size="md" />
                  <span className="text-xs font-medium text-slate-100 text-center leading-snug line-clamp-2 drop-shadow">
                    {label}
                  </span>
                </div>
              );
            })}

            {/* Landscape Widgets (Without Window Titlebars) */}
            {widgets.map((widget) => {
              const clampedX = Math.max(12, Math.min(logicalWidth - 265, widget.x));
              const clampedY = Math.max(12, Math.min(logicalHeight - 150, widget.y));

              return (
                <div
                  key={widget.id}
                  style={{ left: clampedX, top: clampedY }}
                  onClick={(e) => e.stopPropagation()}
                  className={`absolute ${getWidgetWidthClass(widget.size)} rounded-2xl taw-glass-panel p-3.5 will-change-transform group`}
                >
                  <div
                    onPointerDown={(e) => {
                      if ((e.target as HTMLElement).closest('button')) return;
                      const card = e.currentTarget.parentElement as HTMLDivElement | null;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      dragWidgetRef.current = {
                        id: widget.id,
                        el: card,
                        startX: e.clientX,
                        startY: e.clientY,
                        origX: clampedX,
                        origY: clampedY,
                        dx: 0,
                        dy: 0,
                      };
                    }}
                    onPointerMove={(e) => {
                      if (!dragWidgetRef.current || dragWidgetRef.current.id !== widget.id) return;
                      const dx = (e.clientX - dragWidgetRef.current.startX) / safeScale;
                      const dy = (e.clientY - dragWidgetRef.current.startY) / safeScale;
                      dragWidgetRef.current.dx = dx;
                      dragWidgetRef.current.dy = dy;
                      if (dragWidgetRef.current.el) {
                        dragWidgetRef.current.el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
                      }
                    }}
                    onPointerUp={() => {
                      if (!dragWidgetRef.current || dragWidgetRef.current.id !== widget.id) return;
                      const { el, origX, origY, dx, dy } = dragWidgetRef.current;
                      dragWidgetRef.current = null;
                      if (el) el.style.transform = '';
                      if (dx !== 0 || dy !== 0) {
                        onMoveWidget(widget.id, {
                          x: Math.max(12, Math.min(logicalWidth - 265, Math.round(origX + dx))),
                          y: Math.max(12, Math.min(logicalHeight - 150, Math.round(origY + dy))),
                        });
                      }
                    }}
                    className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#d4b175]/20 cursor-grab active:cursor-grabbing"
                  >
                    <span className="text-xs font-semibold text-[#f3dfb8] truncate">
                      {widgetTitle(widget)}
                    </span>
                    <div className="flex items-center gap-1 opacity-75 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => onResizeWidget(widget.id, cycleSize(widget.size))}
                        aria-label={t.fullscreen}
                        className="p-1 rounded hover:bg-white/10 text-slate-300"
                      >
                        <Maximize2 size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveWidget(widget.id)}
                        aria-label={t.close}
                        className="p-1 rounded hover:bg-rose-500/25 text-slate-300 hover:text-rose-200"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  </div>

                  {renderWidgetInner(widget)}
                </div>
              );
            })}
          </div>
        )}

        {/* Desktop Context Menu */}
        {contextMenu && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              left: Math.max(8, Math.min(contextMenu.x, logicalWidth - 230)),
              top: Math.max(8, Math.min(contextMenu.y, logicalHeight - 210)),
            }}
            className="absolute z-50 w-56 rounded-2xl taw-glass-panel p-1.5 space-y-1"
          >
            {contextMenu.appId ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onLaunchApp(contextMenu.appId!, 'floating');
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-100 hover:bg-white/10"
                >
                  <Layers size={14} className="text-[#d4b175]" />
                  <span>{t.openFloating}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLaunchApp(contextMenu.appId!, 'desktop');
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-100 hover:bg-white/10"
                >
                  <Maximize2 size={14} className="text-[#d4b175]" />
                  <span>{t.openDesktop}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleFavorite(contextMenu.appId!);
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-100 hover:bg-white/10"
                >
                  <Star size={14} className="text-[#d4b175]" />
                  <span>
                    {favorites.includes(contextMenu.appId!)
                      ? t.unpinStartOrb
                      : t.pinStartOrb}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRemoveAppFromDesktop(contextMenu.appId!);
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 size={14} />
                  <span>{t.removeShortcut}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onAddWidget('note');
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-100 hover:bg-white/10"
                >
                  <Plus size={14} className="text-[#d4b175]" />
                  <span>{t.widgetNote}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLaunchApp('apps', 'floating');
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-100 hover:bg-white/10"
                >
                  <Layers size={14} className="text-[#d4b175]" />
                  <span>{t.manageApps}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenSettings();
                    setContextMenu(null);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs text-slate-100 hover:bg-white/10"
                >
                  <Settings size={14} className="text-[#d4b175]" />
                  <span>{t.personalize}</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  }
);
DesktopCanvas.displayName = 'DesktopCanvas';
