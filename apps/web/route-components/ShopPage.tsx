import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { useProducts } from '@/features/catalog/use-products';
import ProductCard from '@/components/product/ProductCard';

const categoryDefs = [
  { key: 'shirts', label: 'Shirts' },
  { key: 'sweatshirts', label: 'Sweatshirts' },
  { key: 'jeans', label: 'Jeans' },
  { key: 'sweatpants', label: 'Sweatpants' },
] as const;

const sizes = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ShopPage() {
  const { products } = useProducts();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('newest');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const category = new URLSearchParams(window.location.search).get('category');
    if (category && categoryDefs.some((cat) => cat.key === category)) {
      setSelectedCategories([category]);
    }
  }, []);

  const categoriesWithCount = categoryDefs.map((cat) => ({
    ...cat,
    count: products.filter((p) => p.category === cat.key).length,
  }));

  const toggleCategory = (key: string) => {
    setSelectedCategories((prev) =>
      prev.includes(key) ? prev.filter((c) => c !== key) : [...prev, key]
    );
  };

  const toggleSize = (s: string) => {
    setSelectedSizes((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const clearAll = () => {
    setSelectedCategories([]);
    setSelectedSizes([]);
  };

  const filtered = useMemo(() => {
    let result = [...products];
    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category));
    }
    if (selectedSizes.length > 0) {
      result = result.filter((p) => selectedSizes.some((s) => p.sizes.includes(s)));
    }
    if (sortBy === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sortBy === 'stock') result.sort((a, b) => b.sizeStocks.reduce((sum, item) => sum + item.stock, 0) - a.sizeStocks.reduce((sum, item) => sum + item.stock, 0));
    return result;
  }, [products, selectedCategories, selectedSizes, sortBy]);

  const hasActiveFilters = selectedCategories.length > 0 || selectedSizes.length > 0;

  return (
    <div className="bg-[#F8F6F2] min-h-screen pt-16">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="py-10 border-b border-[#e0dcd6]">
          <p className="text-xs text-[#888] tracking-wider mb-2">Home / Shop</p>
          <div className="flex items-end justify-between">
            <h1 className="font-serif font-bold text-3xl text-[#111111]">Shop Collection</h1>
            <p className="text-xs text-[#888] hidden sm:block">{products.length} pieces</p>
          </div>
        </div>

        {/* Mobile filter toggle row — OUTSIDE the main flex layout */}
        <div className="lg:hidden py-4 border-b border-[#e0dcd6] flex items-center justify-between">
          <button
            className="flex items-center gap-2 text-xs font-medium tracking-wider text-[#111] border border-[#e0dcd6] px-4 py-2.5"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-testid="button-toggle-filters"
          >
            <SlidersHorizontal size={14} strokeWidth={1.5} />
            FILTERS {hasActiveFilters && `(${selectedCategories.length + selectedSizes.length})`}
          </button>
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="text-xs text-[#888] hover:text-[#111] transition-colors flex items-center gap-1"
            >
              <X size={12} /> CLEAR ALL
            </button>
          )}
        </div>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="lg:hidden bg-white border border-[#e0dcd6] p-6 mb-4">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xs font-semibold tracking-[0.15em] text-[#111111] uppercase">Filters</h3>
              <button onClick={() => setSidebarOpen(false)} className="text-[#888] hover:text-[#111]">
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
            <FilterContent
              categoriesWithCount={categoriesWithCount}
              selectedCategories={selectedCategories}
              toggleCategory={toggleCategory}
              sizes={sizes}
              selectedSizes={selectedSizes}
              toggleSize={toggleSize}
              clearAll={clearAll}
            />
          </div>
        )}

        <div className="flex gap-10 py-8">
          {/* Sidebar — desktop only */}
          <aside
            data-testid="filter-sidebar"
            className="hidden lg:block w-64 flex-shrink-0"
          >
            <div className="sticky top-20">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-semibold tracking-[0.15em] text-[#111111] uppercase">Filters</h3>
                {hasActiveFilters && (
                  <button
                    data-testid="button-clear-filters"
                    className="text-xs text-[#888] hover:text-[#111] transition-colors tracking-wider"
                    onClick={clearAll}
                  >
                    CLEAR ALL
                  </button>
                )}
              </div>
              <FilterContent
                categoriesWithCount={categoriesWithCount}
                selectedCategories={selectedCategories}
                toggleCategory={toggleCategory}
                sizes={sizes}
                selectedSizes={selectedSizes}
                toggleSize={toggleSize}
                clearAll={clearAll}
              />
            </div>
          </aside>

          {/* Products grid */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs text-[#888]">{filtered.length} products</p>
              <div className="flex items-center gap-2 text-xs text-[#555]">
                <span className="tracking-wider hidden sm:inline">SORT BY:</span>
                <div className="relative">
                  <select
                    data-testid="select-sort"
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

            {filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-sm text-[#888] mb-4">No products match your filters.</p>
                <button onClick={clearAll} className="text-xs font-medium tracking-wider text-[#111] border-b border-[#111] pb-0.5">
                  CLEAR FILTERS
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.05 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface FilterContentProps {
  categoriesWithCount: { key: string; label: string; count: number }[];
  selectedCategories: string[];
  toggleCategory: (key: string) => void;
  sizes: string[];
  selectedSizes: string[];
  toggleSize: (s: string) => void;
  clearAll: () => void;
}

function FilterContent({
  categoriesWithCount,
  selectedCategories,
  toggleCategory,
  sizes,
  selectedSizes,
  toggleSize,
}: FilterContentProps) {
  return (
    <>
      {/* Category */}
      <div className="mb-7 pb-7 border-b border-[#e8e4de]">
        <h4 className="text-[10px] font-semibold tracking-[0.15em] text-[#111111] uppercase mb-4">Category</h4>
        {categoriesWithCount.map((cat) => (
          <label key={cat.key} className="flex items-center justify-between mb-3 cursor-pointer group" data-testid={`filter-category-${cat.key}`}>
            <div className="flex items-center gap-2.5" onClick={() => toggleCategory(cat.key)}>
              <div
                className={`w-3.5 h-3.5 border flex items-center justify-center transition-colors ${
                  selectedCategories.includes(cat.key) ? 'bg-[#111] border-[#111]' : 'border-[#ccc]'
                }`}
              >
                {selectedCategories.includes(cat.key) && <div className="w-1.5 h-1.5 bg-white" />}
              </div>
              <span className="text-xs text-[#555] group-hover:text-[#111] transition-colors">{cat.label}</span>
            </div>
            <span className="text-[10px] text-[#aaa]">({cat.count})</span>
          </label>
        ))}
      </div>

      {/* Price range */}
      <div className="mb-7 pb-7 border-b border-[#e8e4de]">
        <h4 className="text-[10px] font-semibold tracking-[0.15em] text-[#111111] uppercase mb-4">Price</h4>
        <input type="range" min="450" max="1200" defaultValue="1200" className="w-full accent-[#111111]" data-testid="filter-price-range" />
        <div className="flex justify-between text-[10px] text-[#888] mt-1">
          <span>EGP 450</span>
          <span>EGP 1,200</span>
        </div>
      </div>

      {/* Size */}
      <div className="mb-7 pb-7 border-b border-[#e8e4de]">
        <h4 className="text-[10px] font-semibold tracking-[0.15em] text-[#111111] uppercase mb-4">Size</h4>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <button
              key={s}
              data-testid={`filter-size-${s}`}
              onClick={() => toggleSize(s)}
              className={`text-[10px] font-medium tracking-wider w-9 h-9 border transition-colors ${
                selectedSizes.includes(s)
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'border-[#d0ccc6] text-[#555] hover:border-[#111]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

    </>
  );
}
