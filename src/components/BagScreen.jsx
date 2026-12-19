import React from 'react';
import {
  Minus,
  Plus,
  Trash2,
  Tag,
  ChevronRight,
  Truck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export default function BagScreen() {
  const {
    bag,
    updateQty,
    updateVariant,
    removeFromBag,
    navigate,
    totals,
    appliedCoupon,
    removeCoupon,
  } = useStore();

  if (bag.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center sm:px-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-ink bg-paper shadow-[4px_4px_0_0_#141413]">
          <ShoppingBag className="h-9 w-9 text-vermilion" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-ink">
          Your bag is empty
        </h1>
        <p className="mt-2 max-w-sm text-sm text-muted">
          Looks like you haven’t added any gear yet. Explore the Season 04 catalog and pick your favorites.
        </p>
        <button
          onClick={() => navigate('listing')}
          className="mt-6 rounded-full border-2 border-ink bg-vermilion px-7 py-3 text-sm font-bold text-white shadow-[3px_3px_0_0_#141413] transition hover:-translate-y-0.5"
        >
          Back to Shopping
        </button>
      </main>
    );
  }

  const progressPct = Math.min(
    100,
    Math.round(((totals.freeDeliveryThreshold - totals.amountForFreeDelivery) / totals.freeDeliveryThreshold) * 100)
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            Your Bag
          </h1>
          <p className="text-sm text-muted">
            {totals.itemCount} item{totals.itemCount === 1 ? '' : 's'} ready for dispatch
          </p>
        </div>
        <button
          onClick={() => navigate('listing')}
          className="text-sm font-semibold text-vermilion underline-offset-4 hover:underline"
        >
          + Add more gear
        </button>
      </div>

      {/* Free Delivery Progress Bar */}
      <div className="mb-6 rounded-2xl border-2 border-ink/15 bg-paper p-4">
        <div className="flex items-center justify-between gap-3 text-sm font-semibold">
          <div className="flex items-center gap-2 text-ink">
            <Truck className="h-4 w-4 text-vermilion" />
            {totals.amountForFreeDelivery > 0 ? (
              <span>
                Add <span className="font-bold text-vermilion">{formatINR(totals.amountForFreeDelivery)}</span> more for free delivery
              </span>
            ) : (
              <span className="text-emerald-700">
                Unlocked! Free express delivery on this order.
              </span>
            )}
          </div>
          <span className="font-mono text-xs text-muted">{progressPct}%</span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-bone">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              totals.amountForFreeDelivery === 0 ? 'bg-emerald-500' : 'bg-vermilion'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Bag Items List */}
        <div className="space-y-4 lg:col-span-2">
          {bag.map((item) => (
            <div
              key={`${item.id}-${item.variant}`}
              className="flex flex-col gap-4 rounded-2xl border-2 border-ink/15 bg-paper p-4 sm:flex-row"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-28 w-full shrink-0 rounded-xl border border-ink/10 object-cover sm:w-28"
              />
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {item.brand}
                    </p>
                    <h2 className="font-display text-lg font-bold text-ink">
                      {item.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => removeFromBag(item.id, item.variant)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-lg p-1.5 text-muted transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  {/* Changeable Variant Selector */}
                  <div className="flex items-center gap-2">
                    <label className="font-mono text-[10px] uppercase text-muted">
                      Variant:
                    </label>
                    <select
                      value={item.variant}
                      onChange={(e) =>
                        updateVariant(item.id, item.variant, e.target.value)
                      }
                      aria-label={`Change variant for ${item.name}`}
                      className="rounded-lg border border-ink/20 bg-bone px-2.5 py-1 text-xs font-semibold text-ink focus:border-ink focus:outline-none"
                    >
                      {item.variants.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-lg border-2 border-ink bg-bone">
                      <button
                        onClick={() => updateQty(item.id, item.variant, -1)}
                        aria-label="Decrease quantity"
                        className="flex h-8 w-8 items-center justify-center text-ink transition hover:bg-ink hover:text-bone"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center font-mono text-sm font-bold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => updateQty(item.id, item.variant, 1)}
                        aria-label="Increase quantity"
                        className="flex h-8 w-8 items-center justify-center text-ink transition hover:bg-ink hover:text-bone"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="font-display text-lg font-bold text-ink">
                        {formatINR(item.price * item.qty)}
                      </p>
                      <p className="text-xs text-muted line-through">
                        {formatINR(item.mrp * item.qty)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Sidebar */}
        <aside className="space-y-4">
          {/* Coupons Card */}
          <div className="rounded-2xl border-2 border-ink/15 bg-paper p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-base font-bold text-ink">
                <Tag className="h-4 w-4 text-vermilion" />
                <span>Coupons</span>
              </div>
              <button
                onClick={() => navigate('coupons')}
                className="flex items-center gap-1 text-xs font-bold text-vermilion hover:underline"
              >
                {appliedCoupon ? 'Change' : 'View all'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {appliedCoupon ? (
              <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5">
                <div>
                  <p className="font-mono text-xs font-bold text-emerald-800">
                    {appliedCoupon.code} applied
                  </p>
                  <p className="text-xs text-emerald-700">
                    You save {formatINR(totals.couponDiscount)}
                  </p>
                </div>
                <button
                  onClick={removeCoupon}
                  aria-label="Remove coupon"
                  className="rounded-md p-1 text-emerald-800 hover:bg-emerald-200/70"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate('coupons')}
                className="mt-3 flex w-full items-center justify-between rounded-xl border border-dashed border-ink/30 bg-bone px-3 py-2.5 text-left text-xs font-semibold text-ink transition hover:border-ink"
              >
                <span>Apply a promo code to save more</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </button>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="rounded-2xl border-2 border-ink bg-paper p-5 shadow-[4px_4px_0_0_#141413]">
            <h2 className="font-display text-lg font-bold text-ink">
              Price Details
            </h2>
            <div className="mt-4 space-y-2.5 text-sm tabular-nums">
              <div className="flex justify-between text-ink/80">
                <span>Total MRP</span>
                <span>{formatINR(totals.totalMRP)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Discount on MRP</span>
                <span>- {formatINR(totals.mrpDiscount)}</span>
              </div>
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span>- {formatINR(totals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-ink/80">
                <span>Delivery Fee</span>
                <span>
                  {totals.deliveryFee === 0 ? (
                    <span className="font-bold text-emerald-700">FREE</span>
                  ) : (
                    formatINR(totals.deliveryFee)
                  )}
                </span>
              </div>
              <div className="border-t border-dashed border-ink/20 pt-3">
                <div className="flex justify-between font-display text-lg font-bold text-ink">
                  <span>Amount Payable</span>
                  <span>{formatINR(totals.amountPayable)}</span>
                </div>
              </div>
            </div>

            {totals.totalSavings > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-acid/70 px-3 py-2 text-xs font-bold text-ink">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>You’re saving {formatINR(totals.totalSavings)} on this order!</span>
              </div>
            )}

            <button
              onClick={() => navigate('checkout')}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-vermilion py-3 text-sm font-bold text-white shadow-[3px_3px_0_0_#141413] transition hover:-translate-y-0.5 active:translate-y-0"
            >
              Proceed to Checkout • {formatINR(totals.amountPayable)}
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}
