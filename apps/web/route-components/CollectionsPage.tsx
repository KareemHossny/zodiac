import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useProducts } from '@/features/catalog/use-products';
import ProductCard from '@/components/product/ProductCard';

export default function CollectionsPage() {
  const { products } = useProducts();
  const [sortBy, setSortBy] = useState('newest');

  const sortedProducts = useMemo(() => {
    const result = [...products];
    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sortBy === 'stock') result.sort((a, b) => b.sizeStocks.reduce((sum, item) => sum + item.stock, 0) - a.sizeStocks.reduce((sum, item) => sum + item.stock, 0));
    return result;
  }, [products, sortBy]);

  return (
    <div className="bg-[#F8F6F2] min-h-screen pt-16">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="py-10 border-b border-[#e0dcd6]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="text-xs text-[#888] tracking-wider mb-2">Home / Collections</p>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <p className="text-[10px] tracking-[0.3em] text-[#C7A97B] font-semibold uppercase mb-3">All Products</p>
                <h1 className="font-serif font-bold text-3xl lg:text-5xl text-[#111111]">Collections</h1>
              </div>
              <p className="text-xs text-[#888]">{products.length} pieces</p>
            </div>
          </motion.div>
        </div>

        <div className="flex items-center justify-between py-6">
          <p className="text-xs text-[#888]">{sortedProducts.length} products</p>
          <div className="flex items-center gap-2 text-xs text-[#555]">
            <span className="tracking-wider hidden sm:inline">SORT BY:</span>
            <div className="relative">
              <select
                data-testid="select-sort-collections"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-transparent border-b border-[#ccc] pb-0.5 pr-5 text-[#111] font-medium tracking-wider text-xs outline-none cursor-pointer"
              >
                <option value="newest">NEWEST</option>
                <option value="price-asc">PRICE: LOW TO HIGH</option>
                <option value="price-desc">PRICE: HIGH TO LOW</option>
                <option value="stock">IN STOCK</option>
              </select>
              <ChevronDown size={12} className="absolute right-0 top-0.5 pointer-events-none text-[#888]" />
            </div>
          </div>
        </div>

        {sortedProducts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-sm text-[#888]">No products are available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 pb-20">
            {sortedProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: i * 0.04 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
