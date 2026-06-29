import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, ShoppingBag, Users, LogOut,
  ArrowUp, Eye, Menu, X, CheckCircle2, Clock,
  Truck, XCircle, AlertCircle, Search, Bell, Plus, Pencil, Trash2,
  ChevronDown, ImageIcon,
} from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { AdminDataProvider, useAdminData, type AdminProduct, type ShippingRate } from '@/context/AdminDataContext';
import type { Order } from '@/data/orders';
import { createClient } from '@/lib/supabase/browser';

type AdminSection = 'overview' | 'products' | 'orders' | 'shipping' | 'customers';

const STATUS_CONFIG: Record<Order['status'], { label: string; color: string; icon: typeof CheckCircle2 }> = {
  delivered:  { label: 'Delivered',  color: 'text-emerald-600 bg-emerald-50 border-emerald-200', icon: CheckCircle2 },
  shipped:    { label: 'Shipped',    color: 'text-blue-600 bg-blue-50 border-blue-200',          icon: Truck },
  processing: { label: 'Processing', color: 'text-amber-600 bg-amber-50 border-amber-200',       icon: Clock },
  pending:    { label: 'Pending',    color: 'text-orange-500 bg-orange-50 border-orange-200',    icon: AlertCircle },
  cancelled:  { label: 'Cancelled',  color: 'text-red-500 bg-red-50 border-red-200',             icon: XCircle },
};

const ALL_STATUSES: Order['status'][] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', '38'];
const CATEGORIES: AdminProduct['category'][] = ['shirts', 'sweatshirts', 'jeans', 'sweatpants'];

const navItems: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview',  label: 'Overview',  icon: LayoutDashboard },
  { id: 'products',  label: 'Products',  icon: Package },
  { id: 'orders',    label: 'Orders',    icon: ShoppingBag },
  { id: 'shipping',  label: 'Shipping',  icon: Truck },
  { id: 'customers', label: 'Customers', icon: Users },
];

function StatusBadge({ status }: { status: Order['status'] }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider border px-2.5 py-1 ${cfg.color}`}>
      <Icon size={10} strokeWidth={2} />{cfg.label.toUpperCase()}
    </span>
  );
}

// ─── Product Modal ────────────────────────────────────────────────────────────

interface ProductFormState {
  name: string;
  category: AdminProduct['category'];
  price: string;
  description: string;
  collection: string;
  sizeStocks: { size: string; stock: string }[];
  isNew: boolean;
  isTrending: boolean;
  images: string[];
}

const emptyForm = (): ProductFormState => ({
  name: '', category: 'shirts', price: '', description: '',
  collection: '', sizeStocks: [], isNew: false, isTrending: false,
  images: [''],
});

function productToForm(p: AdminProduct): ProductFormState {
  return {
    name: p.name, category: p.category, price: String(p.price),
    description: p.description, collection: p.collection,
    sizeStocks: p.sizeStocks.map((item) => ({ size: item.size, stock: String(item.stock) })),
    isNew: p.isNew,
    isTrending: p.isTrending,
    images: p.images.length > 0 ? [...p.images] : [''],
  };
}

function formToProduct(f: ProductFormState): Omit<AdminProduct, 'id'> {
  return {
    name: f.name.trim(),
    category: f.category,
    price: parseFloat(f.price) || 0,
    description: f.description.trim(),
    collection: f.collection.trim(),
    sizeStocks: f.sizeStocks.map((item) => ({
      size: item.size,
      stock: parseInt(item.stock, 10) || 0,
    })),
    sizes: f.sizeStocks.map((item) => item.size),
    isNew: f.isNew,
    isTrending: f.isTrending,
    images: f.images.filter(Boolean),
  };
}

function ProductModal({ product, onClose }: { product: AdminProduct | null; onClose: () => void }) {
  const { addProduct, updateProduct } = useAdminData();
  const [form, setForm] = useState<ProductFormState>(product ? productToForm(product) : emptyForm());
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const isEditing = !!product;

  const set = <K extends keyof ProductFormState>(key: K, val: ProductFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const toggleSize = (s: string) =>
    set(
      'sizeStocks',
      form.sizeStocks.some((item) => item.size === s)
        ? form.sizeStocks.filter((item) => item.size !== s)
        : [...form.sizeStocks, { size: s, stock: '0' }],
    );

  const updateSizeStock = (size: string, stock: string) =>
    set('sizeStocks', form.sizeStocks.map((item) => item.size === size ? { ...item, stock } : item));

  const updateImage = (i: number, val: string) =>
    set('images', form.images.map((img, idx) => idx === i ? val : img));
  const addImage = () => set('images', [...form.images, '']);
  const removeImage = (i: number) => set('images', form.images.filter((_, idx) => idx !== i));

  const uploadImages = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError('');

    try {
      const supabase = createClient();
      const urls: string[] = [];

      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) {
          throw new Error('Only image files can be uploaded.');
        }

        const ext = file.name.split('.').pop() ?? 'jpg';
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(path, file, { cacheControl: '31536000', upsert: false });

        if (uploadError) throw new Error(uploadError.message);

        const { data } = supabase.storage.from('product-images').getPublicUrl(path);
        urls.push(data.publicUrl);
      }

      set('images', [...form.images.filter(Boolean), ...urls]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Product name is required.'); return; }
    if (!form.price || parseFloat(form.price) <= 0) { setError('Valid price is required.'); return; }
    if (form.sizeStocks.length === 0) { setError('At least one size is required.'); return; }
    if (form.sizeStocks.some((item) => Number.parseInt(item.stock, 10) < 0)) { setError('Size stock cannot be negative.'); return; }
    setError('');
    const data = formToProduct(form);
    try {
      if (isEditing) await updateProduct(product!.id, data);
      else await addProduct(data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 overflow-y-auto py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="bg-white w-full max-w-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e8e4de]">
          <h2 className="text-sm font-semibold tracking-[0.15em] text-[#111] uppercase">
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button onClick={onClose} className="text-[#aaa] hover:text-[#111] transition-colors">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-600 flex items-center gap-2">
              <AlertCircle size={13} /> {error}
            </div>
          )}

          {/* Basic info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase block mb-1.5">Product Name *</label>
              <input
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="e.g. Egyptian Cotton Shirt"
                className="w-full border border-[#e0dcd6] px-3 py-2.5 text-sm text-[#111] outline-none focus:border-[#C7A97B] transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase block mb-1.5">Category *</label>
              <div className="relative">
                <select
                  value={form.category}
                  onChange={(e) => set('category', e.target.value as AdminProduct['category'])}
                  className="w-full border border-[#e0dcd6] px-3 py-2.5 text-sm text-[#111] outline-none focus:border-[#C7A97B] appearance-none bg-white"
                >
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#aaa] pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase block mb-1.5">Price (EGP) *</label>
              <input
                type="number"
                value={form.price}
                onChange={(e) => set('price', e.target.value)}
                placeholder="0"
                min="0"
                className="w-full border border-[#e0dcd6] px-3 py-2.5 text-sm text-[#111] outline-none focus:border-[#C7A97B] transition-colors"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase block mb-1.5">Collection</label>
              <input
                value={form.collection}
                onChange={(e) => set('collection', e.target.value)}
                placeholder="e.g. Summer Essentials"
                className="w-full border border-[#e0dcd6] px-3 py-2.5 text-sm text-[#111] outline-none focus:border-[#C7A97B] transition-colors"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase block mb-1.5">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                rows={3}
                placeholder="Product description..."
                className="w-full border border-[#e0dcd6] px-3 py-2.5 text-sm text-[#111] outline-none focus:border-[#C7A97B] transition-colors resize-none"
              />
            </div>
          </div>

          {/* Flags */}
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isNew} onChange={(e) => set('isNew', e.target.checked)}
                className="accent-[#C7A97B] w-4 h-4" />
              <span className="text-xs text-[#555]">New Arrival</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isTrending} onChange={(e) => set('isTrending', e.target.checked)}
                className="accent-[#C7A97B] w-4 h-4" />
              <span className="text-xs text-[#555]">Trending</span>
            </label>
          </div>

          {/* Sizes */}
          <div>
            <label className="text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase block mb-2">Sizes</label>
            <div className="flex flex-wrap gap-2">
              {ALL_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSize(s)}
                  className={`text-[11px] font-semibold px-3 py-1 border transition-colors ${
                    form.sizeStocks.some((item) => item.size === s) ? 'bg-[#111] text-white border-[#111]' : 'border-[#e0dcd6] text-[#888] hover:border-[#111]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {form.sizeStocks.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {form.sizeStocks.map((item) => (
                  <label key={item.size} className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-[#888] uppercase">
                    <span className="w-10 text-[#111]">{item.size}</span>
                    <input
                      type="number"
                      min="0"
                      value={item.stock}
                      onChange={(e) => updateSizeStock(item.size, e.target.value)}
                      className="w-24 border border-[#e0dcd6] px-3 py-2 text-xs text-[#111] outline-none focus:border-[#C7A97B]"
                    />
                    <span>units</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Images */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase flex items-center gap-1.5">
                <ImageIcon size={11} /> Image URLs
              </label>
              <button type="button" onClick={addImage}
                className="text-[10px] font-semibold text-[#C7A97B] hover:underline flex items-center gap-1">
                <Plus size={11} /> Add Image
              </button>
            </div>
            <label className="mb-2 flex cursor-pointer items-center justify-center border border-dashed border-[#d8d4ce] px-3 py-2 text-[10px] font-semibold tracking-[0.12em] text-[#888] hover:border-[#C7A97B] hover:text-[#111]">
              {uploading ? 'UPLOADING...' : 'UPLOAD PRODUCT IMAGE'}
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={(event) => uploadImages(event.target.files)}
                className="hidden"
              />
            </label>
            <div className="space-y-2">
              {form.images.map((img, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    value={img}
                    onChange={(e) => updateImage(i, e.target.value)}
                    placeholder="https://..."
                    className="flex-1 border border-[#e0dcd6] px-3 py-2 text-xs text-[#111] outline-none focus:border-[#C7A97B]"
                  />
                  {form.images.length > 1 && (
                    <button type="button" onClick={() => removeImage(i)} className="text-[#ccc] hover:text-red-400 transition-colors">
                      <X size={14} strokeWidth={1.5} />
                    </button>
                  )}
                  {img && (
                    <img src={img} alt="" className="w-9 h-9 object-cover border border-[#e0dcd6] bg-[#f0ece6]"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#e8e4de] bg-[#faf9f7]">
          <button onClick={onClose}
            className="text-xs font-semibold tracking-wider text-[#888] px-5 py-2.5 border border-[#e0dcd6] hover:border-[#111] hover:text-[#111] transition-colors">
            CANCEL
          </button>
          <button onClick={handleSave}
            className="text-xs font-bold tracking-wider bg-[#111] text-white px-6 py-2.5 hover:bg-[#C7A97B] hover:text-[#111] transition-colors">
            {isEditing ? 'SAVE CHANGES' : 'ADD PRODUCT'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────

function DeleteConfirm({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-white max-w-sm w-full p-6">
        <h3 className="text-sm font-semibold text-[#111] mb-2">Delete Product</h3>
        <p className="text-xs text-[#666] mb-5 leading-relaxed">
          Are you sure you want to delete <strong>{name}</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 text-xs font-semibold tracking-wider py-2.5 border border-[#e0dcd6] text-[#888] hover:border-[#111] hover:text-[#111] transition-colors">
            CANCEL
          </button>
          <button onClick={onConfirm}
            className="flex-1 text-xs font-bold tracking-wider py-2.5 bg-red-500 text-white hover:bg-red-600 transition-colors">
            DELETE
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Sections ─────────────────────────────────────────────────────────────────

function OverviewSection() {
  const { adminProducts, adminOrders } = useAdminData();
  const revenue = adminOrders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const delivered = adminOrders.filter((o) => o.status === 'delivered').length;
  const customerCount = new Set(adminOrders.map((order) => order.email)).size;

  return (
    <div>
      <h2 className="font-serif font-bold text-2xl text-[#111] mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Revenue', value: `EGP ${revenue.toLocaleString()}`, sub: `${delivered} orders delivered` },
          { label: 'Total Orders', value: String(adminOrders.length), sub: `${adminOrders.filter(o => o.status === 'pending').length} pending` },
          { label: 'Products', value: String(adminProducts.length), sub: 'Active catalog items' },
          { label: 'Customers', value: String(customerCount), sub: 'From order history' },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-white border border-[#e8e4de] p-6">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#888] uppercase mb-3">{label}</p>
            <p className="font-serif font-bold text-3xl text-[#111] mb-1">{value}</p>
            <div className="flex items-center gap-1">
              <ArrowUp size={11} className="text-emerald-500" />
              <p className="text-[11px] text-[#888]">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#e8e4de] mb-6">
        <div className="px-6 py-4 border-b border-[#e8e4de]">
          <h3 className="text-xs font-semibold tracking-[0.18em] text-[#111] uppercase">Recent Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#f0ece6]">
                {['Order', 'Customer', 'Date', 'Total', 'Status'].map((h) => (
                  <th key={h} className="text-left text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase px-6 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {adminOrders.slice(0, 5).map((o) => (
                <tr key={o.id} className="border-b border-[#f8f6f2] hover:bg-[#faf9f7]">
                  <td className="px-6 py-3.5 text-xs font-semibold text-[#111]">{o.id}</td>
                  <td className="px-6 py-3.5 text-xs text-[#555]">{o.customer}</td>
                  <td className="px-6 py-3.5 text-xs text-[#888]">{o.date}</td>
                  <td className="px-6 py-3.5 text-xs font-semibold text-[#111]">EGP {o.total.toLocaleString()}</td>
                  <td className="px-6 py-3.5"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-[#e8e4de]">
        <div className="px-6 py-4 border-b border-[#e8e4de]">
          <h3 className="text-xs font-semibold tracking-[0.18em] text-[#111] uppercase">Product Sizes</h3>
        </div>
        <div className="divide-y divide-[#f0ece6]">
          {adminProducts.map((p) => (
            <div key={p.id} className="flex items-center gap-4 px-6 py-3 hover:bg-[#faf9f7]">
              {p.images[0] && <img src={p.images[0]} alt={p.name} className="w-9 h-11 object-cover bg-[#f0ece6] flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#111] truncate">{p.name}</p>
                <p className="text-[10px] text-[#888] mt-1">{p.category}</p>
              </div>
              <span className="text-xs font-semibold text-[#555]">
                {p.sizeStocks.length > 0 ? p.sizeStocks.map((item) => `${item.size}: ${item.stock}`).join(', ') : 'No sizes'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductsSection() {
  const { adminProducts, deleteProduct } = useAdminData();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<'add' | AdminProduct | null>(null);
  const [delTarget, setDelTarget] = useState<AdminProduct | null>(null);

  const filtered = adminProducts.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif font-bold text-2xl text-[#111]">Products</h2>
        <button onClick={() => setModal('add')}
          className="flex items-center gap-2 bg-[#111] text-white text-xs font-bold tracking-[0.15em] px-4 py-2.5 hover:bg-[#C7A97B] hover:text-[#111] transition-colors">
          <Plus size={13} strokeWidth={2} /> ADD PRODUCT
        </button>
      </div>

      <div className="bg-white border border-[#e8e4de]">
        <div className="px-6 py-3.5 border-b border-[#e8e4de] flex items-center gap-3">
          <Search size={14} strokeWidth={1.5} className="text-[#aaa]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..." className="flex-1 text-sm text-[#111] outline-none placeholder:text-[#bbb] bg-transparent" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#f0ece6]">
                {['Product', 'Category', 'Price', 'Sizes', 'Tags', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase px-5 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                  <tr key={p.id} className="border-b border-[#f8f6f2] hover:bg-[#faf9f7] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {p.images[0]
                          ? <img src={p.images[0]} alt={p.name} className="w-9 h-11 object-cover bg-[#f0ece6] flex-shrink-0" />
                          : <div className="w-9 h-11 bg-[#f0ece6] flex-shrink-0 flex items-center justify-center"><ImageIcon size={14} className="text-[#ccc]" /></div>
                        }
                        <div>
                          <p className="text-xs font-medium text-[#111]">{p.name}</p>
                          <p className="text-[10px] text-[#aaa]">{p.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#555] capitalize">{p.category}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-[#111] whitespace-nowrap">EGP {p.price.toLocaleString()}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {p.sizeStocks.map((item) => (
                          <span key={item.size} className="border border-[#e0dcd6] px-2 py-0.5 text-[10px] font-semibold text-[#666]">
                            {item.size}: {item.stock}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1">
                        {p.isNew && <span className="text-[9px] font-bold tracking-wider bg-[#111] text-white px-1.5 py-0.5">NEW</span>}
                        {p.isTrending && <span className="text-[9px] font-bold tracking-wider bg-[#C7A97B] text-[#111] px-1.5 py-0.5">HOT</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setModal(p)}
                          className="p-1.5 text-[#888] hover:text-[#111] hover:bg-[#f0ece6] transition-colors" title="Edit">
                          <Pencil size={13} strokeWidth={1.5} />
                        </button>
                        <button onClick={() => setDelTarget(p)}
                          className="p-1.5 text-[#888] hover:text-red-500 hover:bg-red-50 transition-colors" title="Delete">
                          <Trash2 size={13} strokeWidth={1.5} />
                        </button>
                      </div>
                    </td>
                  </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12"><p className="text-xs text-[#888]">No products found.</p></div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {modal && (
          <ProductModal
            product={modal === 'add' ? null : modal}
            onClose={() => setModal(null)}
          />
        )}
        {delTarget && (
          <DeleteConfirm
            name={delTarget.name}
            onConfirm={async () => {
              try {
                await deleteProduct(delTarget.id);
                setDelTarget(null);
              } catch (err) {
                alert(err instanceof Error ? err.message : 'Failed to delete product.');
              }
            }}
            onCancel={() => setDelTarget(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function OrdersSection() {
  const { adminOrders, updateOrderStatus } = useAdminData();
  const [filter, setFilter] = useState<Order['status'] | 'all'>('all');
  const filtered = filter === 'all' ? adminOrders : adminOrders.filter((o) => o.status === filter);

  const counts: Record<string, number> = { all: adminOrders.length };
  ALL_STATUSES.forEach((s) => { counts[s] = adminOrders.filter((o) => o.status === s).length; });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif font-bold text-2xl text-[#111]">Orders</h2>
        <p className="text-[10px] text-[#888] tracking-wider">
          Update order progress as each order moves through fulfillment
        </p>
      </div>

      <div className="flex gap-1.5 flex-wrap mb-4">
        {(['all', ...ALL_STATUSES] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`text-[10px] font-semibold tracking-[0.12em] uppercase px-3 py-1.5 border transition-colors ${
              filter === s ? 'bg-[#111] text-white border-[#111]' : 'border-[#e0dcd6] text-[#888] hover:border-[#111] hover:text-[#111]'
            }`}>
            {s} ({counts[s] ?? 0})
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#e8e4de]">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#f0ece6]">
                {['Order ID', 'Customer', 'Governorate', 'Items', 'Total', 'Payment', 'Date', 'Status', 'Change Status'].map((h) => (
                  <th key={h} className="text-left text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase px-4 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => (
                <tr key={order.id} className="border-b border-[#f8f6f2] hover:bg-[#faf9f7] transition-colors">
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#111]">{order.id}</td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-medium text-[#111]">{order.customer}</p>
                    <p className="text-[10px] text-[#aaa]">{order.email}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#555]">{order.city}</td>
                  <td className="px-4 py-3.5">
                    {order.items.map((item, i) => (
                      <p key={i} className="text-[10px] text-[#666] whitespace-nowrap">{item.name} ×{item.qty}</p>
                    ))}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#111] whitespace-nowrap">EGP {order.total.toLocaleString()}</td>
                  <td className="px-4 py-3.5 text-[10px] text-[#888] whitespace-nowrap">{order.paymentMethod}</td>
                  <td className="px-4 py-3.5 text-[10px] text-[#888] whitespace-nowrap">{order.date}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={order.status} /></td>
                  <td className="px-4 py-3.5">
                    <div className="relative">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])}
                        className="text-[10px] font-semibold tracking-wider border border-[#e0dcd6] bg-white text-[#111] px-2 py-1.5 pr-6 outline-none hover:border-[#C7A97B] transition-colors appearance-none cursor-pointer"
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                      <ChevronDown size={11} className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#aaa] pointer-events-none" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12"><p className="text-xs text-[#888]">No orders with this status.</p></div>
          )}
        </div>
      </div>
    </div>
  );
}

function ShippingSection() {
  const { shippingRates, updateShippingRate } = useAdminData();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const priceValue = (rate: ShippingRate) => drafts[rate.id] ?? String(rate.priceEgp);

  const saveRate = async (rate: ShippingRate) => {
    const nextPrice = Number.parseInt(priceValue(rate), 10);
    if (!Number.isFinite(nextPrice) || nextPrice < 0) {
      setError('Shipping price must be zero or more.');
      return;
    }

    setSavingId(rate.id);
    setError('');
    try {
      await updateShippingRate(rate.id, { priceEgp: nextPrice });
      setDrafts((current) => {
        const next = { ...current };
        delete next[rate.id];
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save shipping price.');
    } finally {
      setSavingId(null);
    }
  };

  const toggleActive = async (rate: ShippingRate) => {
    setSavingId(rate.id);
    setError('');
    try {
      await updateShippingRate(rate.id, { isActive: !rate.isActive });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update shipping status.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif font-bold text-2xl text-[#111]">Shipping</h2>
        <p className="text-[10px] text-[#888] tracking-wider">Governorate prices used by checkout</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-600 flex items-center gap-2 mb-4">
          <AlertCircle size={13} /> {error}
        </div>
      )}

      <div className="bg-white border border-[#e8e4de]">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#f0ece6]">
                {['Governorate', 'Shipping Price', 'Checkout', 'Action'].map((h) => (
                  <th key={h} className="text-left text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase px-5 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shippingRates.map((rate) => (
                <tr key={rate.id} className="border-b border-[#f8f6f2] hover:bg-[#faf9f7] transition-colors">
                  <td className="px-5 py-3.5 text-xs font-medium text-[#111]">{rate.name}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#888]">EGP</span>
                      <input
                        type="number"
                        min="0"
                        value={priceValue(rate)}
                        onChange={(e) => setDrafts((current) => ({ ...current, [rate.id]: e.target.value }))}
                        className="w-24 border border-[#e0dcd6] px-3 py-2 text-xs text-[#111] outline-none focus:border-[#C7A97B]"
                      />
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rate.isActive}
                        disabled={savingId === rate.id}
                        onChange={() => toggleActive(rate)}
                        className="accent-[#C7A97B] w-4 h-4"
                      />
                      <span className="text-xs text-[#555]">{rate.isActive ? 'Active' : 'Hidden'}</span>
                    </label>
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => saveRate(rate)}
                      disabled={savingId === rate.id}
                      className="text-[10px] font-bold tracking-wider bg-[#111] text-white px-4 py-2 hover:bg-[#C7A97B] hover:text-[#111] transition-colors disabled:opacity-60"
                    >
                      {savingId === rate.id ? 'SAVING' : 'SAVE'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shippingRates.length === 0 && (
            <div className="text-center py-12"><p className="text-xs text-[#888]">No shipping governorates found.</p></div>
          )}
        </div>
      </div>
    </div>
  );
}

function CustomersSection() {
  const { adminOrders } = useAdminData();
  const customers = Array.from(
    adminOrders.reduce((map, order) => {
      const existing = map.get(order.email);
      map.set(order.email, {
        id: existing?.id ?? `CUS-${String(map.size + 1).padStart(3, '0')}`,
        name: order.customer,
        email: order.email,
        city: order.city,
        orders: (existing?.orders ?? 0) + 1,
        totalSpent: (existing?.totalSpent ?? 0) + (order.status === 'cancelled' ? 0 : order.total),
        joinDate: existing?.joinDate && existing.joinDate < order.date ? existing.joinDate : order.date,
      });
      return map;
    }, new Map<string, { id: string; name: string; email: string; city: string; orders: number; totalSpent: number; joinDate: string }>()),
  ).map(([, customer]) => customer);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif font-bold text-2xl text-[#111]">Customers</h2>
        <div className="flex items-center gap-2 text-[10px] text-[#888]">
          <Users size={12} /> {customers.length} from orders
        </div>
      </div>
      <div className="bg-white border border-[#e8e4de]">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#f0ece6]">
                {['ID', 'Name', 'Email', 'Governorate', 'Orders', 'Total Spent', 'Member Since'].map((h) => (
                  <th key={h} className="text-left text-[10px] font-semibold tracking-[0.15em] text-[#888] uppercase px-6 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-[#f8f6f2] hover:bg-[#faf9f7] transition-colors">
                  <td className="px-6 py-3.5 text-[10px] text-[#aaa]">{c.id}</td>
                  <td className="px-6 py-3.5 text-xs font-medium text-[#111]">{c.name}</td>
                  <td className="px-6 py-3.5 text-xs text-[#555]">{c.email}</td>
                  <td className="px-6 py-3.5 text-xs text-[#555]">{c.city}</td>
                  <td className="px-6 py-3.5 text-xs text-center text-[#111] font-semibold">{c.orders}</td>
                  <td className="px-6 py-3.5 text-xs font-semibold text-[#111]">EGP {c.totalSpent.toLocaleString()}</td>
                  <td className="px-6 py-3.5 text-[10px] text-[#888]">{c.joinDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Main Layout ───────────────────────────────────────────────────────────────

function AdminDashboardInner() {
  const router = useRouter();
  const { logout, adminEmail } = useAdminAuth();
  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => { await logout(); router.push('/admin/login'); };
  const handleNav = (id: AdminSection) => { setSection(id); setSidebarOpen(false); };

  const sectionTitles: Record<AdminSection, string> = {
    overview: 'Overview', products: 'Products', orders: 'Orders', shipping: 'Shipping', customers: 'Customers',
  };

  return (
    <div className="min-h-screen bg-[#F8F6F2] flex">
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)} />
        )}
      </AnimatePresence>

      <aside className={`fixed top-0 left-0 bottom-0 z-50 w-56 bg-[#111111] flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}>
        <div className="px-6 py-5 border-b border-[#1e1e1e]">
          <span className="font-serif font-bold text-base tracking-[0.2em] text-white">ZODIAC</span>
          <p className="text-[9px] tracking-[0.3em] text-[#C7A97B] uppercase mt-0.5">Admin Panel</p>
        </div>
        <nav className="flex-1 py-3 overflow-y-auto">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => handleNav(id)}
              className={`w-full flex items-center gap-3 px-5 py-3 text-[11px] font-semibold tracking-[0.12em] transition-colors text-left ${
                section === id
                  ? 'bg-[#C7A97B]/15 text-[#C7A97B] border-r-2 border-[#C7A97B]'
                  : 'text-[#666] hover:text-white hover:bg-white/5'
              }`}>
              <Icon size={15} strokeWidth={1.5} />{label.toUpperCase()}
            </button>
          ))}
        </nav>
        <div className="border-t border-[#1e1e1e] px-5 py-4">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-7 h-7 bg-[#C7A97B] flex items-center justify-center text-[#111] font-bold text-xs flex-shrink-0">B</div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-white">Boda</p>
              <p className="text-[9px] text-[#444] truncate">{adminEmail}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-1.5 text-[10px] text-[#444] hover:text-red-400 transition-colors">
            <LogOut size={12} strokeWidth={1.5} /> SIGN OUT
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="bg-white border-b border-[#e8e4de] px-5 py-3.5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-1 text-[#888] hover:text-[#111]" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
            </button>
            <div>
              <p className="text-[9px] text-[#aaa] tracking-wider uppercase">Admin Dashboard</p>
              <h1 className="text-sm font-semibold text-[#111]">{sectionTitles[section]}</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-1.5 text-[#888] hover:text-[#111] transition-colors">
              <Bell size={16} strokeWidth={1.5} />
              <span className="absolute top-0 right-0 w-2 h-2 bg-[#C7A97B] rounded-full" />
            </button>
            <Link href="/">
              <button className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#888] hover:text-[#111] transition-colors">
                <Eye size={13} strokeWidth={1.5} /> VIEW STORE
              </button>
            </Link>
          </div>
        </div>

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div key={section}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}>
              {section === 'overview'  && <OverviewSection />}
              {section === 'products'  && <ProductsSection />}
              {section === 'orders'    && <OrdersSection />}
              {section === 'shipping'  && <ShippingSection />}
              {section === 'customers' && <CustomersSection />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AdminDataProvider>
      <AdminDashboardInner />
    </AdminDataProvider>
  );
}

