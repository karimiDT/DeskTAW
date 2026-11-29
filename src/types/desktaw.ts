export type AppId =
  | 'browser'
  | 'studio'
  | 'notes'
  | 'files'
  | 'settings'
  | 'apps'
  | 'calculator'
  | 'calendar'
  | 'media'
  | 'android_bridge';

export type AppLaunchMode = 'floating' | 'desktop' | 'standard';

export type UiLanguage = 'fa' | 'en';
export type MonitorAspect = '16:9' | '16:10' | '4:3' | '21:9';
export type AndroidNavMode = 'buttons' | 'gestures';
export type BrowserViewportWidth = 1280 | 1440 | 1920;

export interface DesktawApp {
  id: AppId;
  name: string;
  persianName: string;
  category: string;
  persianCategory: string;
  description: string;
  persianDescription: string;
  accent: string;
  launchMode: AppLaunchMode;
  supportsFloating: boolean;
  pinnedToDesktop: boolean;
  pinnedToTaskbar: boolean;
  desktopPos: { x: number; y: number };
  packageName: string;
}

export interface WindowInstance {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  minimized: boolean;
  maximized: boolean;
  mode: AppLaunchMode;
}

export type WidgetType = 'clock' | 'note' | 'system' | 'calendar';
export type WidgetSize = 'sm' | 'md' | 'lg';

export interface DesktopWidget {
  id: string;
  type: WidgetType;
  title: string;
  x: number;
  y: number;
  size: WidgetSize;
  noteText?: string;
}

export type OrientationPreference = 'auto' | 'landscape' | 'portrait';
export type LandscapeDeckSide = 'left' | 'right';
export type KeyboardEngine = 'taw' | 'system';
export type KeyboardMode = 'simple' | 'pro';
export type KeyboardPage = 'text' | 'symbols' | 'pc';
export type KeyboardLanguage = 'en' | 'fa';
export type SearchEngineId = 'google' | 'bing' | 'duckduckgo' | 'yahoo';

export interface KeyboardConfig {
  engine: KeyboardEngine;
  mode: KeyboardMode;
  visible: boolean;
  docked: boolean;
  language: KeyboardLanguage;
  showNumberRow: boolean;
  showShortcutsRow: boolean;
  keySize: 'sm' | 'md' | 'lg';
  keySpacing: 'tight' | 'normal' | 'wide';
  deckHeight: number;
  floatingRect: { x: number; y: number; width: number; height: number };
}

export interface TouchpadConfig {
  enabled: boolean;
  sensitivity: number;
  tapToClick: boolean;
  showVirtualPointer: boolean;
}

export interface DesktawSettingsState {
  uiLanguage: UiLanguage;
  orientation: OrientationPreference;
  monitorAspect: MonitorAspect;
  landscapeDeckSide: LandscapeDeckSide;
  wallpaperId: string;
  androidNavMode: AndroidNavMode;
  showDualRowInPortrait: boolean;
  defaultSearchEngine: SearchEngineId;
  browserDesktopViewportWidth: BrowserViewportWidth;
  notificationsEnabled: boolean;
  keyboard: KeyboardConfig;
  touchpad: TouchpadConfig;
}

export interface DesktawNotification {
  id: string;
  appId: AppId;
  title: string;
  persianTitle?: string;
  message: string;
  persianMessage?: string;
  timestamp: string;
  read: boolean;
}

export interface StudioProject {
  id: string;
  name: string;
  html: string;
  css: string;
  js: string;
  notes: string;
  updatedAt: string;
}

export interface BrowserTab {
  id: string;
  title: string;
  url: string;
  desktopSite: boolean;
}

export interface BrowserBookmark {
  id: string;
  title: string;
  url: string;
}

export interface BrowserHistoryItem {
  id: string;
  title: string;
  url: string;
  visitedAt: string;
}

export interface BrowserDownloadItem {
  id: string;
  filename: string;
  size: string;
  url: string;
  status: 'Completed' | 'Ready';
  downloadedAt: string;
}

export interface NoteDocument {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}
