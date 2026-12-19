import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { calculateCouponDiscount } from '../data/coupons';
import { DEFAULT_ADDRESSES } from '../data/banks';

const StoreContext = createContext(null);

const STORAGE_KEY_BAG = 'kinetic_bag_v1';
const STORAGE_KEY_COUPON = 'kinetic_coupon_v1';
const STORAGE_KEY_WISHLIST = 'kinetic_wishlist_v1';
const STORAGE_KEY_ADDRESSES = 'kinetic_addresses_v1';

export function StoreProvider({ children }) {
  const [screen, setScreen] = useState('listing'); // 'listing' | 'bag' | 'coupons' | 'checkout' | 'success'
  const [bag, setBag] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BAG);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COUPON);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_WISHLIST);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [addresses, setAddresses] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ADDRESSES);
      return saved ? JSON.parse(saved) : DEFAULT_ADDRESSES;
    } catch {
      return DEFAULT_ADDRESSES;
    }
  });

  const [selectedAddressId, setSelectedAddressId] = useState(() => DEFAULT_ADDRESSES[0].id);
  const [lastOrder, setLastOrder] = useState(null);
  const [toast, setToast] = useState(null);
  const [lastRemoved, setLastRemoved] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_BAG, JSON.stringify(bag));
  }, [bag]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_COUPON, JSON.stringify(appliedCoupon));
  }, [appliedCoupon]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_WISHLIST, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ADDRESSES, JSON.stringify(addresses));
  }, [addresses]);

  const showToast = (message, undoAction = null) => {
    setToast({ message, undoAction });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3500);
  };

  const navigate = (nextScreen) => {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToBag = (product, variant) => {
    setBag((prev) => {
      const idx = prev.findIndex(
        (item) => item.id === product.id && item.variant === variant
      );
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [
        ...prev,
        {
          id: product.id,
          brand: product.brand,
          name: product.name,
          price: product.price,
          mrp: product.mrp,
          image: product.image,
          variants: product.variants,
          variant,
          qty: 1,
        },
      ];
    });
    showToast(`Added ${product.name} (${variant}) to bag`);
  };

  const updateQty = (id, variant, delta) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.id === id && item.variant === variant
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const updateVariant = (id, oldVariant, newVariant) => {
    if (oldVariant === newVariant) return;
    setBag((prev) => {
      const moving = prev.find((i) => i.id === id && i.variant === oldVariant);
      if (!moving) return prev;
      const existing = prev.find((i) => i.id === id && i.variant === newVariant);
      if (existing) {
        return prev
          .filter((i) => !(i.id === id && i.variant === oldVariant))
          .map((i) =>
            i.id === id && i.variant === newVariant
              ? { ...i, qty: i.qty + moving.qty }
              : i
          );
      }
      return prev.map((i) =>
        i.id === id && i.variant === oldVariant ? { ...i, variant: newVariant } : i
      );
    });
    showToast(`Updated variant to ${newVariant}`);
  };

  const removeFromBag = (id, variant) => {
    const itemToRemove = bag.find((i) => i.id === id && i.variant === variant);
    if (!itemToRemove) return;
    setLastRemoved(itemToRemove);
    setBag((prev) => prev.filter((i) => !(i.id === id && i.variant === variant)));
    showToast(`Removed ${itemToRemove.name}`, () => {
      setBag((prev) => [...prev, itemToRemove]);
      setLastRemoved(null);
      setToast(null);
    });
  };

  const clearBag = () => {
    setBag([]);
    setAppliedCoupon(null);
  };

  const toggleWishlist = (productId) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const addAddress = (addr) => {
    const newAddr = { ...addr, id: `addr-${Date.now()}` };
    setAddresses((prev) => [newAddr, ...prev]);
    setSelectedAddressId(newAddr.id);
    showToast('New delivery address saved');
  };

  const totals = useMemo(() => {
    const itemCount = bag.reduce((sum, i) => sum + i.qty, 0);
    const totalMRP = bag.reduce((sum, i) => sum + i.mrp * i.qty, 0);
    const subtotal = bag.reduce((sum, i) => sum + i.price * i.qty, 0);
    const mrpDiscount = totalMRP - subtotal;
    const activeCoupon =
      appliedCoupon && subtotal >= appliedCoupon.minOrder ? appliedCoupon : null;
    const couponDiscount = activeCoupon
      ? calculateCouponDiscount(activeCoupon, subtotal)
      : 0;
    const afterCoupon = Math.max(0, subtotal - couponDiscount);
    const freeDeliveryThreshold = 999;
    const deliveryFee = bag.length === 0 ? 0 : afterCoupon >= freeDeliveryThreshold ? 0 : 49;
    const amountPayable = afterCoupon + deliveryFee;
    const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - afterCoupon);
    const totalSavings = mrpDiscount + couponDiscount;

    return {
      itemCount,
      totalMRP,
      subtotal,
      mrpDiscount,
      activeCoupon,
      couponDiscount,
      deliveryFee,
      amountPayable,
      amountForFreeDelivery,
      totalSavings,
      freeDeliveryThreshold,
    };
  }, [bag, appliedCoupon]);

  const applyCoupon = (coupon) => {
    setAppliedCoupon(coupon);
    showToast(`Coupon ${coupon.code} applied!`);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed');
  };

  return (
    <StoreContext.Provider
      value={{
        screen,
        navigate,
        bag,
        addToBag,
        updateQty,
        updateVariant,
        removeFromBag,
        clearBag,
        wishlist,
        toggleWishlist,
        addresses,
        selectedAddressId,
        setSelectedAddressId,
        addAddress,
        appliedCoupon: totals.activeCoupon,
        rawAppliedCoupon: appliedCoupon,
        applyCoupon,
        removeCoupon,
        totals,
        lastOrder,
        setLastOrder,
        toast,
        setToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
