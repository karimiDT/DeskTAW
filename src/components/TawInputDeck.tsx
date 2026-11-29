import React, { useState, useRef, useEffect, memo } from 'react';
import {
  Mic,
  MicOff,
  Delete,
  CornerDownLeft,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Globe,
  Move,
  Minimize2,
  Maximize2,
  X,
  PanelLeft,
  PanelRight,
} from 'lucide-react';
import {
  KeyboardConfig,
  KeyboardPage,
  LandscapeDeckSide,
  TouchpadConfig,
  UiLanguage,
} from '../types/desktaw';
import { getT } from '../i18n/translations';
import { TawEngravedTouchpadMark } from './TawMarks';

interface TawInputDeckProps {
  isPortrait: boolean;
  viewportHeight: number;
  landscapeDeckSide: LandscapeDeckSide;
  uiLanguage: UiLanguage;
  keyboard: KeyboardConfig;
  touchpad: TouchpadConfig;
  onUpdateKeyboard: (patch: Partial<KeyboardConfig>) => void;
  onToggleDeckSide: () => void;
  onPointerMoveDelta: (dx: number, dy: number) => void;
  onPointerClick: (button: 'left' | 'right' | 'double') => void;
  onPointerDragToggle: (active: boolean) => void;
  onPointerScroll: (dy: number) => void;
}

const EN_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const FA_ROWS = [
  ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'چ'],
  ['ش', 'س', 'ی', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ک', 'گ'],
  ['ظ', 'ط', 'ز', 'ر', 'ذ', 'د', 'پ', 'و', 'ژ'],
];

const SYMBOL_ROWS = [
  ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'],
  ['-', '_', '=', '+', '[', ']', '{', '}', '\\', '|'],
  [';', ':', "'", '"', '<', '>', '/', '?', '~', '`'],
  ['±', '×', '÷', '≈', '≠', '≤', '≥', '=>', '::', '€'],
];

const PC_FUNC_KEYS = [
  'Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
];

const PC_MOD_KEYS = [
  'Tab', 'Ctrl', 'Alt', 'Win', 'Ins', 'Del', 'Home', 'End', 'PgUp', 'PgDn', 'PrtSc',
];

function insertIntoActiveInput(text: string) {
  const el = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
  if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return false;

  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  const nextVal = el.value.slice(0, start) + text + el.value.slice(end);

  const proto =
    el.tagName === 'TEXTAREA'
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
  const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (nativeSetter) {
    nativeSetter.call(el, nextVal);
  } else {
    el.value = nextVal;
  }

  el.dispatchEvent(new Event('input', { bubbles: true }));
  const caret = start + text.length;
  el.setSelectionRange(caret, caret);
  return true;
}

function backspaceActiveInput() {
  const el = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
  if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;

  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? el.value.length;
  if (start === 0 && end === 0) return;

  const delStart = start === end ? start - 1 : start;
  const nextVal = el.value.slice(0, delStart) + el.value.slice(end);

  const proto =
    el.tagName === 'TEXTAREA'
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
  const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (nativeSetter) {
    nativeSetter.call(el, nextVal);
  } else {
    el.value = nextVal;
  }
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.setSelectionRange(delStart, delStart);
}

function moveCaret(direction: 'left' | 'right' | 'up' | 'down' | 'home' | 'end') {
  const el = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
  if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
  const pos = el.selectionStart ?? 0;
  let next = pos;
  if (direction === 'left') next = Math.max(0, pos - 1);
  if (direction === 'right') next = Math.min(el.value.length, pos + 1);
  if (direction === 'home') next = 0;
  if (direction === 'end') next = el.value.length;
  if (direction === 'up') next = Math.max(0, pos - 24);
  if (direction === 'down') next = Math.min(el.value.length, pos + 24);
  el.setSelectionRange(next, next);
}

export const TawInputDeck: React.FC<TawInputDeckProps> = memo(
  ({
    isPortrait,
    viewportHeight,
    landscapeDeckSide,
    uiLanguage,
    keyboard,
    touchpad,
    onUpdateKeyboard,
    onToggleDeckSide,
    onPointerMoveDelta,
    onPointerClick,
    onPointerDragToggle,
    onPointerScroll,
  }) => {
    const t = getT(uiLanguage);
    const [page, setPage] = useState<KeyboardPage>('text');
    const [shiftMode, setShiftMode] = useState<'off' | 'shift' | 'caps'>('off');
    const [numLock, setNumLock] = useState(true);
    const [ctrlActive, setCtrlActive] = useState(false);
    const [listening, setListening] = useState(false);
    const [voiceMessage, setVoiceMessage] = useState<string | null>(null);
    const [touchpadDragLock, setTouchpadDragLock] = useState(false);

    const deckRef = useRef<HTMLElement>(null);
    const floatRafRef = useRef<number | null>(null);
    const floatDragRef = useRef<{
      startX: number;
      startY: number;
      origX: number;
      origY: number;
      dx: number;
      dy: number;
    } | null>(null);

    const recognitionRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
    const tpLastRef = useRef<{
      x: number;
      y: number;
      downX: number;
      downY: number;
      downTime: number;
    } | null>(null);
    const tpDeltaAccumRef = useRef({ dx: 0, dy: 0 });
    const tpRafRef = useRef<number | null>(null);

    useEffect(() => {
      return () => {
        try {
          recognitionRef.current?.abort();
        } catch {
          // ignore
        }
        if (floatRafRef.current !== null) window.cancelAnimationFrame(floatRafRef.current);
        if (tpRafRef.current !== null) window.cancelAnimationFrame(tpRafRef.current);
      };
    }, []);

    if (keyboard.engine === 'system' || !keyboard.visible) {
      return null;
    }

    const startVoiceToText = () => {
      if (listening) {
        recognitionRef.current?.stop();
        setListening(false);
        return;
      }

      const winAny = window as unknown as {
        SpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          continuous: boolean;
          onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          onerror: ((ev: { error: string }) => void) | null;
          onend: (() => void) | null;
          start: () => void;
          stop: () => void;
          abort: () => void;
        };
        webkitSpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          continuous: boolean;
          onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          onerror: ((ev: { error: string }) => void) | null;
          onend: (() => void) | null;
          start: () => void;
          stop: () => void;
          abort: () => void;
        };
      };

      const SR = winAny.SpeechRecognition || winAny.webkitSpeechRecognition;
      if (!SR) {
        setVoiceMessage(
          uiLanguage === 'fa'
            ? 'تشخیص گفتار در این مرورگر پشتیبانی نمی‌شود؛ از Chrome یا کیبورد بومی تاو استفاده کنید.'
            : 'Speech recognition is unavailable in this browser. Use Chrome or native TAW IME.'
        );
        return;
      }

      try {
        const rec = new SR();
        rec.lang = keyboard.language === 'fa' ? 'fa-IR' : 'en-US';
        rec.interimResults = false;
        rec.continuous = false;

        rec.onresult = (ev) => {
          const lastIdx = ev.results.length - 1;
          const transcript = ev.results[lastIdx]?.[0]?.transcript;
          if (transcript) {
            const inserted = insertIntoActiveInput(`${transcript} `);
            setVoiceMessage(
              inserted
                ? `✓ ${transcript}`
                : uiLanguage === 'fa'
                  ? `متن شنیده‌شده: «${transcript}» — ابتدا یک کادر متنی را انتخاب کنید.`
                  : `Heard: "${transcript}" — focus a text field first.`
            );
          }
        };

        rec.onerror = (ev) => {
          setListening(false);
          setVoiceMessage(
            ev.error === 'not-allowed'
              ? uiLanguage === 'fa'
                ? 'دسترسی میکروفون رد شد. لطفاً مجوز میکروفون را فعال کنید.'
                : 'Microphone permission denied.'
              : `Voice error: ${ev.error}`
          );
        };

        rec.onend = () => {
          setListening(false);
        };

        recognitionRef.current = rec;
        rec.start();
        setListening(true);
        setVoiceMessage(
          keyboard.language === 'fa'
            ? 'در حال شنیدن فارسی... صحبت کنید'
            : 'Listening in English... Speak now'
        );
      } catch {
        setListening(false);
        setVoiceMessage(
          uiLanguage === 'fa' ? 'خطا در راه‌اندازی میکروفون.' : 'Unable to start speech input.'
        );
      }
    };

    const handleShortcutAction = async (action: string) => {
      const el = document.activeElement as HTMLInputElement | HTMLTextAreaElement | null;
      if (action === 'Select All' && el && 'select' in el) {
        el.select();
        return;
      }
      if (action === 'Copy') {
        const selected =
          el && el.selectionStart !== null && el.selectionEnd !== null
            ? el.value.slice(el.selectionStart, el.selectionEnd)
            : window.getSelection()?.toString() || '';
        if (selected) {
          await navigator.clipboard?.writeText(selected).catch(() => {});
        }
        return;
      }
      if (action === 'Cut' && el && el.selectionStart !== null && el.selectionEnd !== null) {
        const selected = el.value.slice(el.selectionStart, el.selectionEnd);
        if (selected) {
          await navigator.clipboard?.writeText(selected).catch(() => {});
          insertIntoActiveInput('');
        }
        return;
      }
      if (action === 'Paste') {
        try {
          const text = await navigator.clipboard.readText();
          if (text) insertIntoActiveInput(text);
        } catch {
          setVoiceMessage(
            uiLanguage === 'fa'
              ? 'خواندن حافظه کلیپ‌بورد نیاز به مجوز مرورگر دارد.'
              : 'Clipboard read requires browser paste permission.'
          );
        }
        return;
      }
      if (action === 'Undo') {
        document.execCommand?.('undo');
        return;
      }
      if (action === 'Redo') {
        document.execCommand?.('redo');
        return;
      }
      if (action === 'Save') {
        setVoiceMessage(t.autoSaved);
        window.setTimeout(() => setVoiceMessage(null), 1500);
        return;
      }
      if (action === 'Find') {
        window.dispatchEvent(new CustomEvent('desktaw:shortcut', { detail: 'find' }));
      }
    };

    const handleKeyPress = (char: string) => {
      const isUpper = shiftMode !== 'off' && keyboard.language === 'en';
      const output = isUpper ? char.toUpperCase() : char;
      insertIntoActiveInput(output);
      if (shiftMode === 'shift') setShiftMode('off');
    };

    const handleShiftTap = () => {
      setShiftMode((prev) =>
        prev === 'off' ? 'shift' : prev === 'shift' ? 'caps' : 'off'
      );
    };

    const isCompactLandscape = !isPortrait && viewportHeight < 520;
    const isCompactPortrait = isPortrait && viewportHeight < 740;

    const keyHeightClass = isPortrait
      ? isCompactPortrait
        ? 'h-[23px] text-[10px]'
        : keyboard.keySize === 'lg'
          ? 'h-7 text-xs'
          : 'h-[26px] text-[11px]'
      : isCompactLandscape
        ? 'h-[22px] text-[10px]'
        : keyboard.keySize === 'sm'
          ? 'h-7 text-[11px]'
          : keyboard.keySize === 'lg'
            ? 'h-9 text-sm'
            : 'h-8 text-xs';

    const keyGapClass =
      isCompactLandscape || isCompactPortrait
        ? 'gap-0.5'
        : keyboard.keySpacing === 'tight'
          ? 'gap-0.5'
          : keyboard.keySpacing === 'wide'
            ? 'gap-1.5'
            : 'gap-1';

    const keepFocus = (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
    };

    const containerStyle: React.CSSProperties = !keyboard.docked
      ? {
          position: 'fixed',
          left: Math.min(keyboard.floatingRect.x, Math.max(8, window.innerWidth - 320)),
          top: Math.min(keyboard.floatingRect.y, Math.max(8, window.innerHeight - 280)),
          width: Math.min(keyboard.floatingRect.width, window.innerWidth - 16),
          zIndex: 60,
        }
      : isPortrait
        ? {}
        : { width: 'clamp(278px, 33vw, 390px)' };

    const numpadItems = numLock
      ? ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '⌫']
      : ['Home', '↑', 'PgUp', '←', 'Num', '→', 'End', '↓', 'PgDn', 'Ins', 'Del', '⌫'];

    return (
      <aside
        ref={deckRef}
        dir="ltr"
        aria-label="TAW Input Deck"
        style={containerStyle}
        className={`taw-matte-deck flex flex-col justify-between ${
          isCompactLandscape || isCompactPortrait ? 'p-1.5' : 'p-2'
        } select-none shrink-0 will-change-transform ${
          !keyboard.docked
            ? 'rounded-2xl border border-[#d4b175]/50 shadow-[0_20px_48px_rgba(0,0,0,0.8)]'
            : isPortrait
              ? 'w-full border-t border-[#d4b175]/30 overflow-hidden'
              : `h-full overflow-hidden border-[#d4b175]/30 ${
                  landscapeDeckSide === 'left' ? 'border-r order-1' : 'border-l order-2'
                }`
        }`}
      >
        {/* Top Deck Bar: Pages, Language, Voice-to-Text, Float/Dock, Collapse */}
        <div
          onPointerDown={(e) => {
            if (keyboard.docked || (e.target as HTMLElement).closest('button')) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            floatDragRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              origX: keyboard.floatingRect.x,
              origY: keyboard.floatingRect.y,
              dx: 0,
              dy: 0,
            };
          }}
          onPointerMove={(e) => {
            if (!floatDragRef.current || !deckRef.current) return;
            const rawDx = e.clientX - floatDragRef.current.startX;
            const rawDy = e.clientY - floatDragRef.current.startY;
            const minDx = 8 - floatDragRef.current.origX;
            const maxDx =
              window.innerWidth - Math.min(keyboard.floatingRect.width, window.innerWidth - 16) - 8 - floatDragRef.current.origX;
            const minDy = 8 - floatDragRef.current.origY;
            const maxDy = window.innerHeight - 180 - floatDragRef.current.origY;
            floatDragRef.current.dx = Math.max(minDx, Math.min(maxDx, rawDx));
            floatDragRef.current.dy = Math.max(minDy, Math.min(maxDy, rawDy));

            if (floatRafRef.current === null) {
              floatRafRef.current = window.requestAnimationFrame(() => {
                floatRafRef.current = null;
                if (deckRef.current && floatDragRef.current) {
                  deckRef.current.style.transform = `translate3d(${floatDragRef.current.dx}px, ${floatDragRef.current.dy}px, 0)`;
                }
              });
            }
          }}
          onPointerUp={() => {
            if (!floatDragRef.current) return;
            const { origX, origY, dx, dy } = floatDragRef.current;
            floatDragRef.current = null;
            if (deckRef.current) deckRef.current.style.transform = '';
            if (dx !== 0 || dy !== 0) {
              onUpdateKeyboard({
                floatingRect: {
                  ...keyboard.floatingRect,
                  x: Math.round(origX + dx),
                  y: Math.round(origY + dy),
                },
              });
            }
          }}
          className={`flex items-center justify-between gap-1 pb-1.5 mb-1 border-b border-[#d4b175]/18 touch-none ${
            !keyboard.docked ? 'cursor-grab active:cursor-grabbing' : ''
          }`}
        >
          <div className="flex items-center gap-0.5 min-w-0 shrink">
            {!keyboard.docked && <Move size={13} className="text-[#d4b175] mr-0.5 shrink-0" />}
            {(
              [
                { id: 'text', label: t.deckText },
                { id: 'symbols', label: t.deckSymbols },
                ...(keyboard.mode === 'pro'
                  ? [{ id: 'pc', label: isCompactLandscape ? 'PC' : t.deckPcKeys }]
                  : []),
              ] as Array<{ id: KeyboardPage; label: string }>
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onMouseDown={keepFocus}
                onClick={() => setPage(p.id)}
                className={`${
                  isCompactLandscape ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[11px]'
                } rounded-md font-medium whitespace-nowrap shrink-0 transition-colors ${
                  page === p.id
                    ? 'bg-[#d4b175] text-[#07112b]'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={() =>
                onUpdateKeyboard({ language: keyboard.language === 'en' ? 'fa' : 'en' })
              }
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/10 text-[10px] font-semibold text-[#f3dfb8] hover:bg-white/15 whitespace-nowrap"
            >
              <Globe size={11} />
              <span>{keyboard.language === 'en' ? 'EN' : 'فا'}</span>
            </button>

            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={startVoiceToText}
              aria-label={t.voice}
              className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold whitespace-nowrap transition-colors ${
                listening
                  ? 'bg-rose-500 text-white'
                  : 'bg-[#d4b175]/22 text-[#f3dfb8] border border-[#d4b175]/45 hover:bg-[#d4b175]/35'
              }`}
            >
              {listening ? <MicOff size={11} /> : <Mic size={11} />}
              <span className="hidden md:inline">{listening ? t.stopVoice : t.voice}</span>
            </button>

            {!isPortrait && keyboard.docked && (
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={onToggleDeckSide}
                title={landscapeDeckSide === 'right' ? t.moveDeckLeft : t.moveDeckRight}
                aria-label={landscapeDeckSide === 'right' ? t.moveDeckLeft : t.moveDeckRight}
                className="p-1 rounded-md bg-[#12265c] border border-[#d4b175]/35 text-[#f3dfb8] hover:bg-[#1a347d] transition-colors shrink-0"
              >
                {landscapeDeckSide === 'right' ? (
                  <PanelLeft size={12} />
                ) : (
                  <PanelRight size={12} />
                )}
              </button>
            )}

            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={() => onUpdateKeyboard({ docked: !keyboard.docked })}
              aria-label="Toggle Floating Keyboard"
              className="p-1 rounded-md text-slate-300 hover:bg-white/10 shrink-0"
            >
              {keyboard.docked ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
            </button>

            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={() => onUpdateKeyboard({ visible: false })}
              aria-label={t.collapseDeck}
              className="p-1 rounded-md text-slate-300 hover:bg-white/10 shrink-0"
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* Voice / Action Feedback Banner */}
        {voiceMessage && (
          <div className="flex items-center justify-between gap-2 px-2 py-1 mb-1 rounded-lg bg-[#12265c] border border-[#d4b175]/35 text-[10px] text-[#f3dfb8]">
            <span className="truncate">{voiceMessage}</span>
            <button
              type="button"
              onMouseDown={keepFocus}
              onClick={() => setVoiceMessage(null)}
              className="text-slate-300 hover:text-white"
            >
              <X size={11} />
            </button>
          </div>
        )}

        {/* Pro Action Shortcuts Row (auto-omitted on ultra-tight vertical height to preserve all keys + touchpad without scroll) */}
        {keyboard.mode === 'pro' &&
          keyboard.showShortcutsRow &&
          !(isPortrait && viewportHeight < 660) && (
            <div className="flex items-center gap-1 overflow-x-auto taw-scroll pb-0.5 mb-0.5">
              {['Copy', 'Paste', 'Cut', 'Select All', 'Undo', 'Redo', 'Find', 'Save'].map(
                (act) => (
                  <button
                    key={act}
                    type="button"
                    onMouseDown={keepFocus}
                    onClick={() => handleShortcutAction(act)}
                    className="px-2 py-0.5 rounded bg-[#0c1a42] border border-[#d4b175]/24 text-[10px] text-slate-200 hover:text-[#f3dfb8] hover:border-[#d4b175]/55 whitespace-nowrap shrink-0"
                  >
                    {act}
                  </button>
                )
              )}
            </div>
          )}

        {/* Keyboard Main Keys Section */}
        <div className={`flex flex-col ${keyGapClass}`}>
          {page === 'text' && (
            <>
              {keyboard.showNumberRow && (
                <div className={`grid grid-cols-10 ${keyGapClass}`}>
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onMouseDown={keepFocus}
                      onClick={() => handleKeyPress(num)}
                      className={`taw-keycap rounded-lg text-slate-200 font-mono-tabular ${keyHeightClass}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              )}

              {(keyboard.language === 'en' ? EN_ROWS : FA_ROWS).map((row, rIdx) => (
                <div key={rIdx} className={`flex items-center justify-center ${keyGapClass}`}>
                  {rIdx === 2 && (
                    <button
                      type="button"
                      onMouseDown={keepFocus}
                      onClick={handleShiftTap}
                      aria-label="Shift / Caps Lock"
                      title="Shift (Tap twice for Caps Lock)"
                      className={`taw-keycap rounded-lg px-2.5 flex items-center justify-center gap-1 ${keyHeightClass} ${
                        shiftMode === 'caps'
                          ? 'is-locked'
                          : shiftMode === 'shift'
                            ? 'border-[#f3dfb8] text-[#f3dfb8]'
                            : 'text-slate-300'
                      }`}
                    >
                      <ArrowUp size={13} />
                      {shiftMode === 'caps' && (
                        <span className="text-[9px] font-bold">CAPS</span>
                      )}
                    </button>
                  )}

                  {row.map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onMouseDown={keepFocus}
                      onClick={() => handleKeyPress(ch)}
                      className={`taw-keycap flex-1 min-w-0 rounded-lg text-slate-100 font-medium ${keyHeightClass}`}
                    >
                      {shiftMode !== 'off' && keyboard.language === 'en'
                        ? ch.toUpperCase()
                        : ch}
                    </button>
                  ))}

                  {rIdx === 2 && (
                    <button
                      type="button"
                      onMouseDown={keepFocus}
                      onClick={backspaceActiveInput}
                      aria-label="Backspace"
                      className={`taw-keycap rounded-lg px-2.5 flex items-center justify-center text-slate-200 ${keyHeightClass}`}
                    >
                      <Delete size={13} />
                    </button>
                  )}
                </div>
              ))}

              <div className={`flex items-center ${keyGapClass}`}>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => setPage('symbols')}
                  className={`taw-keycap rounded-lg px-2.5 text-[11px] font-semibold text-[#f3dfb8] ${keyHeightClass}`}
                >
                  ?123
                </button>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => handleKeyPress(keyboard.language === 'fa' ? '،' : ',')}
                  className={`taw-keycap rounded-lg w-9 text-slate-200 ${keyHeightClass}`}
                >
                  {keyboard.language === 'fa' ? '،' : ','}
                </button>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => insertIntoActiveInput(' ')}
                  className={`taw-keycap rounded-lg flex-1 text-[11px] text-slate-300 ${keyHeightClass}`}
                >
                  {t.spaceLabel}
                </button>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => handleKeyPress('.')}
                  className={`taw-keycap rounded-lg w-9 text-slate-200 ${keyHeightClass}`}
                >
                  .
                </button>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => insertIntoActiveInput('\n')}
                  aria-label="Enter"
                  className={`taw-keycap rounded-lg px-3 flex items-center justify-center text-[#f3dfb8] ${keyHeightClass}`}
                >
                  <CornerDownLeft size={13} />
                </button>
              </div>
            </>
          )}

          {page === 'symbols' && (
            <>
              {SYMBOL_ROWS.map((row, idx) => (
                <div key={idx} className={`grid grid-cols-10 ${keyGapClass}`}>
                  {row.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onMouseDown={keepFocus}
                      onClick={() => insertIntoActiveInput(sym)}
                      className={`taw-keycap rounded-lg text-slate-100 font-mono ${keyHeightClass}`}
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              ))}
              <div className={`flex items-center ${keyGapClass}`}>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => setPage('text')}
                  className={`taw-keycap rounded-lg px-3 text-xs text-[#f3dfb8] ${keyHeightClass}`}
                >
                  ABC
                </button>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => insertIntoActiveInput(' ')}
                  className={`taw-keycap rounded-lg flex-1 text-xs text-slate-300 ${keyHeightClass}`}
                >
                  {t.spaceLabel}
                </button>
                <button
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={backspaceActiveInput}
                  className={`taw-keycap rounded-lg px-3 flex items-center justify-center ${keyHeightClass}`}
                >
                  <Delete size={13} />
                </button>
              </div>
            </>
          )}

          {page === 'pc' && (
            <div className={`flex flex-col ${keyGapClass}`}>
              <div className={`grid grid-cols-7 ${keyGapClass}`}>
                {PC_FUNC_KEYS.map((fk) => (
                  <button
                    key={fk}
                    type="button"
                    onMouseDown={keepFocus}
                    onClick={() => {
                      if (fk === 'Esc') setPage('text');
                    }}
                    className={`taw-keycap rounded-lg text-[10px] font-mono text-[#f3dfb8] ${keyHeightClass}`}
                  >
                    {fk}
                  </button>
                ))}
              </div>
              <div className={`grid grid-cols-6 ${keyGapClass}`}>
                {PC_MOD_KEYS.map((mk) => (
                  <button
                    key={mk}
                    type="button"
                    onMouseDown={keepFocus}
                    onClick={() => {
                      if (mk === 'Tab') insertIntoActiveInput('\t');
                      if (mk === 'Del') backspaceActiveInput();
                      if (mk === 'Home') moveCaret('home');
                      if (mk === 'End') moveCaret('end');
                      if (mk === 'Ctrl') setCtrlActive((c) => !c);
                    }}
                    className={`taw-keycap rounded-lg text-[10px] font-medium ${
                      mk === 'Ctrl' && ctrlActive ? 'is-locked' : 'text-slate-200'
                    } ${keyHeightClass}`}
                  >
                    {mk}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Deck Modules: Numeric Keypad + Arrows & Large TAW Touchpad + Left/Right Click */}
        <div
          className={`${
            isCompactLandscape || isCompactPortrait ? 'mt-1 pt-1' : 'mt-1.5 pt-1.5'
          } border-t border-[#d4b175]/20 grid grid-cols-12 gap-1.5 items-stretch`}
        >
          {/* Numeric Keypad (with Num Lock state) + 4 Arrow Keys */}
          <div className="col-span-5 flex flex-col justify-between gap-0.5">
            <div className="flex items-center justify-between px-0.5">
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={() => setNumLock((v) => !v)}
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold border transition-colors ${
                  numLock
                    ? 'bg-[#d4b175]/22 border-[#d4b175]/55 text-[#f3dfb8]'
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                NUM {numLock ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-0.5">
              {numpadItems.map((n) => (
                <button
                  key={n}
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => {
                    if (n === '⌫') backspaceActiveInput();
                    else if (n === '←') moveCaret('left');
                    else if (n === '→') moveCaret('right');
                    else if (n === '↑') moveCaret('up');
                    else if (n === '↓') moveCaret('down');
                    else if (n === 'Home') moveCaret('home');
                    else if (n === 'End') moveCaret('end');
                    else if (n === 'Num') setNumLock((v) => !v);
                    else if (numLock) insertIntoActiveInput(n);
                  }}
                  className={`taw-keycap ${
                    isCompactLandscape || isCompactPortrait ? 'h-[19px]' : 'h-[22px]'
                  } rounded text-[10px] font-mono-tabular text-slate-100 flex items-center justify-center`}
                >
                  {n}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 gap-0.5">
              {(
                [
                  { dir: 'left', Icon: ArrowLeft, label: 'Left' },
                  { dir: 'down', Icon: ArrowDown, label: 'Down' },
                  { dir: 'up', Icon: ArrowUp, label: 'Up' },
                  { dir: 'right', Icon: ArrowRight, label: 'Right' },
                ] as const
              ).map(({ dir, Icon, label }) => (
                <button
                  key={dir}
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => moveCaret(dir)}
                  aria-label={label}
                  className={`taw-keycap ${
                    isCompactLandscape || isCompactPortrait ? 'h-[22px]' : 'h-6'
                  } rounded-md text-[#f3dfb8] flex items-center justify-center`}
                >
                  <Icon size={12} />
                </button>
              ))}
            </div>
          </div>

          {/* TAW Touchpad with 75% TAW Logo Watermark + Left & Right Click Buttons */}
          <div className="col-span-7 flex flex-col gap-1">
            <div
              onPointerDown={(e) => {
                if (!touchpad.enabled) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                tpLastRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  downX: e.clientX,
                  downY: e.clientY,
                  downTime: Date.now(),
                };
              }}
              onPointerMove={(e) => {
                if (!tpLastRef.current || !touchpad.enabled) return;
                const dx = (e.clientX - tpLastRef.current.x) * touchpad.sensitivity;
                const dy = (e.clientY - tpLastRef.current.y) * touchpad.sensitivity;
                tpLastRef.current.x = e.clientX;
                tpLastRef.current.y = e.clientY;
                tpDeltaAccumRef.current.dx += dx;
                tpDeltaAccumRef.current.dy += dy;

                if (tpRafRef.current === null) {
                  tpRafRef.current = window.requestAnimationFrame(() => {
                    tpRafRef.current = null;
                    const { dx: adx, dy: ady } = tpDeltaAccumRef.current;
                    tpDeltaAccumRef.current = { dx: 0, dy: 0 };
                    if (adx !== 0 || ady !== 0) {
                      onPointerMoveDelta(adx, ady);
                    }
                  });
                }
              }}
              onPointerUp={(e) => {
                if (!tpLastRef.current) return;
                const dist = Math.hypot(
                  e.clientX - tpLastRef.current.downX,
                  e.clientY - tpLastRef.current.downY
                );
                const dt = Date.now() - tpLastRef.current.downTime;
                tpLastRef.current = null;
                if (touchpad.tapToClick && dist < 5 && dt < 240) {
                  onPointerClick('left');
                }
              }}
              onWheel={(e) => {
                onPointerScroll(e.deltaY);
              }}
              onDoubleClick={() => onPointerClick('double')}
              className={`relative flex-1 ${
                isCompactLandscape || isCompactPortrait ? 'min-h-[60px]' : 'min-h-[76px]'
              } rounded-xl bg-gradient-to-br from-[#0b132b] via-[#070d20] to-[#0d1734] border border-[#d4b175]/38 shadow-[inset_0_2px_10px_rgba(0,0,0,0.82)] flex items-center justify-center cursor-crosshair touch-none overflow-hidden`}
            >
              <TawEngravedTouchpadMark />
            </div>

            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={() => {
                  if (touchpadDragLock) {
                    setTouchpadDragLock(false);
                    onPointerDragToggle(false);
                  } else {
                    onPointerClick('left');
                  }
                }}
                onDoubleClick={() => {
                  const next = !touchpadDragLock;
                  setTouchpadDragLock(next);
                  onPointerDragToggle(next);
                }}
                className={`taw-keycap ${
                  isCompactLandscape || isCompactPortrait ? 'h-6' : 'h-7'
                } rounded-md text-[10px] font-medium ${
                  touchpadDragLock ? 'is-locked' : 'text-slate-300'
                }`}
              >
                {touchpadDragLock ? t.dragLock : t.leftClick}
              </button>
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={() => onPointerClick('right')}
                className={`taw-keycap ${
                  isCompactLandscape || isCompactPortrait ? 'h-6' : 'h-7'
                } rounded-md text-[10px] font-medium text-slate-300`}
              >
                {t.rightClick}
              </button>
            </div>
          </div>
        </div>
      </aside>
    );
  }
);
TawInputDeck.displayName = 'TawInputDeck';
