import React from 'react';
import { ShoppingBag, ArrowLeft, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const STEP_MAP = {
  listing: { step: 1, label: 'Catalog' },
  bag: { step: 2, label: 'Bag' },
  coupons: { step: 3, label: 'Coupons' },
  checkout: { step: 4, label: 'Checkout' },
  success: { step: 5, label: 'Confirmed' },
};

export default function Header() {
  const { screen, navigate, totals } = useStore();
  const current = STEP_MAP[screen] || STEP_MAP.listing;

  const handleBack = () => {
    if (screen === 'coupons') navigate('bag');
    else if (screen === 'checkout') navigate('bag');
    else if (screen === 'bag') navigate('listing');
    else if (screen === 'success') navigate('listing');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink/15 bg-bone/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {screen !== 'listing' && (
            <button
              onClick={handleBack}
              aria-label="Go back"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 bg-paper text-ink transition hover:border-ink hover:bg-ink hover:text-bone focus:outline-none focus:ring-2 focus:ring-vermilion"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => navigate('listing')}
            className="flex items-center gap-2 text-left focus:outline-none focus:ring-2 focus:ring-vermilion rounded-md"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-acid">
              <Zap className="h-4 w-4 fill-current" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              KINETIC<span className="text-vermilion">.</span>
            </span>
          </button>
        </div>

        {/* Step Indicator */}
        <div className="hidden md:flex items-center gap-1.5 font-mono text-xs">
          {[1, 2, 3, 4, 5].map((n) => (
            <React.Fragment key={n}>
              <span
                className={`flex h-6 items-center rounded-full px-2.5 font-medium transition ${
                  current.step === n
                    ? 'bg-ink text-bone'
                    : current.step > n
                    ? 'bg-acid/60 text-ink'
                    : 'bg-line/70 text-muted'
                }`}
              >
                0{n}
              </span>
              {n < 5 && <span className="h-px w-3 bg-ink/20" />}
            </React.Fragment>
          ))}
        </div>

        {/* Bag Button */}
        <button
          onClick={() => navigate('bag')}
          aria-label={`Open bag with ${totals.itemCount} items`}
          className="group relative flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-3.5 py-1.5 text-sm font-semibold text-ink shadow-[2px_2px_0_0_#141413] transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_#141413] active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-vermilion"
        >
          <ShoppingBag className="h-4 w-4" />
          <span className="hidden sm:inline">Bag</span>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-vermilion px-1.5 font-mono text-[11px] font-bold text-white tabular-nums">
            {totals.itemCount}
          </span>
        </button>
      </div>
    </header>
  );
}
