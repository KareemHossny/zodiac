import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Banknote, Check } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { createClient } from '@/lib/supabase/browser';

type ShippingRate = {
  name: string;
  priceEgp: number;
};

const steps = ['Shipping', 'Review Order'];

export default function CheckoutPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const { items, cartTotal, clearCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [error, setError] = useState('');
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });

  useEffect(() => {
    const loadShippingRates = async () => {
      const supabase = createClient();
      const { data, error: shippingError } = await supabase
        .from('shipping_governorates')
        .select('name,price_egp')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (shippingError) {
        setError('Unable to load shipping governorates. Please refresh the page.');
        return;
      }

      setShippingRates(
        ((data ?? []) as { name: string; price_egp: number }[]).map((rate) => ({
          name: rate.name,
          priceEgp: rate.price_egp,
        })),
      );
    };

    void loadShippingRates();
  }, []);

  const selectedShippingRate = useMemo(
    () => shippingRates.find((rate) => rate.name === form.city),
    [form.city, shippingRates],
  );
  const shipping = items.length > 0 ? selectedShippingRate?.priceEgp ?? 0 : 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const reviewOrder = () => {
    setError('');

    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      setError('Please complete the required shipping fields.');
      return;
    }
    if (!selectedShippingRate) {
      setError('Please select a valid shipping governorate.');
      return;
    }

    setCurrentStep(1);
  };

  const placeOrder = async () => {
    setError('');
    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            fullName: form.fullName,
            email: form.email,
            phone: form.phone,
          },
          shipping: {
            address: form.address,
            city: form.city,
            postalCode: form.postalCode || undefined,
          },
          paymentMethod: 'Cash on Delivery',
          items: items.map((item) => ({
            productId: item.product.id,
            size: item.size,
            quantity: item.quantity,
          })),
        }),
      });

      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? 'Failed to place order.');

      setOrderNumber(payload.order.order_number);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderNumber) {
    return (
      <div className="bg-[#F8F6F2] min-h-screen pt-16">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20">
          <div className="bg-white border border-[#e8e4de] p-8 max-w-xl">
            <h1 className="font-serif font-bold text-2xl tracking-[0.05em] text-[#111111] mb-3">ORDER PLACED</h1>
            <p className="text-sm text-[#666] leading-relaxed mb-5">
              Thank you. Your order <span className="font-semibold text-[#111]">{orderNumber}</span> has been created.
            </p>
            <a href="/shop" className="inline-block bg-[#111111] text-white text-xs font-semibold tracking-[0.15em] px-8 py-4">
              CONTINUE SHOPPING
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F6F2] min-h-screen pt-16">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10">
        <h1 className="font-serif font-bold text-2xl tracking-[0.05em] text-[#111111] mb-8">CHECKOUT</h1>

        <div className="flex items-center mb-10 max-w-md" data-testid="checkout-steps">
          {steps.map((step, i) => (
            <div key={step} className="flex items-center">
              <div className="flex items-center gap-2">
                <div
                  data-testid={`step-${i + 1}`}
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-colors ${
                    i < currentStep
                      ? 'bg-[#111111] border-[#111111] text-white'
                      : i === currentStep
                        ? 'border-[#111111] text-[#111111] bg-white'
                        : 'border-[#ccc] text-[#ccc] bg-white'
                  }`}
                >
                  {i < currentStep ? <Check size={12} strokeWidth={2.5} /> : i + 1}
                </div>
                <span className={`text-[10px] font-semibold tracking-wider hidden sm:block ${i <= currentStep ? 'text-[#111]' : 'text-[#aaa]'}`}>
                  {step.toUpperCase()}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className={`w-12 h-px mx-3 ${i < currentStep ? 'bg-[#111]' : 'bg-[#ddd]'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-10">
          <div className="flex-1">
            {currentStep === 0 && (
              <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
                <h2 className="text-xs font-semibold tracking-[0.2em] text-[#111] uppercase mb-6">Shipping Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { name: 'fullName', placeholder: 'Full Name', label: 'Full Name' },
                    { name: 'email', placeholder: 'Email Address', label: 'Email Address' },
                    { name: 'phone', placeholder: 'Phone Number', label: 'Phone Number' },
                    { name: 'address', placeholder: 'Street Address', label: 'Address', cols: 2 },
                    { name: 'postalCode', placeholder: 'Postal Code', label: 'Postal Code' },
                  ].map(({ name, placeholder, label, cols }) => (
                    <div key={name} className={cols === 2 ? 'sm:col-span-2' : ''}>
                      <label className="text-[10px] font-semibold tracking-[0.12em] text-[#888] uppercase block mb-1.5">{label}</label>
                      <input
                        name={name}
                        type={name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'text'}
                        value={form[name as keyof typeof form]}
                        onChange={handleChange}
                        placeholder={placeholder}
                        data-testid={`input-${name}`}
                        className="w-full bg-white border border-[#d8d4ce] px-4 py-3 text-sm text-[#111] outline-none focus:border-[#111] transition-colors placeholder:text-[#bbb]"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="text-[10px] font-semibold tracking-[0.12em] text-[#888] uppercase block mb-1.5">Governorate</label>
                    <select
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      data-testid="select-governorate"
                      className="w-full bg-white border border-[#d8d4ce] px-4 py-3 text-sm text-[#111] outline-none focus:border-[#111] transition-colors"
                    >
                      <option value="">Select governorate</option>
                      {shippingRates.map((rate) => (
                        <option key={rate.name} value={rate.name}>
                          {rate.name} - EGP {rate.priceEgp}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  data-testid="button-review-order"
                  onClick={reviewOrder}
                  className="mt-8 bg-[#111111] text-white text-xs font-semibold tracking-[0.15em] px-10 py-4 hover:bg-[#333] transition-colors"
                >
                  REVIEW ORDER
                </button>
                {error && <p className="mt-4 text-xs text-red-500">{error}</p>}
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
                <h2 className="text-xs font-semibold tracking-[0.2em] text-[#111] uppercase mb-6">Review Your Order</h2>
                <div className="bg-white border border-[#e8e4de] p-6 mb-4">
                  <h3 className="text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase mb-4">Shipping To</h3>
                  <p className="text-sm text-[#111]">{form.fullName}</p>
                  <p className="text-sm text-[#666]">{form.address}, {form.city}{form.postalCode ? `, ${form.postalCode}` : ''}</p>
                  <p className="text-sm text-[#666]">{form.email}</p>
                </div>
                <div className="bg-white border border-[#e8e4de] p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-[#F8F6F2] border border-[#e8e4de] flex items-center justify-center flex-shrink-0">
                      <Banknote size={20} strokeWidth={1.5} className="text-[#C7A97B]" />
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold tracking-[0.15em] text-[#111] uppercase mb-2">Cash on Delivery</h3>
                      <p className="text-sm text-[#666] leading-relaxed">
                        Pay in cash when your order arrives. No online payment checkout is required.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 mt-8">
                  <button data-testid="button-back-shipping" onClick={() => setCurrentStep(0)} className="border border-[#111] text-[#111] text-xs font-semibold tracking-[0.15em] px-8 py-4 hover:bg-[#f0ece6] transition-colors">
                    BACK
                  </button>
                  <button
                    data-testid="button-place-order"
                    onClick={placeOrder}
                    disabled={submitting}
                    className="bg-[#C7A97B] text-[#111] text-xs font-bold tracking-[0.15em] px-10 py-4 hover:bg-[#b8996a] transition-colors disabled:opacity-60"
                  >
                    {submitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
                  </button>
                </div>
                {error && <p className="mt-4 text-xs text-red-500">{error}</p>}
              </motion.div>
            )}
          </div>

          <div className="lg:w-80 flex-shrink-0">
            <div className="bg-white border border-[#e8e4de] p-6" data-testid="checkout-order-summary">
              <h3 className="text-xs font-semibold tracking-[0.2em] text-[#111111] uppercase mb-5">Order Summary</h3>
              {items.length === 0 ? (
                <p className="text-xs text-[#888]">No items in cart.</p>
              ) : (
                <div className="space-y-4 mb-5 pb-5 border-b border-[#e8e4de]">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <img src={item.product.images[0]} alt={item.product.name} className="w-12 h-14 object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-[#111] truncate">{item.product.name}</p>
                        <p className="text-[10px] text-[#888]">Size: {item.size} - Qty: {item.quantity}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#111] whitespace-nowrap">EGP {item.product.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="space-y-2 mb-3">
                <div className="flex justify-between text-xs text-[#666]">
                  <span>Subtotal</span><span>EGP {cartTotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs text-[#666]">
                  <span>Shipping{form.city ? ` (${form.city})` : ''}</span>
                  <span>{selectedShippingRate ? `EGP ${shipping}` : 'Select governorate'}</span>
                </div>
                <div className="flex justify-between text-xs text-[#666]">
                  <span>Payment</span><span>Cash on Delivery</span>
                </div>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#111111] pt-3 border-t border-[#e8e4de]">
                <span>Total</span><span>EGP {(cartTotal + shipping).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
