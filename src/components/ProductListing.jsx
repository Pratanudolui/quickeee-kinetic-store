import React, { useState, useEffect, useMemo } from 'react';
import { Search, Heart, Plus, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { PRODUCTS, CATEGORIES } from '../data/products';
import { formatINR, calcDiscountPercent } from '../utils/format';
import { useStore } from '../context/StoreContext';

export default function ProductListing() {
  const { addToBag, wishlist, toggleWishlist } = useStore();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedVariants, setSelectedVariants] = useState(() => {
    const map = {};
    PRODUCTS.forEach((p) => {
      map[p.id] = p.variants[0];
    });
    return map;
  });

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const filteredProducts = useMemo(() => {
    let list = [...PRODUCTS];
    if (category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'discount') {
      list.sort(
        (a, b) => calcDiscountPercent(b.price, b.mrp) - calcDiscountPercent(a.price, a.mrp)
      );
    }
    return list;
  }, [category, search, sortBy]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      {/* Hero Banner */}
      <section className="mb-8 rounded-2xl border-2 border-ink bg-ink p-6 text-bone shadow-[5px_5px_0_0_#FF4D1C] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-acid px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
              <Sparkles className="h-3 w-3" /> Season 04 Drop
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              Tools for loud minds.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-bone/75 sm:text-base">
              Curated audio rigs, tactile desk gear, and weatherproof carry. Free delivery on orders above ₹999.
            </p>
          </div>
          <div className="font-mono text-xs text-bone/70">
            {PRODUCTS.length} ITEMS • SHIPS PAN-INDIA
          </div>
        </div>
      </section>

      {/* Search + Sort + Filter Controls */}
      <section className="mb-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search synths, headphones, brands..."
              aria-label="Search products"
              className="w-full rounded-xl border-2 border-ink/20 bg-paper py-2.5 pl-10 pr-9 text-sm font-medium text-ink placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-vermilion/30"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="rounded-xl border-2 border-ink/20 bg-paper px-3 py-2.5 text-sm font-semibold text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-vermilion/30"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Discount: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full border-2 px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition focus:outline-none focus:ring-2 focus:ring-vermilion ${
                category === cat
                  ? 'border-ink bg-ink text-bone shadow-[2px_2px_0_0_#FF4D1C]'
                  : 'border-ink/15 bg-paper text-ink hover:border-ink'
              }`}
            >
              {cat}
            </button>
          ))}
          <span className="ml-auto font-mono text-xs text-muted">
            {filteredProducts.length} result{filteredProducts.length === 1 ? '' : 's'}
          </span>
        </div>
      </section>

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border-2 border-ink/10 bg-paper p-3"
            >
              <div className="skeleton h-52 w-full rounded-xl" />
              <div className="skeleton mt-4 h-3 w-20 rounded" />
              <div className="skeleton mt-2 h-5 w-3/4 rounded" />
              <div className="skeleton mt-4 h-9 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border-2 border-dashed border-ink/30 bg-paper px-6 py-16 text-center">
          <p className="font-display text-2xl font-bold text-ink">No gear matches that filter</p>
          <p className="mt-2 text-sm text-muted">
            Try clearing your search or switching back to all categories.
          </p>
          <button
            onClick={() => {
              setSearch('');
              setCategory('All');
              setSortBy('featured');
            }}
            className="mt-5 rounded-full border-2 border-ink bg-vermilion px-5 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0_0_#141413] transition hover:-translate-y-0.5"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Product Grid */
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => {
            const discountPct = calcDiscountPercent(product.price, product.mrp);
            const activeVariant = selectedVariants[product.id] || product.variants[0];
            const isWished = wishlist.includes(product.id);

            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border-2 border-ink/15 bg-paper transition hover:border-ink hover:shadow-[4px_4px_0_0_#141413]"
              >
                <div className="relative h-56 overflow-hidden bg-bone">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {discountPct > 0 && (
                    <span className="absolute left-3 top-3 rounded-md border border-ink bg-acid px-2 py-0.5 font-mono text-[11px] font-bold text-ink">
                      {discountPct}% OFF
                    </span>
                  )}
                  <button
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 bg-paper/90 text-ink transition hover:scale-105 hover:border-ink"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isWished ? 'fill-vermilion text-vermilion' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {product.brand}
                    </span>
                    <span className="rounded bg-bone px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink">
                      {product.category}
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-lg font-bold leading-snug text-ink">
                    {product.name}
                  </h2>

                  <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                    <span className="font-display text-xl font-bold text-ink">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-sm text-muted line-through">
                      {formatINR(product.mrp)}
                    </span>
                  </div>

                  {/* Variant Picker */}
                  <div className="mt-3">
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-muted">
                      Variant
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {product.variants.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() =>
                            setSelectedVariants((prev) => ({ ...prev, [product.id]: v }))
                          }
                          className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                            activeVariant === v
                              ? 'border-ink bg-ink text-bone'
                              : 'border-ink/15 bg-bone/50 text-ink hover:border-ink'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => addToBag(product, activeVariant)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink bg-vermilion py-2.5 text-sm font-bold text-white shadow-[2px_2px_0_0_#141413] transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_#141413] active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-ink"
                  >
                    <Plus className="h-4 w-4" />
                    Add to Bag
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
