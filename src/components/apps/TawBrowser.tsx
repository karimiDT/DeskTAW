import React, { useState, useRef, useEffect, memo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Plus,
  X,
  Star,
  Bookmark,
  History,
  Download,
  Monitor,
  Smartphone,
  Maximize2,
  Minimize2,
  Search,
  ExternalLink,
  Home,
} from 'lucide-react';
import {
  BrowserBookmark,
  BrowserDownloadItem,
  BrowserHistoryItem,
  BrowserTab,
  BrowserViewportWidth,
  SearchEngineId,
  UiLanguage,
} from '../../types/desktaw';
import { DEFAULT_BOOKMARKS } from '../../data/defaults';
import { getT } from '../../i18n/translations';
import { usePersistentState } from '../../hooks/usePersistentState';

const SEARCH_ENGINES: Record<
  SearchEngineId,
  { name: string; searchUrl: (q: string) => string }
> = {
  google: {
    name: 'Google',
    searchUrl: (q) => `https://www.google.com/search?igu=1&q=${encodeURIComponent(q)}`,
  },
  bing: {
    name: 'Bing',
    searchUrl: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
  },
  duckduckgo: {
    name: 'DuckDuckGo',
    searchUrl: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  },
  yahoo: {
    name: 'Yahoo',
    searchUrl: (q) => `https://search.yahoo.com/search?p=${encodeURIComponent(q)}`,
  },
};

interface TawBrowserProps {
  defaultEngine: SearchEngineId;
  desktopViewportWidth: BrowserViewportWidth;
  uiLanguage: UiLanguage;
  onChangeDefaultEngine: (engine: SearchEngineId) => void;
  onChangeDesktopViewportWidth: (w: BrowserViewportWidth) => void;
  isMaximized?: boolean;
  onToggleFullscreen?: () => void;
}

export const TawBrowser: React.FC<TawBrowserProps> = memo(
  ({
    defaultEngine,
    desktopViewportWidth,
    uiLanguage,
    onChangeDefaultEngine,
    onChangeDesktopViewportWidth,
    isMaximized,
    onToggleFullscreen,
  }) => {
    const t = getT(uiLanguage);
    const [tabs, setTabs] = useState<BrowserTab[]>([
      { id: 'tab-1', title: t.browserTitle, url: 'taw://home', desktopSite: true },
    ]);
    const [activeTabId, setActiveTabId] = useState('tab-1');
    const [navStacks, setNavStacks] = useState<Record<string, { stack: string[]; idx: number }>>({
      'tab-1': { stack: ['taw://home'], idx: 0 },
    });
    const [addressInput, setAddressInput] = useState('taw://home');
    const [bookmarks, setBookmarks] = usePersistentState<BrowserBookmark[]>(
      'desktaw.browser.bookmarks',
      DEFAULT_BOOKMARKS
    );
    const [history, setHistory] = usePersistentState<BrowserHistoryItem[]>(
      'desktaw.browser.history',
      []
    );
    const [downloads, setDownloads] = usePersistentState<BrowserDownloadItem[]>(
      'desktaw.browser.downloads',
      [
        {
          id: 'dl-1',
          filename: 'DESKTAW-Architecture-Guide.txt',
          size: '14 KB',
          url: 'taw://guide',
          status: 'Ready',
          downloadedAt: 'Today',
        },
      ]
    );
    const [drawer, setDrawer] = useState<'none' | 'bookmarks' | 'history' | 'downloads'>('none');
    const [reloadNonce, setReloadNonce] = useState(0);

    // Measure browser viewport stage to scale desktop CSS viewport (1280px/1440px/1920px) faithfully
    const stageRef = useRef<HTMLDivElement>(null);
    const [stageSize, setStageSize] = useState({ w: 960, h: 600 });

    useEffect(() => {
      const el = stageRef.current;
      if (!el) return;
      const measure = () => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          setStageSize({ w: r.width, h: r.height });
        }
      };
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [drawer, isMaximized]);

    const activeTab = tabs.find((tItem) => tItem.id === activeTabId) || tabs[0];

    const navigateTab = (tabId: string, rawInput: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      let targetUrl = trimmed;
      let displayTitle = trimmed;

      if (trimmed === 'taw://home') {
        targetUrl = 'taw://home';
        displayTitle = t.browserTitle;
      } else if (/^https?:\/\//i.test(trimmed)) {
        targetUrl = trimmed;
        try {
          displayTitle = new URL(trimmed).hostname;
        } catch {
          displayTitle = trimmed;
        }
      } else if (trimmed.includes('.') && !trimmed.includes(' ')) {
        targetUrl = `https://${trimmed}`;
        displayTitle = trimmed;
      } else {
        targetUrl = SEARCH_ENGINES[defaultEngine].searchUrl(trimmed);
        displayTitle = `${SEARCH_ENGINES[defaultEngine].name}: ${trimmed}`;
      }

      setTabs((prev) =>
        prev.map((tab) => (tab.id === tabId ? { ...tab, url: targetUrl, title: displayTitle } : tab))
      );
      setAddressInput(targetUrl);

      setNavStacks((prev) => {
        const current = prev[tabId] || { stack: ['taw://home'], idx: 0 };
        const sliced = current.stack.slice(0, current.idx + 1);
        sliced.push(targetUrl);
        return { ...prev, [tabId]: { stack: sliced, idx: sliced.length - 1 } };
      });

      if (targetUrl !== 'taw://home') {
        setHistory((prev) => [
          {
            id: `h-${Date.now()}`,
            title: displayTitle,
            url: targetUrl,
            visitedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev.slice(0, 49),
        ]);
      }
    };

    const handleBack = () => {
      const nav = navStacks[activeTab.id];
      if (!nav || nav.idx <= 0) return;
      const nextIdx = nav.idx - 1;
      const url = nav.stack[nextIdx];
      setNavStacks((prev) => ({ ...prev, [activeTab.id]: { ...nav, idx: nextIdx } }));
      setTabs((prev) => prev.map((tab) => (tab.id === activeTab.id ? { ...tab, url } : tab)));
      setAddressInput(url);
    };

    const handleForward = () => {
      const nav = navStacks[activeTab.id];
      if (!nav || nav.idx >= nav.stack.length - 1) return;
      const nextIdx = nav.idx + 1;
      const url = nav.stack[nextIdx];
      setNavStacks((prev) => ({ ...prev, [activeTab.id]: { ...nav, idx: nextIdx } }));
      setTabs((prev) => prev.map((tab) => (tab.id === activeTab.id ? { ...tab, url } : tab)));
      setAddressInput(url);
    };

    const handleAddTab = () => {
      const id = `tab-${Date.now()}`;
      setTabs((prev) => [
        ...prev,
        { id, title: t.browserTitle, url: 'taw://home', desktopSite: true },
      ]);
      setNavStacks((prev) => ({ ...prev, [id]: { stack: ['taw://home'], idx: 0 } }));
      setActiveTabId(id);
      setAddressInput('taw://home');
    };

    const handleCloseTab = (tabId: string) => {
      if (tabs.length === 1) {
        navigateTab(tabId, 'taw://home');
        return;
      }
      const idx = tabs.findIndex((tab) => tab.id === tabId);
      const nextTabs = tabs.filter((tab) => tab.id !== tabId);
      setTabs(nextTabs);
      if (activeTabId === tabId) {
        const nextActive = nextTabs[Math.max(0, idx - 1)];
        setActiveTabId(nextActive.id);
        setAddressInput(nextActive.url);
      }
    };

    const isBookmarked = bookmarks.some((b) => b.url === activeTab.url);

    const toggleBookmark = () => {
      if (activeTab.url === 'taw://home') return;
      if (isBookmarked) {
        setBookmarks((prev) => prev.filter((b) => b.url !== activeTab.url));
      } else {
        setBookmarks((prev) => [
          { id: `bm-${Date.now()}`, title: activeTab.title, url: activeTab.url },
          ...prev,
        ]);
      }
    };

    const triggerSnapshotDownload = () => {
      const content = `TAW Browser Snapshot\nTitle: ${activeTab.title}\nURL: ${activeTab.url}\nSaved: ${new Date().toISOString()}\n`;
      const blob = new Blob([content], { type: 'text/plain' });
      const dlUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const filename = `${activeTab.title.replace(/[^a-z0-9-_]/gi, '_').slice(0, 28)}.txt`;
      a.href = dlUrl;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(dlUrl);
      setDownloads((prev) => [
        {
          id: `dl-${Date.now()}`,
          filename,
          size: `${content.length} B`,
          url: activeTab.url,
          status: 'Completed',
          downloadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev,
      ]);
    };

    const currentNav = navStacks[activeTab.id];
    const canBack = Boolean(currentNav && currentNav.idx > 0);
    const canForward = Boolean(currentNav && currentNav.idx < currentNav.stack.length - 1);

    // Desktop-class logical viewport calculation (independent of Monitor Aspect Ratio)
    const targetLogicalWidth = activeTab.desktopSite ? desktopViewportWidth : 390;
    const viewportScale = activeTab.desktopSite
      ? Math.min(1, stageSize.w / targetLogicalWidth)
      : Math.min(1, stageSize.w / 390);
    const logicalHeightForFrame = Math.max(400, stageSize.h / Math.max(0.2, viewportScale));

    return (
      <div className="flex flex-col h-full w-full bg-[#0a1636] text-slate-100">
        {/* Tab Strip */}
        <div className="flex items-center gap-1 px-2 pt-2 bg-[#07112b] border-b border-[#d4b175]/18 overflow-x-auto taw-scroll">
          {tabs.map((tab) => {
            const isCurrent = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => {
                  setActiveTabId(tab.id);
                  setAddressInput(tab.url);
                }}
                className={`group flex items-center gap-2 px-3 py-1.5 rounded-t-xl text-xs cursor-pointer max-w-[180px] shrink-0 transition-colors ${
                  isCurrent
                    ? 'bg-[#102354] text-[#f3dfb8] border-t border-x border-[#d4b175]/35'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <span className="truncate">{tab.title}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCloseTab(tab.id);
                  }}
                  aria-label={t.close}
                  className="p-0.5 rounded hover:bg-white/15 opacity-70 hover:opacity-100"
                >
                  <X size={11} />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            onClick={handleAddTab}
            aria-label="New Tab"
            className="p-1.5 rounded-lg text-slate-300 hover:text-[#f3dfb8] hover:bg-white/10 shrink-0"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Navigation, Address Bar & Desktop Logical Viewport Controls */}
        <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-2 bg-[#102354] border-b border-[#d4b175]/20">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={handleBack}
              disabled={!canBack}
              aria-label={t.back}
              className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 disabled:opacity-35"
            >
              <ArrowLeft size={14} />
            </button>
            <button
              type="button"
              onClick={handleForward}
              disabled={!canForward}
              aria-label="Forward"
              className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10 disabled:opacity-35"
            >
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              aria-label="Refresh"
              className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10"
            >
              <RotateCw size={14} />
            </button>
            <button
              type="button"
              onClick={() => navigateTab(activeTab.id, 'taw://home')}
              aria-label={t.home}
              className="p-1.5 rounded-lg text-slate-200 hover:bg-white/10"
            >
              <Home size={14} />
            </button>
          </div>

          <form
            dir="ltr"
            onSubmit={(e) => {
              e.preventDefault();
              navigateTab(activeTab.id, addressInput);
            }}
            className="flex-1 min-w-[180px] flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#07112b] border border-[#d4b175]/28 focus-within:border-[#f3dfb8]/70"
          >
            <Search size={13} className="text-[#d4b175] shrink-0" />
            <input
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder={t.searchPlaceholder.replace('{engine}', SEARCH_ENGINES[defaultEngine].name)}
              className="w-full bg-transparent text-xs text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
            {activeTab.url !== 'taw://home' && (
              <button
                type="button"
                onClick={toggleBookmark}
                aria-label={t.bookmarks}
                className={isBookmarked ? 'text-[#f3dfb8]' : 'text-slate-400 hover:text-white'}
              >
                <Star size={13} fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
            )}
          </form>

          <select
            value={defaultEngine}
            onChange={(e) => onChangeDefaultEngine(e.target.value as SearchEngineId)}
            aria-label="Search Engine"
            className="px-2 py-1.5 rounded-lg bg-[#07112b] border border-[#d4b175]/25 text-xs text-[#f3dfb8] focus:outline-none"
          >
            <option value="google">Google</option>
            <option value="bing">Bing</option>
            <option value="duckduckgo">DuckDuckGo</option>
            <option value="yahoo">Yahoo</option>
          </select>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setTabs((prev) =>
                  prev.map((tab) =>
                    tab.id === activeTab.id ? { ...tab, desktopSite: !tab.desktopSite } : tab
                  )
                )
              }
              className={`px-2 py-1.5 rounded-lg text-[11px] flex items-center gap-1 ${
                activeTab.desktopSite
                  ? 'bg-[#d4b175]/20 text-[#f3dfb8]'
                  : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {activeTab.desktopSite ? <Monitor size={13} /> : <Smartphone size={13} />}
              <span>{activeTab.desktopSite ? t.desktopSite : t.mobileSite}</span>
            </button>

            {activeTab.desktopSite && (
              <select
                value={desktopViewportWidth}
                onChange={(e) =>
                  onChangeDesktopViewportWidth(Number(e.target.value) as BrowserViewportWidth)
                }
                aria-label={t.cssViewport}
                title={t.cssViewport}
                className="px-2 py-1.5 rounded-lg bg-[#07112b] border border-[#d4b175]/25 text-[11px] font-mono-tabular text-slate-200 focus:outline-none"
              >
                <option value={1280}>1280px</option>
                <option value={1440}>1440px</option>
                <option value={1920}>1920px</option>
              </select>
            )}

            <button
              type="button"
              onClick={() => setDrawer((d) => (d === 'bookmarks' ? 'none' : 'bookmarks'))}
              title={t.bookmarks}
              aria-label={t.bookmarks}
              className={`p-1.5 rounded-lg ${drawer === 'bookmarks' ? 'bg-white/15 text-[#f3dfb8]' : 'text-slate-300 hover:bg-white/10'}`}
            >
              <Bookmark size={14} />
            </button>
            <button
              type="button"
              onClick={() => setDrawer((d) => (d === 'history' ? 'none' : 'history'))}
              title={t.history}
              aria-label={t.history}
              className={`p-1.5 rounded-lg ${drawer === 'history' ? 'bg-white/15 text-[#f3dfb8]' : 'text-slate-300 hover:bg-white/10'}`}
            >
              <History size={14} />
            </button>
            <button
              type="button"
              onClick={() => setDrawer((d) => (d === 'downloads' ? 'none' : 'downloads'))}
              title={t.downloads}
              aria-label={t.downloads}
              className={`p-1.5 rounded-lg ${drawer === 'downloads' ? 'bg-white/15 text-[#f3dfb8]' : 'text-slate-300 hover:bg-white/10'}`}
            >
              <Download size={14} />
            </button>
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                title={t.fullscreen}
                aria-label={t.fullscreen}
                className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
              >
                {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="relative flex-1 flex overflow-hidden">
          <div
            ref={stageRef}
            className="flex-1 flex flex-col items-center justify-center overflow-hidden bg-[#08122b]"
          >
            {activeTab.url === 'taw://home' ? (
              <div className="w-full max-w-2xl px-6 py-8 overflow-y-auto taw-scroll">
                <div className="text-center mb-6">
                  <p className="text-[11px] font-semibold tracking-[0.22em] text-[#d4b175]">
                    {t.browserTitle}
                  </p>
                  <h3 className="text-xl font-semibold text-white mt-1">{t.browserHero}</h3>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    navigateTab(activeTab.id, addressInput === 'taw://home' ? '' : addressInput);
                  }}
                  className="flex items-center gap-2 p-2 rounded-2xl bg-[#0e1f4a] border border-[#d4b175]/35 shadow-lg mb-6"
                >
                  <Search size={16} className="text-[#d4b175] mx-2" />
                  <input
                    type="text"
                    onChange={(e) => setAddressInput(e.target.value)}
                    placeholder={t.searchPlaceholder.replace('{engine}', SEARCH_ENGINES[defaultEngine].name)}
                    className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#d4b175] text-[#07112b] text-xs font-semibold hover:bg-[#e5c78f] transition-colors"
                  >
                    {t.go}
                  </button>
                </form>

                <div>
                  <p className="text-xs font-medium text-slate-300 mb-3">{t.quickBookmarks}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {bookmarks.map((bm) => (
                      <button
                        key={bm.id}
                        type="button"
                        onClick={() => navigateTab(activeTab.id, bm.url)}
                        className="flex flex-col items-start gap-1 p-3 rounded-xl bg-[#0d1d46] border border-[#d4b175]/20 hover:border-[#f3dfb8]/55 transition-colors text-left"
                      >
                        <span className="text-xs font-semibold text-slate-100 truncate w-full">
                          {bm.title}
                        </span>
                        <span dir="ltr" className="text-[10px] text-slate-400 truncate w-full">
                          {bm.url.replace(/^https?:\/\//, '')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col bg-[#060d20]">
                <div
                  dir="ltr"
                  className="w-full flex items-center justify-between gap-2 px-3 py-1.5 bg-[#0c1a3e] border-b border-white/10 text-[11px] text-slate-300 shrink-0"
                >
                  <span className="truncate font-mono-tabular">
                    {activeTab.desktopSite
                      ? `Desktop CSS Viewport ${desktopViewportWidth}px (${Math.round(viewportScale * 100)}%)`
                      : 'Mobile CSS Viewport 390px'}{' '}
                    · {activeTab.url}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={triggerSnapshotDownload}
                      className="text-[#f3dfb8] hover:underline"
                    >
                      {t.saveSnapshot}
                    </button>
                    <a
                      href={activeTab.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#93c5fd] hover:underline"
                    >
                      <span>{t.openExternal}</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                </div>

                {/* Desktop-class Logical Viewport Wrapper */}
                <div
                  dir="ltr"
                  className="relative flex-1 overflow-auto taw-scroll flex justify-center bg-[#050a18]"
                >
                  <div
                    style={{
                      width: Math.round(targetLogicalWidth * viewportScale),
                      height: stageSize.h,
                    }}
                    className="relative overflow-hidden shrink-0"
                  >
                    <iframe
                      key={`${activeTab.id}-${activeTab.url}-${reloadNonce}`}
                      src={activeTab.url}
                      title={activeTab.title}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: targetLogicalWidth,
                        height: logicalHeightForFrame,
                        transform: `scale(${viewportScale})`,
                        transformOrigin: 'top left',
                      }}
                      className="bg-white border-0"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {drawer !== 'none' && (
            <aside className="w-64 bg-[#081330] border-s border-[#d4b175]/22 p-3 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
                <span className="text-xs font-semibold text-[#f3dfb8]">
                  {drawer === 'bookmarks'
                    ? t.bookmarks
                    : drawer === 'history'
                      ? t.history
                      : t.downloads}
                </span>
                <button
                  type="button"
                  onClick={() => setDrawer('none')}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X size={13} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto taw-scroll space-y-2 text-xs">
                {drawer === 'bookmarks' &&
                  bookmarks.map((bm) => (
                    <div
                      key={bm.id}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10"
                    >
                      <button
                        type="button"
                        onClick={() => navigateTab(activeTab.id, bm.url)}
                        className="text-start min-w-0 flex-1"
                      >
                        <p className="font-medium text-slate-100 truncate">{bm.title}</p>
                        <p dir="ltr" className="text-[10px] text-slate-400 truncate">
                          {bm.url}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBookmarks((prev) => prev.filter((b) => b.id !== bm.id))
                        }
                        aria-label={t.close}
                        className="text-slate-400 hover:text-rose-300"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}

                {drawer === 'history' && (
                  <>
                    {history.length === 0 ? (
                      <p className="text-slate-400 py-4 text-center">{t.noHistory}</p>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setHistory([])}
                          className="w-full py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-300 mb-2"
                        >
                          {t.clearHistory}
                        </button>
                        {history.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => navigateTab(activeTab.id, item.url)}
                            className="w-full text-start p-2 rounded-lg bg-white/5 hover:bg-white/10"
                          >
                            <p className="font-medium text-slate-100 truncate">{item.title}</p>
                            <p dir="ltr" className="text-[10px] text-slate-400 tabular-nums truncate">
                              {item.visitedAt} · {item.url}
                            </p>
                          </button>
                        ))}
                      </>
                    )}
                  </>
                )}

                {drawer === 'downloads' && (
                  <>
                    <button
                      type="button"
                      onClick={triggerSnapshotDownload}
                      className="w-full py-1.5 rounded-lg bg-[#d4b175] text-[#07112b] font-semibold text-[11px] mb-2"
                    >
                      {t.saveSnapshot}
                    </button>
                    {downloads.map((dl) => (
                      <div key={dl.id} className="p-2 rounded-lg bg-white/5 border border-white/10">
                        <p dir="ltr" className="font-medium text-slate-100 truncate">
                          {dl.filename}
                        </p>
                        <p className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                          {dl.size} · {dl.status} · {dl.downloadedAt}
                        </p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>
    );
  }
);
TawBrowser.displayName = 'TawBrowser';
