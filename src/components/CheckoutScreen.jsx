import React, { useState } from 'react';
import {
  MapPin,
  Plus,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { POPULAR_BANKS, ALL_BANKS, DELIVERY_SLOTS } from '../data/banks';
import {
  formatINR,
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  validateUPI,
  validateExpiry,
  generateOrderId,
  getEstimatedDeliveryDate,
} from '../utils/format';

export default function CheckoutScreen() {
  const {
    bag,
    totals,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    setLastOrder,
    navigate,
  } = useStore();

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    name: '',
    phone: '',
    line1: '',
    city: '',
    state: 'West Bengal',
    pincode: '',
    tag: 'Home',
  });

  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0].id);
  const [method, setMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking' | 'cod'

  // UPI State
  const [upiApp, setUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('');

  // Card State
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');

  // Net Banking State
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);

  const cardBrand = detectCardBrand(cardNumber);
  const codAllowed = totals.amountPayable < 5000;

  const isPaymentValid = (() => {
    if (bag.length === 0) return false;
    if (method === 'upi') return validateUPI(upiId);
    if (method === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      return (
        digits.length >= 15 &&
        validateExpiry(cardExpiry) &&
        /^\d{3,4}$/.test(cardCvv) &&
        cardName.trim().length >= 3
      );
    }
    if (method === 'netbanking') return Boolean(selectedBank);
    if (method === 'cod') return codAllowed;
    return false;
  })();

  const handleSaveAddress = (e) => {
    e.preventDefault();
    if (!newAddr.name || !newAddr.line1 || !newAddr.city || !newAddr.pincode) return;
    addAddress(newAddr);
    setShowAddAddress(false);
    setNewAddr({
      name: '',
      phone: '',
      line1: '',
      city: '',
      state: 'West Bengal',
      pincode: '',
      tag: 'Home',
    });
  };

  const handlePay = () => {
    if (!isPaymentValid || isProcessing) return;
    setIsProcessing(true);

    const methodLabel =
      method === 'upi'
        ? `UPI (${upiApp.toUpperCase()} • ${upiId})`
        : method === 'card'
        ? `${cardBrand || 'Card'} ending •••• ${cardNumber.replace(/\D/g, '').slice(-4)}`
        : method === 'netbanking'
        ? `Net Banking (${selectedBank})`
        : 'Cash on Delivery';

    const selectedAddress =
      addresses.find((a) => a.id === selectedAddressId) || addresses[0];

    setTimeout(() => {
      const isMockFail = method === 'upi' && upiId.trim().toLowerCase() === 'fail@upi';
      setLastOrder({
        status: isMockFail ? 'failed' : 'success',
        orderId: generateOrderId(),
        amountPaid: totals.amountPayable,
        paymentMethod: methodLabel,
        timestamp: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        estimatedDelivery: getEstimatedDeliveryDate(),
        items: bag.map((i) => ({ ...i })),
        address: selectedAddress,
      });
      setIsProcessing(false);
      navigate('success');
    }, 1500);
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 pb-28 sm:px-6 lg:pb-12">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          Checkout & Payment
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Mock payment gateway — do not enter real card details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* 1. Delivery Address */}
          <section className="rounded-2xl border-2 border-ink/15 bg-paper p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                <MapPin className="h-5 w-5 text-vermilion" />
                <h2>Delivery Address</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddAddress((s) => !s)}
                className="inline-flex items-center gap-1 text-xs font-bold text-vermilion hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                {showAddAddress ? 'Cancel' : 'Add New'}
              </button>
            </div>

            {showAddAddress && (
              <form
                onSubmit={handleSaveAddress}
                className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-ink/15 bg-bone p-4 sm:grid-cols-2"
              >
                <input
                  required
                  placeholder="Full Name"
                  value={newAddr.name}
                  onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                  className="rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Phone Number"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Street / House No / Area"
                  value={newAddr.line1}
                  onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                  className="rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm sm:col-span-2"
                />
                <input
                  required
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Pincode"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  className="rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg border-2 border-ink bg-ink py-2 text-sm font-bold text-bone sm:col-span-2"
                >
                  Save Address
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {addresses.map((addr) => {
                const selected = addr.id === selectedAddressId;
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => setSelectedAddressId(addr.id)}
                    className={`rounded-xl border-2 p-3.5 text-left transition ${
                      selected
                        ? 'border-ink bg-bone shadow-[2px_2px_0_0_#FF4D1C]'
                        : 'border-ink/15 bg-paper hover:border-ink/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-ink">{addr.name}</span>
                      <span className="rounded bg-ink px-2 py-0.5 font-mono text-[10px] font-bold text-bone">
                        {addr.tag}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {addr.line1}, {addr.city}, {addr.state} – {addr.pincode}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-ink/70">{addr.phone}</p>
                  </button>
                );
              })}
            </div>

            {/* Delivery Slot Picker */}
            <div className="mt-5 border-t border-ink/10 pt-4">
              <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-muted">
                Preferred Delivery Slot
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {DELIVERY_SLOTS.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setDeliverySlot(slot.id)}
                    className={`rounded-lg border px-3 py-2 text-left transition ${
                      deliverySlot === slot.id
                        ? 'border-ink bg-ink text-bone'
                        : 'border-ink/15 bg-bone text-ink hover:border-ink'
                    }`}
                  >
                    <p className="text-xs font-bold">{slot.label}</p>
                    <p
                      className={`text-[10px] ${
                        deliverySlot === slot.id ? 'text-bone/75' : 'text-muted'
                      }`}
                    >
                      {slot.sub}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 2. Payment Methods */}
          <section className="rounded-2xl border-2 border-ink/15 bg-paper p-5">
            <h2 className="mb-4 font-display text-lg font-bold text-ink">
              Payment Method
            </h2>

            <div className="space-y-3">
              {/* UPI */}
              <div
                className={`rounded-xl border-2 p-4 transition ${
                  method === 'upi' ? 'border-ink bg-bone/50' : 'border-ink/15'
                }`}
              >
                <label className="flex cursor-pointer items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="pay-method"
                      checked={method === 'upi'}
                      onChange={() => setMethod('upi')}
                      className="h-4 w-4 accent-vermilion"
                    />
                    <Smartphone className="h-5 w-5 text-vermilion" />
                    <span className="font-display font-bold text-ink">UPI</span>
                  </div>
                  <span className="rounded bg-acid px-2 py-0.5 font-mono text-[10px] font-bold text-ink">
                    Instant
                  </span>
                </label>

                {method === 'upi' && (
                  <div className="mt-4 space-y-3 pl-7">
                    <div className="flex flex-wrap gap-2">
                      {['gpay', 'phonepe', 'paytm'].map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setUpiApp(app)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase transition ${
                            upiApp === app
                              ? 'border-ink bg-ink text-bone'
                              : 'border-ink/20 bg-paper text-ink'
                          }`}
                        >
                          {app === 'gpay' ? 'Google Pay' : app === 'phonepe' ? 'PhonePe' : 'Paytm'}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink">
                        Enter UPI ID
                      </label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="e.g. pratanu@okhdfcbank (try fail@upi to test failure)"
                        className="w-full rounded-lg border-2 border-ink/20 bg-paper px-3 py-2 font-mono text-sm focus:border-ink focus:outline-none"
                      />
                      {upiId && !validateUPI(upiId) && (
                        <p className="mt-1 text-xs font-semibold text-red-600">
                          Enter a valid UPI ID (e.g. name@bank)
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Card */}
              <div
                className={`rounded-xl border-2 p-4 transition ${
                  method === 'card' ? 'border-ink bg-bone/50' : 'border-ink/15'
                }`}
              >
                <label className="flex cursor-pointer items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="pay-method"
                      checked={method === 'card'}
                      onChange={() => setMethod('card')}
                      className="h-4 w-4 accent-vermilion"
                    />
                    <CreditCard className="h-5 w-5 text-vermilion" />
                    <span className="font-display font-bold text-ink">
                      Credit / Debit Card
                    </span>
                  </div>
                  {cardBrand && (
                    <span className="rounded bg-ink px-2 py-0.5 font-mono text-[10px] font-bold text-acid">
                      {cardBrand}
                    </span>
                  )}
                </label>

                {method === 'card' && (
                  <div className="mt-4 grid grid-cols-2 gap-3 pl-7">
                    <div className="col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-ink">
                        Card Number
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4532 1234 5678 9012"
                        className="w-full rounded-lg border-2 border-ink/20 bg-paper px-3 py-2 font-mono text-sm focus:border-ink focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                        placeholder="08/28"
                        className="w-full rounded-lg border-2 border-ink/20 bg-paper px-3 py-2 font-mono text-sm focus:border-ink focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-ink">
                        CVV
                      </label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                        placeholder="123"
                        className="w-full rounded-lg border-2 border-ink/20 bg-paper px-3 py-2 font-mono text-sm focus:border-ink focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-ink">
                        Name on Card
                      </label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value)}
                        placeholder="PRATANU DOLUI"
                        className="w-full rounded-lg border-2 border-ink/20 bg-paper px-3 py-2 text-sm uppercase focus:border-ink focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Net Banking */}
              <div
                className={`rounded-xl border-2 p-4 transition ${
                  method === 'netbanking' ? 'border-ink bg-bone/50' : 'border-ink/15'
                }`}
              >
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="radio"
                    name="pay-method"
                    checked={method === 'netbanking'}
                    onChange={() => setMethod('netbanking')}
                    className="h-4 w-4 accent-vermilion"
                  />
                  <Landmark className="h-5 w-5 text-vermilion" />
                  <span className="font-display font-bold text-ink">Net Banking</span>
                </label>

                {method === 'netbanking' && (
                  <div className="mt-4 space-y-3 pl-7">
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_BANKS.map((bank) => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.name)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                            selectedBank === bank.name
                              ? 'border-ink bg-ink text-bone'
                              : 'border-ink/20 bg-paper text-ink'
                          }`}
                        >
                          {bank.short}
                        </button>
                      ))}
                    </div>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full rounded-lg border-2 border-ink/20 bg-paper px-3 py-2 text-sm font-medium focus:border-ink focus:outline-none"
                    >
                      {ALL_BANKS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Cash on Delivery */}
              <div
                className={`rounded-xl border-2 p-4 transition ${
                  !codAllowed
                    ? 'border-ink/10 bg-bone/40 opacity-60'
                    : method === 'cod'
                    ? 'border-ink bg-bone/50'
                    : 'border-ink/15'
                }`}
              >
                <label
                  className={`flex items-center justify-between ${
                    codAllowed ? 'cursor-pointer' : 'cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="pay-method"
                      disabled={!codAllowed}
                      checked={method === 'cod'}
                      onChange={() => codAllowed && setMethod('cod')}
                      className="h-4 w-4 accent-vermilion"
                    />
                    <Banknote className="h-5 w-5 text-vermilion" />
                    <span className="font-display font-bold text-ink">
                      Cash on Delivery
                    </span>
                  </div>
                  {!codAllowed && (
                    <span className="flex items-center gap-1 font-mono text-[10px] font-bold text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" /> Under ₹5,000 only
                    </span>
                  )}
                </label>
              </div>
            </div>
          </section>
        </div>

        {/* Desktop Sticky Order Summary */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border-2 border-ink bg-paper p-5 shadow-[4px_4px_0_0_#141413]">
            <h2 className="font-display text-lg font-bold text-ink">Order Summary</h2>
            <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
              {bag.map((item) => (
                <div
                  key={`${item.id}-${item.variant}`}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="truncate pr-2 text-ink/80">
                    {item.qty}× {item.name} ({item.variant})
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatINR(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-dashed border-ink/20 pt-3 text-sm tabular-nums">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatINR(totals.subtotal)}</span>
              </div>
              {totals.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount</span>
                  <span>- {formatINR(totals.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Delivery</span>
                <span>{totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-ink/15 pt-2 font-display text-lg font-bold text-ink">
                <span>Total</span>
                <span>{formatINR(totals.amountPayable)}</span>
              </div>
            </div>

            <button
              disabled={!isPaymentValid || isProcessing}
              onClick={handlePay}
              className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink py-3 text-sm font-bold text-white shadow-[3px_3px_0_0_#141413] transition ${
                !isPaymentValid || isProcessing
                  ? 'cursor-not-allowed bg-ink/40 shadow-none'
                  : 'bg-vermilion hover:-translate-y-0.5'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                `Pay ${formatINR(totals.amountPayable)}`
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Pay Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-ink bg-paper p-3 shadow-lg lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase text-muted">Total Payable</p>
            <p className="font-display text-xl font-bold text-ink tabular-nums">
              {formatINR(totals.amountPayable)}
            </p>
          </div>
          <button
            disabled={!isPaymentValid || isProcessing}
            onClick={handlePay}
            className={`flex items-center justify-center gap-2 rounded-xl border-2 border-ink px-6 py-3 text-sm font-bold text-white transition ${
              !isPaymentValid || isProcessing
                ? 'cursor-not-allowed bg-ink/40'
                : 'bg-vermilion'
            }`}
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              `Pay ${formatINR(totals.amountPayable)}`
            )}
          </button>
        </div>
      </div>
    </main>
  );
}
