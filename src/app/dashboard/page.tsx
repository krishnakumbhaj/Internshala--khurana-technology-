'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus, X, GripVertical, ExternalLink, Copy, Check,
  Briefcase, MapPin, TrendingUp, Calendar, Trash2, Edit3,
  Sparkles, Loader2, FileText, DollarSign, BarChart2, Award,
  Clock, Search, LogOut, ChevronDown, Sun, Moon,
} from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';

// ─── Types ─────────────────────────────────────────────────────────────────────

type ApplicationStatus = 'Applied' | 'Phone Screen' | 'Interview' | 'Offer' | 'Rejected';
type Theme = 'dark' | 'light';

interface Application {
  _id: string;
  company: string;
  role: string;
  status: ApplicationStatus;
  jobDescriptionLink?: string;
  notes?: string;
  salaryRange?: string;
  location?: string;
  seniority?: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  resumeSuggestions: string[];
  dateApplied: string;
}

interface ParsedJD {
  company: string;
  role: string;
  location: string;
  seniority: string;
  salaryRange: string;
  jobDescriptionLink: string;
  notes: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  resumeSuggestions: string[];
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const COLUMNS: {
  id: ApplicationStatus;
  label: string;
  dot: string;
  badge: string;
  badgeText: string;
  hoverBorder: string;
  bg: string;
}[] = [
  { id: 'Applied',      label: 'Applied',      dot: 'bg-blue-500 shadow-[0_0_8px_#3b82f6]',    badge: 'bg-blue-500/20 text-blue-400',       badgeText: 'text-blue-400',    hoverBorder: 'border-blue-500/40',    bg: 'bg-blue-500/[0.08]'    },
  { id: 'Phone Screen', label: 'Phone Screen', dot: 'bg-amber-500 shadow-[0_0_8px_#f59e0b]',   badge: 'bg-amber-500/20 text-amber-400',     badgeText: 'text-amber-400',   hoverBorder: 'border-amber-500/40',   bg: 'bg-amber-500/[0.08]'   },
  { id: 'Interview',    label: 'Interview',    dot: 'bg-violet-500 shadow-[0_0_8px_#8b5cf6]',  badge: 'bg-violet-500/20 text-violet-400',   badgeText: 'text-violet-400',  hoverBorder: 'border-violet-500/40',  bg: 'bg-violet-500/[0.08]'  },
  { id: 'Offer',        label: 'Offer',        dot: 'bg-emerald-500 shadow-[0_0_8px_#10b981]', badge: 'bg-emerald-500/20 text-emerald-400', badgeText: 'text-emerald-400', hoverBorder: 'border-emerald-500/40', bg: 'bg-emerald-500/[0.08]' },
  { id: 'Rejected',     label: 'Rejected',     dot: 'bg-red-500 shadow-[0_0_8px_#ef4444]',     badge: 'bg-red-500/20 text-red-400',         badgeText: 'text-red-400',     hoverBorder: 'border-red-500/40',     bg: 'bg-red-500/[0.08]'     },
];

const STATUS_COLOR_MAP: Record<ApplicationStatus, string> = {
  Applied:        'text-blue-400 bg-blue-500/20',
  'Phone Screen': 'text-amber-400 bg-amber-500/20',
  Interview:      'text-violet-400 bg-violet-500/20',
  Offer:          'text-emerald-400 bg-emerald-500/20',
  Rejected:       'text-red-400 bg-red-500/20',
};

const EMPTY_FORM = {
  company: '', role: '', status: 'Applied' as ApplicationStatus,
  jobDescriptionLink: '', notes: '', salaryRange: '',
  location: '', seniority: '',
  requiredSkills:    [] as string[],
  niceToHaveSkills:  [] as string[],
  resumeSuggestions: [] as string[],
  dateApplied: new Date().toISOString().split('T')[0],
};

// ─── Theme tokens ───────────────────────────────────────────────────────────────

const T = {
  page:        (t: Theme) => t === 'dark' ? 'bg-[#07070b] text-slate-100'             : 'bg-slate-50 text-slate-900',
  nav:         (t: Theme) => t === 'dark' ? 'bg-[#07070b]/90 border-white/[0.06]'     : 'bg-white/90 border-slate-200',
  navInput:    (t: Theme) => t === 'dark' ? 'border-white/[0.08] bg-white/[0.04] text-slate-100 placeholder:text-slate-600' : 'border-slate-200 bg-slate-100 text-slate-800 placeholder:text-slate-400',
  userChip:    (t: Theme) => t === 'dark' ? 'border-white/[0.08] bg-white/[0.04]'     : 'border-slate-200 bg-slate-100',
  userText:    (t: Theme) => t === 'dark' ? 'text-slate-400'                          : 'text-slate-600',
  statCard:    (t: Theme) => t === 'dark' ? 'border-white/[0.08] bg-white/[0.03]'     : 'border-slate-200 bg-white shadow-sm',
  statVal:     (t: Theme) => t === 'dark' ? 'text-slate-100'                          : 'text-slate-800',
  statLbl:     (t: Theme) => t === 'dark' ? 'text-slate-500'                          : 'text-slate-500',
  col:         (t: Theme) => t === 'dark' ? 'border-white/[0.06] bg-white/[0.02]'     : 'border-slate-200 bg-white/60',
  colLbl:      (t: Theme) => t === 'dark' ? 'text-slate-400'                          : 'text-slate-500',
  card:        (t: Theme) => t === 'dark' ? 'border-white/[0.07] bg-[#0f0f14]/90'     : 'border-slate-200 bg-white',
  cardHover:   (t: Theme) => t === 'dark' ? 'hover:border-white/20 hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)]' : 'hover:border-slate-300 hover:shadow-md',
  cardComp:    (t: Theme) => t === 'dark' ? 'text-slate-100'                          : 'text-slate-800',
  cardRole:    (t: Theme) => t === 'dark' ? 'text-slate-400'                          : 'text-slate-500',
  cardMeta:    (t: Theme) => t === 'dark' ? 'text-slate-500'                          : 'text-slate-400',
  cardDate:    (t: Theme) => t === 'dark' ? 'text-slate-500'                          : 'text-slate-400',
  // FIX: edit/delete buttons are now always visible (not hidden behind hover)
  cardEditBtn: (t: Theme) => t === 'dark' ? 'text-slate-400 hover:text-amber-400 bg-white/[0.04] hover:bg-amber-400/10' : 'text-slate-500 hover:text-amber-600 bg-slate-100 hover:bg-amber-50',
  cardDelBtn:  (t: Theme) => t === 'dark'
    ? 'text-red-400/70 hover:text-red-400 bg-red-500/[0.06] hover:bg-red-500/15'
    : 'text-red-500/80 hover:text-red-600 bg-red-500/10 hover:bg-red-500/20',
  grip:        (t: Theme) => t === 'dark' ? 'text-slate-600'                          : 'text-slate-300',
  modal:       (t: Theme) => t === 'dark' ? 'border-white/10 bg-[#0f0f14]'            : 'border-slate-200 bg-white',
  modalTitle:  (t: Theme) => t === 'dark' ? 'text-slate-100'                          : 'text-slate-800',
  modalClose:  (t: Theme) => t === 'dark' ? 'text-slate-500 hover:text-slate-200'     : 'text-slate-400 hover:text-slate-700',
  handle:      (t: Theme) => t === 'dark' ? 'bg-white/10'                             : 'bg-slate-200',
  input:       (t: Theme) => t === 'dark' ? 'border-white/10 bg-white/[0.04] text-slate-100 focus:border-amber-400/60 placeholder:text-slate-600' : 'border-slate-200 bg-slate-50 text-slate-800 focus:border-amber-500 placeholder:text-slate-400',
  label:       (t: Theme) => t === 'dark' ? 'text-slate-500'                          : 'text-slate-500',
  select:      (t: Theme) => t === 'dark' ? 'border-white/10 bg-white/[0.04] text-slate-100' : 'border-slate-200 bg-slate-50 text-slate-800',
  selectOpt:   (t: Theme) => t === 'dark' ? 'bg-[#0f0f14]'                            : 'bg-white',
  noteBox:     (t: Theme) => t === 'dark' ? 'bg-white/[0.03] text-slate-400'          : 'bg-slate-50 text-slate-600',
  sectionLbl:  (t: Theme) => t === 'dark' ? 'text-slate-600'                          : 'text-slate-400',
  errBorder:   (t: Theme) => t === 'dark' ? 'border-red-500/20 bg-red-500/10'         : 'border-red-300 bg-red-50',
  accordion:   (t: Theme) => t === 'dark' ? 'border-white/[0.06] bg-white/[0.02]'     : 'border-slate-200 bg-white',
  accTitle:    (t: Theme) => t === 'dark' ? 'text-slate-300'                          : 'text-slate-700',
  accEmpty:    (t: Theme) => t === 'dark' ? 'text-slate-700'                          : 'text-slate-400',
  dropEmpty:   (t: Theme) => t === 'dark' ? 'text-slate-700'                          : 'text-slate-400',
  heading:     (t: Theme) => t === 'dark' ? 'text-slate-100'                          : 'text-slate-800',
  subheading:  (t: Theme) => t === 'dark' ? 'text-slate-500'                          : 'text-slate-500',
  emptyIcon:   (t: Theme) => t === 'dark' ? 'text-slate-700'                          : 'text-slate-300',
  emptyTitle:  (t: Theme) => t === 'dark' ? 'text-slate-500'                          : 'text-slate-500',
  emptyText:   (t: Theme) => t === 'dark' ? 'text-slate-600'                          : 'text-slate-400',
  loadText:    (t: Theme) => t === 'dark' ? 'text-slate-500'                          : 'text-slate-400',
  scrollThumb: (t: Theme) => t === 'dark' ? '#1e293b'                                 : '#cbd5e1',
  themeBtn:    (t: Theme) => t === 'dark' ? 'text-slate-400 hover:text-amber-400'     : 'text-slate-500 hover:text-amber-500',
};

// ─── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ─── StatCard ──────────────────────────────────────────────────────────────────

function StatCard({ label, value, icon: Icon, colorClass, bgClass, hoverBorderClass, theme }: {
  label: string; value: number; icon: React.ElementType;
  colorClass: string; bgClass: string; hoverBorderClass: string; theme: Theme;
}) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl border px-4 py-4 sm:px-6 sm:py-5 transition-all duration-200 ${T.statCard(theme)} ${hoverBorderClass}`}>
      <div className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl ${bgClass}`}>
        <Icon size={18} className={colorClass} />
      </div>
      <div>
        <div className={`font-['Syne'] text-xl sm:text-2xl font-bold leading-none ${T.statVal(theme)}`}>{value}</div>
        <div className={`mt-1 font-['DM_Mono'] text-[10px] sm:text-[11px] uppercase tracking-widest ${T.statLbl(theme)}`}>{label}</div>
      </div>
    </div>
  );
}

// ─── SkillPill ─────────────────────────────────────────────────────────────────

function SkillPill({ text, variant }: { text: string; variant: 'required' | 'nice' }) {
  return (
    <span className={`rounded-md border font-['DM_Mono'] text-[11px] px-2 py-0.5 ${
      variant === 'required'
        ? 'border-amber-400/30 bg-amber-400/15 text-amber-400'
        : 'border-slate-400/20 bg-slate-400/10 text-slate-400'
    }`}>{text}</span>
  );
}

// ─── CopyButton ────────────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className={`rounded-md p-1.5 transition-colors ${copied ? 'text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </button>
  );
}

// ─── KanbanCard ────────────────────────────────────────────────────────────────
// FIX: Edit and Delete buttons are now ALWAYS visible (removed group-hover hiding).
// They sit in a permanent action row at the bottom of each card.

function KanbanCard({ app, onEdit, onDelete, onDragStart, theme }: {
  app: Application;
  onEdit: (a: Application) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  theme: Theme;
}) {
  const col = COLUMNS.find((c) => c.id === app.status)!;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, app._id)}
      className={`relative cursor-grab overflow-hidden rounded-xl border p-3.5 transition-all duration-200 active:cursor-grabbing ${T.card(theme)} ${T.cardHover(theme)}`}
    >
      {/* coloured top stripe */}
      <div className={`absolute inset-x-0 top-0 h-0.5 rounded-t-xl ${col.dot.split(' ')[0]}`} />

      {/* header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className={`truncate font-['Syne'] text-[13px] font-bold ${T.cardComp(theme)}`}>{app.company}</div>
          <div className={`mt-0.5 truncate font-['DM_Sans'] text-xs ${T.cardRole(theme)}`}>{app.role}</div>
        </div>
        <GripVertical size={14} className={`mt-0.5 shrink-0 ${T.grip(theme)}`} />
      </div>

      {/* meta chips */}
      {(app.location || app.seniority) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {app.location  && <span className={`flex items-center gap-1 font-['DM_Sans'] text-[11px] ${T.cardMeta(theme)}`}><MapPin size={10} />{app.location}</span>}
          {app.seniority && <span className={`flex items-center gap-1 font-['DM_Sans'] text-[11px] ${T.cardMeta(theme)}`}><TrendingUp size={10} />{app.seniority}</span>}
        </div>
      )}

      {/* ── action row: date left, buttons right — always visible ── */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className={`flex items-center gap-1 font-['DM_Mono'] text-[10px] ${T.cardDate(theme)}`}>
          <Calendar size={9} />{formatDate(app.dateApplied)}
        </span>

        <div className="flex items-center gap-1">
          {/* Edit button */}
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(app); }}
            className={`flex items-center gap-1 rounded-lg px-2 py-1 font-['DM_Sans'] text-[11px] font-medium transition-colors ${T.cardEditBtn(theme)}`}
          >
            <Edit3 size={11} /> Edit
          </button>
          {/* Delete button */}
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(app._id); }}
            className={`flex items-center gap-1 rounded-lg px-2 py-1 font-['DM_Sans'] text-[11px] font-medium transition-colors ${T.cardDelBtn(theme)}`}
          >
            <Trash2 size={11} /> Del
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── KanbanColumn ──────────────────────────────────────────────────────────────

function KanbanColumn({ col, cards, onEdit, onDelete, onDragStart, onDrop, onAddClick, theme }: {
  col: (typeof COLUMNS)[0]; cards: Application[];
  onEdit: (a: Application) => void; onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, id: string) => void;
  onDrop: (e: React.DragEvent, status: ApplicationStatus) => void;
  onAddClick: (status: ApplicationStatus) => void;
  theme: Theme;
}) {
  const [over, setOver] = useState(false);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={(e) => {
        // only clear when leaving the column div itself, not a child
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
      }}
      onDrop={(e) => { setOver(false); onDrop(e, col.id); }}
      className={`flex max-h-[calc(100vh-280px)] min-w-[240px] w-[240px] lg:w-auto lg:flex-1 flex-col gap-2.5 overflow-y-auto rounded-2xl border p-3.5 transition-all duration-200 ${
        over ? `${col.bg} ${col.hoverBorder}` : T.col(theme)
      }`}
    >
      <div className="mb-1 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${col.dot}`} />
          <span className={`font-['Syne'] text-[11px] font-bold uppercase tracking-widest ${T.colLbl(theme)}`}>{col.label}</span>
          <span className={`rounded-full px-2 py-px font-['DM_Mono'] text-[11px] ${col.badge}`}>{cards.length}</span>
        </div>
        <button
          onClick={() => onAddClick(col.id)}
          className={`rounded-md p-1 transition-colors ${T.themeBtn(theme)}`}
        >
          <Plus size={14} />
        </button>
      </div>

      {cards.map((app) => (
        <KanbanCard key={app._id} app={app} onEdit={onEdit} onDelete={onDelete} onDragStart={onDragStart} theme={theme} />
      ))}

      {cards.length === 0 && (
        <div className={`py-8 text-center font-['DM_Sans'] text-xs ${T.dropEmpty(theme)}`}>
          Drop cards here
        </div>
      )}
    </div>
  );
}

// ─── Mobile Card List ──────────────────────────────────────────────────────────

function MobileCardList({ apps, onEdit, onDelete, onAddClick, theme }: {
  apps: Application[];
  onEdit: (a: Application) => void;
  onDelete: (id: string) => void;
  onAddClick: (status: ApplicationStatus) => void;
  theme: Theme;
}) {
  const [openCol, setOpenCol] = useState<ApplicationStatus | null>('Applied');

  return (
    <div className="flex flex-col gap-2.5">
      {COLUMNS.map((col) => {
        const cards = apps.filter((a) => a.status === col.id);
        const isOpen = openCol === col.id;
        return (
          <div key={col.id} className={`rounded-2xl border transition-all duration-200 ${isOpen ? `${col.bg} ${col.hoverBorder}` : T.accordion(theme)}`}>

            {/* Accordion header */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setOpenCol(isOpen ? null : col.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setOpenCol(isOpen ? null : col.id); }}
              className="flex w-full cursor-pointer items-center justify-between p-4 select-none"
            >
              <div className="flex items-center gap-2.5">
                <div className={`h-2 w-2 rounded-full ${col.dot}`} />
                <span className={`font-['Syne'] text-sm font-bold uppercase tracking-widest ${T.accTitle(theme)}`}>{col.label}</span>
                <span className={`rounded-full px-2 py-px font-['DM_Mono'] text-[11px] ${col.badge}`}>{cards.length}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={(e) => { e.stopPropagation(); onAddClick(col.id); }}
                  className={`rounded-md p-1.5 ${col.badgeText}`}
                >
                  <Plus size={14} />
                </button>
                <ChevronDown size={16} className={`transition-transform duration-200 ${T.colLbl(theme)} ${isOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>

            {/* Cards */}
            {isOpen && (
              <div className="flex flex-col gap-2 px-3 pb-3">
                {cards.length === 0 ? (
                  <div className={`py-5 text-center font-['DM_Sans'] text-xs ${T.accEmpty(theme)}`}>No applications here yet</div>
                ) : (
                  cards.map((app) => (
                    <div key={app._id} className={`relative overflow-hidden rounded-xl border p-3.5 ${T.card(theme)}`}>
                      <div className={`absolute inset-x-0 top-0 h-0.5 ${col.dot.split(' ')[0]}`} />

                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className={`truncate font-['Syne'] text-[13px] font-bold ${T.cardComp(theme)}`}>{app.company}</div>
                          <div className={`mt-0.5 truncate font-['DM_Sans'] text-xs ${T.cardRole(theme)}`}>{app.role}</div>
                        </div>
                      </div>

                      {(app.location || app.seniority) && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {app.location  && <span className={`flex items-center gap-1 text-[11px] ${T.cardMeta(theme)}`}><MapPin size={10} />{app.location}</span>}
                          {app.seniority && <span className={`flex items-center gap-1 text-[11px] ${T.cardMeta(theme)}`}><TrendingUp size={10} />{app.seniority}</span>}
                        </div>
                      )}

                      {/* always-visible action row */}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className={`flex items-center gap-1 font-['DM_Mono'] text-[10px] ${T.cardDate(theme)}`}>
                          <Calendar size={9} />{formatDate(app.dateApplied)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => onEdit(app)}
                            className={`flex items-center gap-1 rounded-lg px-2 py-1 font-['DM_Sans'] text-[11px] font-medium transition-colors ${T.cardEditBtn(theme)}`}
                          >
                            <Edit3 size={11} /> Edit
                          </button>
                          <button
                            onClick={() => onDelete(app._id)}
                            className={`flex items-center gap-1 rounded-lg px-2 py-1 font-['DM_Sans'] text-[11px] font-medium transition-colors ${T.cardDelBtn(theme)}`}
                          >
                            <Trash2 size={11} /> Del
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Modal Shell ───────────────────────────────────────────────────────────────

function Modal({ title, onClose, children, theme }: {
  title: string; onClose: () => void; children: React.ReactNode; theme: Theme;
}) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 sm:p-5 backdrop-blur-lg">
      <div className={`relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border p-5 sm:p-8 ${T.modal(theme)}`}>
        <div className={`mx-auto mb-4 h-1 w-10 rounded-full sm:hidden ${T.handle(theme)}`} />
        <div className="mb-5 sm:mb-6 flex items-center justify-between">
          <h2 className={`font-['Syne'] text-base sm:text-xl font-bold ${T.modalTitle(theme)}`}>{title}</h2>
          <button onClick={onClose} className={`rounded-lg p-1.5 transition-colors ${T.modalClose(theme)}`}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Input helpers ─────────────────────────────────────────────────────────────

function InputField({ label, value, onChange, type = 'text', placeholder = '', theme }: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; placeholder?: string; theme: Theme;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className={`font-['DM_Mono'] text-[11px] uppercase tracking-widest ${T.label(theme)}`}>{label}</label>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        className={`rounded-xl border px-3.5 py-2.5 font-['DM_Sans'] text-sm outline-none transition-colors ${T.input(theme)}`} />
    </div>
  );
}

function TextAreaField({ label, value, onChange, placeholder = '', rows = 3, theme }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; rows?: number; theme: Theme;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className={`font-['DM_Mono'] text-[11px] uppercase tracking-widest ${T.label(theme)}`}>{label}</label>
      <textarea value={value} placeholder={placeholder} rows={rows} onChange={(e) => onChange(e.target.value)}
        className={`resize-y rounded-xl border px-3.5 py-2.5 font-['DM_Sans'] text-sm outline-none transition-colors ${T.input(theme)}`} />
    </div>
  );
}

// ─── AppFormModal ──────────────────────────────────────────────────────────────

function AppFormModal({ initial, onSave, onClose, theme }: {
  initial: Partial<Application> & { status: ApplicationStatus };
  onSave: (data: typeof EMPTY_FORM) => Promise<void>;
  onClose: () => void;
  theme: Theme;
}) {
  const [form, setForm] = useState({
    ...EMPTY_FORM, ...initial,
    dateApplied: initial.dateApplied ? initial.dateApplied.split('T')[0] : EMPTY_FORM.dateApplied,
  });
  const [jdText, setJdText]             = useState('');
  const [parsing, setParsing]           = useState(false);
  const [parseError, setParseError]     = useState('');
  const [parseSuccess, setParseSuccess] = useState(false);
  const [saving, setSaving]             = useState(false);

  const set = (key: keyof typeof EMPTY_FORM) => (val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const parseJD = async () => {
    if (!jdText.trim()) return;
    setParsing(true); setParseError(''); setParseSuccess(false);
    try {
      const res = await fetch('/api/ai/parse-jd', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          jobDescription: jdText,
          jobDescriptionLink: form.jobDescriptionLink,
          notes: form.notes,
        }),
      });
      if (!res.ok) {
        let msg = `Server returned ${res.status}`;
        try { const e = await res.json(); msg = e.message || msg; } catch { /* ignore */ }
        throw new Error(msg);
      }
      const json: { success: boolean; data?: Partial<ParsedJD>; message?: string } = await res.json();
      if (!json.success || !json.data) throw new Error(json.message || 'Unexpected AI response');
      const { data } = json;
      setForm((f) => ({
        ...f,
        company:           data.company           || f.company,
        role:              data.role              || f.role,
        location:          data.location          || f.location,
        seniority:         data.seniority         || f.seniority,
        salaryRange:       data.salaryRange       || f.salaryRange,
        jobDescriptionLink: data.jobDescriptionLink || f.jobDescriptionLink,
        notes:             data.notes             || f.notes,
        requiredSkills:    data.requiredSkills?.length    ? data.requiredSkills    : f.requiredSkills,
        niceToHaveSkills:  data.niceToHaveSkills?.length  ? data.niceToHaveSkills  : f.niceToHaveSkills,
        resumeSuggestions: data.resumeSuggestions?.length ? data.resumeSuggestions : f.resumeSuggestions,
      }));
      setParseSuccess(true);
    } catch (err: unknown) {
      setParseError(err instanceof Error ? err.message : 'AI parsing failed. Please try again.');
    } finally {
      setParsing(false);
    }
  };

  const handleSave = async () => {
    if (!form.company || !form.role) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  const isEdit = !!initial._id;

  return (
    <Modal title={isEdit ? 'Edit Application' : 'Add Application'} onClose={onClose} theme={theme}>
      <div className="flex flex-col gap-5">

        {/* AI JD Parser */}
        {!isEdit && (
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={14} className="text-amber-400" />
              <span className="font-['Syne'] text-xs font-semibold uppercase tracking-widest text-amber-400">AI JD Parser</span>
              {parseSuccess && (
                <span className="ml-auto flex items-center gap-1 font-['DM_Sans'] text-xs text-emerald-400">
                  <Check size={12} /> Fields populated
                </span>
              )}
            </div>
            <TextAreaField label="Paste Job Description" value={jdText}
              onChange={(v) => { setJdText(v); setParseSuccess(false); if (parseError) setParseError(''); }}
              placeholder="Paste the full job description here…" rows={4} theme={theme} />
            {parseError && (
              <div className={`mt-2.5 flex items-start gap-2 rounded-lg border px-3 py-2.5 ${T.errBorder(theme)}`}>
                <X size={13} className="mt-0.5 shrink-0 text-red-400" />
                <p className="font-['DM_Sans'] text-xs text-red-400">{parseError}</p>
              </div>
            )}
            <button onClick={parseJD} disabled={parsing || !jdText.trim()}
              className="mt-3 flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 font-['Syne'] text-sm font-bold text-[#0a0a0f] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50">
              {parsing ? <><Loader2 size={14} className="animate-spin" /> Parsing with AI…</> : <><Sparkles size={14} /> Parse with AI</>}
            </button>
            {parsing && <p className={`mt-2 font-['DM_Sans'] text-[11px] ${T.loadText(theme)}`}>Extracting skills, role info and generating resume bullets…</p>}
          </div>
        )}

        {/* Core fields */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <InputField label="Company *"    value={form.company}     onChange={set('company')}     placeholder="Acme Corp"           theme={theme} />
          <InputField label="Role *"       value={form.role}        onChange={set('role')}        placeholder="Senior Engineer"     theme={theme} />
          <InputField label="Location"     value={form.location}    onChange={set('location')}    placeholder="Remote / NYC"        theme={theme} />
          <InputField label="Seniority"    value={form.seniority}   onChange={set('seniority')}   placeholder="Mid / Senior / Lead" theme={theme} />
          <InputField label="Salary Range" value={form.salaryRange} onChange={set('salaryRange')} placeholder="$120k – $160k"       theme={theme} />
          <InputField label="Date Applied" value={form.dateApplied} onChange={set('dateApplied')} type="date"                       theme={theme} />
        </div>

        {/* Status */}
        <div className="flex flex-col gap-1.5">
          <label className={`font-['DM_Mono'] text-[11px] uppercase tracking-widest ${T.label(theme)}`}>Status</label>
          <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ApplicationStatus }))}
            className={`rounded-xl border px-3.5 py-2.5 font-['DM_Sans'] text-sm outline-none ${T.select(theme)}`}>
            {COLUMNS.map((c) => <option key={c.id} value={c.id} className={T.selectOpt(theme)}>{c.label}</option>)}
          </select>
        </div>

        <InputField label="JD Link" value={form.jobDescriptionLink ?? ''} onChange={set('jobDescriptionLink')} placeholder="https://…" theme={theme} />
        <TextAreaField label="Notes" value={form.notes ?? ''} onChange={set('notes')} placeholder="Any notes about this role…" theme={theme} />

        {form.requiredSkills.length > 0 && (
          <div>
            <label className={`mb-2 block font-['DM_Mono'] text-[11px] uppercase tracking-widest ${T.label(theme)}`}>Required Skills</label>
            <div className="flex flex-wrap gap-1.5">{form.requiredSkills.map((s) => <SkillPill key={s} text={s} variant="required" />)}</div>
          </div>
        )}
        {form.niceToHaveSkills.length > 0 && (
          <div>
            <label className={`mb-2 block font-['DM_Mono'] text-[11px] uppercase tracking-widest ${T.label(theme)}`}>Nice to Have</label>
            <div className="flex flex-wrap gap-1.5">{form.niceToHaveSkills.map((s) => <SkillPill key={s} text={s} variant="nice" />)}</div>
          </div>
        )}

        {form.resumeSuggestions.length > 0 && (
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-4">
            <div className="mb-3 flex items-center gap-2">
              <Award size={14} className="text-emerald-400" />
              <span className="font-['Syne'] text-xs font-semibold uppercase tracking-widest text-emerald-400">Resume Suggestions</span>
            </div>
            <div className="flex flex-col gap-2">
              {form.resumeSuggestions.map((s, i) => (
                <div key={i} className="flex items-start gap-2 rounded-lg bg-white/[0.03] p-3">
                  <span className="flex-1 font-['DM_Sans'] text-sm leading-relaxed text-slate-400">{s}</span>
                  <CopyButton text={s} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-1 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button onClick={onClose}
            className={`rounded-xl border px-5 py-2.5 font-['DM_Sans'] text-sm transition-colors ${
              theme === 'dark' ? 'border-white/10 text-slate-400 hover:text-slate-200' : 'border-slate-200 text-slate-500 hover:text-slate-700'
            }`}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving || !form.company || !form.role}
            className="flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-2.5 font-['Syne'] text-sm font-bold text-[#0a0a0f] transition-opacity disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? <><Loader2 size={14} className="animate-spin" /> Saving…</> : isEdit ? 'Update' : 'Add Application'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── DetailModal ───────────────────────────────────────────────────────────────

function DetailModal({ app, onClose, onEdit, theme }: {
  app: Application; onClose: () => void; onEdit: () => void; theme: Theme;
}) {
  const statusCls = STATUS_COLOR_MAP[app.status];
  return (
    <Modal title={`${app.company} — ${app.role}`} onClose={onClose} theme={theme}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          <span className={`rounded-full px-3 py-1 font-['DM_Mono'] text-xs font-semibold ${statusCls}`}>{app.status}</span>
          {app.location   && <span className={`flex items-center gap-1 font-['DM_Sans'] text-xs ${T.cardMeta(theme)}`}><MapPin size={12} />{app.location}</span>}
          {app.seniority  && <span className={`flex items-center gap-1 font-['DM_Sans'] text-xs ${T.cardMeta(theme)}`}><TrendingUp size={12} />{app.seniority}</span>}
          {app.salaryRange && <span className={`flex items-center gap-1 font-['DM_Sans'] text-xs ${T.cardMeta(theme)}`}><DollarSign size={12} />{app.salaryRange}</span>}
          <span className={`flex items-center gap-1 font-['DM_Sans'] text-xs ${T.cardMeta(theme)}`}><Calendar size={12} />{formatDate(app.dateApplied)}</span>
        </div>

        {app.jobDescriptionLink && (
          <a href={app.jobDescriptionLink} target="_blank" rel="noreferrer"
            className="flex items-center gap-1.5 font-['DM_Sans'] text-sm text-amber-400 no-underline hover:underline">
            <ExternalLink size={13} /> View Job Posting
          </a>
        )}

        {app.notes && (
          <div>
            <div className={`mb-2 font-['DM_Mono'] text-[11px] uppercase tracking-widest ${T.sectionLbl(theme)}`}>Notes</div>
            <div className={`rounded-xl p-3.5 font-['DM_Sans'] text-sm leading-relaxed ${T.noteBox(theme)}`}>{app.notes}</div>
          </div>
        )}

        {app.requiredSkills.length > 0 && (
          <div>
            <div className={`mb-2 font-['DM_Mono'] text-[11px] uppercase tracking-widest ${T.sectionLbl(theme)}`}>Required Skills</div>
            <div className="flex flex-wrap gap-1.5">{app.requiredSkills.map((s) => <SkillPill key={s} text={s} variant="required" />)}</div>
          </div>
        )}
        {app.niceToHaveSkills.length > 0 && (
          <div>
            <div className={`mb-2 font-['DM_Mono'] text-[11px] uppercase tracking-widest ${T.sectionLbl(theme)}`}>Nice to Have</div>
            <div className="flex flex-wrap gap-1.5">{app.niceToHaveSkills.map((s) => <SkillPill key={s} text={s} variant="nice" />)}</div>
          </div>
        )}

        {app.resumeSuggestions.length > 0 && (
          <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/[0.05] p-4">
            <div className="mb-2.5 flex items-center gap-2">
              <Award size={13} className="text-emerald-400" />
              <span className="font-['Syne'] text-[11px] font-semibold uppercase tracking-widest text-emerald-400">Resume Bullets</span>
            </div>
            {app.resumeSuggestions.map((s, i) => (
              <div key={i} className={`flex items-start gap-2 py-2 ${i < app.resumeSuggestions.length - 1 ? 'border-b border-white/[0.05]' : ''}`}>
                <span className="flex-1 font-['DM_Sans'] text-sm leading-relaxed text-slate-400">{s}</span>
                <CopyButton text={s} />
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end">
          <button onClick={onEdit}
            className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-5 py-2.5 font-['Syne'] text-sm font-semibold text-amber-400 transition-colors hover:bg-amber-400/20">
            <Edit3 size={14} /> Edit
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Theme Toggle ──────────────────────────────────────────────────────────────

function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`relative flex h-7 w-[52px] items-center rounded-full border p-0.5 transition-all duration-300 ${
        theme === 'dark' ? 'border-white/10 bg-white/[0.06]' : 'border-slate-200 bg-slate-100'
      }`}
    >
      <Moon size={11} className={`absolute left-1.5 transition-opacity duration-200 ${theme === 'dark' ? 'text-amber-400 opacity-100' : 'text-slate-400 opacity-40'}`} />
      <Sun  size={11} className={`absolute right-1.5 transition-opacity duration-200 ${theme === 'light' ? 'text-amber-500 opacity-100' : 'text-slate-500 opacity-40'}`} />
      <span className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-all duration-300 ${
        theme === 'dark' ? 'translate-x-0 bg-slate-700' : 'translate-x-[24px] bg-white'
      }`} />
    </button>
  );
}

// ─── Dashboard ─────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { data: session } = useSession();

  const [theme, setTheme]               = useState<Theme>('dark');
  const [apps, setApps]                 = useState<Application[]>([]);
  const [loading, setLoading]           = useState(true);
  const [fetchError, setFetchError]     = useState('');
  const [search, setSearch]             = useState('');
  const [showSearch, setShowSearch]     = useState(false);
  const [showForm, setShowForm]         = useState(false);
  const [editApp, setEditApp]           = useState<Application | null>(null);
  const [detailApp, setDetailApp]       = useState<Application | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<ApplicationStatus>('Applied');
  const dragId = useRef<string | null>(null);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  // ── GET ──
  const fetchApps = useCallback(async () => {
    setLoading(true); setFetchError('');
    try {
      const res = await fetch('/api/applications', { credentials: 'include' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const list: Application[] =
        Array.isArray(json)              ? json :
        Array.isArray(json.applications) ? json.applications :
        Array.isArray(json.data)         ? json.data : [];
      setApps(list);
    } catch (err) {
      console.error('[fetchApps]', err);
      setFetchError('Failed to load applications. Please refresh.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchApps(); }, [fetchApps]);

  // ── POST ──
  const createApp = async (data: typeof EMPTY_FORM) => {
    const res = await fetch('/api/applications', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify(data),
    });
    const json = await res.json();
    if (json.success) { setApps((prev) => [json.application, ...prev]); setShowForm(false); }
  };

  // ── PUT (full edit) ──
  const updateApp = async (data: typeof EMPTY_FORM) => {
    if (!editApp) return;
    const res = await fetch(`/api/applications/${editApp._id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify(data),
    });
    const json = await res.json();
    if (json.success) {
      setApps((prev) => prev.map((a) => (a._id === editApp._id ? json.application : a)));
      setEditApp(null);
    }
  };

  // ── DELETE ──
  const deleteApp = async (id: string) => {
    if (!confirm('Delete this application?')) return;
    const res = await fetch(`/api/applications/${id}`, { method: 'DELETE', credentials: 'include' });
    const json = await res.json();
    if (json.success) setApps((prev) => prev.filter((a) => a._id !== id));
  };

  // ── Drag ──
  const onDragStart = (e: React.DragEvent, id: string) => {
    dragId.current = id;
    e.dataTransfer.effectAllowed = 'move';
  };

  // ── Drop — PATCH status only, optimistic + rollback ──
  const onDrop = async (e: React.DragEvent, status: ApplicationStatus) => {
    e.preventDefault();
    const id = dragId.current;
    dragId.current = null;
    if (!id) return;

    const app = apps.find((a) => a._id === id);
    if (!app || app.status === status) return;

    const prevStatus = app.status;

    // optimistic
    setApps((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));

    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody?.message ?? `HTTP ${res.status}`);
      }

      const json = await res.json();
      if (!json.success) throw new Error(json.message ?? 'Update failed');

      // sync with server doc
      setApps((prev) => prev.map((a) => (a._id === id ? json.application : a)));

    } catch (err) {
      console.error('[onDrop] rolling back:', err);
      setApps((prev) => prev.map((a) => (a._id === id ? { ...a, status: prevStatus } : a)));
    }
  };

  // ── Derived ──
  const filtered = apps.filter((a) =>
    !search ||
    a.company.toLowerCase().includes(search.toLowerCase()) ||
    a.role.toLowerCase().includes(search.toLowerCase())
  );
  const byStatus = (s: ApplicationStatus) => filtered.filter((a) => a.status === s);
  const stats = {
    total:      apps.length,
    active:     apps.filter((a) => a.status !== 'Rejected').length,
    interviews: apps.filter((a) => a.status === 'Interview').length,
    offers:     apps.filter((a) => a.status === 'Offer').length,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${T.scrollThumb(theme)}; border-radius: 4px; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
        .fade-in { animation: fadeIn 0.35s ease forwards; }
      `}</style>

      <div className={`min-h-screen font-['DM_Sans'] transition-colors duration-300 ${T.page(theme)}`}>

        {/* ── Navbar ── */}
        <nav className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${T.nav(theme)}`}>
          <div className="flex h-14 sm:h-[60px] items-center justify-between px-4 sm:px-8">

            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 sm:h-[30px] sm:w-[30px] items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-amber-500">
                <Briefcase size={14} className="text-[#0a0a0f]" />
              </div>
              <span className={`font-['Syne'] text-sm sm:text-base font-extrabold tracking-tight ${T.heading(theme)}`}>JobTrackr</span>
            </div>

            {/* Desktop right */}
            <div className="hidden sm:flex items-center gap-2.5">
              <div className="relative">
                <Search size={13} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…"
                  className={`w-44 rounded-lg border py-1.5 pl-7 pr-3 font-['DM_Sans'] text-[13px] outline-none transition-colors ${T.navInput(theme)}`} />
              </div>
              <button onClick={() => { setDefaultStatus('Applied'); setShowForm(true); }}
                className="flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 font-['Syne'] text-[13px] font-bold text-[#0a0a0f] hover:opacity-90 transition-opacity">
                <Plus size={14} /> Add Application
              </button>
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
              <div className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 ${T.userChip(theme)}`}>
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-amber-500 font-['Syne'] text-[11px] font-bold text-[#0a0a0f]">
                  {(session?.user?.name || session?.user?.email || 'U').charAt(0).toUpperCase()}
                </div>
                <span className={`font-['DM_Sans'] text-xs ${T.userText(theme)}`}>
                  {session?.user?.name || session?.user?.email?.split('@')[0]}
                </span>
              </div>
              <button onClick={() => signOut({ callbackUrl: '/sign-in' })} title="Sign out"
                className="rounded-lg p-1.5 text-slate-500 hover:text-red-400 transition-colors">
                <LogOut size={15} />
              </button>
            </div>

            {/* Mobile right */}
            <div className="flex sm:hidden items-center gap-1.5">
              <button onClick={() => setShowSearch((v) => !v)} className={`rounded-lg p-2 ${T.themeBtn(theme)}`}>
                <Search size={16} />
              </button>
              <ThemeToggle theme={theme} onToggle={toggleTheme} />
              <button onClick={() => { setDefaultStatus('Applied'); setShowForm(true); }}
                className="flex items-center gap-1 rounded-lg bg-amber-400 px-3 py-1.5 font-['Syne'] text-xs font-bold text-[#0a0a0f]">
                <Plus size={13} /> Add
              </button>
              <button onClick={() => signOut({ callbackUrl: '/sign-in' })} className="rounded-lg p-2 text-slate-500 hover:text-red-400">
                <LogOut size={15} />
              </button>
            </div>
          </div>

          {showSearch && (
            <div className="sm:hidden px-4 pb-3">
              <div className="relative">
                <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search company or role…"
                  className={`w-full rounded-lg border py-2 pl-8 pr-3 font-['DM_Sans'] text-sm outline-none ${T.navInput(theme)}`} />
              </div>
            </div>
          )}
        </nav>

        {/* ── Body ── */}
        <div className="mx-auto max-w-[1600px] px-4 sm:px-8 py-5 sm:py-7">

          <div className="mb-5 sm:mb-7 fade-in">
            <h1 className={`font-['Syne'] text-2xl sm:text-[28px] font-extrabold tracking-tight ${T.heading(theme)}`}>Your Applications</h1>
            <p className={`mt-1 font-['DM_Sans'] text-sm ${T.subheading(theme)}`}>Track every opportunity. Let AI do the heavy lifting.</p>
          </div>

          <div className="mb-5 sm:mb-7 grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-4 fade-in">
            <StatCard label="Total Applied"  value={stats.total}      icon={FileText}  colorClass="text-blue-400"    bgClass="bg-blue-500/20"    hoverBorderClass="hover:border-blue-500/40"    theme={theme} />
            <StatCard label="Active"         value={stats.active}     icon={Clock}     colorClass="text-amber-400"   bgClass="bg-amber-500/20"   hoverBorderClass="hover:border-amber-500/40"   theme={theme} />
            <StatCard label="Interviews"     value={stats.interviews} icon={BarChart2} colorClass="text-violet-400"  bgClass="bg-violet-500/20"  hoverBorderClass="hover:border-violet-500/40"  theme={theme} />
            <StatCard label="Offers"         value={stats.offers}     icon={Award}     colorClass="text-emerald-400" bgClass="bg-emerald-500/20" hoverBorderClass="hover:border-emerald-500/40" theme={theme} />
          </div>

          {fetchError && (
            <div className={`mb-4 flex items-center gap-2 rounded-xl border px-4 py-3 font-['DM_Sans'] text-sm text-red-400 ${T.errBorder(theme)}`}>
              <X size={14} className="shrink-0" /> {fetchError}
              <button onClick={fetchApps} className="ml-auto text-xs text-red-300 underline hover:text-red-200">Retry</button>
            </div>
          )}

          {loading ? (
            <div className={`flex h-60 items-center justify-center gap-3 font-['DM_Sans'] ${T.loadText(theme)}`}>
              <Loader2 size={20} className="animate-spin" /> Loading applications…
            </div>
          ) : (
            <>
              {/* Desktop kanban */}
              <div className="hidden md:flex gap-3.5 overflow-x-auto pb-4 fade-in">
                {COLUMNS.map((col) => (
                  <KanbanColumn key={col.id} col={col} cards={byStatus(col.id)}
                    onEdit={(app) => setEditApp(app)}
                    onDelete={deleteApp}
                    onDragStart={onDragStart}
                    onDrop={onDrop}
                    onAddClick={(status) => { setDefaultStatus(status); setShowForm(true); }}
                    theme={theme}
                  />
                ))}
              </div>

              {/* Mobile accordion */}
              <div className="md:hidden fade-in">
                <MobileCardList
                  apps={filtered}
                  onEdit={(app) => setEditApp(app)}
                  onDelete={deleteApp}
                  onAddClick={(status) => { setDefaultStatus(status); setShowForm(true); }}
                  theme={theme}
                />
              </div>
            </>
          )}

          {!loading && apps.length === 0 && !fetchError && (
            <div className="fade-in py-14 text-center">
              <Briefcase size={36} className={`mx-auto mb-4 ${T.emptyIcon(theme)}`} />
              <div className={`font-['Syne'] text-lg font-bold ${T.emptyTitle(theme)}`}>No applications yet</div>
              <p className={`mt-1 mb-5 font-['DM_Sans'] text-sm ${T.emptyText(theme)}`}>Add your first application to get started</p>
              <button onClick={() => setShowForm(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 font-['Syne'] text-sm font-bold text-[#0a0a0f] hover:opacity-90 transition-opacity">
                <Plus size={16} /> Add Application
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showForm && (
        <AppFormModal initial={{ status: defaultStatus }} onSave={createApp} onClose={() => setShowForm(false)} theme={theme} />
      )}
      {editApp && !detailApp && (
        <AppFormModal initial={editApp} onSave={updateApp} onClose={() => setEditApp(null)} theme={theme} />
      )}
      {detailApp && (
        <DetailModal app={detailApp} onClose={() => setDetailApp(null)}
          onEdit={() => { setEditApp(detailApp); setDetailApp(null); }} theme={theme} />
      )}
    </>
  );
}