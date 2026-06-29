import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { useProducts } from '@/features/catalog/use-products';
import ProductCard from '@/components/product/ProductCard';

export default function BestSellersPage() {
  const { products } = useProducts();
  const bestSellers = products.filter((p) => p.isTrending);

  return (
    <div className="bg-[#F8F6F2] min-h-screen">
      {/* Hero banner */}
      <div className="relative bg-[#e8e4de] overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-xl"
          >
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={14} className="text-[#C7A97B]" strokeWidth={2} />
              <p className="text-[10px] tracking-[0.3em] text-[#C7A97B] font-semibold uppercase">Customer Favourites</p>
            </div>
            <h1 className="font-serif font-bold text-4xl lg:text-6xl text-[#111111] leading-tight mb-5">
              Best Sellers
            </h1>
            <p className="text-sm text-[#666] leading-relaxed max-w-md">
              The pieces our customers keep coming back for — proven quality, timeless appeal, and unmatched value.
            </p>
          </motion.div>
        </div>

        {/* Decorative strip */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#C7A97B] via-[#e0c99a] to-[#C7A97B]" />
      </div>

      {/* Products grid */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {bestSellers.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.07, ease: 'easeOut' }}
            >
              <div className="relative">
                {i < 3 && (
                  <div className="absolute top-3 left-3 z-10 bg-[#C7A97B] text-[#111] text-[9px] font-bold tracking-[0.12em] px-2 py-1">
                    #{i + 1} BESTSELLER
                  </div>
                )}
                <ProductCard product={product} />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
