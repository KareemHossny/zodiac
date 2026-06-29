import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Minus, Plus, Package, Truck, RotateCcw, ChevronDown, ShoppingBag } from 'lucide-react';
import { useProducts } from '@/features/catalog/use-products';
import { useCart } from '@/context/CartContext';

export default function ProductDetailPage() {
  const params = useParams<{ id?: string | string[] }>();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { products } = useProducts();
  const product = products.find((p) => p.id === id || p.slug === id) ?? products[0];
  const { addToCart } = useCart();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedSize(product.sizeStocks.find((item) => item.stock > 0)?.size ?? product.sizes[0] ?? '');
    setQuantity(1);
    setSelectedImage(0);
  }, [product]);

  const selectedStock = product?.sizeStocks.find((item) => item.size === selectedSize)?.stock ?? 0;

  useEffect(() => {
    setQuantity((current) => Math.min(Math.max(current, 1), Math.max(selectedStock, 1)));
  }, [selectedStock]);

  const handleAddToCart = () => {
    if (!product || !selectedSize || selectedStock < 1) return;
    addToCart(product, quantity, selectedSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  if (!product) {
    return (
      <div className="bg-[#F8F6F2] min-h-screen pt-16">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20 text-center">
          <p className="text-sm text-[#888]">Loading product...</p>
        </div>
      </div>
    );
  }

  const allImages = product.images.length >= 4
    ? product.images
    : [...product.images, ...product.images, ...product.images, ...product.images].slice(0, 4);

  const relatedProducts = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  return (
    <div className="bg-[#F8F6F2] min-h-screen pt-16">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10">
        {/* Breadcrumb */}
        <p className="text-xs text-[#888] tracking-wider mb-8">
          <Link href="/"><span className="hover:text-[#111] cursor-pointer">Home</span></Link>
          {' / '}
          <Link href="/shop"><span className="hover:text-[#111] cursor-pointer">Shop</span></Link>
          {' / '}
          <span className="text-[#111]">{product.name}</span>
        </p>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Image gallery */}
          <div className="lg:w-[55%] flex gap-3" data-testid="product-gallery">
            {/* Thumbnails */}
            <div className="flex flex-col gap-2 w-16 flex-shrink-0">
              {allImages.map((img, i) => (
                <motion.div
                  key={i}
                  data-testid={`img-thumbnail-${i}`}
                  onClick={() => setSelectedImage(i)}
                  className={`cursor-pointer overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-[#111111]' : 'border-transparent'}`}
                  style={{ aspectRatio: '3/4' }}
                  whileHover={{ scale: 1.02 }}
                >
                  <img src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                </motion.div>
              ))}
            </div>
            {/* Main image */}
            <div className="flex-1 overflow-hidden bg-[#f0ece6]" style={{ aspectRatio: '3/4' }}>
              <motion.img
                key={selectedImage}
                src={allImages[selectedImage]}
                alt={product.name}
                data-testid="img-product-main"
                className="w-full h-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Product info */}
          <div className="lg:w-[45%]">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
              {product.collection && (
                <p className="text-[10px] tracking-[0.2em] text-[#C7A97B] font-medium uppercase mb-2">{product.collection}</p>
              )}
              <h1 className="font-serif font-bold text-2xl lg:text-3xl tracking-[0.05em] text-[#111111] mb-2" data-testid="text-product-name">
                {product.name.toUpperCase()}
              </h1>

              <p className="font-semibold text-xl text-[#111111] mb-3" data-testid="text-product-price">
                EGP {product.price.toLocaleString()}
              </p>

              <p className="text-sm text-[#666] leading-relaxed mb-6">{product.description}</p>

              {/* Size */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[10px] font-semibold tracking-[0.15em] text-[#111] uppercase">Size</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizeStocks.map(({ size, stock }) => (
                    <button
                      key={size}
                      data-testid={`button-size-${size}`}
                      onClick={() => setSelectedSize(size)}
                      disabled={stock < 1}
                      className={`text-xs font-medium w-11 h-11 border transition-colors ${
                        selectedSize === size
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : stock < 1
                            ? 'border-[#e0dcd6] text-[#bbb] cursor-not-allowed line-through'
                            : 'border-[#d0ccc6] text-[#555] hover:border-[#111]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {selectedSize && (
                  <p className="text-[10px] text-[#888] mt-3">
                    {selectedStock > 0 ? `${selectedStock} available` : 'Out of stock'}
                  </p>
                )}
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <p className="text-[10px] font-semibold tracking-[0.15em] text-[#111] uppercase mb-3">Quantity</p>
                <div className="flex items-center border border-[#d0ccc6] w-fit">
                  <button
                    data-testid="button-quantity-decrease"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-[#f0ece6] transition-colors"
                  >
                    <Minus size={14} strokeWidth={1.5} />
                  </button>
                  <span data-testid="text-quantity" className="w-12 text-center text-sm font-medium">{quantity}</span>
                  <button
                    data-testid="button-quantity-increase"
                    onClick={() => setQuantity(Math.min(selectedStock, quantity + 1))}
                    disabled={quantity >= selectedStock}
                    className="w-10 h-10 flex items-center justify-center hover:bg-[#f0ece6] transition-colors"
                  >
                    <Plus size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              {/* CTA buttons */}
              <div className="flex gap-3 mb-7">
                <button
                  data-testid="button-add-to-cart"
                  onClick={handleAddToCart}
                  disabled={selectedStock < 1}
                  className={`flex-1 text-xs font-semibold tracking-[0.15em] py-4 transition-all flex items-center justify-center gap-2 ${
                    addedFeedback
                      ? 'bg-[#C7A97B] text-[#111]'
                      : selectedStock < 1
                        ? 'bg-[#999] text-white cursor-not-allowed'
                        : 'bg-[#111111] text-white hover:bg-[#333]'
                  }`}
                >
                  <ShoppingBag size={14} strokeWidth={1.5} />
                  {selectedStock < 1 ? 'OUT OF STOCK' : addedFeedback ? 'ADDED TO CART' : 'ADD TO CART'}
                </button>
                <Link href="/cart">
                  <button
                    data-testid="button-buy-now"
                    className="flex-1 border border-[#111111] text-[#111111] text-xs font-semibold tracking-[0.15em] py-4 hover:bg-[#111] hover:text-white transition-colors px-6"
                  >
                    BUY NOW
                  </button>
                </Link>
              </div>

              {/* Feature badges */}
              <div className="flex flex-wrap gap-4 py-4 border-t border-b border-[#e8e4de] mb-6">
                {[{ icon: Package, label: 'PREMIUM QUALITY' }, { icon: Truck, label: 'FAST DELIVERY' }, { icon: RotateCcw, label: 'EASY RETURNS' }].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-1.5 text-[9px] tracking-widest text-[#666] font-medium">
                    <Icon size={13} strokeWidth={1.5} className="text-[#C7A97B]" />
                    {label}
                  </div>
                ))}
              </div>

              {/* Accordions */}
              {[
                { key: 'description', label: 'DESCRIPTION', content: product.description + ' Made with care for the modern Egyptian gentleman who values quality and style.' },
                { key: 'shipping', label: 'SHIPPING & DELIVERY', content: 'Delivery is available across Egypt. Shipping is calculated at checkout based on the selected governorate.' },
              ].map(({ key, label, content }) => (
                <div key={key} className="border-b border-[#e8e4de]">
                  <button
                    data-testid={`button-accordion-${key}`}
                    onClick={() => setOpenAccordion(openAccordion === key ? null : key)}
                    className="w-full flex items-center justify-between py-4 text-[10px] font-semibold tracking-[0.15em] text-[#111]"
                  >
                    {label}
                    <ChevronDown
                      size={14}
                      strokeWidth={1.5}
                      className={`transition-transform duration-200 ${openAccordion === key ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openAccordion === key && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="pb-4 text-sm text-[#666] leading-relaxed"
                    >
                      {content}
                    </motion.div>
                  )}
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-12 border-t border-[#e8e4de]">
            <h2 className="font-serif font-bold text-2xl text-[#111111] mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.07 }}
                >
                  <Link href={`/product/${p.slug ?? p.id}`}>
                    <div className="group cursor-pointer">
                      <div className="relative overflow-hidden bg-[#f0ece6] mb-3" style={{ aspectRatio: '3/4' }}>
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <h3 className="text-sm font-medium text-[#111111] mb-1">{p.name}</h3>
                      <span className="text-sm font-semibold text-[#111111]">EGP {p.price.toLocaleString()}</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

