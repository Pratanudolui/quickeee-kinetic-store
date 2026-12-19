import React from 'react';
import { Download, ArrowRight, RotateCcw, AlertTriangle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export default function SuccessScreen() {
  const { lastOrder, clearBag, navigate } = useStore();

  if (!lastOrder) {
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="font-display text-2xl font-bold">No recent order found</p>
        <button
          onClick={() => navigate('listing')}
          className="mt-4 rounded-full border-2 border-ink bg-vermilion px-6 py-2.5 text-sm font-bold text-white"
        >
          Go to Catalog
        </button>
      </main>
    );
  }

  const handleContinue = () => {
    clearBag();
    navigate('listing');
  };

  const handleDownloadReceipt = () => {
    const lines = [
      'KINETIC. STUDIO & STREET TECH',
      '================================',
      `Order ID: ${lastOrder.orderId}`,
      `Date: ${lastOrder.timestamp}`,
      `Payment Method: ${lastOrder.paymentMethod}`,
      `Amount Paid: ${formatINR(lastOrder.amountPaid)}`,
      `Estimated Delivery: ${lastOrder.estimatedDelivery}`,
      '',
      'ITEMS:',
      ...lastOrder.items.map(
        (i) => `- ${i.qty}x ${i.name} (${i.variant}) : ${formatINR(i.price * i.qty)}`
      ),
      '',
      'Made with ❤️ by Pratanu Dolui',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lastOrder.orderId}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (lastOrder.status === 'failed') {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-ink bg-red-100 text-red-600 shadow-[4px_4px_0_0_#141413]">
          <AlertTriangle className="h-10 w-10" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold text-ink">
          Payment Failed
        </h1>
        <p className="mt-2 text-sm text-muted">
          Your mock UPI payment using <span className="font-mono font-semibold text-ink">fail@upi</span> was declined. No money was deducted.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => navigate('checkout')}
            className="flex items-center gap-2 rounded-full border-2 border-ink bg-vermilion px-6 py-3 text-sm font-bold text-white shadow-[3px_3px_0_0_#141413]"
          >
            <RotateCcw className="h-4 w-4" />
            Retry Payment
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
      <div className="animate-pop-in rounded-3xl border-2 border-ink bg-paper p-6 shadow-[6px_6px_0_0_#141413] sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-ink bg-acid">
            <svg
              className="h-10 w-10 text-ink"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path className="animate-check" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span className="mt-4 inline-block rounded-full bg-ink px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-bone">
            Order Confirmed
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
            Thanks for your order!
          </h1>
          <p className="mt-1 text-sm text-muted">
            We’ve received your payment and started packing your gear.
          </p>
        </div>

        {/* Order Meta */}
        <div className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border border-ink/15 bg-bone p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="font-mono text-[10px] uppercase text-muted">Order ID</p>
            <p className="font-mono font-bold text-ink">{lastOrder.orderId}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase text-muted">Amount Paid</p>
            <p className="font-display font-bold text-ink tabular-nums">
              {formatINR(lastOrder.amountPaid)}
            </p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase text-muted">Payment Method</p>
            <p className="font-semibold text-ink">{lastOrder.paymentMethod}</p>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase text-muted">Date & Time</p>
            <p className="font-semibold text-ink">{lastOrder.timestamp}</p>
          </div>
          <div className="col-span-2 border-t border-ink/10 pt-3">
            <p className="font-mono text-[10px] uppercase text-muted">
              Estimated Delivery
            </p>
            <p className="font-display font-bold text-emerald-700">
              {lastOrder.estimatedDelivery}
            </p>
          </div>
        </div>

        {/* Items Summary */}
        <div className="mt-6">
          <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-muted">
            Items Summary ({lastOrder.items.length})
          </h2>
          <div className="space-y-2.5">
            {lastOrder.items.map((item) => (
              <div
                key={`${item.id}-${item.variant}`}
                className="flex items-center justify-between rounded-xl border border-ink/10 p-2.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                  <div>
                    <p className="text-sm font-bold text-ink">{item.name}</p>
                    <p className="text-xs text-muted">
                      {item.variant} • Qty {item.qty}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold tabular-nums">
                  {formatINR(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleDownloadReceipt}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-ink bg-paper py-3 text-sm font-bold text-ink transition hover:bg-bone"
          >
            <Download className="h-4 w-4" />
            Download Receipt
          </button>
          <button
            onClick={handleContinue}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-ink bg-vermilion py-3 text-sm font-bold text-white shadow-[3px_3px_0_0_#141413] transition hover:-translate-y-0.5"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
}
