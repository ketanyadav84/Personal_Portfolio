import React, { useState } from 'react';
import { Field, Stat, ToolShell, fmtMoney, fmtNum, fmtPct } from './ToolShell';
import { tabLink } from '../navLink';

export interface PromoInputs {
  regularPrice: number;
  unitCost: number;
  discountPct: number;
  baselineUnits: number; // per week, without the promotion
  promoUnits: number; // per week, during the promotion
  weeks: number;
  fixedCost: number; // display, feature, slotting fees for the whole event
  cannibalPct: number; // % of extra units taken from your own other products
  dipPct: number; // % of extra units lost in the weeks after (pantry loading)
}

export function promoRoi(i: PromoInputs) {
  const promoPrice = i.regularPrice * (1 - i.discountPct / 100);
  const regMargin = i.regularPrice - i.unitCost;
  const promoMargin = promoPrice - i.unitCost;
  const baseline = i.baselineUnits * i.weeks;
  const sold = i.promoUnits * i.weeks;
  const grossLift = sold - baseline;
  const leak = (i.cannibalPct + i.dipPct) / 100;
  const netIncrementalUnits = grossLift * (1 - leak);

  const profitWithPromo = sold * promoMargin - i.fixedCost;
  const profitWithout = baseline * regMargin;
  const lostElsewhere = grossLift * leak * regMargin;
  const incrementalProfit = profitWithPromo - profitWithout - lostElsewhere;

  const discountCost = sold * (i.regularPrice - promoPrice);
  const subsidisedBaseline = baseline * (i.regularPrice - promoPrice);
  const investment = discountCost + i.fixedCost;
  const roi = investment > 0 ? incrementalProfit / investment : NaN;

  // Weekly promo units needed for incremental profit = 0.
  const denom = promoMargin - leak * regMargin;
  const breakEvenUnits = denom > 0 ? (i.fixedCost / i.weeks + i.baselineUnits * regMargin * (1 - leak)) / denom : NaN;
  const breakEvenLiftPct = (breakEvenUnits / i.baselineUnits - 1) * 100;
  const actualLiftPct = (i.promoUnits / i.baselineUnits - 1) * 100;

  return {
    promoPrice,
    netIncrementalUnits,
    incrementalProfit,
    investment,
    subsidisedBaseline,
    roi,
    breakEvenLiftPct,
    actualLiftPct,
  };
}

export const PromoRoiCalculator: React.FC<{ onNavigate: (tabId: string) => void }> = ({ onNavigate }) => {
  const [inputs, setInputs] = useState<PromoInputs>({
    regularPrice: 5,
    unitCost: 3,
    discountPct: 20,
    baselineUnits: 1000,
    promoUnits: 1800,
    weeks: 2,
    fixedCost: 1500,
    cannibalPct: 15,
    dipPct: 10,
  });
  const set = (k: keyof PromoInputs) => (v: number) => setInputs((s) => ({ ...s, [k]: v }));
  const r = promoRoi(inputs);

  return (
    <ToolShell
      onNavigate={onNavigate}
      eyebrow="Free RGM tool"
      title="Promotion ROI Calculator"
      intro={
        <p>
          Work out whether a price promotion actually made money. Enter baseline and promoted sales, the discount and
          event costs, and allow for cannibalisation and the post-promotion dip. You get incremental profit, ROI and
          the sales lift you'd need just to break even.
        </p>
      }
      explainer={
        <>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">How promotion ROI is calculated</h2>
          <p>
            <strong>Promotion ROI = incremental profit ÷ promotional investment.</strong> Incremental profit is the
            profit made with the promotion minus the profit you'd have made anyway at the regular price, minus the
            profit lost on your other products (cannibalisation) and in the weeks after (the post-promotion dip, when
            shoppers who stocked up buy less). Investment is the discount given on every unit sold plus fixed costs
            such as display and feature fees.
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">Why so many promotions lose money</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Subsidised baseline:</strong> the discount also goes to shoppers who would have bought at full
              price. That cost is usually the biggest part of the investment.
            </li>
            <li>
              <strong>Promoted volume isn't incremental volume.</strong> Some of the uplift is taken from your own
              products or pulled forward from future weeks.
            </li>
            <li>
              <strong>Deep discounts need very large lifts.</strong> Check the break-even lift above: at thin margins a
              20% discount can need sales to more than double just to stand still.
            </li>
          </ul>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">Estimating baseline and leakage</h2>
          <p>
            Baseline is best estimated from comparable non-promoted weeks, adjusted for seasonality. Cannibalisation
            and dip are hard to see from one event; post-event analysis across many promotions, or a simple control
            store comparison, gives far better numbers than a guess. If you don't know them, try 10 to 30% combined
            and see how sensitive the answer is.
          </p>
          <p>
            Related: the{' '}
            <a {...tabLink('tool-elasticity', onNavigate)} className="text-blue-600 dark:text-blue-400 underline">price elasticity calculator</a>{' '}
            and the article on{' '}
            <a href="/blog/measuring-promotion-roi-avoiding-trade-spend-traps" className="text-blue-600 dark:text-blue-400 underline">
              avoiding trade spend traps
            </a>.
          </p>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 bg-white dark:bg-slate-950 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Your promotion</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Regular price" value={inputs.regularPrice} onChange={set('regularPrice')} step={0.01} min={0} />
            <Field label="Variable cost per unit" value={inputs.unitCost} onChange={set('unitCost')} step={0.01} min={0} />
            <Field label="Discount" value={inputs.discountPct} onChange={set('discountPct')} suffix="%" min={0} />
            <Field label="Promotion length" value={inputs.weeks} onChange={set('weeks')} suffix="weeks" min={1} />
            <Field label="Baseline units per week" value={inputs.baselineUnits} onChange={set('baselineUnits')} step={50} min={0} hint="Expected sales without the promotion" />
            <Field label="Promoted units per week" value={inputs.promoUnits} onChange={set('promoUnits')} step={50} min={0} hint="Actual or forecast sales on promotion" />
            <Field label="Fixed event costs" value={inputs.fixedCost} onChange={set('fixedCost')} step={100} min={0} hint="Display, feature, listing fees" />
            <div />
            <Field label="Cannibalisation" value={inputs.cannibalPct} onChange={set('cannibalPct')} suffix="%" min={0} hint="Share of extra units taken from your other products" />
            <Field label="Post-promotion dip" value={inputs.dipPct} onChange={set('dipPct')} suffix="%" min={0} hint="Share of extra units lost after the event" />
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Promotion ROI" value={Number.isFinite(r.roi) ? fmtPct(r.roi * 100, 0) : '–'} tone={r.roi >= 0 ? 'good' : 'bad'} note="Incremental profit ÷ investment" />
            <Stat label="Incremental profit" value={fmtMoney(r.incrementalProfit)} tone={r.incrementalProfit >= 0 ? 'good' : 'bad'} />
            <Stat label="Total investment" value={fmtMoney(r.investment)} note={`of which ${fmtMoney(r.subsidisedBaseline)} subsidises baseline sales`} />
            <Stat label="Net incremental units" value={fmtNum(r.netIncrementalUnits)} />
            <Stat label="Actual sales lift" value={fmtPct(r.actualLiftPct, 0)} />
            <Stat
              label="Lift needed to break even"
              value={Number.isFinite(r.breakEvenLiftPct) ? fmtPct(r.breakEvenLiftPct, 0) : 'Not possible'}
              tone={Number.isFinite(r.breakEvenLiftPct) && r.actualLiftPct >= r.breakEvenLiftPct ? 'good' : 'bad'}
              note={Number.isFinite(r.breakEvenLiftPct) ? undefined : 'Promo margin is too thin to recover the cost'}
            />
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            {r.incrementalProfit >= 0
              ? `This promotion adds ${fmtMoney(r.incrementalProfit)} of profit, returning ${fmtNum(r.roi * 100)} cents per dollar invested.`
              : `This promotion loses ${fmtMoney(-r.incrementalProfit)} versus not promoting. It would need a ${fmtPct(r.breakEvenLiftPct, 0)} lift to break even, against ${fmtPct(r.actualLiftPct, 0)} achieved.`}
          </p>
        </div>
      </div>
    </ToolShell>
  );
};
