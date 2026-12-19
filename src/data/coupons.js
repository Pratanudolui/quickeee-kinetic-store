export const COUPONS = [
  {
    code: 'FIRST200',
    title: 'Flat ₹200 off your order',
    description: 'Welcome perk on your first KINETIC drop. Valid on orders of ₹999 and above.',
    type: 'flat',
    value: 200,
    minOrder: 999,
    expiry: '31 Dec 2026',
    terms: [
      'Valid once per account on orders of ₹999 or more.',
      'Cannot be combined with other promo codes.',
      'Applicable on all categories including Audio and Desk.',
    ],
  },
  {
    code: 'KINETIC15',
    title: '15% off up to ₹300',
    description: 'Save 15% on your bag total up to ₹300. Minimum order ₹1,200.',
    type: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 1200,
    expiry: '15 Jan 2027',
    terms: [
      'Maximum discount capped at ₹300 per order.',
      'Minimum cart value of ₹1,200 required.',
      'Discount is calculated on the discounted selling price.',
    ],
  },
  {
    code: 'STUDIO500',
    title: 'Flat ₹500 off studio setups',
    description: 'Big savings when you bundle desk or audio gear worth ₹3,500 or more.',
    type: 'flat',
    value: 500,
    minOrder: 3500,
    expiry: '31 Jan 2027',
    terms: [
      'Minimum order value of ₹3,500 required.',
      'Instant ₹500 reduction at checkout.',
    ],
  },
  {
    code: 'DROP20',
    title: '20% off up to ₹600',
    description: 'Unlock 20% off (max ₹600) on orders worth ₹2,500 and above.',
    type: 'percent',
    value: 20,
    maxDiscount: 600,
    minOrder: 2500,
    expiry: '28 Feb 2027',
    terms: [
      'Maximum instant discount is ₹600.',
      'Valid only on prepaid and COD eligible orders above ₹2,500.',
    ],
  },
  {
    code: 'QUICK100',
    title: 'Flat ₹100 off essentials',
    description: 'Quick instant saving on orders of ₹599 or more.',
    type: 'flat',
    value: 100,
    minOrder: 599,
    expiry: '30 Dec 2026',
    terms: [
      'Available on orders worth ₹599 and above.',
      'Applies automatically after clicking Apply.',
    ],
  },
  {
    code: 'MEGA1000',
    title: 'Flat ₹1,000 off pro orders',
    description: 'For serious creators building a full rig. Minimum order ₹7,500.',
    type: 'flat',
    value: 1000,
    minOrder: 7500,
    expiry: '31 Mar 2027',
    terms: [
      'Applicable strictly on bag subtotal of ₹7,500 or higher.',
      'Limited to one use per checkout.',
    ],
  },
];

export function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal < coupon.minOrder) return 0;
  if (coupon.type === 'flat') {
    return Math.min(coupon.value, subtotal);
  }
  const pct = Math.round((subtotal * coupon.value) / 100);
  return coupon.maxDiscount ? Math.min(pct, coupon.maxDiscount) : pct;
}
