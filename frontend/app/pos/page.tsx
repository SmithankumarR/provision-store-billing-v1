'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Store, Plus, Search, Trash2, Printer, Lock, Settings, UserCheck } from 'lucide-react';
import { ReceiptModal, ReceiptData } from '@/components/ReceiptModal';

interface Product {
  id: string;
  name: string;
  price: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface StoreConfig {
  name: string;
  subTitle: string;
  address: string;
}

const DEFAULT_PRODUCTS: Product[] = [
  { id: '1', name: 'Basmati Rice 5kg', price: 450 },
  { id: '2', name: 'Fresh Milk 1L', price: 60 },
  { id: '3', name: 'Cashew Nuts 250g', price: 220 },
  { id: '4', name: 'Tata Salt 1kg', price: 28 },
  { id: '5', name: 'Refined Oil 1L', price: 145 },
  { id: '6', name: 'Sugar 1kg', price: 44 },
];

export default function PosPage() {
  const router = useRouter();
  
  // Store Config State
  const [store, setStore] = useState<StoreConfig>({
    name: 'Sri Lakshmi Provision Store',
    subTitle: 'General & Provision Store',
    address: '45 Market Road, Electronic City, Bengaluru - Ph: 9876543210',
  });

  // User Auth State
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  // Products & Cart State
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);

  // Quick Add Form
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');

  // Customer Checkout Info
  const [custName, setCustName] = useState('manu');
  const [custPhone, setCustPhone] = useState('7584628451');
  const [discount, setDiscount] = useState('0');
  const [paymentMode, setPaymentMode] = useState('CASH');

  // Modal State
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Toast Notification
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    // Read user session & store header from localStorage
    const auth = localStorage.getItem('posAuthState');
    if (auth) {
      const parsed = JSON.parse(auth);
      if (parsed.user) setUser(parsed.user);
    }

    const savedStore = localStorage.getItem('storeConfig');
    if (savedStore) {
      setStore(JSON.parse(savedStore));
    }
  }, []);

  const triggerToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  // Live Update Store Config
  const handleStoreChange = (field: keyof StoreConfig, value: string) => {
    const updated = { ...store, [field]: value };
    setStore(updated);
    localStorage.setItem('storeConfig', JSON.stringify(updated));
  };

  // Quick Add Item
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(newPrice);
    if (!newName.trim() || isNaN(priceNum) || priceNum <= 0) return;

    const newProd: Product = {
      id: `item_${Date.now()}`,
      name: newName.trim(),
      price: priceNum,
    };

    setProducts([newProd, ...products]);
    addToCart(newProd);
    setNewName('');
    setNewPrice('');
    triggerToast(`Added "${newProd.name}" to catalog!`);
  };

  // Cart Management
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    triggerToast(`Added ${product.name}`);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === id) {
            const qty = item.quantity + delta;
            return qty > 0 ? { ...item, quantity: qty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const discountNum = Math.max(0, parseFloat(discount) || 0);
  const grandTotal = Math.max(0, Math.round(subtotal - discountNum));

  // Handle Checkout
  const handleCheckout = () => {
    if (cart.length === 0) {
      triggerToast('Cart is empty!');
      return;
    }

    const receiptNo = `RCP${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date();
    const dateStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;

    const receipt: ReceiptData = {
      receiptNo,
      date: dateStr,
      custName: custName.trim() || 'manu',
      custPhone: custPhone.trim() || '7584628451',
      subtotal,
      discount: discountNum,
      grandTotal,
      paymentMode,
      store,
      items: cart.map((item) => ({
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        total: item.product.price * item.quantity,
      })),
    };

    setReceiptData(receipt);
    setIsModalOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('posAuthState');
    router.push('/login');
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase().trim())
  );

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl animate-in slide-in-from-bottom-3 duration-200">
          {toast}
        </div>
      )}

      {/* Top Navbar */}
      <header className="bg-[#1b4332] text-white px-6 py-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-emerald-300 font-bold text-xl">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-kannada text-lg font-bold text-white leading-tight">{store.name}</h1>
            <p className="text-xs text-emerald-200/80">{store.subTitle ? `${store.subTitle} • ` : ''}{store.address}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 bg-white/10 text-emerald-100 text-xs px-3 py-1.5 rounded-full font-medium">
            <UserCheck className="w-3.5 h-3.5" />
            {user ? user.name : 'Store Owner'}
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-500/80 hover:bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </header>

      {/* Main 2-Column POS Layout */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (Catalog & Store Setup) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Editable Store Header Card */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Store className="w-4 h-4 text-emerald-700" />
                🏪 Your Editable Store Name & Header
              </h3>
              <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                Printed on Receipts
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Store Name (Editable) *</label>
                <input
                  type="text"
                  value={store.name}
                  onChange={(e) => handleStoreChange('name', e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-slate-900 font-kannada font-semibold text-sm focus:border-emerald-700 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Subtitle / Tagline</label>
                  <input
                    type="text"
                    value={store.subTitle}
                    onChange={(e) => handleStoreChange('subTitle', e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-slate-900 text-xs focus:border-emerald-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Address & Phone *</label>
                  <input
                    type="text"
                    value={store.address}
                    onChange={(e) => handleStoreChange('address', e.target.value)}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-slate-900 text-xs focus:border-emerald-700 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Add Product */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80">
            <h3 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-700" />
              ⚡ Quick Add Item to Catalog
            </h3>

            <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7">
                <input
                  type="text"
                  placeholder="Item Name (e.g. Basmati Rice 5kg)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs focus:border-emerald-700 focus:outline-none"
                  required
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs focus:border-emerald-700 focus:outline-none"
                  required
                  step="any"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full h-10 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg transition-colors"
                >
                  + Add
                </button>
              </div>
            </form>
          </div>

          {/* Product Catalog Search & Grid */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h3 className="font-bold text-slate-800 text-sm">📦 Product Catalog</h3>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 pr-3 h-9 rounded-lg border border-slate-300 text-xs w-full sm:w-56 focus:border-emerald-700 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-600 hover:shadow-md bg-white cursor-pointer transition-all flex flex-col justify-between group"
                >
                  <span className="font-semibold text-xs text-slate-900 group-hover:text-emerald-800 line-clamp-2">
                    {product.name}
                  </span>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                    <span className="font-mono font-bold text-xs text-slate-900">₹{product.price.toFixed(2)}</span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 group-hover:bg-emerald-700 group-hover:text-white px-2 py-0.5 rounded-md transition-colors">
                      + Add
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Cart & Checkout) */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 sticky top-6 flex flex-col h-[calc(100vh-6rem)]">
            
            {/* Cart Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-emerald-700" />
                🛒 Billing Cart
              </h3>
              {cart.length > 0 && (
                <button
                  onClick={() => setCart([])}
                  className="text-xs font-semibold text-red-600 hover:text-red-800"
                >
                  Clear Cart
                </button>
              )}
            </div>

            {/* Customer Information Row */}
            <div className="grid grid-cols-2 gap-2 my-3">
              <input
                type="text"
                placeholder="Customer Name"
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-300 text-xs focus:border-emerald-700 focus:outline-none"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={custPhone}
                onChange={(e) => setCustPhone(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-300 text-xs focus:border-emerald-700 focus:outline-none"
              />
            </div>

            {/* Cart Items Scrollable List */}
            <div className="flex-1 overflow-y-auto space-y-2 py-2 pr-1">
              {cart.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center text-xs text-slate-400 p-8">
                  Cart is empty. Tap items on the left to add to bill.
                </div>
              ) : (
                cart.map(({ product, quantity }) => (
                  <div key={product.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{product.name}</p>
                      <p className="text-[11px] text-slate-500 font-mono">₹{product.price.toFixed(2)} × {quantity} = ₹{(product.price * quantity).toFixed(2)}</p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQty(product.id, -1)}
                        className="w-6 h-6 rounded-md bg-white border border-slate-300 text-xs font-bold text-slate-700 flex items-center justify-center hover:bg-slate-100"
                      >
                        -
                      </button>
                      <span className="w-5 text-center text-xs font-mono font-bold">{quantity}</span>
                      <button
                        onClick={() => updateQty(product.id, 1)}
                        className="w-6 h-6 rounded-md bg-white border border-slate-300 text-xs font-bold text-slate-700 flex items-center justify-center hover:bg-slate-100"
                      >
                        +
                      </button>
                      <button
                        onClick={() => updateQty(product.id, -quantity)}
                        className="w-6 h-6 text-red-500 hover:text-red-700 flex items-center justify-center ml-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600 font-medium">
                <span>Subtotal:</span>
                <span className="font-mono font-bold text-slate-900">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 font-medium">
                <label>Discount (₹):</label>
                <input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-20 h-7 px-2 rounded border border-slate-300 text-right font-mono text-xs focus:outline-none"
                  min="0"
                />
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-slate-900 font-extrabold text-base">
                <span>GRAND TOTAL:</span>
                <span className="font-mono text-xl text-emerald-800">₹{grandTotal}</span>
              </div>
            </div>

            {/* Payment Options */}
            <div className="mt-3 text-xs">
              <label className="block text-slate-600 font-medium mb-1">Payment Mode:</label>
              <div className="grid grid-cols-3 gap-1.5">
                {['CASH', 'UPI', 'CARD'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`py-1.5 rounded-lg font-bold text-[11px] border transition-colors ${
                      paymentMode === mode
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Checkout Button */}
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="w-full mt-4 py-3 bg-[#ea580c] hover:bg-[#c2410c] disabled:opacity-50 text-white font-bold text-sm rounded-xl shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
            >
              <Printer className="w-4 h-4" />
              Proceed & Generate Bill
            </button>
          </div>
        </div>
      </main>

      {/* Reference Receipt Modal */}
      <ReceiptModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        data={receiptData}
      />
    </div>
  );
}
