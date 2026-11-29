import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  AppId,
  AppLaunchMode,
  DesktawApp,
  DesktawNotification,
  DesktawSettingsState,
  DesktopWidget,
  KeyboardConfig,
  WidgetSize,
  WidgetType,
  WindowInstance,
} from './types/desktaw';
import {
  DEFAULT_APPS,
  DEFAULT_NOTIFICATIONS,
  DEFAULT_ORB_FAVORITES,
  DEFAULT_SETTINGS,
  DEFAULT_WIDGETS,
} from './data/defaults';
import { getT } from './i18n/translations';
import { usePersistentState } from './hooks/usePersistentState';
import { MonitorBounds, VirtualMonitorViewport } from './components/VirtualMonitorViewport';
import { DesktopCanvas } from './components/DesktopCanvas';
import { WindowFrame } from './components/WindowFrame';
import { Taskbar } from './components/Taskbar';
import { StartOrbMenu } from './components/StartOrbMenu';
import { TawInputDeck } from './components/TawInputDeck';
import { DesktawPointer, TawAppIcon } from './components/TawMarks';
import { TawBrowser } from './components/apps/TawBrowser';
import { TawStudio } from './components/apps/TawStudio';
import { TawNotes } from './components/apps/TawNotes';
import { TawSettings } from './components/apps/TawSettings';
import {
  AndroidBridgeApp,
  TawAppDrawer,
  TawCalculator,
  TawCalendarApp,
  TawFiles,
  TawMediaApp,
} from './components/apps/AppDrawerAndUtilities';
import { X } from 'lucide-react';

interface AnchorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export default function App() {
  const [apps, setApps, resetApps] = usePersistentState<DesktawApp[]>(
    'desktaw.apps.v3',
    DEFAULT_APPS
  );
  const [favorites, setFavorites, resetFavorites] = usePersistentState<AppId[]>(
    'desktaw.orb.favorites.v3',
    DEFAULT_ORB_FAVORITES
  );
  const [widgets, setWidgets, resetWidgets] = usePersistentState<DesktopWidget[]>(
    'desktaw.widgets.v3',
    DEFAULT_WIDGETS
  );
  const [settings, setSettings, resetSettings] = usePersistentState<DesktawSettingsState>(
    'desktaw.settings.v3',
    DEFAULT_SETTINGS
  );
  const [windows, setWindows, resetWindows] = usePersistentState<WindowInstance[]>(
    'desktaw.windows.v3',
    []
  );
  const [notifications, setNotifications, resetNotifications] = usePersistentState<
    DesktawNotification[]
  >('desktaw.notifications.v3', DEFAULT_NOTIFICATIONS);

  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [orbAnchorRect, setOrbAnchorRect] = useState<AnchorRect | null>(null);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: window.innerWidth,
    h: window.innerHeight,
  }));

  // Virtual DESKTAW Pointer state — position updated directly on DOM via RAF/transform for zero re-renders
  const initialPointerPos = useRef({
    x: Math.round(window.innerWidth * 0.38),
    y: Math.round(window.innerHeight * 0.38),
  });
  const pointerPosRef = useRef({ ...initialPointerPos.current });
  const pointerElRef = useRef<HTMLDivElement>(null);
  const hoveringRef = useRef(false);
  const lastHoverCheckRef = useRef(0);
  const [pointerClicking, setPointerClicking] = useState(false);
  const [pointerHovering, setPointerHovering] = useState(false);
  const [dragLockActive, setDragLockActive] = useState(false);

  const topZRef = useRef(20);
  const monitorScaleRef = useRef(0.5);
  const monitorBoundsRef = useRef<MonitorBounds>({
    left: 0,
    top: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
  });

  const t = getT(settings.uiLanguage);
  const isFa = settings.uiLanguage === 'fa';

  useEffect(() => {
    document.documentElement.lang = settings.uiLanguage;
    document.documentElement.dir = isFa ? 'rtl' : 'ltr';
  }, [settings.uiLanguage, isFa]);

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Strict automatic detection of Landscape (>=) vs Portrait (>)
  const isPortrait = viewport.h > viewport.w;

  const updateSettings = useCallback(
    (patch: Partial<DesktawSettingsState>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
    },
    [setSettings]
  );

  const updateKeyboard = useCallback(
    (patch: Partial<KeyboardConfig>) => {
      setSettings((prev) => ({
        ...prev,
        keyboard: { ...prev.keyboard, ...patch },
      }));
    },
    [setSettings]
  );

  const handleMonitorScaleChange = useCallback((scale: number) => {
    monitorScaleRef.current = scale;
  }, []);

  const handleMonitorBoundsChange = useCallback((bounds: MonitorBounds) => {
    monitorBoundsRef.current = bounds;
    const minX = bounds.left + 2;
    const maxX = Math.max(minX, bounds.right - 14);
    const minY = bounds.top + 2;
    const maxY = Math.max(minY, bounds.bottom - 14);
    const { x, y } = pointerPosRef.current;
    const clampedX = Math.max(minX, Math.min(maxX, x));
    const clampedY = Math.max(minY, Math.min(maxY, y));
    if (clampedX !== x || clampedY !== y) {
      pointerPosRef.current = { x: clampedX, y: clampedY };
      if (pointerElRef.current) {
        pointerElRef.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
      }
    }
  }, []);

  const launchApp = useCallback(
    (appId: AppId, modeOverride?: AppLaunchMode) => {
      const app = apps.find((a) => a.id === appId);
      if (!app) return;

      setRecentsOpen(false);
      const existing = windows.find((w) => w.appId === appId);
      topZRef.current += 1;
      const nextZ = topZRef.current;

      if (existing) {
        setWindows((prev) =>
          prev.map((w) =>
            w.id === existing.id
              ? {
                  ...w,
                  minimized: false,
                  zIndex: nextZ,
                  mode: modeOverride || w.mode,
                  maximized: modeOverride === 'desktop' ? true : w.maximized,
                }
              : w
          )
        );
        setActiveWindowId(existing.id);
        return;
      }

      const mode = modeOverride || app.launchMode;
      const offset = (windows.length % 4) * 28;
      const boundsW = Math.round(monitorBoundsRef.current.right - monitorBoundsRef.current.left);
      const boundsH = Math.round(monitorBoundsRef.current.bottom - monitorBoundsRef.current.top);
      const logicalW = isPortrait ? Math.max(300, boundsW || viewport.w) : 1024;
      const logicalH = isPortrait ? Math.max(240, boundsH || Math.round(viewport.h * 0.55)) : 576;

      const defaultW = isPortrait
        ? Math.max(280, logicalW - 16)
        : Math.min(logicalW - 48, appId === 'studio' || appId === 'browser' ? 880 : 760);
      const defaultH = isPortrait
        ? Math.max(220, logicalH - 16)
        : Math.min(logicalH - 40, appId === 'studio' || appId === 'browser' ? 500 : 450);

      const newWin: WindowInstance = {
        id: `win-${appId}-${Date.now()}`,
        appId,
        title: isFa ? app.persianName : app.name,
        x: isPortrait ? 8 : Math.min(logicalW - defaultW - 16, 48 + offset),
        y: isPortrait ? 8 : Math.min(logicalH - defaultH - 16, 24 + offset),
        width: defaultW,
        height: defaultH,
        zIndex: nextZ,
        minimized: false,
        maximized: mode === 'desktop',
        mode,
      };

      setWindows((prev) => [...prev, newWin]);
      setActiveWindowId(newWin.id);
    },
    [apps, isFa, isPortrait, setWindows, viewport.h, viewport.w, windows]
  );

  const handleFocusWindow = useCallback(
    (id: string) => {
      topZRef.current += 1;
      const nextZ = topZRef.current;
      setWindows((prev) =>
        prev.map((w) => (w.id === id ? { ...w, minimized: false, zIndex: nextZ } : w))
      );
      setActiveWindowId(id);
    },
    [setWindows]
  );

  const handleWindowAction = useCallback(
    (winId: string, action: 'focus' | 'maximize' | 'minimize' | 'floating' | 'close') => {
      if (action === 'focus') {
        handleFocusWindow(winId);
        return;
      }
      if (action === 'close') {
        setWindows((prev) => prev.filter((w) => w.id !== winId));
        if (activeWindowId === winId) setActiveWindowId(null);
        return;
      }
      if (action === 'minimize') {
        setWindows((prev) =>
          prev.map((w) => (w.id === winId ? { ...w, minimized: true } : w))
        );
        if (activeWindowId === winId) setActiveWindowId(null);
        return;
      }
      if (action === 'maximize') {
        setWindows((prev) =>
          prev.map((w) =>
            w.id === winId ? { ...w, maximized: !w.maximized, minimized: false } : w
          )
        );
        handleFocusWindow(winId);
        return;
      }
      if (action === 'floating') {
        setWindows((prev) =>
          prev.map((w) =>
            w.id === winId
              ? {
                  ...w,
                  mode: w.mode === 'floating' ? 'desktop' : 'floating',
                  maximized: w.mode === 'floating',
                  minimized: false,
                }
              : w
          )
        );
        handleFocusWindow(winId);
      }
    },
    [activeWindowId, handleFocusWindow, setWindows]
  );

  const handleAndroidNav = useCallback(
    (action: 'back' | 'home' | 'recents') => {
      if (action === 'home') {
        setStartMenuOpen(false);
        setRecentsOpen(false);
        setWindows((prev) => prev.map((w) => ({ ...w, minimized: true })));
        setActiveWindowId(null);
        return;
      }
      if (action === 'recents') {
        setStartMenuOpen(false);
        setRecentsOpen((v) => !v);
        return;
      }
      if (action === 'back') {
        if (startMenuOpen) {
          setStartMenuOpen(false);
          return;
        }
        if (recentsOpen) {
          setRecentsOpen(false);
          return;
        }
        if (activeWindowId) {
          handleWindowAction(activeWindowId, 'minimize');
        }
      }
    },
    [activeWindowId, handleWindowAction, recentsOpen, setWindows, startMenuOpen]
  );

  // Touchpad Virtual Pointer Handlers — strictly bounded inside the Display viewport, zero React re-render on move
  const handlePointerMoveDelta = useCallback(
    (dx: number, dy: number) => {
      const b = monitorBoundsRef.current;
      const minX = b.left + 2;
      const maxX = Math.max(minX, b.right - 14);
      const minY = b.top + 2;
      const maxY = Math.max(minY, b.bottom - 14);
      const nextX = Math.max(minX, Math.min(maxX, pointerPosRef.current.x + dx));
      const nextY = Math.max(minY, Math.min(maxY, pointerPosRef.current.y + dy));
      pointerPosRef.current = { x: nextX, y: nextY };

      if (pointerElRef.current) {
        pointerElRef.current.style.transform = `translate3d(${nextX}px, ${nextY}px, 0)`;
      }

      const now = performance.now();
      if (now - lastHoverCheckRef.current > 60) {
        lastHoverCheckRef.current = now;
        const target = document.elementFromPoint(nextX, nextY) as HTMLElement | null;
        const isInteractive = Boolean(
          target?.closest('button, a, input, textarea, select, [role="button"]')
        );
        if (isInteractive !== hoveringRef.current) {
          hoveringRef.current = isInteractive;
          setPointerHovering(isInteractive);
        }
      }

      if (dragLockActive && activeWindowId) {
        const invScale = 1 / Math.max(0.15, monitorScaleRef.current);
        setWindows((wins) =>
          wins.map((w) =>
            w.id === activeWindowId && !w.maximized
              ? {
                  ...w,
                  x: Math.max(0, w.x + dx * invScale),
                  y: Math.max(0, w.y + dy * invScale),
                }
              : w
          )
        );
      }
    },
    [activeWindowId, dragLockActive, setWindows]
  );

  const handlePointerClick = useCallback((button: 'left' | 'right' | 'double') => {
    setPointerClicking(true);
    window.setTimeout(() => setPointerClicking(false), 140);

    const { x, y } = pointerPosRef.current;
    const target = document.elementFromPoint(x, y) as HTMLElement | null;
    if (!target) return;

    if (button === 'right') {
      target.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y,
        })
      );
      return;
    }

    target.focus?.();
    target.click?.();
    if (button === 'double') {
      target.dispatchEvent(
        new MouseEvent('dblclick', {
          bubbles: true,
          cancelable: true,
          clientX: x,
          clientY: y,
        })
      );
    }
  }, []);

  const handlePointerScroll = useCallback((dy: number) => {
    const { x, y } = pointerPosRef.current;
    const target = document.elementFromPoint(x, y) as HTMLElement | null;
    const scrollable = target?.closest('.taw-scroll') as HTMLElement | null;
    if (scrollable) {
      scrollable.scrollBy({ top: dy * 0.65 });
    }
  }, []);

  const handleToggleFavorite = useCallback(
    (appId: AppId) => {
      setFavorites((prev) =>
        prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
      );
    },
    [setFavorites]
  );

  const handleAddWidget = useCallback(
    (type: WidgetType) => {
      const titles: Record<WidgetType, string> = {
        clock: t.widgetClock,
        note: t.widgetNote,
        system: t.widgetTelemetry,
        calendar: t.widgetCalendar,
      };
      const newWidget: DesktopWidget = {
        id: `w-${type}-${Date.now()}`,
        type,
        title: titles[type],
        x: 560 + (widgets.length % 4) * 56,
        y: 80 + (widgets.length % 4) * 56,
        size: 'md',
        noteText: type === 'note' ? '' : undefined,
      };
      setWidgets((prev) => [...prev, newWidget]);
    },
    [setWidgets, t.widgetCalendar, t.widgetClock, t.widgetNote, t.widgetTelemetry, widgets.length]
  );

  const handleResetWorkspace = useCallback(() => {
    resetApps();
    resetFavorites();
    resetWidgets();
    resetSettings();
    resetWindows();
    resetNotifications();
  }, [
    resetApps,
    resetFavorites,
    resetNotifications,
    resetSettings,
    resetWidgets,
    resetWindows,
  ]);

  const handleToggleStartMenu = useCallback((rect: AnchorRect | null) => {
    setOrbAnchorRect(rect);
    setStartMenuOpen((v) => !v);
  }, []);

  const handleToggleKeyboard = useCallback(() => {
    if (settings.keyboard.engine === 'system') {
      updateKeyboard({ engine: 'taw', visible: true });
    } else {
      updateKeyboard({ visible: !settings.keyboard.visible });
    }
  }, [settings.keyboard.engine, settings.keyboard.visible, updateKeyboard]);

  const handleToggleVirtualPointer = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      touchpad: {
        ...prev.touchpad,
        showVirtualPointer: !prev.touchpad.showVirtualPointer,
      },
    }));
  }, [setSettings]);

  const handleToggleDeckSide = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      landscapeDeckSide: prev.landscapeDeckSide === 'right' ? 'left' : 'right',
    }));
  }, [setSettings]);

  const getLocalizedWindowTitle = (win: WindowInstance) => {
    const app = apps.find((a) => a.id === win.appId);
    if (!app) return win.title;
    return isFa ? app.persianName : app.name;
  };

  const renderWindowContent = (win: WindowInstance) => {
    switch (win.appId) {
      case 'browser':
        return (
          <TawBrowser
            defaultEngine={settings.defaultSearchEngine}
            desktopViewportWidth={settings.browserDesktopViewportWidth}
            uiLanguage={settings.uiLanguage}
            onChangeDefaultEngine={(engine) =>
              updateSettings({ defaultSearchEngine: engine })
            }
            onChangeDesktopViewportWidth={(w) =>
              updateSettings({ browserDesktopViewportWidth: w })
            }
            isMaximized={win.maximized}
            onToggleFullscreen={() => handleWindowAction(win.id, 'maximize')}
          />
        );
      case 'studio':
        return <TawStudio uiLanguage={settings.uiLanguage} />;
      case 'notes':
        return <TawNotes uiLanguage={settings.uiLanguage} />;
      case 'settings':
        return (
          <TawSettings
            settings={settings}
            onUpdateSettings={updateSettings}
            apps={apps}
            onUpdateApp={(appId, patch) =>
              setApps((prev) =>
                prev.map((a) => (a.id === appId ? { ...a, ...patch } : a))
              )
            }
            widgets={widgets}
            onAddWidget={handleAddWidget}
            onRemoveWidget={(id) =>
              setWidgets((prev) => prev.filter((w) => w.id !== id))
            }
            onResetWorkspace={handleResetWorkspace}
            onLaunchAndroidBridge={() => launchApp('android_bridge', 'desktop')}
          />
        );
      case 'apps':
        return (
          <TawAppDrawer
            apps={apps}
            favorites={favorites}
            uiLanguage={settings.uiLanguage}
            onLaunchApp={(id, m) => launchApp(id, m)}
            onUpdateApp={(appId, patch) =>
              setApps((prev) =>
                prev.map((a) => (a.id === appId ? { ...a, ...patch } : a))
              )
            }
            onToggleFavorite={handleToggleFavorite}
          />
        );
      case 'files':
        return (
          <TawFiles
            uiLanguage={settings.uiLanguage}
            onOpenApp={(id) => launchApp(id)}
          />
        );
      case 'calculator':
        return <TawCalculator />;
      case 'calendar':
        return <TawCalendarApp uiLanguage={settings.uiLanguage} />;
      case 'media':
        return <TawMediaApp uiLanguage={settings.uiLanguage} />;
      case 'android_bridge':
        return <AndroidBridgeApp uiLanguage={settings.uiLanguage} />;
      default:
        return null;
    }
  };

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className="w-screen h-[100dvh] bg-[#020612] flex flex-col overflow-hidden"
    >
      {/* Main DESKTAW Shell */}
      <div className="relative flex-1 flex flex-col overflow-hidden bg-[#040917] w-full h-full min-h-0">
        {/* Main Workspace: Display + Input Deck (Landscape swaps left/right smoothly via flex order without remount) */}
        <div
          dir={!isPortrait ? 'ltr' : isFa ? 'rtl' : 'ltr'}
          className={`flex-1 flex overflow-hidden min-h-0 ${
            isPortrait ? 'flex-col' : 'flex-row'
          }`}
        >
          {/* Display Area */}
          <div
            className={`flex-1 flex min-w-0 min-h-0 ${
              !isPortrait
                ? settings.landscapeDeckSide === 'left'
                  ? 'order-2'
                  : 'order-1'
                : ''
            }`}
          >
            <VirtualMonitorViewport
              uiLanguage={settings.uiLanguage}
              isPortrait={isPortrait}
              onScaleChange={handleMonitorScaleChange}
              onBoundsChange={handleMonitorBoundsChange}
            >
              {({ logicalWidth, logicalHeight, scale }) => (
                <div className="relative w-full h-full overflow-hidden">
                  <DesktopCanvas
                    wallpaperId={settings.wallpaperId}
                    apps={apps}
                    favorites={favorites}
                    widgets={widgets}
                    isPortrait={isPortrait}
                    monitorScale={scale}
                    logicalWidth={logicalWidth}
                    logicalHeight={logicalHeight}
                    uiLanguage={settings.uiLanguage}
                    onLaunchApp={(id, mode) => launchApp(id, mode)}
                    onMoveAppIcon={(appId, pos) =>
                      setApps((prev) =>
                        prev.map((a) => (a.id === appId ? { ...a, desktopPos: pos } : a))
                      )
                    }
                    onRemoveAppFromDesktop={(appId) =>
                      setApps((prev) =>
                        prev.map((a) => (a.id === appId ? { ...a, pinnedToDesktop: false } : a))
                      )
                    }
                    onToggleFavorite={handleToggleFavorite}
                    onAddWidget={handleAddWidget}
                    onMoveWidget={(id, pos) =>
                      setWidgets((prev) =>
                        prev.map((w) => (w.id === id ? { ...w, x: pos.x, y: pos.y } : w))
                      )
                    }
                    onResizeWidget={(id, size: WidgetSize) =>
                      setWidgets((prev) =>
                        prev.map((w) => (w.id === id ? { ...w, size } : w))
                      )
                    }
                    onUpdateWidgetNote={(id, text) =>
                      setWidgets((prev) =>
                        prev.map((w) => (w.id === id ? { ...w, noteText: text } : w))
                      )
                    }
                    onRemoveWidget={(id) =>
                      setWidgets((prev) => prev.filter((w) => w.id !== id))
                    }
                    onOpenSettings={() => launchApp('settings', 'floating')}
                  />

                  {/* Floating & Desktop Application Windows inside Display */}
                  {windows.map((win) => (
                    <WindowFrame
                      key={win.id}
                      win={{ ...win, title: getLocalizedWindowTitle(win) }}
                      isActive={win.id === activeWindowId}
                      isPortrait={isPortrait}
                      monitorScale={scale}
                      logicalWidth={logicalWidth}
                      logicalHeight={logicalHeight}
                      uiLanguage={settings.uiLanguage}
                      onFocus={handleFocusWindow}
                      onClose={(id) => handleWindowAction(id, 'close')}
                      onMinimize={(id) => handleWindowAction(id, 'minimize')}
                      onToggleMaximize={(id) => handleWindowAction(id, 'maximize')}
                      onToggleFloatingMode={(id) => handleWindowAction(id, 'floating')}
                      onMoveResize={(id, rect) =>
                        setWindows((prev) =>
                          prev.map((w) => (w.id === id ? { ...w, ...rect } : w))
                        )
                      }
                    >
                      {renderWindowContent(win)}
                    </WindowFrame>
                  ))}

                  {/* Android Recent Apps Switcher Overlay */}
                  {recentsOpen && (
                    <div
                      onClick={() => setRecentsOpen(false)}
                      className="absolute inset-0 z-40 bg-[#030816]/78 backdrop-blur-sm p-6 flex flex-col justify-center overflow-y-auto taw-scroll"
                    >
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="max-w-3xl w-full mx-auto space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-base font-semibold text-[#f3dfb8]">
                            {t.recentApps} ({windows.length})
                          </h3>
                          <button
                            type="button"
                            onClick={() => setRecentsOpen(false)}
                            aria-label={t.close}
                            className="p-2 text-slate-300 hover:text-white rounded-xl hover:bg-white/10"
                          >
                            <X size={18} />
                          </button>
                        </div>
                        {windows.length === 0 ? (
                          <p className="py-10 text-center text-sm text-slate-300 rounded-2xl taw-glass-panel">
                            {t.noOpenApps}
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {windows.map((w) => {
                              const localizedTitle = getLocalizedWindowTitle(w);
                              return (
                                <div
                                  key={w.id}
                                  className="flex items-center justify-between p-3.5 rounded-2xl taw-glass-panel"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      handleFocusWindow(w.id);
                                      setRecentsOpen(false);
                                    }}
                                    className="flex items-center gap-3 min-w-0 text-start flex-1"
                                  >
                                    <TawAppIcon appId={w.appId} size="md" />
                                    <div className="min-w-0">
                                      <p className="text-sm font-semibold text-white truncate">
                                        {localizedTitle}
                                      </p>
                                      <p className="text-xs text-slate-400">
                                        {w.minimized ? t.minimize : t.focus} ·{' '}
                                        {w.mode === 'floating' ? t.floating : t.desktop}
                                      </p>
                                    </div>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleWindowAction(w.id, 'close')}
                                    aria-label={`${t.close} ${localizedTitle}`}
                                    className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/10"
                                  >
                                    <X size={15} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </VirtualMonitorViewport>
          </div>

          {/* External TAW Keyboard + Engraved Touchpad + Navigation + Numpad Deck (Always OUTSIDE Display) */}
          <TawInputDeck
            isPortrait={isPortrait}
            viewportHeight={viewport.h}
            landscapeDeckSide={settings.landscapeDeckSide}
            uiLanguage={settings.uiLanguage}
            keyboard={settings.keyboard}
            touchpad={settings.touchpad}
            onUpdateKeyboard={updateKeyboard}
            onToggleDeckSide={handleToggleDeckSide}
            onPointerMoveDelta={handlePointerMoveDelta}
            onPointerClick={handlePointerClick}
            onPointerDragToggle={setDragLockActive}
            onPointerScroll={handlePointerScroll}
          />
        </div>

        {/* Dual-Row / Single-Row TAW Taskbar (Row 1 = TAW Taskbar, Row 2 = Android System Nav) */}
        <Taskbar
          isPortrait={isPortrait}
          apps={apps}
          windows={windows}
          activeWindowId={activeWindowId}
          startMenuOpen={startMenuOpen}
          onToggleStartMenu={handleToggleStartMenu}
          onLaunchOrFocusApp={(id) => launchApp(id)}
          onWindowAction={handleWindowAction}
          onAndroidNav={handleAndroidNav}
          settings={settings}
          onToggleKeyboard={handleToggleKeyboard}
          onToggleVirtualPointer={handleToggleVirtualPointer}
          notifications={settings.notificationsEnabled ? notifications : []}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onClearNotifications={() => setNotifications([])}
        />

        {/* Anchored Radial Start Orb Menu (Emerges directly around Start Orb) */}
        <StartOrbMenu
          open={startMenuOpen}
          anchorRect={orbAnchorRect}
          onClose={() => setStartMenuOpen(false)}
          apps={apps}
          favorites={favorites}
          onUpdateFavorites={setFavorites}
          onLaunchApp={(id, mode) => launchApp(id, mode)}
          uiLanguage={settings.uiLanguage}
        />
      </div>

      {/* DESKTAW Virtual Pointer driven by the TAW Touchpad */}
      {settings.touchpad.showVirtualPointer &&
        settings.keyboard.visible &&
        settings.keyboard.engine === 'taw' && (
          <DesktawPointer
            ref={pointerElRef}
            initialX={initialPointerPos.current.x}
            initialY={initialPointerPos.current.y}
            clicking={pointerClicking}
            hoveringInteractive={pointerHovering}
          />
        )}
    </div>
  );
}
