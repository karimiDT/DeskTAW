import React, { useState, useEffect, useRef, memo } from 'react';
import {
  Bell,
  ChevronLeft,
  Circle,
  Square,
  Keyboard,
  MousePointer,
  Wifi,
  Battery,
  SlidersHorizontal,
  Maximize2,
  Minimize2,
  X,
  Layers,
} from 'lucide-react';
import {
  AppId,
  DesktawApp,
  DesktawNotification,
  DesktawSettingsState,
  UiLanguage,
  WindowInstance,
} from '../types/desktaw';
import { getT } from '../i18n/translations';
import { TawAppIcon, TawStartOrbButton } from './TawMarks';

const TaskbarClock = memo<{ uiLanguage: UiLanguage }>(({ uiLanguage }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  const locale = uiLanguage === 'fa' ? 'fa-IR' : undefined;
  const timeStr = now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString(locale, { month: 'short', day: 'numeric' });

  return (
    <div className="flex flex-col items-end leading-tight">
      <span className="text-xs font-semibold text-slate-100 tabular-nums">{timeStr}</span>
      <span className="text-[10px] text-slate-400 tabular-nums">{dateStr}</span>
    </div>
  );
});
TaskbarClock.displayName = 'TaskbarClock';

interface AnchorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface TaskbarProps {
  isPortrait: boolean;
  apps: DesktawApp[];
  windows: WindowInstance[];
  activeWindowId: string | null;
  startMenuOpen: boolean;
  onToggleStartMenu: (rect: AnchorRect | null) => void;
  onLaunchOrFocusApp: (appId: AppId) => void;
  onWindowAction: (
    winId: string,
    action: 'focus' | 'maximize' | 'minimize' | 'floating' | 'close'
  ) => void;
  onAndroidNav: (action: 'back' | 'home' | 'recents') => void;
  settings: DesktawSettingsState;
  onToggleKeyboard: () => void;
  onToggleVirtualPointer: () => void;
  notifications: DesktawNotification[];
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = memo(
  ({
    isPortrait,
    apps,
    windows,
    activeWindowId,
    startMenuOpen,
    onToggleStartMenu,
    onLaunchOrFocusApp,
    onWindowAction,
    onAndroidNav,
    settings,
    onToggleKeyboard,
    onToggleVirtualPointer,
    notifications,
    onMarkAllRead,
    onClearNotifications,
  }) => {
    const [previewAppId, setPreviewAppId] = useState<AppId | null>(null);
    const [notifOpen, setNotifOpen] = useState(false);
    const orbRef = useRef<HTMLButtonElement>(null);
    const t = getT(settings.uiLanguage);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const taskbarApps = apps.filter(
      (app) => app.pinnedToTaskbar || windows.some((w) => w.appId === app.id)
    );

    const previewWindow = previewAppId
      ? windows.find((w) => w.appId === previewAppId)
      : undefined;
    const previewApp = previewAppId
      ? apps.find((a) => a.id === previewAppId)
      : undefined;

    const appTitle = (app: DesktawApp) =>
      settings.uiLanguage === 'fa' ? app.persianName : app.name;

    const appDesc = (app: DesktawApp) =>
      settings.uiLanguage === 'fa' ? app.persianDescription : app.description;

    const handleOrbClick = () => {
      const r = orbRef.current?.getBoundingClientRect();
      onToggleStartMenu(
        r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null
      );
    };

    return (
      <div className="relative z-40 shrink-0 select-none">
        {/* Taskbar Window Preview Popover */}
        {previewApp && (
          <div
            className={`absolute bottom-full mb-2 w-72 rounded-2xl taw-glass-panel p-3.5 z-50 ${
              settings.uiLanguage === 'fa' ? 'right-4' : 'left-4'
            }`}
            onMouseLeave={() => setPreviewAppId(null)}
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#d4b175]/20">
              <div className="flex items-center gap-2.5 min-w-0">
                <TawAppIcon appId={previewApp.id} size="sm" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-100 truncate">
                    {appTitle(previewApp)}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {previewWindow
                      ? previewWindow.minimized
                        ? t.minimizedRunning
                        : previewWindow.maximized
                          ? t.fullscreenActive
                          : t.openActive
                      : t.pinnedShortcut}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAppId(null)}
                aria-label={t.close}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X size={13} />
              </button>
            </div>

            <div className="my-2.5 rounded-xl bg-[#07112b] border border-[#d4b175]/20 p-3">
              <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-2">
                {appDesc(previewApp)}
              </p>
              {previewWindow && (
                <p className="mt-1.5 text-[10px] font-mono-tabular text-[#d4b175]">
                  {Math.round(previewWindow.width)} × {Math.round(previewWindow.height)} px ·{' '}
                  {previewWindow.mode === 'floating' ? t.floating : t.desktop}
                </p>
              )}
            </div>

            {previewWindow ? (
              <div className="grid grid-cols-5 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onWindowAction(previewWindow.id, 'focus');
                    setPreviewAppId(null);
                  }}
                  className="col-span-2 px-2 py-1.5 rounded-lg bg-[#d4b175] text-[#07112b] text-[11px] font-semibold hover:bg-[#e5c78f] transition-colors"
                >
                  {t.focus}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onWindowAction(previewWindow.id, 'maximize');
                    setPreviewAppId(null);
                  }}
                  title={t.fullscreen}
                  aria-label={t.fullscreen}
                  className="px-2 py-1.5 rounded-lg bg-white/10 text-slate-200 hover:bg-white/20 flex items-center justify-center"
                >
                  <Maximize2 size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onWindowAction(previewWindow.id, 'minimize');
                    setPreviewAppId(null);
                  }}
                  title={t.minimize}
                  aria-label={t.minimize}
                  className="px-2 py-1.5 rounded-lg bg-white/10 text-slate-200 hover:bg-white/20 flex items-center justify-center"
                >
                  <Minimize2 size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onWindowAction(previewWindow.id, 'close');
                    setPreviewAppId(null);
                  }}
                  title={t.close}
                  aria-label={t.close}
                  className="px-2 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/40 flex items-center justify-center"
                >
                  <X size={12} />
                </button>
                {previewApp.supportsFloating && (
                  <button
                    type="button"
                    onClick={() => {
                      onWindowAction(previewWindow.id, 'floating');
                      setPreviewAppId(null);
                    }}
                    className="col-span-5 mt-1 py-1.5 rounded-lg border border-[#d4b175]/30 text-[11px] text-[#f3dfb8] hover:bg-[#d4b175]/15 flex items-center justify-center gap-1.5"
                  >
                    <Layers size={12} />
                    <span>
                      {previewWindow.mode === 'floating'
                        ? t.switchToDesktopWin
                        : t.switchToFloatingWin}
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onLaunchOrFocusApp(previewApp.id);
                  setPreviewAppId(null);
                }}
                className="w-full py-1.5 rounded-lg bg-[#d4b175] text-[#07112b] text-xs font-semibold hover:bg-[#e5c78f] transition-colors"
              >
                {t.launch} {appTitle(previewApp)}
              </button>
            )}
          </div>
        )}

        {/* Notification & Quick Settings Drawer */}
        {notifOpen && (
          <div
            className={`absolute bottom-full mb-2 w-80 max-w-[calc(100vw-24px)] rounded-2xl taw-glass-panel p-4 z-50 ${
              settings.uiLanguage === 'fa' ? 'left-3' : 'right-3'
            }`}
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[#d4b175]/20">
              <h3 className="text-xs font-semibold text-[#f3dfb8]">
                {t.notificationsQuick}
              </h3>
              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearNotifications}
                    className="text-[11px] text-slate-400 hover:text-white"
                  >
                    {t.clearAll}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  aria-label={t.close}
                  className="p-1 rounded text-slate-400 hover:text-white"
                >
                  <X size={13} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 my-3">
              <button
                type="button"
                onClick={onToggleKeyboard}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-[11px] transition-colors ${
                  settings.keyboard.visible && settings.keyboard.engine === 'taw'
                    ? 'bg-[#d4b175]/20 border-[#d4b175]/60 text-[#f3dfb8]'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                <Keyboard size={15} />
                <span>{t.tawKeys}</span>
              </button>

              <button
                type="button"
                onClick={onToggleVirtualPointer}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl border text-[11px] transition-colors ${
                  settings.touchpad.showVirtualPointer
                    ? 'bg-[#d4b175]/20 border-[#d4b175]/60 text-[#f3dfb8]'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                <MousePointer size={15} />
                <span>{t.pointer}</span>
              </button>
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto taw-scroll pr-1">
              {notifications.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-400">
                  {t.noNotifications}
                </p>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className="p-2.5 rounded-xl bg-[#07112b]/85 border border-white/10"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-slate-100 truncate">
                        {settings.uiLanguage === 'fa' && n.persianTitle
                          ? n.persianTitle
                          : n.title}
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {n.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300 leading-snug">
                      {settings.uiLanguage === 'fa' && n.persianMessage
                        ? n.persianMessage
                        : n.message}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  onLaunchOrFocusApp('settings');
                  setNotifOpen(false);
                }}
                className="flex items-center gap-1.5 text-xs text-[#f3dfb8] hover:underline"
              >
                <SlidersHorizontal size={13} />
                <span>{t.startSettings}</span>
              </button>
              <span className="text-[10px] text-slate-400">DESKTAW 3.0</span>
            </div>
          </div>
        )}

        {/* ROW 1 — TAW TASKBAR (Always ABOVE Android System Navigation) */}
        <div
          className={`flex items-center justify-between gap-2 px-3 h-12 taw-matte-deck ${
            !isPortrait ? 'safe-bottom-inset' : ''
          }`}
          style={{
            background:
              'linear-gradient(180deg, rgba(16, 30, 68, 0.94) 0%, rgba(6, 13, 33, 0.98) 100%)',
          }}
        >
          {/* Start Orb + Pinned & Running Apps */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <TawStartOrbButton
              ref={orbRef}
              active={startMenuOpen}
              onClick={handleOrbClick}
              ariaLabel={t.startCore}
            />

            <div className="h-6 w-px bg-[#d4b175]/22 mx-0.5 shrink-0" />

            <div className="flex items-center gap-1.5 overflow-x-auto taw-scroll py-1">
              {taskbarApps.map((app) => {
                const appWin = windows.find((w) => w.appId === app.id);
                const isFocused = Boolean(
                  appWin && appWin.id === activeWindowId && !appWin.minimized
                );
                const isOpen = Boolean(appWin);
                const label = appTitle(app);

                return (
                  <div key={app.id} className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (isOpen && previewAppId !== app.id) {
                          setPreviewAppId(app.id);
                        } else {
                          setPreviewAppId(null);
                          onLaunchOrFocusApp(app.id);
                        }
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setPreviewAppId(app.id);
                      }}
                      title={label}
                      className={`relative flex items-center gap-2 px-2 py-1.5 rounded-xl transition-colors ${
                        isFocused
                          ? 'bg-[#d4b175]/22 border border-[#d4b175]/55'
                          : isOpen
                            ? 'bg-white/10 border border-white/15 hover:bg-white/15'
                            : 'hover:bg-white/10 border border-transparent'
                      }`}
                    >
                      <TawAppIcon appId={app.id} size="sm" />
                      {!isPortrait && (
                        <span className="hidden md:inline text-xs font-medium text-slate-100 max-w-[96px] truncate">
                          {label}
                        </span>
                      )}
                      {isOpen && (
                        <span
                          aria-hidden="true"
                          className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-0.5 rounded-full transition-all ${
                            isFocused ? 'w-5 bg-[#f3dfb8]' : 'w-2.5 bg-[#d4b175]/65'
                          }`}
                        />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* System Tray, Keyboard Toggle, Notifications, Clock */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleKeyboard}
              title={t.tawKeys}
              aria-label={t.tawKeys}
              className={`p-2 rounded-lg transition-colors ${
                settings.keyboard.visible && settings.keyboard.engine === 'taw'
                  ? 'bg-[#d4b175]/22 text-[#f3dfb8] border border-[#d4b175]/45'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              <Keyboard size={15} />
            </button>

            <div className="hidden sm:flex items-center gap-2 px-2 text-slate-300">
              <Wifi size={14} className="text-[#d4b175]" />
              <Battery size={14} className="text-slate-200" />
            </div>

            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                if (!notifOpen) onMarkAllRead();
              }}
              aria-label={t.notificationsQuick}
              className="relative p-2 rounded-lg text-slate-200 hover:bg-white/10 transition-colors"
            >
              <Bell size={15} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-1 rounded-full bg-[#d4b175] text-[#07112b] text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="px-2 py-1 rounded-lg hover:bg-white/10"
            >
              <TaskbarClock uiLanguage={settings.uiLanguage} />
            </button>
          </div>
        </div>

        {/* ROW 2 — ANDROID SYSTEM NAVIGATION (Lowest edge, respecting safe-area bottom inset) */}
        {isPortrait && settings.showDualRowInPortrait && (
          <div className="safe-bottom-inset bg-[#030713] border-t border-[#d4b175]/18">
            {settings.androidNavMode === 'gestures' ? (
              <div
                className="flex items-center justify-center h-6 px-6 cursor-pointer"
                onClick={() => onAndroidNav('home')}
                title={t.androidGesturesHint}
              >
                <span className="w-28 h-1 rounded-full bg-slate-400/55" />
              </div>
            ) : (
              <div className="flex items-center justify-around h-10 px-6">
                <button
                  type="button"
                  onClick={() => onAndroidNav('back')}
                  aria-label={t.back}
                  title={t.back}
                  className="min-w-[48px] h-9 flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-transform"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => onAndroidNav('home')}
                  aria-label={t.home}
                  title={t.home}
                  className="min-w-[48px] h-9 flex items-center justify-center rounded-lg text-[#f3dfb8] hover:bg-white/10 active:scale-95 transition-transform"
                >
                  <Circle size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onAndroidNav('recents')}
                  aria-label={t.recents}
                  title={t.recents}
                  className="min-w-[48px] h-9 flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-transform"
                >
                  <Square size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);
Taskbar.displayName = 'Taskbar';
