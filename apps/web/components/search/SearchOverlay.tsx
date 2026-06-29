"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, TrendingUp } from 'lucide-react';
import type { Product } from '@/data/products';
import { useProducts } from '@/features/catalog/use-products';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const TRENDING_SEARCHES = ['Shirts', 'Sweatshirts', 'Jeans', 'Sweatpants'];

function highlight(text: string, query: string) {
  if (!query.trim()) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[#C7A97B]/25 text-[#111] rounded-sm not-italic">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function searchProducts(products: Product[], query: string): Product[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.collection ?? '').toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
  );
}

export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const { products } = useProducts();
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchProducts(products, query), [products, query]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery('');
    }
  }, [open]);

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  // Prevent body scroll while open
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleResultClick = () => {
    onClose();
  };

  const handleTrendingClick = (term: string) => {
    setQuery(term);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="fixed top-0 left-0 right-0 z-[70] bg-white shadow-2xl"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
          >
            {/* Search input row */}
            <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-16 flex items-center gap-4 border-b border-[#e8e4de]">
              <Search size={18} strokeWidth={1.5} className="text-[#C7A97B] flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for products, collections..."
                data-testid="search-input"
                className="flex-1 bg-transparent text-[#111111] text-sm placeholder:text-[#bbb] outline-none tracking-wide"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="p-1 text-[#aaa] hover:text-[#111] transition-colors flex-shrink-0"
                  aria-label="Clear search"
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1 text-[#888] hover:text-[#111] transition-colors flex-shrink-0 ml-2"
                data-testid="search-close"
                aria-label="Close search"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {/* Results area */}
            <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-6 max-h-[calc(100vh-64px)] overflow-y-auto">
              {/* No query — show trending */}
              {!query.trim() && (
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#888] uppercase mb-4 flex items-center gap-2">
                    <TrendingUp size={12} className="text-[#C7A97B]" />
                    Trending Searches
                  </p>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {TRENDING_SEARCHES.map((term) => (
                      <button
                        key={term}
                        onClick={() => handleTrendingClick(term)}
                        className="text-xs font-medium tracking-wider border border-[#e0dcd6] px-4 py-2 text-[#555] hover:border-[#111] hover:text-[#111] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>

                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#888] uppercase mb-4">
                    New Arrivals
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
                    {products.filter((p) => p.isNew).slice(0, 5).map((p) => (
                      <Link key={p.id} href={`/product/${p.slug ?? p.id}`}>
                        <div
                          onClick={handleResultClick}
                          className="group cursor-pointer"
                          data-testid={`search-suggestion-${p.id}`}
                        >
                          <div className="relative overflow-hidden bg-[#f0ece6] mb-2" style={{ aspectRatio: '3/4' }}>
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <span className="absolute top-2 left-2 bg-[#111] text-white text-[9px] tracking-widest px-1.5 py-0.5 font-medium">
                              NEW
                            </span>
                          </div>
                          <p className="text-xs font-medium text-[#111] truncate">{p.name}</p>
                          <p className="text-xs text-[#888] mt-0.5">EGP {p.price.toLocaleString()}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Has query — show results */}
              {query.trim() && results.length > 0 && (
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#888] uppercase mb-5">
                    {results.length} result{results.length !== 1 ? 's' : ''} for &quot;{query}&quot;
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-6">
                    {results.map((p) => (
                      <Link key={p.id} href={`/product/${p.slug ?? p.id}`}>
                        <motion.div
                          onClick={handleResultClick}
                          className="group cursor-pointer"
                          data-testid={`search-result-${p.id}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          <div className="relative overflow-hidden bg-[#f0ece6] mb-2" style={{ aspectRatio: '3/4' }}>
                            <img
                              src={p.images[0]}
                              alt={p.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            {p.isNew && (
                              <span className="absolute top-2 left-2 bg-[#111] text-white text-[9px] tracking-widest px-1.5 py-0.5 font-medium">
                                NEW
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-[#111] truncate">
                            {highlight(p.name, query)}
                          </p>
                          <p className="text-[10px] text-[#C7A97B] tracking-wider uppercase mt-0.5">{p.category}</p>
                          <p className="text-xs font-semibold text-[#111] mt-0.5">EGP {p.price.toLocaleString()}</p>
                        </motion.div>
                      </Link>
                    ))}
                  </div>

                  {/* View all link */}
                  <Link href={`/shop`}>
                    <button
                      onClick={handleResultClick}
                      className="flex items-center gap-2 text-xs font-semibold tracking-[0.15em] text-[#111] border-b border-[#111] pb-0.5 hover:text-[#C7A97B] hover:border-[#C7A97B] transition-colors"
                    >
                      VIEW ALL IN SHOP <ArrowRight size={12} />
                    </button>
                  </Link>
                </div>
              )}

              {/* Has query — no results */}
              {query.trim() && results.length === 0 && (
                <div className="py-10 text-center">
                  <p className="text-sm text-[#888] mb-2">No results for &quot;{query}&quot;</p>
                  <p className="text-xs text-[#aaa]">Try a different keyword — shirt, sweatshirt, jeans...</p>
                  <div className="flex flex-wrap justify-center gap-2 mt-6">
                    {TRENDING_SEARCHES.map((term) => (
                      <button
                        key={term}
                        onClick={() => handleTrendingClick(term)}
                        className="text-xs font-medium tracking-wider border border-[#e0dcd6] px-4 py-2 text-[#555] hover:border-[#111] hover:text-[#111] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

