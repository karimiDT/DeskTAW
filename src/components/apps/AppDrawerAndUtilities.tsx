import React, { useState, useRef } from 'react';
import {
  Search,
  Layers,
  Monitor,
  Star,
  Pin,
  Copy,
  Check,
  Volume2,
  Square,
  Download,
  FileCode2,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import {
  AppId,
  AppLaunchMode,
  DesktawApp,
  NoteDocument,
  StudioProject,
  UiLanguage,
} from '../../types/desktaw';
import {
  ANDROID_KOTLIN_MODULES,
  DEFAULT_NOTES,
  DEFAULT_STUDIO_PROJECTS,
} from '../../data/defaults';
import { getT } from '../../i18n/translations';
import { usePersistentState } from '../../hooks/usePersistentState';
import { TawAppIcon } from '../TawMarks';

/* 1. App Launcher & Package Manager Drawer */
export const TawAppDrawer: React.FC<{
  apps: DesktawApp[];
  favorites: AppId[];
  uiLanguage: UiLanguage;
  onLaunchApp: (appId: AppId, mode?: AppLaunchMode) => void;
  onUpdateApp: (appId: AppId, patch: Partial<DesktawApp>) => void;
  onToggleFavorite: (appId: AppId) => void;
}> = ({ apps, favorites, uiLanguage, onLaunchApp, onUpdateApp, onToggleFavorite }) => {
  const t = getT(uiLanguage);
  const isFa = uiLanguage === 'fa';
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');

  const categories = ['All', ...Array.from(new Set(apps.map((a) => a.category)))];
  const categoryLabel = (c: string) => {
    if (c === 'All') return t.allCategories;
    if (!isFa) return c;
    const match = apps.find((a) => a.category === c);
    return match?.persianCategory || c;
  };

  const filtered = apps.filter((a) => {
    const matchesCat = cat === 'All' || a.category === cat;
    const matchesQ =
      a.name.toLowerCase().includes(query.toLowerCase()) ||
      a.persianName.includes(query) ||
      a.packageName.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQ;
  });

  return (
    <div className="flex flex-col h-full bg-[#081331] text-slate-100 p-4 gap-3 overflow-hidden">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-[180px] flex items-center gap-2 px-3 py-2 rounded-xl bg-[#050c20] border border-[#d4b175]/30">
          <Search size={14} className="text-[#d4b175]" />
          <input
            type="text"
            dir="auto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchApps}
            className="w-full bg-transparent text-xs text-white focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1 overflow-x-auto">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                cat === c
                  ? 'bg-[#d4b175] text-[#07112b]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {categoryLabel(c)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto taw-scroll grid grid-cols-1 md:grid-cols-2 gap-2.5 pe-1">
        {filtered.map((app) => {
          const isFav = favorites.includes(app.id);
          return (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-2 p-3 rounded-2xl bg-[#0c1b44]/90 border border-[#d4b175]/20 hover:border-[#d4b175]/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <TawAppIcon appId={app.id} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold text-white truncate">
                      {isFa ? app.persianName : app.name}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2">
                    {isFa ? app.persianDescription : app.description}
                  </p>
                  <p dir="ltr" className="text-[10px] font-mono text-slate-400 mt-1 truncate text-start">
                    {app.packageName}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-white/10">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onLaunchApp(app.id, 'floating')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#d4b175] text-[#07112b] text-[11px] font-semibold hover:bg-[#e5c78f]"
                  >
                    <Layers size={11} />
                    <span>{t.floating}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchApp(app.id, 'desktop')}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-slate-100 text-[11px] hover:bg-white/15"
                  >
                    <Monitor size={11} />
                    <span>{t.desktop}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(app.id)}
                    title={isFav ? t.unpinStartOrb : t.pinStartOrb}
                    aria-label={isFav ? t.unpinStartOrb : t.pinStartOrb}
                    className={`p-1.5 rounded-lg border text-xs ${
                      isFav
                        ? 'bg-[#d4b175]/20 border-[#d4b175]/50 text-[#f3dfb8]'
                        : 'border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Star size={12} fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateApp(app.id, { pinnedToDesktop: !app.pinnedToDesktop })
                    }
                    title={
                      app.pinnedToDesktop
                        ? isFa
                          ? 'برداشتن از دسکتاپ'
                          : 'Unpin from Desktop'
                        : isFa
                          ? 'افزودن به دسکتاپ'
                          : 'Pin to Desktop'
                    }
                    aria-label="Pin to Desktop"
                    className={`p-1.5 rounded-lg border text-xs ${
                      app.pinnedToDesktop
                        ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                        : 'border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Pin size={12} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 2. TAW Files Explorer */
export const TawFiles: React.FC<{
  uiLanguage: UiLanguage;
  onOpenApp: (id: AppId) => void;
}> = ({ uiLanguage, onOpenApp }) => {
  const isFa = uiLanguage === 'fa';
  const t = getT(uiLanguage);
  const [projects] = usePersistentState<StudioProject[]>(
    'desktaw.studio.projects',
    DEFAULT_STUDIO_PROJECTS
  );
  const [notes] = usePersistentState<NoteDocument[]>('desktaw.notes.docs', DEFAULT_NOTES);

  const downloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-[#081331] text-slate-100 p-4 overflow-y-auto taw-scroll space-y-5">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-[#f3dfb8]">
            {isFa ? `پروژه‌های استودیو تاو (${projects.length})` : `TAW Studio Projects (${projects.length})`}
          </h3>
          <button
            type="button"
            onClick={() => onOpenApp('studio')}
            className="text-xs text-[#93c5fd] hover:underline"
          >
            {isFa ? 'باز کردن استودیو تاو' : 'Open TAW Studio'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#0c1b44] border border-white/10"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileCode2 size={16} className="text-[#93c5fd] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">{p.name}.html</p>
                  <p className="text-[10px] text-slate-400 tabular-nums">
                    {p.html.length + p.css.length + p.js.length} {t.chars}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadFile(
                    `${p.name.replace(/\s+/g, '_')}.html`,
                    `<!doctype html><html><head><style>${p.css}</style></head><body>${p.html}<script>${p.js}</script></body></html>`
                  )
                }
                aria-label={`Download ${p.name}`}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#d4b175] hover:text-[#07112b] transition-colors"
              >
                <Download size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-[#f3dfb8]">
            {isFa ? `اسناد یادداشت تاو (${notes.length})` : `TAW Notes Documents (${notes.length})`}
          </h3>
          <button
            type="button"
            onClick={() => onOpenApp('notes')}
            className="text-xs text-[#93c5fd] hover:underline"
          >
            {isFa ? 'باز کردن یادداشت تاو' : 'Open TAW Notes'}
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {notes.map((n) => (
            <div
              key={n.id}
              className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#0c1b44] border border-white/10"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText size={16} className="text-[#f3dfb8] shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">{n.title}.txt</p>
                  <p className="text-[10px] text-slate-400 tabular-nums">
                    {n.content.length} {t.chars}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadFile(`${n.title.replace(/\s+/g, '_')}.txt`, n.content)
                }
                aria-label={`Download ${n.title}`}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-[#d4b175] hover:text-[#07112b] transition-colors"
              >
                <Download size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 3. Precision Calculator */
export const TawCalculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [expr, setExpr] = useState('');

  const press = (val: string) => {
    if (val === 'C') {
      setDisplay('0');
      setExpr('');
      return;
    }
    if (val === '⌫') {
      setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
      return;
    }
    if (val === '=') {
      try {
        const sanitized = display.replace(/[^0-9+\-*/.()]/g, '');
        const result = Function(`"use strict"; return (${sanitized})`)();
        if (typeof result === 'number' && Number.isFinite(result)) {
          setExpr(display);
          setDisplay(String(Number(result.toFixed(8))));
        }
      } catch {
        setDisplay('Error');
      }
      return;
    }
    setDisplay((prev) => (prev === '0' || prev === 'Error' ? val : prev + val));
  };

  const keys = [
    'C', '(', ')', '/',
    '7', '8', '9', '*',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '⌫', '=',
  ];

  return (
    <div dir="ltr" className="flex flex-col h-full bg-[#07112b] p-3 gap-2.5">
      <div className="p-3 rounded-xl bg-[#040a1a] border border-[#d4b175]/25 text-right">
        <div className="h-4 text-[11px] text-slate-400 font-mono-tabular truncate">{expr}</div>
        <div className="text-2xl font-semibold text-[#f3dfb8] font-mono-tabular truncate mt-0.5">
          {display}
        </div>
      </div>
      <div className="flex-1 grid grid-cols-4 gap-1.5">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => press(k)}
            className={`rounded-xl text-sm font-semibold font-mono-tabular transition-colors ${
              k === '='
                ? 'bg-[#d4b175] text-[#07112b] hover:bg-[#e5c78f]'
                : ['/', '*', '-', '+', 'C'].includes(k)
                  ? 'bg-[#172f6e] text-[#f3dfb8] border border-[#d4b175]/25 hover:bg-[#1d3a85]'
                  : 'taw-keycap text-slate-100'
            }`}
          >
            {k}
          </button>
        ))}
      </div>
    </div>
  );
};

/* 4. Calendar App */
export const TawCalendarApp: React.FC<{ uiLanguage: UiLanguage }> = ({ uiLanguage }) => {
  const isFa = uiLanguage === 'fa';
  const locale = isFa ? 'fa-IR' : undefined;
  const [now] = useState(() => new Date());
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weekdays = isFa
    ? ['یک', 'دو', 'سه', 'چهار', 'پنج', 'جمعه', 'شنبه']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="flex flex-col h-full bg-[#081331] p-4 text-slate-100">
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
        <h3 className="text-sm font-semibold text-[#f3dfb8]">
          {now.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}
        </h3>
        <span className="text-xs text-slate-300 tabular-nums">
          {isFa ? `امروز: ${now.toLocaleDateString('fa-IR')}` : `Today: ${now.toLocaleDateString()}`}
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-slate-400 mb-2">
        {weekdays.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5 flex-1 text-xs tabular-nums">
        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`e-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const isToday = day === now.getDate();
          return (
            <div
              key={day}
              className={`flex items-center justify-center rounded-xl border ${
                isToday
                  ? 'bg-[#d4b175] text-[#07112b] font-bold border-[#f3dfb8]'
                  : 'bg-[#0c1b44]/70 border-white/5 text-slate-200'
              }`}
            >
              {isFa ? day.toLocaleString('fa-IR') : day}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 5. TAW Sound (Real Web Audio Synthesizer) */
export const TawMediaApp: React.FC<{ uiLanguage: UiLanguage }> = ({ uiLanguage }) => {
  const isFa = uiLanguage === 'fa';
  const [playingFreq, setPlayingFreq] = useState<number | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  const stopTone = () => {
    try {
      oscRef.current?.stop();
      oscRef.current?.disconnect();
    } catch {
      // ignore
    }
    oscRef.current = null;
    setPlayingFreq(null);
  };

  const playTone = (freq: number) => {
    if (playingFreq === freq) {
      stopTone();
      return;
    }
    stopTone();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    const osc = ctxRef.current.createOscillator();
    const gain = ctxRef.current.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctxRef.current.destination);
    osc.start();
    oscRef.current = osc;
    setPlayingFreq(freq);
  };

  const presets = [
    { label: isFa ? 'تمرکز آرام · ۱۷۴ هرتز' : 'Focus Drone · 174 Hz', freq: 174 },
    { label: isFa ? 'هارمونی گرم · ۲۵۶ هرتز' : 'Warm Harmony · 256 Hz', freq: 256 },
    { label: isFa ? 'صدای شفاف · ۴۳۲ هرتز' : 'Clarity Tone · 432 Hz', freq: 432 },
    { label: isFa ? 'مرجع استودیو · ۵۲۸ هرتز' : 'Studio Reference · 528 Hz', freq: 528 },
  ];

  return (
    <div className="flex flex-col h-full bg-[#081331] p-4 text-slate-100 justify-between">
      <div>
        <h3 className="text-sm font-semibold text-[#f3dfb8]">
          {isFa ? 'مولد صوتی آکوستیک تاو' : 'TAW Acoustic Synthesizer'}
        </h3>
        <p className="text-xs text-slate-300 mt-1">
          {isFa
            ? 'مولد موج سینوسی زنده با Web Audio API برای تمرکز و آزمایش خروجی صدا.'
            : 'Live Web Audio API pure sine tone generator for focus or audio output verification.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
          {presets.map((p) => {
            const active = playingFreq === p.freq;
            return (
              <button
                key={p.freq}
                type="button"
                onClick={() => playTone(p.freq)}
                className={`flex items-center justify-between p-3 rounded-xl border text-xs transition-colors ${
                  active
                    ? 'bg-[#d4b175]/22 border-[#d4b175] text-[#f3dfb8]'
                    : 'bg-[#0c1b44] border-white/10 text-slate-200 hover:border-[#d4b175]/40'
                }`}
              >
                <span>{p.label}</span>
                {active ? <Square size={13} /> : <Volume2 size={13} />}
              </button>
            );
          })}
        </div>
      </div>
      {playingFreq && (
        <button
          type="button"
          onClick={stopTone}
          className="w-full py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs text-rose-200 hover:bg-rose-500/30"
        >
          {isFa ? `توقف پخش (${playingFreq} Hz)` : `Stop Audio (${playingFreq} Hz)`}
        </button>
      )}
    </div>
  );
};

/* 6. Native Android Architecture & OS Capabilities Inspector */
export const AndroidBridgeApp: React.FC<{ uiLanguage: UiLanguage }> = ({ uiLanguage }) => {
  const isFa = uiLanguage === 'fa';
  const [activeModId, setActiveModId] = useState(ANDROID_KOTLIN_MODULES[0].id);
  const [copied, setCopied] = useState(false);

  const activeMod =
    ANDROID_KOTLIN_MODULES.find((m) => m.id === activeModId) || ANDROID_KOTLIN_MODULES[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(activeMod.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col h-full bg-[#07112b] text-slate-100 overflow-hidden">
      <div className="px-4 py-3 bg-[#0c1b44] border-b border-[#d4b175]/20 flex items-start gap-3">
        <AlertTriangle size={16} className="text-[#d4b175] shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed text-slate-200">
          <span className="font-semibold text-[#f3dfb8]">
            {isFa ? 'مرز قابلیت وب و سیستم‌عامل اندروید:' : 'Platform Boundary Disclosure:'}
          </span>{' '}
          {isFa
            ? 'محیط تعاملی دِسکتاو (نمایشگر مجازی ۱۹۲۰×۱۰۸۰، پنجره‌های شناور، منوی گوی شروع، نوار ابزار دوردیفه، مرورگر دسکتاپ تاو، استودیو، صفحه‌کلید دوزبانه و تاچ‌پد) به صورت زنده در مرورگر اجرا می‌شود. قابلیت‌های سطح سیستم‌عامل (لانچر پیش‌فرض HOME، خواندن برنامه‌های نصب‌شده، ویجت‌های واقعی AppWidgetHost و IME سراسری) نیازمند کامپایل پروژه بومی Kotlin در Android Studio هستند.'
            : 'This interactive DESKTAW workspace runs live in the Web runtime. System-level Android APIs below require compiling the native Kotlin project in Android Studio with device permissions.'}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 overflow-hidden">
        <div className="border-b lg:border-b-0 lg:border-e border-white/10 p-3 overflow-y-auto taw-scroll space-y-2">
          <p className="text-[11px] font-semibold text-[#d4b175] px-1">
            {isFa ? 'ماژول‌های بومی لانچر Kotlin' : 'Kotlin Native Launcher Modules'}
          </p>
          {ANDROID_KOTLIN_MODULES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveModId(m.id)}
              className={`w-full text-start p-2.5 rounded-xl border transition-colors ${
                m.id === activeModId
                  ? 'bg-[#152d6b] border-[#d4b175]/55 text-white'
                  : 'bg-[#0b183d] border-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <p dir="ltr" className="text-xs font-medium text-start">
                {m.title}
              </p>
              <p className="text-[10px] text-[#d4b175] mt-0.5">{m.phase}</p>
            </button>
          ))}

          <div className="pt-2 border-t border-white/10 space-y-1.5 px-1 text-[11px] text-slate-300">
            <p className="font-semibold text-white">
              {isFa ? 'مجوزهای مورد نیاز در اندروید' : 'OS Permission Requirements'}
            </p>
            <p>• Home Role: CATEGORY_HOME</p>
            <p>• Installed Apps: PackageManager + QUERY_ALL_PACKAGES</p>
            <p>• Native Widgets: AppWidgetHost</p>
            <p>• System IME: BIND_INPUT_METHOD</p>
            <p>• Insets: WindowCompat.setDecorFitsSystemWindows</p>
          </div>
        </div>

        <div dir="ltr" className="lg:col-span-2 flex flex-col overflow-hidden bg-[#050b1c] text-left">
          <div className="flex items-center justify-between px-3 py-2 bg-[#091536] border-b border-white/10">
            <span className="text-xs font-mono text-[#f3dfb8] truncate">{activeMod.title}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-slate-100"
            >
              {copied ? <Check size={12} className="text-emerald-300" /> : <Copy size={12} />}
              <span>{copied ? (isFa ? 'کپی شد' : 'Copied') : isFa ? 'کپی کد' : 'Copy Code'}</span>
            </button>
          </div>
          <pre className="flex-1 p-3 overflow-auto taw-scroll text-[11px] font-mono text-slate-200 leading-relaxed">
            {activeMod.code}
          </pre>
        </div>
      </div>
    </div>
  );
};
