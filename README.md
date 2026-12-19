# KINETIC. — 5-Screen Shopping Flow (Quickeee Engineering Assignment)

A responsive, editorial-minimalist e-commerce shopping flow built for the **Quickeee Software Development Intern Engineering Assignment**. Selling curated studio audio, tactile desk gear, and weatherproof carry in Indian currency (`₹`).

## Stack Choice
- **React 18 + Vite** — Fast dev server, clean component boundaries, lightweight bundle.
- **Tailwind CSS** — Utility-first responsive layout from `360px` mobile to `1440px` desktop.
- **Lucide React** — Crisp, consistent icons.
- **LocalStorage + React Context** — Zero backend required; bag, applied coupon, wishlist, and addresses persist across page refreshes.

## Features Built
1. **Product Listing**: 14 curated products with Unsplash photography, brand, name, selling price, struck-through MRP, discount %, search bar, sort (featured, price low/high, discount), category filter pills, wishlist toggle, in-card variant picker, skeleton loader, and empty state.
2. **Bag**: Changeable variant selector right inside the bag, quantity stepper, remove with Undo toast, free delivery progress bar (free above ₹999, otherwise ₹49), complete price breakdown, "You're saving ₹X" badge, coupon link, and empty bag state.
3. **Coupons**: 6 coupons (flat & percentage with caps) split into **Available** and **Unavailable** (with exact shortfall reason), "Best Offer" highlight, expandable terms, copy code, and manual code entry with validation.
4. **Checkout & Payment**: Saved delivery addresses + add new address form, delivery slot picker, sticky mobile / side-panel desktop order summary, and 4 mocked payment methods:
   - **UPI**: GPay, PhonePe, Paytm quick picks + UPI ID regex validation (use `fail@upi` to test mock failure!).
   - **Card**: Grouped in fours, MM/YY expiry validation, CVV, name, and auto-detect **Visa / Mastercard / RuPay**.
   - **Net Banking**: Popular bank quick picks + full bank list dropdown.
   - **Cash on Delivery**: Enabled strictly for orders under ₹5,000.
   - Processing state with double-tap protection.
5. **Payment Success**: Animated confirmation checkmark, Order ID, amount paid, payment method, date & time, items summary, estimated delivery date, downloadable `.txt` receipt, mock failure retry path, and "Continue shopping" (clears bag).

## Setup Steps
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

To build for production:
```bash
npm run build
```

## Design Direction & Trade-offs
- **Design Direction**: Inspired by brutalist-minimalist hardware zines — warm bone (`#F6F4EE`) canvas, deep ink (`#141413`) typography, electric vermilion (`#FF4D1C`) CTAs, acid lime (`#C8F135`) discount badges, and crisp offset shadows.
- **Trade-offs**: Used React Context + state-based screen switching instead of React Router to keep the flow instant and lightweight with zero URL config needed on static hosts. All data and payments are mocked locally.
- **What I'd improve with more time**: Add URL-based deep linking, unit tests (Vitest) for coupon and price math, and a persistent order history page.

---
**Made with ❤️ by Pratanu Dolui**
