import Link from 'next/link';
import { motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, cartTotal } = useCart();

  return (
    <div className="bg-[#F8F6F2] min-h-screen pt-16">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10">
        <div className="mb-8 flex flex-col gap-3 border-b border-[#e0dcd6] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.25em] text-[#C7A97B] uppercase mb-2">Private Shopping Bag</p>
            <h1 className="font-serif font-bold text-3xl tracking-[0.05em] text-[#111111]" data-testid="cart-heading">
              YOUR CART
            </h1>
          </div>
          <p className="text-xs text-[#888]">{items.length} item{items.length === 1 ? '' : 's'} saved on this device</p>
        </div>

        {items.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-[#e8e4de] text-center py-24 px-6"
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F2] text-[#C7A97B]">
              <ShoppingBag size={24} strokeWidth={1.5} />
            </div>
            <p className="text-[#888] text-sm mb-6">Your cart is empty.</p>
            <Link href="/shop">
              <button data-testid="button-continue-shopping-empty" className="bg-[#111111] text-white text-xs font-semibold tracking-[0.15em] px-8 py-3.5 hover:bg-[#333] transition-colors">
                CONTINUE SHOPPING
              </button>
            </Link>
          </motion.div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-10">
            <div className="flex-1">
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  data-testid={`cart-item-${item.id}`}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-white border border-[#e8e4de] px-4 lg:px-5 py-4 mb-3"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="h-28 w-24 flex-shrink-0 object-cover bg-[#f0ece6]"
                      />
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#888] uppercase mb-1">Product</p>
                        <p className="text-sm font-semibold text-[#111111] mb-1 truncate">{item.product.name}</p>
                        <p className="text-xs text-[#888]">Size: {item.size}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-[120px,132px,120px,44px] sm:items-center">
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#888] uppercase mb-1">Price</p>
                        <p data-testid={`text-price-${item.id}`} className="text-sm font-medium text-[#111111]">
                          EGP {item.product.price.toLocaleString()}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#888] uppercase mb-1">Quantity</p>
                        <div className="flex items-center border border-[#d0ccc6] w-fit">
                          <button
                            data-testid={`button-decrease-${item.id}`}
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#f0ece6] transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} strokeWidth={1.5} />
                          </button>
                          <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                          <button
                            data-testid={`button-increase-${item.id}`}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#f0ece6] transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>

                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#888] uppercase mb-1">Total</p>
                        <p data-testid={`text-total-${item.id}`} className="text-sm font-semibold text-[#111111]">
                          EGP {(item.product.price * item.quantity).toLocaleString()}
                        </p>
                      </div>

                      <button
                        data-testid={`button-remove-${item.id}`}
                        onClick={() => removeFromCart(item.id)}
                        className="flex h-10 w-10 items-center justify-center border border-[#e0dcd6] text-[#888] hover:border-red-200 hover:bg-red-50 hover:text-red-500 transition-colors self-end sm:self-center"
                        aria-label={`Remove ${item.product.name} from cart`}
                        title="Remove from cart"
                      >
                        <Trash2 size={16} strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}

              <Link href="/shop">
                <button data-testid="button-continue-shopping" className="mt-6 text-xs font-medium tracking-[0.12em] text-[#888] hover:text-[#111] transition-colors border-b border-[#888] pb-0.5">
                  BACK TO SHOP
                </button>
              </Link>
            </div>

            <div className="lg:w-80 flex-shrink-0">
              <div className="bg-white border border-[#e8e4de] p-6 sticky top-24" data-testid="order-summary">
                <h3 className="text-xs font-semibold tracking-[0.2em] text-[#111111] uppercase mb-5">Order Summary</h3>
                <div className="space-y-3 mb-5 pb-5 border-b border-[#e8e4de]">
                  {items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-4 text-xs text-[#666]">
                      <span className="line-clamp-1">{item.product.name} x {item.quantity}</span>
                      <span className="whitespace-nowrap">EGP {(item.product.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-2 mb-5 pb-5 border-b border-[#e8e4de]">
                  <div className="flex justify-between text-xs text-[#666]">
                    <span>Subtotal</span>
                    <span>EGP {cartTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#666]">
                    <span>Shipping</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#111111] mb-6">
                  <span>Subtotal</span>
                  <span>EGP {cartTotal.toLocaleString()}</span>
                </div>
                <Link href="/checkout">
                  <button data-testid="button-proceed-checkout" className="w-full bg-[#111111] text-white text-xs font-semibold tracking-[0.15em] py-4 hover:bg-[#333] transition-colors">
                    PROCEED TO CHECKOUT
                  </button>
                </Link>
                <div className="mt-5 space-y-3 border-t border-[#e8e4de] pt-5">
                  <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-[#666]">
                    <Truck size={13} className="text-[#C7A97B]" /> FAST DELIVERY IN EGYPT
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-[#666]">
                    <ShieldCheck size={13} className="text-[#C7A97B]" /> PRIVATE CART ON THIS DEVICE
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
