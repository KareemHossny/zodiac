import Link from 'next/link';
import type { ReactNode } from 'react';
import { Facebook, Instagram, MapPin, MessageCircle, Phone } from 'lucide-react';

const shopLinks = [
  { label: 'New Arrivals', href: '/new-arrivals' },
  { label: 'Best Sellers', href: '/best-sellers' },
  { label: 'Collections', href: '/collections' },
  { label: 'Shop All', href: '/shop' },
];

function SocialIcon({ label, href, children }: { label: string; href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noreferrer"
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#C7A97B] transition-colors hover:border-[#C7A97B] hover:bg-[#C7A97B] hover:text-[#111]"
    >
      {children}
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#111111] text-white" data-testid="footer">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-16 pb-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr,0.7fr,1fr] mb-14">
          <div>
            <span className="font-serif font-bold text-2xl tracking-[0.22em] text-white block mb-4">ZODIAC</span>
            <p className="text-[#888] text-sm leading-relaxed mb-6 max-w-sm">
              Premium men&apos;s wear crafted for the modern Egyptian gentleman. Clean silhouettes, refined fabrics, and everyday confidence.
            </p>
            <div className="flex gap-3">
              <SocialIcon label="Instagram" href="https://www.instagram.com/z0diac_st0re">
                <Instagram size={18} strokeWidth={1.8} />
              </SocialIcon>
              <SocialIcon label="Facebook" href="https://www.facebook.com/profile.php?id=61585501440884">
                <Facebook size={18} strokeWidth={1.8} />
              </SocialIcon>
              <SocialIcon label="WhatsApp" href="https://wa.me/201070069132">
                <MessageCircle size={18} strokeWidth={1.8} />
              </SocialIcon>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-[0.18em] text-white mb-5 uppercase">Shop</h4>
            <ul className="space-y-3">
              {shopLinks.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-sm text-[#888] hover:text-[#C7A97B] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-[0.18em] text-white mb-5 uppercase">Visit & Contact</h4>
            <div className="space-y-4 text-sm text-[#888]">
              <p className="flex items-start gap-3 leading-relaxed">
                <MapPin size={16} className="mt-0.5 flex-shrink-0 text-[#C7A97B]" />
                Suez, Elasalam 2 Gamal Abdelnasser Street
              </p>
              <p className="flex items-center gap-3">
                <Phone size={16} className="flex-shrink-0 text-[#C7A97B]" />
                +20 107 006 9132
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-[#222] pt-6 flex flex-col md:flex-row justify-between items-center gap-3">
          <p className="text-[#555] text-xs">&copy; 2026 Zodiac. All rights reserved.</p>
          <p className="text-[#555] text-xs">Private carts, secure checkout, fast local delivery.</p>
        </div>
      </div>
    </footer>
  );
}
