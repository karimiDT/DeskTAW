import {
  AppId,
  BrowserBookmark,
  DesktawApp,
  DesktawNotification,
  DesktawSettingsState,
  DesktopWidget,
  MonitorAspect,
  NoteDocument,
  StudioProject,
} from '../types/desktaw';

export const MONITOR_RESOLUTIONS: Record<
  MonitorAspect,
  { width: number; height: number; label: string }
> = {
  '16:9': { width: 1920, height: 1080, label: '1920 × 1080 (16:9)' },
  '16:10': { width: 1920, height: 1200, label: '1920 × 1200 (16:10)' },
  '4:3': { width: 1600, height: 1200, label: '1600 × 1200 (4:3)' },
  '21:9': { width: 2520, height: 1080, label: '2520 × 1080 (21:9)' },
};

export interface WallpaperOption {
  id: string;
  name: string;
  persianName: string;
  subtitle: string;
  persianSubtitle: string;
  background: string;
  surfaceTint: string;
}

export const WALLPAPERS: WallpaperOption[] = [
  {
    id: 'taw-royal-sapphire',
    name: 'TAW Royal Sapphire',
    persianName: 'یاقوت سلطنتی تاو',
    subtitle: 'Signature deep cobalt & warm champagne glow',
    persianSubtitle: 'آبی لاجوردی عمیق با درخشش طلایی شامپاینی',
    background:
      'radial-gradient(ellipse 80% 60% at 50% 35%, rgba(64, 112, 224, 0.48) 0%, rgba(16, 38, 98, 0.88) 55%, #07122e 100%), linear-gradient(135deg, #0b1c47 0%, #163580 48%, #07122e 100%)',
    surfaceTint: 'rgba(212, 177, 117, 0.16)',
  },
  {
    id: 'taw-champagne-eclipse',
    name: 'Champagne Eclipse',
    persianName: 'خورشیدگرفتگی شامپاینی',
    subtitle: 'Obsidian navy with golden horizon arc',
    persianSubtitle: 'سرمه‌ای تیره با هاله افق طلایی',
    background:
      'radial-gradient(circle at 72% 24%, rgba(212, 177, 117, 0.28) 0%, rgba(34, 62, 134, 0.38) 38%, rgba(8, 17, 42, 0.96) 78%), linear-gradient(160deg, #081331 0%, #102459 100%)',
    surfaceTint: 'rgba(243, 223, 184, 0.14)',
  },
  {
    id: 'taw-slate-aurora',
    name: 'Midnight Glass',
    persianName: 'شیشه نیمه‌شب',
    subtitle: 'Minimalist deep slate & soft diffused luminance',
    persianSubtitle: 'نورپردازی ملایم و مینیمال روی سطح سرمه‌ای',
    background:
      'radial-gradient(ellipse 75% 55% at 30% 30%, rgba(72, 128, 208, 0.38) 0%, rgba(16, 30, 66, 0.9) 62%, #071026 100%)',
    surfaceTint: 'rgba(148, 163, 184, 0.14)',
  },
  {
    id: 'taw-studio-alabaster',
    name: 'Luminous Silk',
    persianName: 'ابریشم درخشان',
    subtitle: 'High-clarity frosted navy & silver mist',
    persianSubtitle: 'سرمه‌ای مات و روشن با شفافیت بالا',
    background:
      'radial-gradient(ellipse 85% 65% at 50% 40%, rgba(112, 154, 240, 0.45) 0%, rgba(28, 56, 122, 0.85) 58%, #0b1b42 100%)',
    surfaceTint: 'rgba(255, 255, 255, 0.16)',
  },
];

export const DEFAULT_APPS: DesktawApp[] = [
  {
    id: 'browser',
    name: 'TAW Browser',
    persianName: 'مرورگر تاو',
    category: 'Internet',
    persianCategory: 'اینترنت',
    description: 'Desktop-class multi-tab browser with Google, Bing, DuckDuckGo & Yahoo.',
    persianDescription: 'مرورگر چندزبانه‌ای با نمای واقعی دسکتاپ و موتورهای جستجوی منتخب.',
    accent: '#d4b175',
    launchMode: 'floating',
    supportsFloating: true,
    pinnedToDesktop: true,
    pinnedToTaskbar: true,
    desktopPos: { x: 24, y: 20 },
    packageName: 'com.taw.desktaw.browser',
  },
  {
    id: 'studio',
    name: 'TAW Studio',
    persianName: 'استودیو تاو',
    category: 'Developer',
    persianCategory: 'توسعه و طراحی',
    description: 'HTML/CSS/JS live editor & multi-aspect responsive device preview.',
    persianDescription: 'ویرایشگر زنده HTML/CSS/JS همراه با پیش‌نمایش واکنش‌گرا در چند نسبت تصویر.',
    accent: '#7aa7ff',
    launchMode: 'desktop',
    supportsFloating: true,
    pinnedToDesktop: true,
    pinnedToTaskbar: true,
    desktopPos: { x: 24, y: 132 },
    packageName: 'com.taw.desktaw.studio',
  },
  {
    id: 'notes',
    name: 'TAW Notes',
    persianName: 'یادداشت تاو',
    category: 'Productivity',
    persianCategory: 'بهره‌وری',
    description: 'Bilingual text workspace with TAW Keyboard shortcuts & Voice-to-Text.',
    persianDescription: 'محیط یادداشت دوزبانه با پشتیبانی کامل از کیبورد تاو و گفتار به متن.',
    accent: '#e2c48c',
    launchMode: 'floating',
    supportsFloating: true,
    pinnedToDesktop: true,
    pinnedToTaskbar: true,
    desktopPos: { x: 24, y: 244 },
    packageName: 'com.taw.desktaw.notes',
  },
  {
    id: 'files',
    name: 'TAW Files',
    persianName: 'مدیریت فایل',
    category: 'System',
    persianCategory: 'سیستم',
    description: 'Workspace documents, studio exports, and local storage explorer.',
    persianDescription: 'مرورگر اسناد دِسکتاو، پروژه‌های استودیو و خروجی‌های ذخیره‌شده.',
    accent: '#93c5fd',
    launchMode: 'floating',
    supportsFloating: true,
    pinnedToDesktop: true,
    pinnedToTaskbar: false,
    desktopPos: { x: 24, y: 356 },
    packageName: 'com.taw.desktaw.files',
  },
  {
    id: 'apps',
    name: 'App Launcher',
    persianName: 'فهرست برنامه‌ها',
    category: 'System',
    persianCategory: 'سیستم',
    description: 'Manage installed apps, launch modes, Start Orb favorites & shortcuts.',
    persianDescription: 'مدیریت برنامه‌های نصب‌شده، حالت اجرا و میانبرهای گوی شروع.',
    accent: '#d4b175',
    launchMode: 'floating',
    supportsFloating: true,
    pinnedToDesktop: true,
    pinnedToTaskbar: true,
    desktopPos: { x: 136, y: 20 },
    packageName: 'com.taw.desktaw.launcher',
  },
  {
    id: 'settings',
    name: 'Start Settings',
    persianName: 'تنظیمات تاو',
    category: 'System',
    persianCategory: 'سیستم',
    description: 'Desktop layout, wallpaper, dual-row taskbar, keyboard, touchpad & Android bridge.',
    persianDescription: 'تنظیمات چیدمان دسکتاپ، زبان، نوار ابزار، کیبورد، تاچ‌پد و اندروید.',
    accent: '#cbd5e1',
    launchMode: 'floating',
    supportsFloating: true,
    pinnedToDesktop: true,
    pinnedToTaskbar: false,
    desktopPos: { x: 136, y: 132 },
    packageName: 'com.taw.desktaw.settings',
  },
  {
    id: 'calculator',
    name: 'Calculator',
    persianName: 'ماشین‌حساب',
    category: 'Utilities',
    persianCategory: 'ابزارها',
    description: 'Precision desktop calculator with expression history.',
    persianDescription: 'ماشین‌حساب دقیق دسکتاپی با نمایش تاریخچه عبارت.',
    accent: '#f3dfb8',
    launchMode: 'floating',
    supportsFloating: true,
    pinnedToDesktop: false,
    pinnedToTaskbar: false,
    desktopPos: { x: 136, y: 244 },
    packageName: 'com.taw.desktaw.calc',
  },
  {
    id: 'calendar',
    name: 'Calendar',
    persianName: 'تقویم',
    category: 'Productivity',
    persianCategory: 'بهره‌وری',
    description: 'Monthly workspace schedule and date planner.',
    persianDescription: 'تقویم ماهانه و برنامه‌ریز روزانه دِسکتاو.',
    accent: '#60a5fa',
    launchMode: 'floating',
    supportsFloating: true,
    pinnedToDesktop: false,
    pinnedToTaskbar: false,
    desktopPos: { x: 136, y: 356 },
    packageName: 'com.taw.desktaw.calendar',
  },
  {
    id: 'media',
    name: 'TAW Sound',
    persianName: 'صدای تاو',
    category: 'Media',
    persianCategory: 'رسانه',
    description: 'Ambient acoustic synthesizer and audio workspace tone deck.',
    persianDescription: 'مولد صدای تمرکز و آزمایش خروجی صوتی محیط کار.',
    accent: '#fbbf24',
    launchMode: 'floating',
    supportsFloating: true,
    pinnedToDesktop: false,
    pinnedToTaskbar: false,
    desktopPos: { x: 248, y: 20 },
    packageName: 'com.taw.desktaw.sound',
  },
  {
    id: 'android_bridge',
    name: 'Android Core',
    persianName: 'هسته اندروید',
    category: 'System',
    persianCategory: 'سیستم',
    description: 'Native Android Launcher, WindowInsets, AppWidgetHost & InputMethodService blueprint.',
    persianDescription: 'معماری بومی لانچر اندروید، WindowInsets، ویجت‌ها و سرویس کیبورد IME.',
    accent: '#34d399',
    launchMode: 'desktop',
    supportsFloating: true,
    pinnedToDesktop: true,
    pinnedToTaskbar: false,
    desktopPos: { x: 248, y: 132 },
    packageName: 'com.taw.desktaw.androidcore',
  },
];

export const DEFAULT_ORB_FAVORITES: AppId[] = [
  'browser',
  'notes',
  'studio',
  'files',
  'calculator',
  'settings',
  'apps',
];

export const DEFAULT_WIDGETS: DesktopWidget[] = [
  {
    id: 'w-clock',
    type: 'clock',
    title: 'ساعت جهانی تاو',
    x: 380,
    y: 28,
    size: 'sm',
  },
  {
    id: 'w-system',
    type: 'system',
    title: 'وضعیت دستگاه',
    x: 380,
    y: 196,
    size: 'sm',
  },
  {
    id: 'w-note',
    type: 'note',
    title: 'یادداشت سریع',
    x: 680,
    y: 28,
    size: 'sm',
    noteText: 'گوشی شما. دسکتاپ شما. تاو شما.\nفضای کاری دسکتاپ آماده استفاده است.',
  },
];

export const DEFAULT_SETTINGS: DesktawSettingsState = {
  uiLanguage: 'fa',
  orientation: 'auto',
  monitorAspect: '16:9',
  landscapeDeckSide: 'right',
  wallpaperId: 'taw-royal-sapphire',
  androidNavMode: 'buttons',
  showDualRowInPortrait: true,
  defaultSearchEngine: 'google',
  browserDesktopViewportWidth: 1280,
  notificationsEnabled: true,
  keyboard: {
    engine: 'taw',
    mode: 'pro',
    visible: true,
    docked: true,
    language: 'fa',
    showNumberRow: true,
    showShortcutsRow: true,
    keySize: 'md',
    keySpacing: 'normal',
    deckHeight: 272,
    floatingRect: { x: 24, y: 80, width: 480, height: 280 },
  },
  touchpad: {
    enabled: true,
    sensitivity: 1.35,
    tapToClick: true,
    showVirtualPointer: true,
  },
};

export const DEFAULT_NOTIFICATIONS: DesktawNotification[] = [
  {
    id: 'n-1',
    appId: 'android_bridge',
    title: 'DESKTAW 3.0 Ready',
    persianTitle: 'دِسکتاو نسخه ۳ آماده است',
    message: '1920×1080 Virtual Monitor, anchored TAW Start Orb & RTL Persian mode active.',
    persianMessage: 'نمایشگر مجازی ۱۹۲۰×۱۰۸۰، منوی شعاعی گوی تاو و محیط فارسی فعال هستند.',
    timestamp: 'اکنون',
    read: false,
  },
  {
    id: 'n-2',
    appId: 'settings',
    title: 'Desktop Browser Viewport',
    persianTitle: 'نمای دسکتاپ مرورگر',
    message: 'TAW Browser renders sites with a dedicated 1280px+ desktop CSS viewport.',
    persianMessage: 'مرورگر تاو صفحات وب را با عرض منطقی دسکتاپ (۱۲۸۰ پیکسل به بالا) نمایش می‌دهد.',
    timestamp: '۲ دقیقه پیش',
    read: false,
  },
];

export const DEFAULT_BOOKMARKS: BrowserBookmark[] = [
  { id: 'bm-1', title: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Desktop_environment' },
  { id: 'bm-2', title: 'MDN Web Docs', url: 'https://developer.mozilla.org/' },
  { id: 'bm-3', title: 'Android Multi-Window', url: 'https://developer.android.com/guide/components/activities/multi-window' },
  { id: 'bm-4', title: 'DuckDuckGo', url: 'https://duckduckgo.com/' },
];

export const DEFAULT_STUDIO_PROJECTS: StudioProject[] = [
  {
    id: 'proj-taw-card',
    name: 'نمایشگر واکنش‌گرای تاو',
    updatedAt: new Date().toISOString(),
    notes: 'آزمایش طرح در نسبت‌های ۱۶:۹، ۱۶:۱۰، ۴:۳ و ۲۱:۹ یا مشاهده همزمان موبایل و تبلت.',
    html: `<main class="shell">
  <section class="hero">
    <p class="kicker">TAW ECOSYSTEM</p>
    <h1>Your Phone. Your Desktop. Your TAW.</h1>
    <p class="lead">Adaptive responsive surface engineered for portrait handhelds and wide virtual monitors.</p>
    <div class="actions">
      <button id="pulseBtn" class="primary">Inspect Viewport</button>
      <span id="dimOut" class="metrics"></span>
    </div>
  </section>
  <section class="grid">
    <article class="tile">
      <h2>Virtual Monitor</h2>
      <p>1920×1080 logical desktop canvas without distortion.</p>
    </article>
    <article class="tile">
      <h2>Modular Input</h2>
      <p>Bilingual فارسی / English IME with engraved touchpad.</p>
    </article>
    <article class="tile">
      <h2>Multi-Window</h2>
      <p>Floating desktop apps and Android widget hosting.</p>
    </article>
  </section>
</main>`,
    css: `body {
  margin: 0;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  background: radial-gradient(circle at 30% 20%, #17347a, #060e24 75%);
  color: #f8fafc;
  min-height: 100vh;
}
.shell {
  max-width: 980px;
  margin: 0 auto;
  padding: 28px 20px;
}
.kicker {
  letter-spacing: 0.16em;
  font-size: 11px;
  color: #d4b175;
  margin: 0 0 8px;
}
h1 {
  font-size: clamp(1.5rem, 3vw, 2.5rem);
  margin: 0 0 10px;
}
.lead {
  color: #cbd5e1;
  max-width: 56ch;
  line-height: 1.6;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin: 20px 0 28px;
}
.primary {
  background: linear-gradient(135deg, #d4b175, #9c7536);
  color: #09132e;
  border: 0;
  padding: 10px 18px;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}
.metrics {
  font-family: monospace;
  font-size: 13px;
  color: #f3dfb8;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
}
.tile {
  background: rgba(12, 26, 66, 0.72);
  border: 1px solid rgba(212, 177, 117, 0.28);
  border-radius: 14px;
  padding: 16px;
}
.tile h2 {
  font-size: 15px;
  margin: 0 0 6px;
  color: #f3dfb8;
}
.tile p {
  font-size: 13px;
  margin: 0;
  color: #cbd5e1;
  line-height: 1.5;
}`,
    js: `const out = document.getElementById('dimOut');
const btn = document.getElementById('pulseBtn');
function updateDims() {
  out.textContent = window.innerWidth + ' x ' + window.innerHeight + ' px';
}
btn.addEventListener('click', updateDims);
window.addEventListener('resize', updateDims);
updateDims();`,
  },
];

export const DEFAULT_NOTES: NoteDocument[] = [
  {
    id: 'note-welcome',
    title: 'یادداشت سریع دِسکتاو',
    updatedAt: new Date().toISOString(),
    content: `دِسکتاو — زیست‌بوم دسکتاپ تاو

آزمایش صفحه‌کلید و تاچ‌پد:
• بین فارسی و انگلیسی با کلید تغییر زبان جابه‌جا شوید.
• دکمه گفتار در ردیف بالای کیبورد متن گفتاری شما را مستقیماً وارد می‌کند.
• روی تاچ‌پد تاو انگشت یا ماوس بکشید تا نشانگر روی نمایشگر مجازی ۱۹۲۰×۱۰۸۰ حرکت کند.`,
  },
];

export const ANDROID_KOTLIN_MODULES = [
  {
    id: 'manifest',
    title: 'AndroidManifest.xml (Home + IME + WindowInsets)',
    phase: 'Phase 1 & Phase 9',
    code: `<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.taw.desktaw">

    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.QUERY_ALL_PACKAGES" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />

    <application
        android:name=".DesktawApp"
        android:label="DESKTAW"
        android:supportsRtl="true">

        <!-- Default Android Home Launcher Activity with Edge-to-Edge WindowInsets -->
        <activity
            android:name=".launcher.DesktawHomeActivity"
            android:exported="true"
            android:launchMode="singleTask"
            android:stateNotNeeded="true"
            android:windowSoftInputMode="adjustResize"
            android:configChanges="orientation|screenSize|smallestScreenSize|screenLayout">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.HOME" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </activity>

        <!-- Standalone TAW InputMethodService (System-wide IME) -->
        <service
            android:name=".ime.TawInputMethodService"
            android:label="TAW Keyboard"
            android:permission="android.permission.BIND_INPUT_METHOD"
            android:exported="true">
            <intent-filter>
                <action android:name="android.view.InputMethod" />
            </intent-filter>
            <meta-data
                android:name="android.view.im"
                android:resource="@xml/taw_method" />
        </service>
    </application>
</manifest>`,
  },
  {
    id: 'insets',
    title: 'DesktawHomeActivity.kt (Virtual Monitor + WindowInsets)',
    phase: 'Phase 1 & Priority 4/5: Insets & Dual-Row Taskbar',
    code: `package com.taw.desktaw.launcher

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier

class DesktawHomeActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Enable edge-to-edge and route real systemBars + IME insets cleanly
        WindowCompat.setDecorFitsSystemWindows(window, false)

        setContent {
            // Row 1: Virtual Monitor (fixed 16:9 / 1920x1080 logical surface)
            // Row 2: TAW Input Deck (Keyboard + Touchpad)
            // Row 3: TAW Taskbar (ALWAYS sits above system navigation bar!)
            // Bottom Inset: Real Android Navigation / Gesture area via navigationBarsPadding()
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .statusBarsPadding()
                    .navigationBarsPadding()
                    .imePadding()
            ) {
                // VirtualMonitorViewport(logicalWidth = 1920, logicalHeight = 1080)
                // TawInputDeck()
                // TawTaskbarRow()
            }
        }
    }
}`,
  },
  {
    id: 'webview',
    title: 'TawDesktopWebView.kt (Real 1280px+ Desktop Viewport)',
    phase: 'Priority 1: Desktop Browser Viewport',
    code: `package com.taw.desktaw.browser

import android.webkit.WebSettings
import android.webkit.WebView

fun configureDesktopWebView(webView: WebView, desktopWidthPx: Int = 1280) {
    webView.settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        useWideViewPort = true
        loadWithOverviewMode = true
        builtInZoomControls = true
        displayZoomControls = false
        layoutAlgorithm = WebSettings.LayoutAlgorithm.TEXT_AUTOSIZING
        userAgentString =
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    }
    webView.setInitialScale(((webView.width.toFloat() / desktopWidthPx) * 100).toInt().coerceAtLeast(25))
}`,
  },
];
