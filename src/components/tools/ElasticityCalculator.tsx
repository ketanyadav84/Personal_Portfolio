import React, { useState } from 'react';
import { Field, Stat, ToolShell, fmtNum, fmtPct } from './ToolShell';
import { tabLink } from '../navLink';

/** Arc (midpoint) price elasticity of demand. */
export function arcElasticity(p1: number, q1: number, p2: number, q2: number): number {
  const dq = (q2 - q1) / ((q1 + q2) / 2);
  const dp = (p2 - p1) / ((p1 + p2) / 2);
  return dp === 0 ? NaN : dq / dp;
}

/** Simple (point-to-point) elasticity: %ΔQ / %ΔP using the starting point as base. */
export function simpleElasticity(p1: number, q1: number, p2: number, q2: number): number {
  const dp = (p2 - p1) / p1;
  return dp === 0 ? NaN : (q2 - q1) / q1 / dp;
}

/**
 * Break-even volume change for a price change, given contribution margin.
 * A price change of x (as a fraction) on a margin m keeps profit flat when volume changes by -x / (m + x).
 */
export function breakEvenVolumeChange(priceChangePct: number, marginPct: number): number {
  const x = priceChangePct / 100;
  const m = marginPct / 100;
  return m + x === 0 ? NaN : (-x / (m + x)) * 100;
}

function interpret(e: number): string {
  if (!Number.isFinite(e)) return 'Enter two different prices to calculate elasticity.';
  const a = Math.abs(e);
  if (e > 0) return 'Positive elasticity: volume moved in the same direction as price. Usually a sign that something else changed (promotion, distribution, seasonality), not a true price effect.';
  if (a < 1) return 'Inelastic demand: volume falls proportionally less than price rises, so a price increase raises revenue.';
  if (a === 1) return 'Unit elastic: revenue stays flat when price changes.';
  return 'Elastic demand: volume falls proportionally more than price rises, so a price increase lowers revenue (and may still raise profit if margins are thin).';
}

export const ElasticityCalculator: React.FC<{ onNavigate: (tabId: string) => void }> = ({ onNavigate }) => {
  const [p1, setP1] = useState(2.0);
  const [q1, setQ1] = useState(10000);
  const [p2, setP2] = useState(2.2);
  const [q2, setQ2] = useState(9200);
  const [margin, setMargin] = useState(40);

  const arc = arcElasticity(p1, q1, p2, q2);
  const simple = simpleElasticity(p1, q1, p2, q2);
  const priceChg = ((p2 - p1) / p1) * 100;
  const volChg = ((q2 - q1) / q1) * 100;
  const revChg = ((p2 * q2 - p1 * q1) / (p1 * q1)) * 100;
  const breakEven = breakEvenVolumeChange(priceChg, margin);
  const profitChg = (() => {
    const unitCost = p1 * (1 - margin / 100);
    const before = (p1 - unitCost) * q1;
    const after = (p2 - unitCost) * q2;
    return ((after - before) / before) * 100;
  })();

  return (
    <ToolShell
      onNavigate={onNavigate}
      eyebrow="Free RGM tool"
      title="Price Elasticity of Demand Calculator"
      intro={
        <p>
          Enter a price and volume before and after a price change to get the price elasticity of demand, using both
          the midpoint (arc) formula and the simple percentage formula. Add your margin to see whether the change
          made or lost profit, and how much volume you could afford to lose.
        </p>
      }
      explainer={
        <>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">How price elasticity is calculated</h2>
          <p>
            <strong>Price elasticity of demand</strong> measures how much volume changes when price changes:
            elasticity = % change in quantity ÷ % change in price. An elasticity of −1.5 means a 1% price increase
            cuts volume by about 1.5%.
          </p>
          <p>
            The <strong>midpoint (arc) formula</strong> divides each change by the average of the two values, so you
            get the same answer whether price went up or down. The <strong>simple formula</strong> divides by the
            starting value. For small changes they're close; for large changes, the arc formula is the fairer
            measure.
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">Break-even volume for a price increase</h2>
          <p>
            Profit stays flat after a price change of <em>x</em> when volume changes by <code>−x ÷ (margin + x)</code>.
            With a 40% margin, a 10% price increase breaks even if volume falls by no more than 20% (10 ÷ 50). This
            is often more useful in a pricing discussion than the elasticity itself, because it tells you how much
            volume you can afford to lose.
          </p>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">Caveats from practice</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Two data points rarely give a true elasticity. Promotions, distribution gains, competitor moves and
              seasonality all move volume too. In real RGM work, elasticities come from regression models on weekly
              store or retailer data that control for those factors.
            </li>
            <li>Elasticity differs by channel, pack size and price tier, so one number per brand hides a lot.</li>
            <li>Crossing a psychological price point (for example 99 to 105) can produce a much bigger drop than the model predicts.</li>
          </ul>
          <p>
            Want to test full scenarios with trade spend and cost of goods? Try the{' '}
            <a {...tabLink('simulator', onNavigate)} className="text-blue-600 dark:text-blue-400 underline">RGM pricing simulator</a>{' '}
            or the{' '}
            <a {...tabLink('tool-promo', onNavigate)} className="text-blue-600 dark:text-blue-400 underline">promotion ROI calculator</a>.
          </p>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 bg-white dark:bg-slate-950 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Your numbers</h2>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price before" value={p1} onChange={setP1} step={0.01} min={0} />
            <Field label="Units before" value={q1} onChange={setQ1} step={100} min={0} />
            <Field label="Price after" value={p2} onChange={setP2} step={0.01} min={0} />
            <Field label="Units after" value={q2} onChange={setQ2} step={100} min={0} />
          </div>
          <Field
            label="Contribution margin at the old price"
            value={margin}
            onChange={setMargin}
            step={1}
            suffix="%"
            hint="(Price − variable cost) ÷ price. Used for the profit and break-even results."
          />
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Elasticity (arc / midpoint)" value={fmtNum(arc, 2)} />
            <Stat label="Elasticity (simple)" value={fmtNum(simple, 2)} />
            <Stat label="Price change" value={fmtPct(priceChg)} />
            <Stat label="Volume change" value={fmtPct(volChg)} />
            <Stat label="Revenue change" value={fmtPct(revChg)} tone={revChg >= 0 ? 'good' : 'bad'} />
            <Stat label="Profit change" value={fmtPct(profitChg)} tone={profitChg >= 0 ? 'good' : 'bad'} />
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-700 dark:text-slate-300 space-y-2">
            <p>{interpret(arc)}</p>
            {Number.isFinite(breakEven) && priceChg !== 0 && (
              <p>
                <strong>Break-even:</strong> at a {fmtNum(margin)}% margin, a {fmtPct(priceChg)} price change keeps profit
                flat if volume changes by {fmtPct(breakEven)}. Actual volume change was {fmtPct(volChg)}.
              </p>
            )}
          </div>
        </div>
      </div>
    </ToolShell>
  );
};
