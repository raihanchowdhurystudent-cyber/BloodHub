import React, { useState } from 'react';
import { ThemeMode, UIStyleMode } from '../types';
import {
  Palette,
  Check,
  ArrowLeftRight,
  X,
  Sparkles,
  Droplets,
  Layers,
  Square,
  MessageSquare,
  Terminal,
} from 'lucide-react';

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  currentUIStyle: UIStyleMode;
  onSelectUIStyle: (style: UIStyleMode) => void;
}

interface ThemeConfig {
  id: ThemeMode;
  name: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  bgPreview: string;
}

interface UIStyleConfig {
  id: UIStyleMode;
  name: string;
  tagline: string;
  icon: React.ElementType;
}

export const UI_STYLE_LIST: UIStyleConfig[] = [
  {
    id: 'glassmorphism',
    name: 'Glassmorphism',
    tagline: 'Frosted translucent blur glass & luminous edges',
    icon: Sparkles,
  },
  {
    id: 'liquid',
    name: 'Liquid Glass',
    tagline: 'Fluid glossy refraction, rounded pills & specular sheen',
    icon: Droplets,
  },
  {
    id: 'claymorphism',
    name: 'Neu Claymorphism',
    tagline: 'Soft sculpted 3D clay surfaces with inner depth',
    icon: Layers,
  },
  {
    id: 'brutalism',
    name: 'Neo Brutalism',
    tagline: 'Sharp corners, bold solid borders & hard offset shadows',
    icon: Square,
  },
  {
    id: 'comic',
    name: 'Comic UI',
    tagline: 'Halftone pop-art dots, ink borders & energetic tilts',
    icon: MessageSquare,
  },
  {
    id: 'terminal',
    name: 'Terminal UI',
    tagline: 'Monospace console, razor-sharp grid & CLI glow',
    icon: Terminal,
  },
];

export const THEME_LIST: ThemeConfig[] = [
  {
    id: 'dark-red',
    name: 'Dark Red (Crimson)',
    tagline: 'Deep crimson palette with vivid red accents',
    primaryColor: '#5c0a0a',
    accentColor: '#ef4444',
    bgPreview: 'from-[#7f1d1d] to-[#450a0a]',
  },
  {
    id: 'black',
    name: 'Obsidian Black',
    tagline: 'Matte slate blocks & electric cyan highlights',
    primaryColor: '#111827',
    accentColor: '#38bdf8',
    bgPreview: 'from-[#1e293b] to-[#020617]',
  },
  {
    id: 'classic-green',
    name: 'Classic Green',
    tagline: 'Emerald vitality & crisp medical contrast',
    primaryColor: '#064e3b',
    accentColor: '#34d399',
    bgPreview: 'from-[#047857] to-[#022c22]',
  },
  {
    id: 'light-aqua',
    name: 'Light Aqua',
    tagline: 'Bright icy surfaces & sharp navy borders',
    primaryColor: '#cffafe',
    accentColor: '#0891b2',
    bgPreview: 'from-[#a5f3fc] to-[#ecfeff]',
  },
  {
    id: 'brown',
    name: 'Earth Brown',
    tagline: 'Warm terracotta tone & golden amber accent',
    primaryColor: '#451a03',
    accentColor: '#f59e0b',
    bgPreview: 'from-[#78350f] to-[#2a1102]',
  },
  {
    id: 'light-yellow',
    name: 'Soft Yellow (Cream)',
    tagline: 'Warm cream canvas & crisp crimson accents',
    primaryColor: '#fef9c3',
    accentColor: '#dc2626',
    bgPreview: 'from-[#fef08a] to-[#fffbeb]',
  },
];

export const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  onSelectTheme,
  currentUIStyle,
  onSelectUIStyle,
}) => {
  const [section, setSection] = useState<'style' | 'color'>('style');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65">
      <div className="clay-brutal-modal max-w-2xl w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b-2 border-[var(--brutal-border)]/40 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[var(--accent-color)] text-[var(--accent-text)] flex items-center justify-center clay-brutal-badge">
              {section === 'style' ? <Layers className="w-5 h-5" /> : <Palette className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[var(--text-primary)]">
                Appearance &amp; UI Style Studio
              </h3>
              <p className="text-xs text-[var(--text-muted)] font-semibold">
                Switch between 6 UI design styles &amp; 6 color palettes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="clay-brutal-btn p-2 bg-[var(--clay-surface-alt)] text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Switcher Tabs */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={() => setSection('style')}
            className={`clay-brutal-btn py-2 px-3 text-xs font-extrabold flex items-center justify-center gap-1.5 ${
              section === 'style'
                ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>UI Design Style ({UI_STYLE_LIST.length})</span>
          </button>
          <button
            onClick={() => setSection('color')}
            className={`clay-brutal-btn py-2 px-3 text-xs font-extrabold flex items-center justify-center gap-1.5 ${
              section === 'color'
                ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Color Palette ({THEME_LIST.length})</span>
          </button>
        </div>

        {section === 'style' ? (
          <>
            {/* Direct Two-Way UI Style Transitions */}
            <div className="clay-brutal-subcard mb-4 p-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5 flex items-center gap-1.5">
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Quick UI Style Toggles</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() =>
                    onSelectUIStyle(currentUIStyle === 'glassmorphism' ? 'liquid' : 'glassmorphism')
                  }
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold flex items-center justify-between gap-1"
                >
                  <span>Glass ↔ Liquid</span>
                  <Droplets className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                </button>
                <button
                  onClick={() =>
                    onSelectUIStyle(
                      currentUIStyle === 'glassmorphism' ? 'claymorphism' : 'glassmorphism'
                    )
                  }
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold flex items-center justify-between gap-1"
                >
                  <span>Glass ↔ Clay</span>
                  <Layers className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                </button>
                <button
                  onClick={() =>
                    onSelectUIStyle(
                      currentUIStyle === 'claymorphism' ? 'brutalism' : 'claymorphism'
                    )
                  }
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold flex items-center justify-between gap-1"
                >
                  <span>Clay ↔ Brutal</span>
                  <Square className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                </button>
                <button
                  onClick={() =>
                    onSelectUIStyle(
                      currentUIStyle === 'brutalism' ? 'glassmorphism' : 'brutalism'
                    )
                  }
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold flex items-center justify-between gap-1"
                >
                  <span>Brutal ↔ Glass</span>
                  <Sparkles className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                </button>
                <button
                  onClick={() =>
                    onSelectUIStyle(currentUIStyle === 'glassmorphism' ? 'comic' : 'glassmorphism')
                  }
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold flex items-center justify-between gap-1"
                >
                  <span>Glass ↔ Comic</span>
                  <MessageSquare className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                </button>
                <button
                  onClick={() =>
                    onSelectUIStyle(currentUIStyle === 'comic' ? 'terminal' : 'comic')
                  }
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold flex items-center justify-between gap-1"
                >
                  <span>Comic ↔ Terminal</span>
                  <Terminal className="w-3.5 h-3.5 text-[var(--accent-color)]" />
                </button>
              </div>
            </div>

            {/* 6 UI Style Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
              {UI_STYLE_LIST.map((s) => {
                const Icon = s.icon;
                const isSelected = currentUIStyle === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => onSelectUIStyle(s.id)}
                    className={`clay-brutal-btn p-3.5 text-left ${
                      isSelected
                        ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                        : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <Icon className="w-4 h-4 shrink-0" />
                        <h4 className="font-extrabold text-xs">{s.name}</h4>
                      </div>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] opacity-80 leading-snug font-medium">{s.tagline}</p>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <>
            {/* Direct Two-Way Color Pair Toggles */}
            <div className="clay-brutal-subcard mb-4 p-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5 flex items-center gap-1.5">
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>Direct Two-Way Color Transitions</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => onSelectTheme(currentTheme === 'dark-red' ? 'light-yellow' : 'dark-red')}
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold text-left flex items-center justify-between"
                >
                  <span>Dark Red ↔ Cream</span>
                  <span className="w-3 h-3 rounded-full bg-red-600 border border-black/30" />
                </button>
                <button
                  onClick={() => onSelectTheme(currentTheme === 'dark-red' ? 'black' : 'dark-red')}
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold text-left flex items-center justify-between"
                >
                  <span>Dark Red ↔ Black</span>
                  <span className="w-3 h-3 rounded-full bg-slate-900 border border-black/30" />
                </button>
                <button
                  onClick={() => onSelectTheme(currentTheme === 'dark-red' ? 'classic-green' : 'dark-red')}
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold text-left flex items-center justify-between"
                >
                  <span>Dark Red ↔ Green</span>
                  <span className="w-3 h-3 rounded-full bg-emerald-500 border border-black/30" />
                </button>
                <button
                  onClick={() => onSelectTheme(currentTheme === 'dark-red' ? 'light-aqua' : 'dark-red')}
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold text-left flex items-center justify-between"
                >
                  <span>Dark Red ↔ Aqua</span>
                  <span className="w-3 h-3 rounded-full bg-cyan-400 border border-black/30" />
                </button>
                <button
                  onClick={() => onSelectTheme(currentTheme === 'light-aqua' ? 'brown' : 'light-aqua')}
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold text-left flex items-center justify-between"
                >
                  <span>Aqua ↔ Brown</span>
                  <span className="w-3 h-3 rounded-full bg-amber-800 border border-black/30" />
                </button>
                <button
                  onClick={() => onSelectTheme(currentTheme === 'brown' ? 'light-yellow' : 'brown')}
                  className="clay-brutal-btn px-2.5 py-1.5 bg-[var(--clay-surface)] text-[var(--text-primary)] text-[11px] font-bold text-left flex items-center justify-between"
                >
                  <span>Brown ↔ Cream</span>
                  <span className="w-3 h-3 rounded-full bg-yellow-300 border border-black/30" />
                </button>
              </div>
            </div>

            {/* 6 Theme Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
              {THEME_LIST.map((t) => {
                const isSelected = currentTheme === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => onSelectTheme(t.id)}
                    className={`clay-brutal-btn p-3.5 text-left ${
                      isSelected
                        ? 'bg-[var(--accent-color)] text-[var(--accent-text)]'
                        : 'bg-[var(--clay-surface-alt)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full border border-black/30"
                          style={{ backgroundColor: t.accentColor }}
                        />
                        <h4 className="font-extrabold text-xs">{t.name}</h4>
                      </div>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] opacity-80 line-clamp-1 font-medium">{t.tagline}</p>
                    <div
                      className={`mt-2.5 h-2.5 rounded-full w-full bg-gradient-to-r ${t.bgPreview} border border-black/25`}
                    />
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Footer */}
        <div className="mt-5 pt-3 border-t-2 border-[var(--brutal-border)]/40 flex items-center justify-between">
          <p className="text-[11px] font-bold text-[var(--text-muted)] capitalize">
            Active: {currentUIStyle} · {currentTheme.replace('-', ' ')}
          </p>
          <button
            onClick={onClose}
            className="clay-brutal-btn px-5 py-2 bg-[var(--accent-color)] text-[var(--accent-text)] text-xs font-extrabold"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
