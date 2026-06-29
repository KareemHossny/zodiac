import Link from 'next/link';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Package, Truck, RotateCcw, ShieldCheck } from 'lucide-react';
import { useProducts } from '@/features/catalog/use-products';
import ProductCard from '@/components/product/ProductCard';

const heroImage = '/assets/ChatGPT_Image_Jun_13,_2026,_06_55_46_AM_1781361363807.png';
const bannerImage = '/assets/6716f13fe91979dedf26a960a081d0c5_1781483239719.jpg';

const categories = [
  { label: 'SHIRTS', img: 'https://i.pinimg.com/1200x/5e/4e/6c/5e4e6cbe3aa0db2bb42acde7582851ef.jpg', href: '/shop?category=shirts' },
  { label: 'SWEATSHIRTS', img: 'https://i.pinimg.com/736x/4e/b5/b9/4eb5b93f89c0240edbe5acf9b27eb427.jpg', href: '/shop?category=sweatshirts' },
  { label: 'JEANS', img: 'https://i.pinimg.com/736x/35/37/5b/35375b0c3431199ffc0802aad5da80cc.jpg', href: '/shop?category=jeans' },
  { label: 'SWEATPANTS', img: 'https://i.pinimg.com/1200x/01/b7/73/01b773d9ab5d5f55157d10c86b49c15f.jpg', href: '/shop?category=sweatpants' },
];

const whyFeatures = [
  { icon: Package, title: 'PREMIUM QUALITY', desc: 'Premium materials for lasting comfort' },
  { icon: Truck, title: 'FAST DELIVERY', desc: '3 to 5 days delivery to your door' },
  { icon: RotateCcw, title: 'MADE WITH CARE', desc: 'Ethically produced in small batches' },
  { icon: ShieldCheck, title: 'CASH ON DELIVERY', desc: 'Pay in cash when your order arrives' },
];

function FadeInSection({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ label, subtitle, align = 'left' }: { label: string; subtitle?: string; align?: 'left' | 'center' }) {
  const isCenter = align === 'center';
  return (
    <div className={`mb-10 ${isCenter ? 'text-center' : ''}`}>
      <p className={`text-xs tracking-[0.25em] text-[#C7A97B] font-medium uppercase mb-2 ${isCenter ? 'text-center' : ''}`}>
        Zodiac Collection
      </p>
      <h2 className={`font-serif font-bold text-3xl lg:text-4xl text-[#111111] leading-tight ${isCenter ? 'text-center' : ''}`}>
        {label}
      </h2>
      {subtitle && <p className={`text-sm text-[#888] mt-3 max-w-md ${isCenter ? 'mx-auto' : ''}`}>{subtitle}</p>}
      <div className={`mt-4 h-px bg-[#C7A97B] w-12 ${isCenter ? 'mx-auto' : ''}`} />
    </div>
  );
}

export default function HomePage() {
  const { products } = useProducts();
  const newProducts = products.filter((p) => p.isNew).slice(0, 4);
  const trendingProducts = products.filter((p) => p.isTrending).slice(0, 4);

  return (
    <div className="bg-[#F8F6F2] min-h-screen">
      <section data-testid="hero-section" className="relative min-h-screen flex items-center overflow-hidden bg-[#e8e4de]">
        <div className="absolute inset-0 lg:left-1/2 lg:right-0">
          <motion.img
            src={heroImage}
            alt="Zodiac men's fashion"
            data-testid="img-hero"
            className="w-full h-full object-cover object-top"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
          <div className="absolute inset-0 bg-black/50 lg:bg-black/10" />
        </div>

        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 lg:px-10 flex items-center min-h-screen">
          <div className="w-full lg:w-1/2 pt-24 pb-16">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xs tracking-[0.25em] text-[#C7A97B] font-medium mb-5 uppercase"
            >
              Modern Style. Timeless You.
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="font-serif font-bold text-[48px] lg:text-[68px] xl:text-[80px] leading-[1.0] text-white lg:text-[#111111] mb-6"
            >
              Elevate Your<br />Everyday Look
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="text-sm lg:text-base text-white/80 lg:text-[#555] leading-relaxed mb-10 max-w-sm"
            >
              Discover premium men's clothing crafted for comfort, quality, and confidence.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.65 }}
              className="flex items-center gap-4 flex-wrap"
            >
              <Link href="/shop">
                <button data-testid="button-shop-now" className="bg-[#C7A97B] lg:bg-[#111111] text-white text-xs font-semibold tracking-[0.15em] px-7 py-3.5 hover:bg-[#b8996a] lg:hover:bg-[#333] transition-colors">
                  SHOP NOW
                </button>
              </Link>
              <Link href="/collections">
                <button data-testid="button-explore-collections" className="border border-white lg:border-[#111111] text-white lg:text-[#111111] text-xs font-semibold tracking-[0.15em] px-7 py-3.5 hover:bg-white hover:text-[#111] lg:hover:bg-[#111] lg:hover:text-white transition-colors bg-transparent">
                  EXPLORE COLLECTIONS
                </button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <section data-testid="featured-categories-section" className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20">
        <FadeInSection>
          <div className="flex items-end justify-between mb-10">
            <SectionHeading label="Featured Categories" subtitle="Explore our curated selection of premium men's wear." />
            <Link href="/shop">
              <span className="text-xs tracking-widest text-[#888] hover:text-[#111] transition-colors cursor-pointer flex items-center gap-1 pb-2 whitespace-nowrap">
                VIEW ALL <ArrowRight size={12} />
              </span>
            </Link>
          </div>
        </FadeInSection>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat, i) => (
            <FadeInSection key={cat.label} delay={i * 0.08}>
              <Link href={cat.href}>
                <div data-testid={`card-category-${cat.label.toLowerCase()}`} className="group relative overflow-hidden cursor-pointer" style={{ aspectRatio: '3/4' }}>
                  <motion.img src={cat.img} alt={cat.label} className="w-full h-full object-cover" whileHover={{ scale: 1.06 }} transition={{ duration: 0.5, ease: 'easeOut' }} />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <span className="text-white text-xs font-semibold tracking-[0.18em]">{cat.label}</span>
                  </div>
                </div>
              </Link>
            </FadeInSection>
          ))}
        </div>
      </section>

      <section data-testid="new-collection-section" className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-20">
        <FadeInSection>
          <div className="flex items-end justify-between mb-10">
            <SectionHeading label="New Collection" subtitle="Fresh arrivals crafted for the modern gentleman." />
            <Link href="/new-arrivals">
              <span className="text-xs tracking-widest text-[#888] hover:text-[#111] transition-colors cursor-pointer flex items-center gap-1 pb-2 whitespace-nowrap">
                VIEW ALL <ArrowRight size={12} />
              </span>
            </Link>
          </div>
        </FadeInSection>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {newProducts.map((product, i) => (
            <FadeInSection key={product.id} delay={i * 0.08}>
              <ProductCard product={product} />
            </FadeInSection>
          ))}
        </div>
      </section>

      <section data-testid="why-choose-us-section" className="bg-white py-20">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <FadeInSection>
            <SectionHeading label="Why Choose Zodiac?" subtitle="We put quality, comfort, and service above everything." align="center" />
          </FadeInSection>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-4">
            {whyFeatures.map(({ icon: Icon, title, desc }, i) => (
              <FadeInSection key={title} delay={i * 0.1}>
                <div data-testid={`feature-${title.toLowerCase().replace(' ', '-')}`} className="flex flex-col items-center text-center">
                  <div className="w-14 h-14 border border-[#e0dcd6] flex items-center justify-center mb-5">
                    <Icon size={22} strokeWidth={1.5} className="text-[#C7A97B]" />
                  </div>
                  <h3 className="text-xs font-semibold tracking-[0.15em] text-[#111111] mb-2 uppercase">{title}</h3>
                  <p className="text-sm text-[#888] leading-relaxed">{desc}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      <section data-testid="trending-products-section" className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20">
        <FadeInSection>
          <div className="flex items-end justify-between mb-10">
            <SectionHeading label="Trending Now" subtitle="The pieces everyone is talking about this season." />
            <Link href="/best-sellers">
              <span className="text-xs tracking-widest text-[#888] hover:text-[#111] transition-colors cursor-pointer flex items-center gap-1 pb-2 whitespace-nowrap">
                VIEW ALL <ArrowRight size={12} />
              </span>
            </Link>
          </div>
        </FadeInSection>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {trendingProducts.map((product, i) => (
            <FadeInSection key={product.id} delay={i * 0.08}>
              <ProductCard product={product} />
            </FadeInSection>
          ))}
        </div>
      </section>

      <section data-testid="luxury-banner-section" className="bg-[#e8e4de] py-0 overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row items-center gap-0">
            <FadeInSection>
              <div className="lg:w-1/2 py-16 lg:py-24 pr-0 lg:pr-16">
                <p className="text-xs tracking-[0.2em] text-[#C7A97B] font-medium mb-4 uppercase">Limited Edition</p>
                <h2 className="font-serif font-bold text-4xl lg:text-5xl text-[#111111] mb-5 leading-tight">
                  Modern Men's<br />Essentials
                </h2>
                <p className="text-sm text-[#666] leading-relaxed mb-8 max-w-sm">
                  Discover our best selling pieces designed for confidence. Premium fabrics, impeccable tailoring, timeless style.
                </p>
                <Link href="/shop">
                  <button data-testid="button-shop-collection" className="bg-[#111111] text-white text-xs font-semibold tracking-[0.15em] px-8 py-3.5 hover:bg-[#333] transition-colors">
                    SHOP COLLECTION
                  </button>
                </Link>
              </div>
            </FadeInSection>
            <div className="lg:w-1/2 h-80 lg:h-auto">
              <img src={bannerImage} alt="Modern men's essentials" data-testid="img-luxury-banner" className="w-full h-full object-cover object-top" style={{ minHeight: '380px' }} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
