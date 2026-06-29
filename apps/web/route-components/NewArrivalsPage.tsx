import { motion } from 'framer-motion';
import { useProducts } from '@/features/catalog/use-products';
import ProductCard from '@/components/product/ProductCard';

const heroImage = '/assets/Gemini_Generated_Image_b5ertlb5ertlb5er.png';

export default function NewArrivalsPage() {
  const { products } = useProducts();
  const newProducts = products.filter((p) => p.isNew);

  return (
    <div className="bg-[#F8F6F2] min-h-screen">
      <div className="relative bg-[#111111] overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-28 pb-10 lg:pt-32 flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
          <div className="flex-1 text-center lg:text-left">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-[10px] tracking-[0.3em] text-[#C7A97B] font-medium uppercase mb-4"
            >
              Just Dropped
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="font-serif font-bold text-4xl lg:text-6xl text-white leading-tight mb-5"
            >
              New Arrivals
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="text-sm text-[#b8b8b8] leading-relaxed max-w-md mx-auto lg:mx-0"
            >
              Fresh silhouettes, updated fabrics, and the latest drops from the Zodiac studio.
            </motion.p>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="w-full max-w-[360px] sm:max-w-[420px] lg:w-[38%] lg:max-w-[430px]"
          >
            <img
              src={heroImage}
              alt="New Arrivals"
              className="w-full aspect-[4/5] max-h-[520px] object-cover object-top"
            />
          </motion.div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-8 border-b border-[#e8e4de] flex items-center justify-between">
        <p className="text-xs font-semibold tracking-[0.15em] text-[#888] uppercase">{newProducts.length} New Styles</p>
        <div className="flex items-center gap-2">
          <span className="text-[10px] tracking-wider text-[#888] uppercase">Sort:</span>
          <select className="text-xs font-medium text-[#111] bg-transparent border-none outline-none cursor-pointer">
            <option>Newest</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {newProducts.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.07, ease: 'easeOut' }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>

        {newProducts.length === 0 && (
          <div className="text-center py-20">
            <p className="text-sm text-[#888]">No new arrivals at the moment. Check back soon.</p>
          </div>
        )}
      </div>
    </div>
  );
}
