import React from 'react';
import { Calculator, LineChart, Percent, ArrowRight } from 'lucide-react';
import { tabLink } from '../navLink';

const TOOLS = [
  {
    id: 'tool-elasticity',
    title: 'Price Elasticity Calculator',
    description: 'Get price elasticity of demand from two price and volume points, plus the break-even volume for a price increase.',
    Icon: Percent,
  },
  {
    id: 'tool-promo',
    title: 'Promotion ROI Calculator',
    description: 'Find out if a promotion made money after subsidised baseline, cannibalisation and the post-promotion dip.',
    Icon: Calculator,
  },
  {
    id: 'simulator',
    title: 'RGM Pricing Simulator',
    description: 'Model a price change with elasticity, trade spend and cost of goods, and see the impact on volume, revenue and profit.',
    Icon: LineChart,
  },
];

export const ToolsHub: React.FC<{ onNavigate: (tabId: string) => void }> = ({ onNavigate }) => (
  <section className="pt-28 pb-16 bg-white dark:bg-slate-950">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      <header className="text-center space-y-3 max-w-3xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">Free tools</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Free Revenue Growth Management Calculators
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
          Practical pricing and promotion calculators for revenue managers, category managers and analysts in CPG and
          FMCG. Free, no sign-up, nothing you type leaves your browser.
        </p>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TOOLS.map(({ id, title, description, Icon }) => (
          <a
            key={id}
            {...tabLink(id, onNavigate)}
            className="group rounded-2xl border border-slate-200 dark:border-slate-800 p-6 bg-slate-50 dark:bg-slate-900 hover:border-blue-500/60 hover:shadow-lg transition-all flex flex-col"
          >
            <Icon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600">{title}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 flex-grow">{description}</p>
            <span className="mt-4 text-sm font-semibold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1">
              Open tool <ArrowRight className="w-4 h-4" />
            </span>
          </a>
        ))}
      </div>
    </div>
  </section>
);
