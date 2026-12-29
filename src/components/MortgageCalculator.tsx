import React, { useMemo, useState } from 'react';
import { FLOOR_TIERS } from '../data/residences';

interface Props {
  initialPrice: number;
  initialSqFt: number;
}

// Official British Columbia Property Transfer Tax (PTT) brackets
function computeBcPtt(price: number): number {
  let tax = 0;
  if (price > 0) tax += Math.min(price, 200000) * 0.01;
  if (price > 200000) tax += Math.min(price - 200000, 1800000) * 0.02;
  if (price > 2000000) tax += Math.min(price - 2000000, 1000000) * 0.03;
  if (price > 3000000) tax += (price - 3000000) * 0.05;
  return Math.round(tax);
}

// Canadian semi-annual compounding mortgage payment formula
function computeCanadianMonthlyPayment(principal: number, annualRatePct: number, years: number): number {
  if (principal <= 0) return 0;
  const r = annualRatePct / 100;
  const effectiveMonthly = Math.pow(1 + r / 2, 1 / 6) - 1;
  const n = years * 12;
  if (effectiveMonthly === 0) return principal / n;
  return (principal * (effectiveMonthly * Math.pow(1 + effectiveMonthly, n))) / (Math.pow(1 + effectiveMonthly, n) - 1);
}

const fmtCad = (n: number) =>
  new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n);

export const MortgageCalculator: React.FC<Props> = ({ initialPrice, initialSqFt }) => {
  const [price, setPrice] = useState<number>(initialPrice);
  const [sqFt, setSqFt] = useState<number>(initialSqFt);
  const [downPct, setDownPct] = useState<number>(25);
  const [rate, setRate] = useState<number>(4.85);
  const [amortYears, setAmortYears] = useState<25 | 30>(25);

  React.useEffect(() => {
    setPrice(initialPrice);
    setSqFt(initialSqFt);
  }, [initialPrice, initialSqFt]);

  const metrics = useMemo(() => {
    const downPayment = Math.round(price * (downPct / 100));
    const principal = Math.max(0, price - downPayment);
    const monthlyMortgage = Math.round(computeCanadianMonthlyPayment(principal, rate, amortYears));
    const monthlyStrata = Math.round(sqFt * 1.15);
    const monthlyPropTax = Math.round((price * 0.00297) / 12);
    const totalMonthly = monthlyMortgage + monthlyStrata + monthlyPropTax;
    const bcPtt = computeBcPtt(price);
    const closingCash = downPayment + bcPtt + 6500; // legal + title estimate

    return {
      downPayment,
      principal,
      monthlyMortgage,
      monthlyStrata,
      monthlyPropTax,
      totalMonthly,
      bcPtt,
      closingCash,
    };
  }, [price, sqFt, downPct, rate, amortYears]);

  return (
    <section id="calculator" className="bg-travertine text-ink py-20 sm:py-28 border-b hairline-light">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-brass mb-3">
              04 / Canadian Financing &amp; BC Closing Estimator
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.05]">
              Ownership &amp; Affordability
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-stone font-light leading-relaxed">
              Calibrated for British Columbia luxury acquisitions — incorporating Canadian semi-annual mortgage compounding, tiered BC Property Transfer Tax, and Coal Harbour strata estimates.
            </p>
          </div>
        </div>

        {/* Quick Residence Presets */}
        <div className="flex flex-wrap gap-2 mb-8">
          {FLOOR_TIERS.map((tier) => {
            const active = price === tier.priceCad;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => {
                  setPrice(tier.priceCad);
                  setSqFt(tier.interiorSqFt);
                }}
                className={`px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] border transition-colors ${
                  active
                    ? 'bg-ink text-travertine border-ink'
                    : 'bg-limestone text-stone border-ink/15 hover:border-brass hover:text-ink'
                }`}
              >
                {tier.levels} · {tier.priceLabel}
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          {/* Controls Column */}
          <div className="lg:col-span-7 bg-limestone border border-ink/12 p-6 sm:p-8 space-y-7">
            <div>
              <div className="flex justify-between items-baseline mb-2.5">
                <label htmlFor="calc-price" className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone">
                  Purchase Price (CAD)
                </label>
                <span className="font-serif text-2xl sm:text-3xl text-ink">{fmtCad(price)}</span>
              </div>
              <input
                id="calc-price"
                type="range"
                min={2000000}
                max={20000000}
                step={50000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="editorial-range"
              />
              <div className="flex justify-between font-mono text-[10px] text-stone mt-1.5">
                <span>$2.0M</span>
                <span>$10.0M</span>
                <span>$20.0M</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-baseline mb-2.5">
                <label htmlFor="calc-down" className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone">
                  Down Payment ({downPct}%)
                </label>
                <span className="font-mono text-base text-ink">{fmtCad(metrics.downPayment)}</span>
              </div>
              <input
                id="calc-down"
                type="range"
                min={20}
                max={60}
                step={5}
                value={downPct}
                onChange={(e) => setDownPct(Number(e.target.value))}
                className="editorial-range"
              />
              <div className="flex justify-between font-mono text-[10px] text-stone mt-1.5">
                <span>20% Min (≥$1.5M BC)</span>
                <span>40%</span>
                <span>60%</span>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between items-baseline mb-2.5">
                  <label htmlFor="calc-rate" className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone">
                    Interest Rate (5-Yr Fixed)
                  </label>
                  <span className="font-mono text-base text-ink">{rate.toFixed(2)}%</span>
                </div>
                <input
                  id="calc-rate"
                  type="range"
                  min={3.25}
                  max={7.5}
                  step={0.05}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="editorial-range"
                />
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-stone mb-2.5">
                  Amortization Period
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {([25, 30] as const).map((yrs) => (
                    <button
                      key={yrs}
                      type="button"
                      onClick={() => setAmortYears(yrs)}
                      className={`py-2 font-mono text-xs uppercase tracking-[0.14em] border transition-colors ${
                        amortYears === yrs
                          ? 'bg-ink text-travertine border-ink'
                          : 'bg-travertine text-stone border-ink/15 hover:border-brass'
                      }`}
                    >
                      {yrs} Years
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Summary Column */}
          <div className="lg:col-span-5 bg-obsidian text-travertine p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-bronze">
                Estimated Monthly Ownership
              </p>
              <p className="font-serif text-4xl sm:text-5xl font-light text-travertine mt-2">
                {fmtCad(metrics.totalMonthly)}
                <span className="font-mono text-xs text-travertine/55 ml-2">/ MO</span>
              </p>

              <div className="mt-6 pt-5 border-t hairline-dark space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-travertine/70 font-light">Principal &amp; Interest (Semi-Annual)</span>
                  <span className="font-mono">{fmtCad(metrics.monthlyMortgage)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-travertine/70 font-light">Est. Strata ({sqFt.toLocaleString()} sq ft × $1.15)</span>
                  <span className="font-mono">{fmtCad(metrics.monthlyStrata)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-travertine/70 font-light">Est. City of Vancouver Property Tax</span>
                  <span className="font-mono">{fmtCad(metrics.monthlyPropTax)}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t hairline-dark space-y-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bronze">
                BC Closing &amp; Transfer Summary
              </p>
              <div className="flex justify-between text-sm">
                <span className="text-travertine/70 font-light">Mortgage Principal</span>
                <span className="font-mono">{fmtCad(metrics.principal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-travertine/70 font-light">BC Property Transfer Tax (Tiered 1–5%)</span>
                <span className="font-mono text-bronze">{fmtCad(metrics.bcPtt)}</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t hairline-dark">
                <span className="text-travertine font-medium">Total Est. Cash at Closing</span>
                <span className="font-mono text-travertine">{fmtCad(metrics.closingCash)}</span>
              </div>
              <p className="text-[11px] text-travertine/45 pt-2 leading-relaxed">
                Illustrative estimate only. Private wealth mortgage introductions available through our Coal Harbour client desk.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
