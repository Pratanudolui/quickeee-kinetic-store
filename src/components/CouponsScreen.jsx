import React, { useState, useMemo } from 'react';
import { Tag, Check, Copy, ChevronDown, ChevronUp, AlertCircle, Lock } from 'lucide-react';
import { COUPONS, calculateCouponDiscount } from '../data/coupons';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export default function CouponsScreen() {
  const { totals, appliedCoupon, applyCoupon, navigate } = useStore();
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState('');
  const [expandedCode, setExpandedCode] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  const { available, unavailable, bestCode } = useMemo(() => {
    const avail = [];
    const unavail = [];
    let best = null;
    let bestSaving = 0;

    COUPONS.forEach((c) => {
      if (totals.subtotal >= c.minOrder) {
        const saving = calculateCouponDiscount(c, totals.subtotal);
        avail.push({ ...c, saving });
        if (saving > bestSaving) {
          bestSaving = saving;
          best = c.code;
        }
      } else {
        unavail.push({
          ...c,
          shortfall: c.minOrder - totals.subtotal,
        });
      }
    });

    avail.sort((a, b) => b.saving - a.saving);
    return { available: avail, unavailable: unavail, bestCode: best };
  }, [totals.subtotal]);

  const handleApply = (coupon) => {
    applyCoupon(coupon);
    navigate('bag');
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    setError('');
    const code = manualCode.trim().toUpperCase();
    if (!code) {
      setError('Please enter a coupon code first.');
      return;
    }
    const found = COUPONS.find((c) => c.code === code);
    if (!found) {
      setError(`Code "${code}" is invalid or has expired.`);
      return;
    }
    if (totals.subtotal < found.minOrder) {
      const diff = found.minOrder - totals.subtotal;
      setError(`Add ${formatINR(diff)} more to unlock ${found.code} (min. order ${formatINR(found.minOrder)}).`);
      return;
    }
    handleApply(found);
  };

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Apply Coupon
        </h1>
        <p className="mt-1 text-sm text-muted">
          Bag subtotal: <span className="font-semibold text-ink">{formatINR(totals.subtotal)}</span>. One coupon can be applied per order.
        </p>
      </div>

      {/* Manual Code Entry */}
      <form
        onSubmit={handleManualSubmit}
        className="mb-8 rounded-2xl border-2 border-ink bg-paper p-4 shadow-[4px_4px_0_0_#141413]"
      >
        <label
          htmlFor="coupon-input"
          className="mb-2 block font-mono text-[11px] font-bold uppercase tracking-wider text-muted"
        >
          Have a promo code?
        </label>
        <div className="flex gap-2">
          <input
            id="coupon-input"
            type="text"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value.toUpperCase());
              setError('');
            }}
            placeholder="e.g. FIRST200"
            className="flex-1 rounded-xl border-2 border-ink/20 bg-bone px-4 py-2.5 font-mono text-sm font-bold uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-muted focus:border-ink focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl border-2 border-ink bg-vermilion px-5 py-2.5 text-sm font-bold text-white transition hover:bg-ink"
          >
            Apply
          </button>
        </div>
        {error && (
          <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-red-600">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
      </form>

      {/* Available Coupons */}
      <section className="mb-8">
        <h2 className="mb-3 font-display text-lg font-bold text-ink">
          Available Coupons ({available.length})
        </h2>
        {available.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-paper p-6 text-center text-sm text-muted">
            No coupons unlocked yet. Add more items to your bag to unlock deals below.
          </div>
        ) : (
          <div className="space-y-3">
            {available.map((coupon) => {
              const isApplied = appliedCoupon?.code === coupon.code;
              const isBest = coupon.code === bestCode;
              const isExpanded = expandedCode === coupon.code;

              return (
                <div
                  key={coupon.code}
                  className={`rounded-2xl border-2 bg-paper p-4 transition ${
                    isApplied ? 'border-emerald-600 bg-emerald-50/40' : 'border-ink/15 hover:border-ink'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-ink bg-bone px-2.5 py-1 font-mono text-xs font-bold text-ink">
                          <Tag className="h-3 w-3 text-vermilion" />
                          {coupon.code}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(coupon.code)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-ink"
                        >
                          {copiedCode === coupon.code ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                        {isBest && (
                          <span className="rounded-full bg-acid px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-ink">
                            Best Offer
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-base font-bold text-ink">
                        {coupon.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted">{coupon.description}</p>
                      <p className="mt-1.5 font-mono text-[11px] font-semibold text-emerald-700">
                        Saves {formatINR(coupon.saving)} • Expires {coupon.expiry}
                      </p>
                    </div>

                    <button
                      onClick={() => handleApply(coupon)}
                      className={`rounded-xl border-2 px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                        isApplied
                          ? 'border-emerald-700 bg-emerald-600 text-white'
                          : 'border-ink bg-ink text-bone hover:bg-vermilion hover:border-ink'
                      }`}
                    >
                      {isApplied ? 'Applied' : 'Apply'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedCode(isExpanded ? null : coupon.code)}
                    className="mt-3 flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
                  >
                    {isExpanded ? 'Hide terms' : 'View terms & conditions'}
                    {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  </button>
                  {isExpanded && (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted">
                      {coupon.terms.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Unavailable Coupons */}
      {unavailable.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-lg font-bold text-muted">
            Unavailable ({unavailable.length})
          </h2>
          <div className="space-y-3">
            {unavailable.map((coupon) => (
              <div
                key={coupon.code}
                className="rounded-2xl border border-ink/15 bg-paper/60 p-4 opacity-75"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-ink/30 bg-bone px-2.5 py-1 font-mono text-xs font-bold text-muted">
                      <Lock className="h-3 w-3" />
                      {coupon.code}
                    </span>
                    <h3 className="mt-2 font-display text-base font-bold text-ink/70">
                      {coupon.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted">{coupon.description}</p>
                    <p className="mt-1.5 font-mono text-[11px] font-bold text-vermilion">
                      Add {formatINR(coupon.shortfall)} more to unlock • Min. {formatINR(coupon.minOrder)}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-muted">
                    Exp: {coupon.expiry}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
