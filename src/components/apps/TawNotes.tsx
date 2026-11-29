import React, { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Download, Search } from 'lucide-react';
import { NoteDocument, UiLanguage } from '../../types/desktaw';
import { DEFAULT_NOTES } from '../../data/defaults';
import { getT } from '../../i18n/translations';
import { usePersistentState } from '../../hooks/usePersistentState';

export const TawNotes: React.FC<{ uiLanguage: UiLanguage }> = ({ uiLanguage }) => {
  const t = getT(uiLanguage);
  const isFa = uiLanguage === 'fa';

  const [notes, setNotes] = usePersistentState<NoteDocument[]>(
    'desktaw.notes.docs',
    DEFAULT_NOTES
  );
  const [activeId, setActiveId] = useState(notes[0]?.id || DEFAULT_NOTES[0].id);
  const [findQuery, setFindQuery] = useState('');
  const [showFind, setShowFind] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const findInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onShortcut = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (detail === 'find') {
        setShowFind(true);
        window.requestAnimationFrame(() => findInputRef.current?.focus());
      }
    };
    window.addEventListener('desktaw:shortcut', onShortcut);
    return () => window.removeEventListener('desktaw:shortcut', onShortcut);
  }, []);

  const activeNote = notes.find((n) => n.id === activeId) || notes[0];

  const updateActive = (patch: Partial<NoteDocument>) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id
          ? { ...n, ...patch, updatedAt: new Date().toISOString() }
          : n
      )
    );
  };

  const addNote = () => {
    const next: NoteDocument = {
      id: `note-${Date.now()}`,
      title: isFa ? `یادداشت ${notes.length + 1}` : `Untitled Note ${notes.length + 1}`,
      content: '',
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [next, ...prev]);
    setActiveId(next.id);
  };

  const deleteNote = (id: string) => {
    if (notes.length <= 1) return;
    const remaining = notes.filter((n) => n.id !== id);
    setNotes(remaining);
    if (activeId === id) setActiveId(remaining[0].id);
  };

  const exportNote = () => {
    const blob = new Blob([`${activeNote.title}\n\n${activeNote.content}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeNote.title.replace(/[^a-z0-9-_\u0600-\u06FF]/gi, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const wordCount = activeNote.content.trim()
    ? activeNote.content.trim().split(/\s+/).length
    : 0;

  const findMatches =
    findQuery.trim().length > 0
      ? activeNote.content.toLowerCase().split(findQuery.toLowerCase()).length - 1
      : 0;

  return (
    <div className="flex h-full w-full bg-[#091536] text-slate-100">
      {/* Notes List */}
      <aside className="w-44 sm:w-52 bg-[#071029] border-e border-[#d4b175]/18 flex flex-col shrink-0">
        <div className="flex items-center justify-between px-3 py-2 border-b border-white/10">
          <span className="text-xs font-semibold text-[#f3dfb8]">{t.notesTab}</span>
          <button
            type="button"
            onClick={addNote}
            aria-label={t.newNote}
            title={t.newNote}
            className="p-1.5 rounded-lg bg-[#d4b175]/20 text-[#f3dfb8] hover:bg-[#d4b175]/35"
          >
            <Plus size={13} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto taw-scroll p-1.5 space-y-1">
          {notes.map((n) => (
            <div
              key={n.id}
              onClick={() => setActiveId(n.id)}
              className={`group flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl cursor-pointer text-xs transition-colors ${
                n.id === activeNote.id
                  ? 'bg-[#152d6b] text-[#f3dfb8] border border-[#d4b175]/35'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <span className="truncate flex-1">{n.title || t.newNote}</span>
              {notes.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(n.id);
                  }}
                  aria-label={t.close}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-300"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      </aside>

      {/* Active Note Editor */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10 bg-[#0c1b44]">
          <input
            type="text"
            dir="auto"
            value={activeNote.title}
            onChange={(e) => updateActive({ title: e.target.value })}
            aria-label={isFa ? 'عنوان یادداشت' : 'Note title'}
            className="flex-1 bg-transparent text-sm font-semibold text-white focus:outline-none"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowFind((v) => !v)}
              title={t.findText}
              aria-label={t.findText}
              className={`p-1.5 rounded-lg ${
                showFind ? 'bg-[#d4b175]/25 text-[#f3dfb8]' : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              <Search size={13} />
            </button>
            <button
              type="button"
              onClick={exportNote}
              title={isFa ? 'بارگیری فایل متنی' : 'Download .txt'}
              aria-label={isFa ? 'بارگیری فایل متنی' : 'Download .txt'}
              className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
            >
              <Download size={13} />
            </button>
          </div>
        </div>

        {showFind && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-[#081331] border-b border-white/10 text-xs">
            <input
              ref={findInputRef}
              type="text"
              dir="auto"
              value={findQuery}
              onChange={(e) => setFindQuery(e.target.value)}
              placeholder={t.findText}
              className="flex-1 bg-[#050c1f] border border-[#d4b175]/25 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
            />
            <span className="text-[11px] text-[#f3dfb8] tabular-nums">
              {findMatches} {t.matches}
            </span>
          </div>
        )}

        <textarea
          ref={textareaRef}
          dir="auto"
          value={activeNote.content}
          onChange={(e) => updateActive({ content: e.target.value })}
          placeholder={
            isFa
              ? 'با صفحه‌کلید تاو (فارسی / انگلیسی) بنویسید یا دکمه گفتار را لمس کنید...'
              : 'Start typing with TAW Keyboard (English / فارسی) or tap the Microphone for Voice-to-Text...'
          }
          className="flex-1 w-full p-4 bg-transparent text-sm text-slate-100 leading-relaxed focus:outline-none resize-none taw-scroll"
        />

        <div className="flex items-center justify-between px-3 py-1.5 bg-[#071029] border-t border-white/10 text-[11px] text-slate-400 tabular-nums">
          <span>
            {wordCount} {t.words} · {activeNote.content.length} {t.chars}
          </span>
          <span>{t.autoSaved}</span>
        </div>
      </div>
    </div>
  );
};
