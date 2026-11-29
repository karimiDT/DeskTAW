import React, { useState } from 'react';
import {
  Monitor,
  Palette,
  LayoutGrid,
  Keyboard,
  MousePointer,
  AppWindow,
  Puzzle,
  Globe,
  Bell,
  Cpu,
  RotateCcw,
  Languages,
  PanelLeft,
  PanelRight,
} from 'lucide-react';
import {
  AndroidNavMode,
  AppId,
  AppLaunchMode,
  BrowserViewportWidth,
  DesktawApp,
  DesktawSettingsState,
  DesktopWidget,
  LandscapeDeckSide,
  SearchEngineId,
  UiLanguage,
  WidgetType,
} from '../../types/desktaw';
import { WALLPAPERS } from '../../data/defaults';
import { getT } from '../../i18n/translations';
import { TawAppIcon } from '../TawMarks';

type SettingsSection =
  | 'display'
  | 'language'
  | 'wallpaper'
  | 'keyboard'
  | 'touchpad'
  | 'taskbar'
  | 'apps'
  | 'widgets'
  | 'browser'
  | 'notifications'
  | 'system';

interface TawSettingsProps {
  settings: DesktawSettingsState;
  onUpdateSettings: (patch: Partial<DesktawSettingsState>) => void;
  apps: DesktawApp[];
  onUpdateApp: (appId: AppId, patch: Partial<DesktawApp>) => void;
  widgets: DesktopWidget[];
  onAddWidget: (type: WidgetType) => void;
  onRemoveWidget: (id: string) => void;
  onResetWorkspace: () => void;
  onLaunchAndroidBridge: () => void;
}

export const TawSettings: React.FC<TawSettingsProps> = ({
  settings,
  onUpdateSettings,
  apps,
  onUpdateApp,
  widgets,
  onAddWidget,
  onRemoveWidget,
  onResetWorkspace,
  onLaunchAndroidBridge,
}) => {
  const [section, setSection] = useState<SettingsSection>('display');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const lang = settings.uiLanguage;
  const isFa = lang === 'fa';
  const t = getT(lang);

  const navItems: Array<{
    id: SettingsSection;
    label: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
    advancedOnly?: boolean;
  }> = [
    { id: 'display', label: t.secDisplay, Icon: Monitor },
    { id: 'language', label: t.secLanguage, Icon: Languages },
    { id: 'wallpaper', label: t.secWallpaper, Icon: Palette },
    { id: 'keyboard', label: t.secKeyboard, Icon: Keyboard },
    { id: 'touchpad', label: t.secTouchpad, Icon: MousePointer },
    { id: 'taskbar', label: t.secTaskbar, Icon: LayoutGrid },
    { id: 'apps', label: t.secApps, Icon: AppWindow },
    { id: 'widgets', label: t.secWidgets, Icon: Puzzle },
    { id: 'browser', label: t.secBrowser, Icon: Globe, advancedOnly: true },
    { id: 'notifications', label: t.secNotifications, Icon: Bell, advancedOnly: true },
    { id: 'system', label: t.secSystem, Icon: Cpu, advancedOnly: true },
  ];

  const visibleNav = showAdvanced ? navItems : navItems.filter((n) => !n.advancedOnly);

  const updateKeyboard = (patch: Partial<DesktawSettingsState['keyboard']>) => {
    onUpdateSettings({ keyboard: { ...settings.keyboard, ...patch } });
  };

  const updateTouchpad = (patch: Partial<DesktawSettingsState['touchpad']>) => {
    onUpdateSettings({ touchpad: { ...settings.touchpad, ...patch } });
  };

  return (
    <div className="flex h-full w-full bg-[#081331] text-slate-100">
      {/* Sidebar */}
      <aside className="w-48 sm:w-56 bg-[#060f26] border-e border-[#d4b175]/18 flex flex-col shrink-0">
        <div className="p-3 border-b border-white/10">
          <p className="text-xs font-semibold text-[#f3dfb8]">{t.settingsTitle}</p>
          <div className="mt-2 flex items-center gap-1 p-0.5 rounded-lg bg-[#0b183d] border border-white/10">
            <button
              type="button"
              onClick={() => setShowAdvanced(false)}
              className={`flex-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
                !showAdvanced ? 'bg-[#d4b175] text-[#07112b]' : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.essential}
            </button>
            <button
              type="button"
              onClick={() => setShowAdvanced(true)}
              className={`flex-1 py-1 rounded-md text-[11px] font-medium transition-colors ${
                showAdvanced ? 'bg-[#d4b175] text-[#07112b]' : 'text-slate-300 hover:text-white'
              }`}
            >
              {t.advanced}
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto taw-scroll p-2 space-y-1">
          {visibleNav.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setSection(id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-start ${
                section === id
                  ? 'bg-[#152d6b] text-[#f3dfb8] border border-[#d4b175]/35'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={14} className={section === id ? 'text-[#d4b175]' : 'text-slate-400'} />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </nav>

        <div className="p-2.5 border-t border-white/10">
          <button
            type="button"
            onClick={onResetWorkspace}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-white/10 text-xs text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <RotateCcw size={12} />
            <span>{t.resetWorkspace}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto taw-scroll p-5 space-y-6">
        {section === 'display' && (
          <div className="space-y-6">
            {/* Automatic Dual Display Modes */}
            <div className="space-y-3">
              <div>
                <h3 className="text-base font-semibold text-white">
                  {isFa ? 'حالت‌های خودکار نمایشگر دِسکتاو' : 'Automatic DESKTAW Display Modes'}
                </h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {isFa
                    ? 'چیدمان بر اساس چرخش واقعی گوشی به صورت خودکار تنظیم می‌شود: در حالت افقی نمایشگر استاندارد ۱۶:۹ بیشترین فضا را در کنار کیبورد می‌گیرد و در حالت عمودی صفحه بدون کادر تزئینی تمام عرض بالای کیبورد را پوشش می‌دهد.'
                    : 'Orientation adapts automatically to your device: Landscape renders a maximized 16:9 desktop monitor beside the input deck, while Portrait fills 100% width and height above the bottom deck with no decorative bezel.'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl border bg-[#0b183d]/80 border-[#d4b175]/35">
                  <p className="text-xs font-semibold text-[#f3dfb8]">
                    {isFa ? 'دسکتاپ افقی · نسبت استاندارد ۱۶:۹' : 'Landscape Desktop · Standard 16:9'}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-1">
                    {isFa
                      ? 'فضای کاری ۱۰۲۴×۵۷۶ با بیشترین مقیاس ممکن و بدون حاشیه اضافه.'
                      : 'Crisp 1024×576 workspace scaled cleanly to maximum practical size.'}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl border bg-[#0b183d]/80 border-[#d4b175]/35">
                  <p className="text-xs font-semibold text-[#f3dfb8]">
                    {isFa ? 'دسکتاپ عمودی · تمام‌عرض بدون قاب' : 'Portrait Desktop · Full-Area Edge-to-Edge'}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-1">
                    {isFa
                      ? 'بهره کامل از عرض و ارتفاع بالای صفحه‌کلید و تاچ‌پد برای خوانایی حداکثری.'
                      : 'Full width and available height above Keyboard + Touchpad for maximum readability.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Landscape Deck Placement (Right / Left Swap) */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  {isFa ? 'جایگاه صفحه‌کلید و تاچ‌پد در حالت افقی' : 'Landscape Keyboard & Touchpad Side'}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  {isFa
                    ? 'صفحه‌کلید و تاچ‌پد را بدون بستن پنجره‌ها بین سمت راست و چپ نمایشگر جابه‌جا کنید.'
                    : 'Switch the docked Keyboard + Touchpad between the right and left side of the monitor without reloading open apps.'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                {(
                  [
                    {
                      id: 'right',
                      title: t.deckSideRight,
                      desc: isFa ? 'نمایشگر سمت چپ · کیبورد و تاچ‌پد سمت راست' : 'Monitor on left · Input deck on right',
                      Icon: PanelRight,
                    },
                    {
                      id: 'left',
                      title: t.deckSideLeft,
                      desc: isFa ? 'کیبورد و تاچ‌پد سمت چپ · نمایشگر سمت راست' : 'Input deck on left · Monitor on right',
                      Icon: PanelLeft,
                    },
                  ] as Array<{
                    id: LandscapeDeckSide;
                    title: string;
                    desc: string;
                    Icon: React.ComponentType<{ size?: number; className?: string }>;
                  }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ landscapeDeckSide: opt.id })}
                    className={`p-3.5 rounded-2xl border text-start transition-colors flex items-start gap-2.5 ${
                      settings.landscapeDeckSide === opt.id
                        ? 'bg-[#152d6b] border-[#d4b175]/75 text-white'
                        : 'bg-[#0b183d]/80 border-white/10 text-slate-300 hover:border-[#d4b175]/35'
                    }`}
                  >
                    <opt.Icon
                      size={16}
                      className={
                        settings.landscapeDeckSide === opt.id ? 'text-[#f3dfb8] shrink-0 mt-0.5' : 'text-slate-400 shrink-0 mt-0.5'
                      }
                    />
                    <div>
                      <p className="text-xs font-semibold text-[#f3dfb8]">{opt.title}</p>
                      <p className="text-[11px] text-slate-300 mt-0.5">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === 'language' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                {isFa ? 'زبان رابط کاربری دِسکتاو' : 'DESKTAW Interface Language'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {isFa
                  ? 'فارسی زبان پیش‌فرض با پشتیبانی کامل راست‌به‌چپ (RTL) است.'
                  : 'Persian (RTL) is the default system language; switch to English (LTR) anytime.'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
              {(
                [
                  {
                    id: 'fa',
                    title: 'فارسی (پیشنهادی)',
                    desc: 'چیدمان کامل راست‌به‌چپ (RTL) و واژگان یکپارچه فارسی',
                  },
                  {
                    id: 'en',
                    title: 'English',
                    desc: 'Left-to-Right (LTR) international desktop layout',
                  },
                ] as Array<{ id: UiLanguage; title: string; desc: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ uiLanguage: opt.id })}
                  className={`p-4 rounded-2xl border text-start transition-colors ${
                    settings.uiLanguage === opt.id
                      ? 'bg-[#152d6b] border-[#d4b175]/75 text-white'
                      : 'bg-[#0b183d]/80 border-white/10 text-slate-300 hover:border-[#d4b175]/35'
                  }`}
                >
                  <p className="text-sm font-semibold text-[#f3dfb8]">{opt.title}</p>
                  <p className="text-[11px] text-slate-300 mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {section === 'wallpaper' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                {isFa ? 'ظاهر و تصویر پس‌زمینه دسکتاپ' : 'Desktop Appearance & Wallpaper'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {isFa
                  ? 'طراحی روشن و شفاف برای نمایشگر مجازی جهت خوانایی بالا در برابر قاب تیره.'
                  : 'Luminous desktop surfaces crafted for contrast inside the Virtual Monitor.'}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WALLPAPERS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => onUpdateSettings({ wallpaperId: wp.id })}
                  className={`overflow-hidden rounded-2xl border text-start transition-all ${
                    settings.wallpaperId === wp.id
                      ? 'border-[#f3dfb8] ring-2 ring-[#d4b175]/40'
                      : 'border-white/15 hover:border-[#d4b175]/45'
                  }`}
                >
                  <div className="h-24 w-full" style={{ background: wp.background }} />
                  <div className="p-3 bg-[#0a1638]">
                    <p className="text-xs font-semibold text-white">
                      {isFa ? wp.persianName : wp.name}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {isFa ? wp.persianSubtitle : wp.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {section === 'keyboard' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                {isFa ? 'صفحه‌کلید ماژولار تاو (IME)' : 'TAW Keyboard & IME'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {isFa
                  ? 'در صورت انتخاب صفحه‌کلید سیستم اندروید، صفحه‌کلید داخلی تاو به صورت خودکار پنهان می‌شود.'
                  : 'Choose between TAW Keyboard and Android System Keyboard. Selecting System Keyboard hides the TAW Keyboard UI.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateKeyboard({ engine: 'taw', visible: true })}
                className={`p-3.5 rounded-2xl border text-start ${
                  settings.keyboard.engine === 'taw'
                    ? 'bg-[#152d6b] border-[#d4b175]/70'
                    : 'bg-[#0b183d]/70 border-white/10'
                }`}
              >
                <p className="text-xs font-semibold text-[#f3dfb8]">
                  {isFa ? 'صفحه‌کلید تاو (فعال)' : 'TAW Keyboard (Active IME)'}
                </p>
                <p className="text-[11px] text-slate-300 mt-1">
                  {isFa
                    ? '۳ صفحه (متن، نمادها، کلیدهای PC)، تایپ صوتی فارسی/انگلیسی و تاچ‌پد یکپارچه.'
                    : 'Modular 3-page bilingual keyboard, Voice-to-Text, PC keys & engraved Touchpad.'}
                </p>
              </button>
              <button
                type="button"
                onClick={() => updateKeyboard({ engine: 'system', visible: false })}
                className={`p-3.5 rounded-2xl border text-start ${
                  settings.keyboard.engine === 'system'
                    ? 'bg-[#152d6b] border-[#d4b175]/70'
                    : 'bg-[#0b183d]/70 border-white/10'
                }`}
              >
                <p className="text-xs font-semibold text-white">
                  {isFa ? 'صفحه‌کلید پیش‌فرض اندروید' : 'Android System Keyboard'}
                </p>
                <p className="text-[11px] text-slate-300 mt-1">
                  {isFa
                    ? 'استفاده از کیبورد سیستم‌عامل و پنهان‌سازی رابط صفحه‌کلید تاو.'
                    : 'Uses OS default keyboard and hides TAW Keyboard interface.'}
                </p>
              </button>
            </div>

            {settings.keyboard.engine === 'taw' && (
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      {isFa ? 'حالت صفحه‌کلید' : 'Keyboard Complexity'}
                    </label>
                    <div className="flex gap-1 p-1 rounded-xl bg-[#060f26] border border-white/10">
                      {(['simple', 'pro'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateKeyboard({ mode: m })}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-medium ${
                            settings.keyboard.mode === m
                              ? 'bg-[#d4b175] text-[#07112b]'
                              : 'text-slate-300'
                          }`}
                        >
                          {m === 'simple'
                            ? isFa
                              ? 'ساده'
                              : 'Simple'
                            : isFa
                              ? 'حرفه‌ای'
                              : 'Pro'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">
                      {isFa ? 'جایگاه صفحه‌کلید' : 'Deck Placement'}
                    </label>
                    <div className="flex gap-1 p-1 rounded-xl bg-[#060f26] border border-white/10">
                      <button
                        type="button"
                        onClick={() => updateKeyboard({ docked: true, visible: true })}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium ${
                          settings.keyboard.docked
                            ? 'bg-[#d4b175] text-[#07112b]'
                            : 'text-slate-300'
                        }`}
                      >
                        {isFa ? 'متصل' : 'Docked'}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateKeyboard({ docked: false, visible: true })}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium ${
                          !settings.keyboard.docked
                            ? 'bg-[#d4b175] text-[#07112b]'
                            : 'text-slate-300'
                        }`}
                      >
                        {t.floating}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      {isFa ? 'اندازه کلیدها' : 'Key Size'}
                    </label>
                    <select
                      value={settings.keyboard.keySize}
                      onChange={(e) =>
                        updateKeyboard({ keySize: e.target.value as 'sm' | 'md' | 'lg' })
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-[#060f26] border border-white/15 text-xs text-slate-100"
                    >
                      <option value="sm">{isFa ? 'فشرده' : 'Compact'}</option>
                      <option value="md">{isFa ? 'متعادل' : 'Balanced'}</option>
                      <option value="lg">{isFa ? 'بزرگ لمسی' : 'Large Touch'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">
                      {isFa ? 'فاصله کلیدها' : 'Key Spacing'}
                    </label>
                    <select
                      value={settings.keyboard.keySpacing}
                      onChange={(e) =>
                        updateKeyboard({ keySpacing: e.target.value as 'tight' | 'normal' | 'wide' })
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-[#060f26] border border-white/15 text-xs text-slate-100"
                    >
                      <option value="tight">{isFa ? 'نزدیک' : 'Tight'}</option>
                      <option value="normal">{isFa ? 'معمولی' : 'Normal'}</option>
                      <option value="wide">{isFa ? 'باز' : 'Wide'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1 tabular-nums">
                      {isFa
                        ? `ارتفاع (${settings.keyboard.deckHeight}px)`
                        : `Height (${settings.keyboard.deckHeight}px)`}
                    </label>
                    <input
                      type="range"
                      min={220}
                      max={340}
                      step={10}
                      value={settings.keyboard.deckHeight}
                      onChange={(e) => updateKeyboard({ deckHeight: Number(e.target.value) })}
                      className="w-full accent-[#d4b175]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.keyboard.showNumberRow}
                      onChange={(e) => updateKeyboard({ showNumberRow: e.target.checked })}
                      className="accent-[#d4b175]"
                    />
                    <span>{isFa ? 'نمایش ردیف اعداد' : 'Show Number Row'}</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.keyboard.showShortcutsRow}
                      onChange={(e) => updateKeyboard({ showShortcutsRow: e.target.checked })}
                      className="accent-[#d4b175]"
                    />
                    <span>{isFa ? 'نمایش ردیف میانبرهای PC' : 'Show PC Shortcuts Row'}</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        )}

        {section === 'touchpad' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                {isFa ? 'تاچ‌پد تاو و نشانگر دسکتاپ' : 'TAW Touchpad & Mouse Pointer'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {isFa
                  ? 'تنظیم حساسیت تاچ‌پد حکاکی‌شده تاو و نشانگر دقیق روی نمایشگر مجازی.'
                  : 'Configure the engraved TAW Touchpad surface and precision DESKTAW cursor.'}
              </p>
            </div>
            <div className="space-y-3 max-w-md">
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#0b183d] border border-white/10 cursor-pointer">
                <span className="text-xs font-medium">
                  {isFa ? 'نمایش نشانگر مجازی دِسکتاو' : 'Show DESKTAW Virtual Pointer'}
                </span>
                <input
                  type="checkbox"
                  checked={settings.touchpad.showVirtualPointer}
                  onChange={(e) => updateTouchpad({ showVirtualPointer: e.target.checked })}
                  className="accent-[#d4b175]"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-[#0b183d] border border-white/10 cursor-pointer">
                <span className="text-xs font-medium">
                  {isFa ? 'ضربه برای کلیک روی تاچ‌پد' : 'Tap-to-Click on Touchpad'}
                </span>
                <input
                  type="checkbox"
                  checked={settings.touchpad.tapToClick}
                  onChange={(e) => updateTouchpad({ tapToClick: e.target.checked })}
                  className="accent-[#d4b175]"
                />
              </label>

              <div className="p-3 rounded-xl bg-[#0b183d] border border-white/10">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span>{isFa ? 'حساسیت نشانگر' : 'Pointer Sensitivity'}</span>
                  <span dir="ltr" className="font-mono-tabular text-[#f3dfb8]">
                    {settings.touchpad.sensitivity.toFixed(2)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={0.6}
                  max={2.4}
                  step={0.05}
                  value={settings.touchpad.sensitivity}
                  onChange={(e) => updateTouchpad({ sensitivity: Number(e.target.value) })}
                  className="w-full accent-[#d4b175]"
                />
              </div>
            </div>
          </div>
        )}

        {section === 'taskbar' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                {isFa ? 'نوار ابزار دوردیفه و ناوبری اندروید' : 'Dual-Row Taskbar & Android Navigation'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {isFa
                  ? 'در حالت عمودی، ردیف بالایی نوار ابزار تاو (گوی شروع، برنامه‌ها و ساعت) و ردیف پایینی در لبه پایین، ناوبری سیستم اندروید است.'
                  : 'In Portrait mode, the upper Row 1 hosts the TAW Taskbar and the lowest Row 2 aligns cleanly with Android system navigation.'}
              </p>
            </div>

            <label className="flex items-center justify-between max-w-md p-3.5 rounded-xl bg-[#0b183d] border border-white/10 cursor-pointer">
              <div>
                <p className="text-xs font-medium text-white">
                  {isFa ? 'نمایش نوار ناوبری اندروید در حالت عمودی' : 'Show Android Nav Row in Portrait'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {isFa
                    ? 'چیدمان دوردیفه استاندارد بالای ناحیه امن سیستم'
                    : 'Dual-row taskbar ergonomics above bottom safe area'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.showDualRowInPortrait}
                onChange={(e) => onUpdateSettings({ showDualRowInPortrait: e.target.checked })}
                className="accent-[#d4b175]"
              />
            </label>

            {settings.showDualRowInPortrait && (
              <div className="max-w-md space-y-2">
                <p className="text-xs font-medium text-slate-200">
                  {isFa ? 'سبک ناوبری ردیف پایین اندروید' : 'Bottom Android Navigation Style'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: 'buttons',
                        title: isFa ? '۳ دکمه کلاسیک' : '3-Button Bar',
                        desc: isFa ? 'بازگشت · خانه · برنامه‌های اخیر' : 'Back · Home · Recent Apps',
                      },
                      {
                        id: 'gestures',
                        title: isFa ? 'ناوبری ژست حرکتی' : 'Gesture Pill',
                        desc: isFa ? 'نوارک ژست اندروید بدون تکرار' : 'Minimalist Android gesture pill',
                      },
                    ] as Array<{ id: AndroidNavMode; title: string; desc: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onUpdateSettings({ androidNavMode: mode.id })}
                      className={`p-3 rounded-xl border text-start transition-colors ${
                        settings.androidNavMode === mode.id
                          ? 'bg-[#152d6b] border-[#d4b175]/70 text-white'
                          : 'bg-[#0b183d] border-white/10 text-slate-300'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#f3dfb8]">{mode.title}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{mode.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {section === 'apps' && (
          <div className="space-y-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                {isFa ? 'تنظیمات اجرای برنامه‌ها' : 'App Launch Mode Preferences'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {isFa
                  ? 'نحوه باز شدن هر برنامه (پنجره شناور، حالت دسکتاپ یا استاندارد اندروید) را تعیین کنید.'
                  : 'Choose whether each app opens in Floating Window, Desktop Mode, or Standard Android Mode.'}
              </p>
            </div>
            <div className="space-y-2">
              {apps.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#0b183d]/85 border border-white/10"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TawAppIcon appId={app.id} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">
                        {isFa ? app.persianName : app.name}
                      </p>
                      <p dir="ltr" className="text-[10px] text-slate-400 truncate">
                        {app.packageName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={app.launchMode}
                      onChange={(e) =>
                        onUpdateApp(app.id, { launchMode: e.target.value as AppLaunchMode })
                      }
                      aria-label={isFa ? app.persianName : app.name}
                      className="px-2 py-1 rounded-lg bg-[#060f26] border border-[#d4b175]/25 text-xs text-[#f3dfb8]"
                    >
                      <option value="floating">{t.floating}</option>
                      <option value="desktop">{t.desktop}</option>
                      <option value="standard">{t.standard}</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'widgets' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">{t.secWidgets}</h3>
              <p className="text-xs text-slate-300 mt-1">
                {isFa
                  ? 'ابزارک‌های دِسکتاو را اضافه یا حذف کنید. ویجت‌های بومی اندروید از AppWidgetHost استفاده می‌کنند.'
                  : 'Add or remove DESKTAW desktop widgets. Native Android third-party widgets use AppWidgetHost.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { type: 'clock', label: `+ ${t.widgetClock}` },
                  { type: 'system', label: `+ ${t.widgetTelemetry}` },
                  { type: 'note', label: `+ ${t.widgetNote}` },
                  { type: 'calendar', label: `+ ${t.widgetCalendar}` },
                ] as const
              ).map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => onAddWidget(item.type)}
                  className="px-3 py-1.5 rounded-xl bg-[#d4b175]/20 border border-[#d4b175]/45 text-xs text-[#f3dfb8] hover:bg-[#d4b175]/30"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {widgets.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#0b183d] border border-white/10 text-xs"
                >
                  <span>
                    {w.title} · <span className="text-slate-400 uppercase">{w.size}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveWidget(w.id)}
                    className="text-rose-300 hover:text-rose-200"
                  >
                    {isFa ? 'حذف' : 'Remove'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'browser' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                {isFa ? 'تنظیمات مرورگر دسکتاپ تاو' : 'TAW Browser Defaults'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {isFa
                  ? 'عرض CSS منطقی مرورگر مستقل از نسبت تصویر نمایشگر مجازی تنظیم می‌شود.'
                  : 'Browser desktop CSS viewport width is configured independently of the Virtual Monitor aspect ratio.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">
                  {isFa ? 'موتور جستجوی پیش‌فرض' : 'Default Search Engine'}
                </label>
                <select
                  value={settings.defaultSearchEngine}
                  onChange={(e) =>
                    onUpdateSettings({ defaultSearchEngine: e.target.value as SearchEngineId })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#060f26] border border-[#d4b175]/30 text-xs text-white"
                >
                  <option value="google">Google</option>
                  <option value="bing">Bing</option>
                  <option value="duckduckgo">DuckDuckGo</option>
                  <option value="yahoo">Yahoo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">{t.cssViewport}</label>
                <select
                  value={settings.browserDesktopViewportWidth}
                  onChange={(e) =>
                    onUpdateSettings({
                      browserDesktopViewportWidth: Number(e.target.value) as BrowserViewportWidth,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#060f26] border border-[#d4b175]/30 text-xs text-white font-mono-tabular"
                >
                  <option value={1280}>1280px (Desktop Standard)</option>
                  <option value={1440}>1440px (Desktop Wide)</option>
                  <option value={1920}>1920px (Full HD Web)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {section === 'notifications' && (
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-white">{t.secNotifications}</h3>
            <label className="flex items-center justify-between max-w-md p-3.5 rounded-xl bg-[#0b183d] border border-white/10 cursor-pointer">
              <div>
                <p className="text-xs font-medium text-white">
                  {isFa ? 'نمایش اعلان‌ها در نوار ابزار' : 'Show Taskbar Notifications'}
                </p>
                <p className="text-[11px] text-slate-400">
                  {isFa
                    ? 'در اندروید بومی نیازمند مجوز BIND_NOTIFICATION_LISTENER_SERVICE است'
                    : 'Native Android requires BIND_NOTIFICATION_LISTENER_SERVICE consent'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => onUpdateSettings({ notificationsEnabled: e.target.checked })}
                className="accent-[#d4b175]"
              />
            </label>
          </div>
        )}

        {section === 'system' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">
                {isFa ? 'یکپارچگی بومی اندروید و معماری سیستمی' : 'System Integration & Native Android Launcher'}
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {isFa
                  ? 'بررسی معماری لانچر بومی کاتلین (WindowCompat.setDecorFitsSystemWindows، WindowInsets، CATEGORY_HOME، InputMethodService، AppWidgetHost و WebView دسکتاپ).'
                  : 'Inspect the Kotlin Native Launcher architecture (WindowInsets, HOME intent, InputMethodService, AppWidgetHost, PackageManager, Desktop WebView) and OS boundaries.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onLaunchAndroidBridge}
              className="px-4 py-2 rounded-xl bg-[#d4b175] text-[#07112b] text-xs font-semibold hover:bg-[#e5c78f]"
            >
              {isFa ? 'باز کردن معماری هسته اندروید' : 'Open Android Core Blueprint'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
