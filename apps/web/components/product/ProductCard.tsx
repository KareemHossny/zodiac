import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Eye, ShoppingBag } from 'lucide-react';
import type { Product } from '@/data/products';
import { useCart } from '@/context/CartContext';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const { addToCart } = useCart();
  const firstAvailableSize = product.sizeStocks?.find((item) => item.stock > 0)?.size;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!firstAvailableSize) return;
    addToCart(product, 1, firstAvailableSize);
  };

  return (
    <motion.div
      data-testid={`card-product-${product.id}`}
      className="group cursor-pointer"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <Link href={`/product/${product.slug ?? product.id}`}>
        <div className="relative overflow-hidden bg-[#f0ece6] mb-3" style={{ aspectRatio: '3/4' }}>
          <motion.img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover"
            animate={{ scale: hovered ? 1.06 : 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
          {product.isNew && (
            <span className="absolute top-3 left-3 bg-[#111111] text-white text-[10px] tracking-widest font-medium px-2 py-1">
              NEW
            </span>
          )}
          {/* Hover overlay */}
          <motion.div
            className="absolute inset-0 bg-black/30 flex items-end justify-center pb-5 gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              data-testid={`button-quickview-${product.id}`}
              className="bg-white text-[#111] text-xs font-medium tracking-wider px-4 py-2.5 hover:bg-[#111] hover:text-white transition-colors flex items-center gap-1.5"
              onClick={(e) => e.preventDefault()}
            >
              <Eye size={13} strokeWidth={1.5} />
              QUICK VIEW
            </button>
            <button
              data-testid={`button-addtocart-${product.id}`}
              onClick={handleAddToCart}
              disabled={!firstAvailableSize}
              className="bg-[#111111] text-white text-xs font-medium tracking-wider px-4 py-2.5 hover:bg-[#C7A97B] transition-colors flex items-center gap-1.5"
            >
              <ShoppingBag size={13} strokeWidth={1.5} />
              {firstAvailableSize ? 'ADD' : 'SOLD OUT'}
            </button>
          </motion.div>
        </div>
        <div>
          <h3 className="text-sm font-medium text-[#111111] mb-1">{product.name}</h3>
          <div className="flex items-center justify-between">
            <span data-testid={`text-price-${product.id}`} className="text-sm font-semibold text-[#111111]">
              EGP {product.price.toLocaleString()}
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

