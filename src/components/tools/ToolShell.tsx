import React from 'react';
import { ArrowRight } from 'lucide-react';
import { tabLink } from '../navLink';

/** Shared layout for free tool pages: heading, intro, the tool, explainer, and a consulting CTA. */
export const ToolShell: React.FC<{
  eyebrow: string;
  title: string;
  intro: React.ReactNode;
  children: React.ReactNode;
  explainer: React.ReactNode;
  onNavigate: (tabId: string) => void;
}> = ({ eyebrow, title, intro, children, explainer, onNavigate }) => (
  <section className="pt-28 pb-16 bg-white dark:bg-slate-950">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 dark:text-slate-400">
        <a {...tabLink('about', onNavigate)} className="hover:text-blue-600">Home</a>
        <span className="mx-2">/</span>
        <a {...tabLink('tools', onNavigate)} className="hover:text-blue-600">Free Tools</a>
        <span className="mx-2">/</span>
        <span className="text-slate-700 dark:text-slate-300">{title}</span>
      </nav>

      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">{eyebrow}</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">{title}</h1>
        <div className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-3xl">{intro}</div>
      </header>

      {children}

      <article className="prose-tool space-y-4 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300 max-w-3xl">
        {explainer}
      </article>

      <aside className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-bold text-slate-900 dark:text-white">Want this done properly on your own data?</p>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            I help CPG and FMCG teams build elasticity models, promotion post-event analysis and pricing simulators.
          </p>
        </div>
        <a
          {...tabLink('contact', onNavigate)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shrink-0"
        >
          Get in touch <ArrowRight className="w-4 h-4" />
        </a>
      </aside>
    </div>
  </section>
);

export const Field: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  suffix?: string;
  hint?: string;
}> = ({ label, value, onChange, step = 1, min, suffix, hint }) => (
  <label className="block space-y-1">
    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</span>
    <div className="flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus-within:ring-2 focus-within:ring-blue-500">
      <input
        type="number"
        inputMode="decimal"
        value={Number.isFinite(value) ? value : ''}
        step={step}
        min={min}
        onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
        className="w-full bg-transparent px-3 py-2 text-sm font-mono text-slate-900 dark:text-white outline-none"
      />
      {suffix && <span className="px-3 text-xs text-slate-500">{suffix}</span>}
    </div>
    {hint && <span className="block text-[11px] text-slate-500 dark:text-slate-400">{hint}</span>}
  </label>
);

export const Stat: React.FC<{ label: string; value: string; tone?: 'good' | 'bad' | 'neutral'; note?: string }> = ({
  label,
  value,
  tone = 'neutral',
  note,
}) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
    <p
      className={`text-2xl font-extrabold font-mono mt-1 ${
        tone === 'good' ? 'text-emerald-600 dark:text-emerald-400' : tone === 'bad' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'
      }`}
    >
      {value}
    </p>
    {note && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{note}</p>}
  </div>
);

export const fmtPct = (x: number, digits = 1) => (Number.isFinite(x) ? `${x > 0 ? '+' : ''}${x.toFixed(digits)}%` : '–');
export const fmtNum = (x: number, digits = 0) =>
  Number.isFinite(x) ? x.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits }) : '–';
export const fmtMoney = (x: number) =>
  Number.isFinite(x) ? `${x < 0 ? '-' : ''}$${Math.abs(x).toLocaleString('en-US', { maximumFractionDigits: 0 })}` : '–';
