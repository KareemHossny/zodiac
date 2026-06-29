"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, ShoppingBag, Menu, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import SearchOverlay from '@/components/search/SearchOverlay';

const navLinks = [
  { label: 'NEW ARRIVALS', href: '/new-arrivals' },
  { label: 'BEST SELLERS', href: '/best-sellers' },
  { label: 'COLLECTIONS', href: '/collections' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { cartCount } = useCart();
  const location = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHome = location === '/';
  const isTransparent = !scrolled && isHome && !searchOpen;

  return (
    <>
      <header
        data-testid="navbar"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isTransparent
            ? 'bg-transparent'
            : 'bg-white shadow-sm border-b border-[#e8e4de]'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" data-testid="logo-link">
            <span className={`font-serif font-bold text-xl tracking-[0.2em] cursor-pointer transition-colors duration-300 ${
              isTransparent ? 'text-white lg:text-[#111111]' : 'text-[#111111]'
            }`}>
              ZODIAC
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8" data-testid="desktop-nav">
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href} data-testid={`nav-${link.label.toLowerCase().replace(' ', '-')}`}>
                <span className="text-xs font-medium tracking-[0.12em] transition-colors cursor-pointer hover:text-[#C7A97B] text-[#111111]">
                  {link.label}
                </span>
              </Link>
            ))}
          </nav>

          {/* Icons */}
          <div className={`flex items-center gap-5 transition-colors duration-300 ${
            isTransparent ? 'text-white lg:text-[#111111]' : 'text-[#111111]'
          }`}>
            <button
              data-testid="search-button"
              onClick={() => { setSearchOpen(true); setMobileOpen(false); }}
              className="p-1 hover:text-[#C7A97B] transition-colors"
              aria-label="Open search"
            >
              <Search size={18} strokeWidth={1.5} />
            </button>
            <Link href="/cart" data-testid="cart-button">
              <button className="p-1 relative hover:text-[#C7A97B] transition-colors">
                <ShoppingBag size={18} strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span
                    data-testid="cart-count"
                    className="absolute -top-1 -right-1 bg-[#C7A97B] text-[#111] text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center"
                  >
                    {cartCount}
                  </span>
                )}
              </button>
            </Link>
            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-1"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="mobile-menu-button"
            >
              {mobileOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-[#e8e4de] px-6 py-4">
            {/* Mobile search bar */}
            <button
              onClick={() => { setSearchOpen(true); setMobileOpen(false); }}
              className="w-full flex items-center gap-3 border border-[#e0dcd6] px-4 py-2.5 mb-3 text-xs text-[#888] tracking-wider"
            >
              <Search size={14} strokeWidth={1.5} className="text-[#C7A97B]" />
              Search products...
            </button>
            {navLinks.map((link) => (
              <Link key={link.label} href={link.href}>
                <span
                  className="block py-3 text-sm font-medium tracking-[0.1em] text-[#111111] border-b border-[#f0ece6] cursor-pointer hover:text-[#C7A97B] transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </span>
              </Link>
            ))}
            <Link href="/cart">
              <span
                className="block py-3 text-sm font-medium tracking-[0.1em] text-[#111111] cursor-pointer hover:text-[#C7A97B] transition-colors border-b border-[#f0ece6]"
                onClick={() => setMobileOpen(false)}
              >
                CART {cartCount > 0 && `(${cartCount})`}
              </span>
            </Link>
          </div>
        )}
      </header>

      {/* Search overlay — rendered outside header to avoid z-index issues */}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

