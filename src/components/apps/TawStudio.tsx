import React, { useState, useMemo } from 'react';
import {
  Play,
  Save,
  Plus,
  Trash2,
  Monitor,
  Tablet,
  Smartphone,
  Columns,
  FileText,
} from 'lucide-react';
import { StudioProject, UiLanguage } from '../../types/desktaw';
import { DEFAULT_STUDIO_PROJECTS } from '../../data/defaults';
import { getT } from '../../i18n/translations';
import { usePersistentState } from '../../hooks/usePersistentState';

type AspectPreset = 'free' | '16:9' | '16:10' | '4:3' | '21:9';
type DevicePreset = 'desktop' | 'tablet' | 'mobile' | 'multi';

export const TawStudio: React.FC<{ uiLanguage: UiLanguage }> = ({ uiLanguage }) => {
  const t = getT(uiLanguage);
  const isFa = uiLanguage === 'fa';

  const [projects, setProjects] = usePersistentState<StudioProject[]>(
    'desktaw.studio.projects',
    DEFAULT_STUDIO_PROJECTS
  );
  const [activeId, setActiveId] = useState<string>(projects[0]?.id || DEFAULT_STUDIO_PROJECTS[0].id);
  const activeProject = projects.find((p) => p.id === activeId) || projects[0];

  const [codeTab, setCodeTab] = useState<'html' | 'css' | 'js' | 'notes'>('html');
  const [aspect, setAspect] = useState<AspectPreset>('16:9');
  const [deviceMode, setDeviceMode] = useState<DevicePreset>('desktop');
  const [runVersion, setRunVersion] = useState(1);
  const [savedNotice, setSavedNotice] = useState(false);

  const updateProjectField = (field: keyof StudioProject, value: string) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, [field]: value, updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleCreateProject = () => {
    const newProj: StudioProject = {
      id: `proj-${Date.now()}`,
      name: isFa ? `پروژه ${projects.length + 1}` : `Project ${projects.length + 1}`,
      html: `<div class="card">\n  <h1>TAW Studio Page</h1>\n  <p>Edit HTML, CSS, and JS in real time.</p>\n</div>`,
      css: `body { margin: 0; padding: 24px; font-family: system-ui; background: #0a173d; color: #f8fafc; }\n.card { padding: 20px; border-radius: 14px; border: 1px solid rgba(212,177,117,0.35); background: rgba(16,35,84,0.8); }`,
      js: `console.log('TAW Studio ready');`,
      notes: '',
      updatedAt: new Date().toISOString(),
    };
    setProjects((prev) => [newProj, ...prev]);
    setActiveId(newProj.id);
  };

  const handleDeleteProject = (id: string) => {
    if (projects.length <= 1) return;
    const remaining = projects.filter((p) => p.id !== id);
    setProjects(remaining);
    if (activeId === id) {
      setActiveId(remaining[0].id);
    }
  };

  const srcDoc = useMemo(() => {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>${activeProject.css}</style>
  </head>
  <body>
    ${activeProject.html}
    <script>
      try {
        ${activeProject.js}
      } catch (err) {
        document.body.insertAdjacentHTML('beforeend', '<pre style="color:#fda4af;padding:12px;">' + String(err) + '</pre>');
      }
    </script>
  </body>
</html>`;
  }, [activeProject.html, activeProject.css, activeProject.js, runVersion]);

  const aspectClass: Record<AspectPreset, string> = {
    free: 'w-full h-full',
    '16:9': 'w-full max-w-[720px] aspect-[16/9]',
    '16:10': 'w-full max-w-[700px] aspect-[16/10]',
    '4:3': 'w-full max-w-[620px] aspect-[4/3]',
    '21:9': 'w-full max-w-[780px] aspect-[21/9]',
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#07112b] text-slate-100">
      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#0c1b44] border-b border-[#d4b175]/22">
        <div className="flex items-center gap-2 min-w-0">
          <select
            value={activeProject.id}
            onChange={(e) => setActiveId(e.target.value)}
            aria-label={isFa ? 'انتخاب پروژه استودیو' : 'Select Studio Project'}
            className="px-2.5 py-1.5 rounded-lg bg-[#07112b] border border-[#d4b175]/30 text-xs font-medium text-[#f3dfb8] max-w-[180px]"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={activeProject.name}
            onChange={(e) => updateProjectField('name', e.target.value)}
            aria-label={isFa ? 'نام پروژه' : 'Project name'}
            className="hidden sm:block w-36 px-2 py-1 rounded-lg bg-[#07112b]/70 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-[#d4b175]/50"
          />

          <button
            type="button"
            onClick={handleCreateProject}
            title={t.newProject}
            aria-label={t.newProject}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200"
          >
            <Plus size={14} />
          </button>
          {projects.length > 1 && (
            <button
              type="button"
              onClick={() => handleDeleteProject(activeProject.id)}
              title={t.deleteProject}
              aria-label={t.deleteProject}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/25 text-slate-300 hover:text-rose-200"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        {/* Responsive Preview & Aspect Controls (Dedicated inside TAW Studio) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center p-0.5 rounded-lg bg-[#07112b] border border-white/10">
            {(
              [
                { id: 'desktop', icon: Monitor, label: t.desktopView },
                { id: 'tablet', icon: Tablet, label: t.tabletView },
                { id: 'mobile', icon: Smartphone, label: t.mobileView },
                { id: 'multi', icon: Columns, label: t.multiView },
              ] as const
            ).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setDeviceMode(id)}
                title={label}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] transition-colors ${
                  deviceMode === id
                    ? 'bg-[#d4b175] text-[#07112b] font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon size={12} />
                <span className="hidden md:inline">{label}</span>
              </button>
            ))}
          </div>

          {deviceMode === 'desktop' && (
            <div dir="ltr" className="flex items-center p-0.5 rounded-lg bg-[#07112b] border border-white/10">
              {(['16:9', '16:10', '4:3', '21:9', 'free'] as AspectPreset[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspect(ratio)}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono-tabular transition-colors ${
                    aspect === ratio
                      ? 'bg-[#d4b175]/25 text-[#f3dfb8]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ratio === 'free' ? (isFa ? 'آزاد' : 'Free') : ratio}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setRunVersion((v) => v + 1)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#d4b175] text-[#07112b] text-xs font-semibold hover:bg-[#e5c78f]"
          >
            <Play size={12} />
            <span>{t.run}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              updateProjectField('updatedAt', new Date().toISOString());
              setSavedNotice(true);
              window.setTimeout(() => setSavedNotice(false), 1400);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#d4b175]/35 text-[#f3dfb8] text-xs hover:bg-[#d4b175]/15"
          >
            <Save size={12} />
            <span>{savedNotice ? t.saved : t.save}</span>
          </button>
        </div>
      </div>

      {/* Split Workspace: Code/Notes Editor + Live Responsive Preview */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
        {/* Editor Pane */}
        <div className="flex flex-col border-b lg:border-b-0 lg:border-e border-[#d4b175]/20 min-h-[180px] overflow-hidden">
          <div className="flex items-center gap-1 px-3 py-1.5 bg-[#091538] border-b border-white/10">
            {(['html', 'css', 'js', 'notes'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setCodeTab(tab)}
                className={`flex items-center gap-1 px-3 py-1 rounded-md text-xs font-medium uppercase tracking-wider transition-colors ${
                  codeTab === tab
                    ? 'bg-[#d4b175]/22 text-[#f3dfb8] border border-[#d4b175]/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab === 'notes' && <FileText size={11} />}
                <span>{tab === 'notes' ? t.notesTab : tab}</span>
              </button>
            ))}
          </div>

          <textarea
            dir={codeTab === 'notes' ? 'auto' : 'ltr'}
            value={activeProject[codeTab]}
            onChange={(e) => updateProjectField(codeTab, e.target.value)}
            spellCheck={false}
            placeholder={
              codeTab === 'notes'
                ? isFa
                  ? 'یادداشت‌های معماری، نقاط شکست و وظایف این پروژه را بنویسید...'
                  : 'Write architecture notes, breakpoints, or tasks for this project...'
                : `Write ${codeTab.toUpperCase()} code here...`
            }
            className={`flex-1 w-full p-3 bg-[#060e24] text-slate-100 focus:outline-none resize-none taw-scroll leading-relaxed ${
              codeTab === 'notes' ? 'text-xs' : 'font-mono text-xs'
            }`}
          />
        </div>

        {/* Live Responsive Preview Pane */}
        <div className="flex-1 flex flex-col bg-[#050b1d] overflow-auto p-3 taw-scroll">
          {deviceMode === 'multi' ? (
            <div className="flex flex-wrap items-start justify-center gap-4 min-h-full">
              {/* Mobile Frame */}
              <div className="flex flex-col items-center">
                <span dir="ltr" className="text-[11px] font-mono-tabular text-[#d4b175] mb-1.5">
                  {t.mobileView} · 375 × 667
                </span>
                <div className="w-[240px] h-[420px] rounded-2xl border-2 border-[#d4b175]/45 overflow-hidden bg-white shadow-xl">
                  <iframe
                    key={`m-${runVersion}`}
                    srcDoc={srcDoc}
                    title="Mobile Preview"
                    className="w-full h-full border-0"
                    sandbox="allow-scripts"
                  />
                </div>
              </div>

              {/* Tablet Frame */}
              <div className="flex flex-col items-center">
                <span dir="ltr" className="text-[11px] font-mono-tabular text-[#d4b175] mb-1.5">
                  {t.tabletView} · 768 × 1024
                </span>
                <div className="w-[340px] h-[420px] rounded-2xl border-2 border-[#d4b175]/45 overflow-hidden bg-white shadow-xl">
                  <iframe
                    key={`t-${runVersion}`}
                    srcDoc={srcDoc}
                    title="Tablet Preview"
                    className="w-full h-full border-0"
                    sandbox="allow-scripts"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center min-h-[220px]">
              <div
                className={`rounded-2xl border border-[#d4b175]/40 overflow-hidden bg-white shadow-2xl ${
                  deviceMode === 'mobile'
                    ? 'w-[360px] max-w-full h-[520px]'
                    : deviceMode === 'tablet'
                      ? 'w-[540px] max-w-full h-[460px]'
                      : aspectClass[aspect]
                }`}
              >
                <iframe
                  key={`d-${runVersion}-${deviceMode}-${aspect}`}
                  srcDoc={srcDoc}
                  title="TAW Studio Live Output"
                  className="w-full h-full border-0"
                  sandbox="allow-scripts"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
