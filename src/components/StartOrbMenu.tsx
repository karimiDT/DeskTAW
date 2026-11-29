import React, { useState, useEffect } from 'react';
import { Plus, X, ArrowLeft, ArrowRight, Settings, LayoutGrid, Check } from 'lucide-react';
import { AppId, DesktawApp, UiLanguage } from '../types/desktaw';
import { getT } from '../i18n/translations';
import { TawAppIcon } from './TawMarks';

interface AnchorRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface StartOrbMenuProps {
  open: boolean;
  anchorRect: AnchorRect | null;
  onClose: () => void;
  apps: DesktawApp[];
  favorites: AppId[];
  onUpdateFavorites: (next: AppId[]) => void;
  onLaunchApp: (appId: AppId, overrideMode?: 'floating' | 'desktop') => void;
  uiLanguage: UiLanguage;
}

export const StartOrbMenu: React.FC<StartOrbMenuProps> = ({
  open,
  anchorRect,
  onClose,
  apps,
  favorites,
  onUpdateFavorites,
  onLaunchApp,
  uiLanguage,
}) => {
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const t = getT(uiLanguage);

  useEffect(() => {
    if (open) {
      const id = window.requestAnimationFrame(() => setExpanded(true));
      return () => window.cancelAnimationFrame(id);
    } else {
      setExpanded(false);
      setEditing(false);
    }
  }, [open]);

  if (!open) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Anchor directly at the Start Orb's exact screen coordinates
  const orbCenterX = anchorRect
    ? anchorRect.left + anchorRect.width / 2
    : uiLanguage === 'fa'
      ? vw - 44
      : 44;
  const orbCenterY = anchorRect ? anchorRect.top + anchorRect.height / 2 : vh - 40;

  const favoriteApps = favorites
    .map((id) => apps.find((a) => a.id === id))
    .filter((a): a is DesktawApp => Boolean(a));

  const nonFavoriteApps = apps.filter((a) => !favorites.includes(a.id));

  // Determine open space around the anchored Start Orb so shortcuts emerge smoothly without edge clipping
  const spaceLeft = orbCenterX;
  const spaceRight = vw - orbCenterX;
  const goesLeft = spaceLeft >= spaceRight;

  // Sweep radial arc upward and inward into the open desktop quadrant
  const baseRadius = Math.min(138, Math.max(96, Math.min(vw, vh) * 0.25));
  const startAngleDeg = goesLeft ? -170 : -10;
  const endAngleDeg = goesLeft ? -82 : -98;
  // Wide fan across the open half-circle when enough shortcuts exist
  const arcStart = goesLeft ? -175 : -5;
  const arcEnd = goesLeft ? -72 : -108;
  const useArcStart = favoriteApps.length > 4 ? arcStart : startAngleDeg;
  const useArcEnd = favoriteApps.length > 4 ? arcEnd : endAngleDeg;

  const padX = 46;
  const padY = 44;

  const handleMove = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= favorites.length) return;
    const copy = [...favorites];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    onUpdateFavorites(copy);
  };

  const handleRemove = (id: AppId) => {
    onUpdateFavorites(favorites.filter((f) => f !== id));
  };

  const handleAdd = (id: AppId) => {
    if (favorites.includes(id)) return;
    onUpdateFavorites([...favorites, id]);
  };

  // Position the compact action bar adjacent to the Orb (away from screen edge, above taskbar)
  const barWidth = 276;
  const barLeft = Math.max(
    12,
    Math.min(vw - barWidth - 12, goesLeft ? orbCenterX - barWidth + 20 : orbCenterX - 20)
  );
  const barTop = Math.max(12, orbCenterY - baseRadius - 96);

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      {/* Subtle radial glow halo centered strictly on the anchored Start Orb (keeps desktop visible!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed rounded-full border border-[#d4b175]/25 transition-all duration-200"
        style={{
          left: orbCenterX - baseRadius,
          top: orbCenterY - baseRadius,
          width: baseRadius * 2,
          height: baseRadius * 2,
          opacity: expanded ? 1 : 0,
          transform: expanded ? 'scale(1)' : 'scale(0.35)',
          background:
            'radial-gradient(circle, rgba(212, 177, 117, 0.1) 0%, rgba(11, 24, 60, 0.25) 65%, transparent 100%)',
        }}
      />

      {/* Radial Shortcut Orbs emerging directly around the Start Orb */}
      {favoriteApps.map((app, idx) => {
        const total = favoriteApps.length;
        // Split into 2 concentric arcs if more than 6 items so icons never crowd or clip
        const isOuterTier = idx >= 6;
        const tierIndex = isOuterTier ? idx - 6 : idx;
        const tierCount = isOuterTier ? Math.max(1, total - 6) : Math.min(6, total);
        const radius = isOuterTier ? baseRadius + 64 : baseRadius;

        const frac = tierCount === 1 ? 0.5 : tierIndex / (tierCount - 1);
        const angleDeg = useArcStart + (useArcEnd - useArcStart) * frac;
        const angleRad = (angleDeg * Math.PI) / 180;

        const rawX = orbCenterX + Math.cos(angleRad) * radius;
        const rawY = orbCenterY + Math.sin(angleRad) * radius;

        const clampedX = Math.max(padX, Math.min(vw - padX, rawX));
        const clampedY = Math.max(padY, Math.min(vh - 76, rawY));

        const dx = expanded ? clampedX - orbCenterX : 0;
        const dy = expanded ? clampedY - orbCenterY : 0;

        const label = uiLanguage === 'fa' ? app.persianName : app.name;

        return (
          <div
            key={app.id}
            onClick={(e) => e.stopPropagation()}
            style={{
              left: orbCenterX,
              top: orbCenterY,
              transform: `translate3d(calc(-50% + ${dx}px), calc(-50% + ${dy}px), 0) scale(${
                expanded ? 1 : 0.25
              })`,
              opacity: expanded ? 1 : 0,
              transition: `transform 190ms cubic-bezier(0.16, 1, 0.3, 1) ${idx * 18}ms, opacity 160ms ease ${idx * 18}ms`,
            }}
            className="fixed z-50 flex flex-col items-center"
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!editing) {
                    onLaunchApp(app.id, app.supportsFloating ? 'floating' : 'desktop');
                    onClose();
                  }
                }}
                title={label}
                className="w-12 h-12 rounded-full flex items-center justify-center bg-[#0d1d4a]/95 border border-[#d4b175]/55 shadow-[0_8px_18px_rgba(0,0,0,0.6)] hover:border-[#f3dfb8] hover:scale-108 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3dfb8]"
              >
                <TawAppIcon appId={app.id} size="md" />
              </button>

              {editing && (
                <button
                  type="button"
                  onClick={() => handleRemove(app.id)}
                  aria-label={`Remove ${label}`}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-500"
                >
                  <X size={11} />
                </button>
              )}
            </div>

            <span className="mt-1 text-[10px] font-medium text-slate-100 whitespace-nowrap bg-[#060e24]/90 px-2 py-0.5 rounded-md border border-[#d4b175]/25 shadow">
              {label}
            </span>

            {editing && (
              <div className="flex items-center gap-1 mt-1">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  aria-label="Move earlier"
                  className="w-5 h-5 rounded bg-slate-800 text-slate-200 disabled:opacity-30 flex items-center justify-center hover:bg-slate-700"
                >
                  <ArrowLeft size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === total - 1}
                  aria-label="Move later"
                  className="w-5 h-5 rounded bg-slate-800 text-slate-200 disabled:opacity-30 flex items-center justify-center hover:bg-slate-700"
                >
                  <ArrowRight size={10} />
                </button>
              </div>
            )}
          </div>
        );
      })}

      {/* Compact Anchored Action Strip */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          left: barLeft,
          top: barTop,
          opacity: expanded ? 1 : 0,
          transform: expanded ? 'translateY(0)' : 'translateY(10px)',
          transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1), opacity 160ms ease',
        }}
        className="fixed z-50 flex flex-col gap-2 max-w-[calc(100vw-24px)]"
      >
        <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-2xl taw-glass-panel">
          <button
            type="button"
            onClick={() => {
              onLaunchApp('apps', 'floating');
              onClose();
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-100 hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <LayoutGrid size={13} className="text-[#d4b175]" />
            <span>{t.allApps}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onLaunchApp('settings', 'floating');
              onClose();
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-slate-100 hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <Settings size={13} className="text-[#d4b175]" />
            <span>{t.startSettings}</span>
          </button>

          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
              editing
                ? 'bg-[#d4b175] text-[#07112b]'
                : 'text-[#f3dfb8] border border-[#d4b175]/35 hover:bg-[#d4b175]/15'
            }`}
          >
            {editing ? <Check size={13} /> : <Plus size={13} />}
            <span>{editing ? t.doneEditing : t.customizeOrbs}</span>
          </button>
        </div>

        {editing && nonFavoriteApps.length > 0 && (
          <div className="w-72 px-3 py-2.5 rounded-2xl taw-glass-panel">
            <p className="text-[11px] font-medium text-[#f3dfb8] mb-2">{t.addOrbApp}</p>
            <div className="flex flex-wrap gap-1.5">
              {nonFavoriteApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => handleAdd(app.id)}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0d1c45] border border-[#d4b175]/25 hover:border-[#f3dfb8]/60 text-[11px] text-slate-200 transition-colors"
                >
                  <Plus size={11} className="text-[#d4b175]" />
                  <span>{uiLanguage === 'fa' ? app.persianName : app.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
