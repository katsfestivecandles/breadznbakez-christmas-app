import React, { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  X,
  CheckCircle2,
  Lock,
  RefreshCw,
  Search,
  KeyRound,
  ExternalLink,
  Sparkles,
  MapPin,
  Truck,
  Package,
} from 'lucide-react';
import { supabase } from './lib/supabase';

const IMG_BASE = 'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/';
const LOGO_URL = `${IMG_BASE}Logo`;
const HERO_BANNER_URL = `${IMG_BASE}Warm%20Christmas%20Bakery%20Menu%20Banner.png`;
const QR_CODE_URL = `${IMG_BASE}QR%20code.jpeg`;
const STORE_WHATSAPP = '918309439159';

interface Product {
  id: string;
  name: string;
  weight: string;
  price: number;
  customOrder?: boolean;
  shelfLife: string;
  badge: string;
  description: string;
  image: string;
}

const MENU_ITEMS: Product[] = [
  {
    id: 'rich-rum-cake',
    name: 'Rich Rum Cake',
    weight: '500g',
    price: 675,
    shelfLife: '20–30 days',
    badge: 'Bestseller',
    description: 'Dark, moist spiced fruit cake soaked in aged rum with toasted nuts and caramelized warmth.',
    image: `${IMG_BASE}Luxurious%20Christmas%20Rum%20Cake%20Advertisement.png`,
  },
  {
    id: 'fruit-cake',
    name: 'Fruit Cake',
    weight: '500g',
    price: 475,
    shelfLife: '15–20 days',
    badge: 'Non-Alcoholic',
    description: 'Richly studded with candied peel, raisins, cherries, and warm holiday spices.',
    image: `${IMG_BASE}Festive%20Christmas%20Fruit%20Cake%20Advertisement.png`,
  },
  {
    id: 'rum-balls',
    name: 'Rum Balls',
    weight: 'Box of 5',
    price: 200,
    shelfLife: '10–14 days',
    badge: 'Party Treat',
    description: 'Velvety chocolate-rum truffles rolled in snow-white desiccated coconut.',
    image: `${IMG_BASE}Festive%20Coconut%20Rum%20Balls.png`,
  },
  {
    id: 'sponge-cake',
    name: 'Sponge Cake',
    weight: 'Customised on order',
    price: 0,
    customOrder: true,
    shelfLife: '7–10 days',
    badge: 'Made to Order',
    description: 'Light, buttery vanilla sponge baked fresh to order—customised to your preferred weight and occasion.',
    image: `${IMG_BASE}Festive%20Plain%20Sponge%20Cake%20Advertisement.png`,
  },
  {
    id: 'grape-meritt',
    name: 'Grape Meritt',
    weight: '650ml bottle',
    price: 650,
    shelfLife: '15 days refrigerated',
    badge: 'Homemade Festive',
    description: 'Slow-simmered dark Bangalore blue grape holiday drink spiced with cinnamon and clove.',
    image: `${IMG_BASE}Traditional%20Grape%20Juice%20Holiday%20Advertisement.png`,
  },
];

type FulfillmentMode = 'Tabernacles' | 'Hyderabad' | 'Outstation';
type PaymentMethod = 'Pay via UPI QR' | 'Pay at the stall';

interface OrderRecord {
  id: string;
  order_code: string;
  pickup_pass: string | null;
  customer_name: string;
  customer_phone: string;
  fulfillment_mode: FulfillmentMode;
  delivery_address: string | null;
  items: { id: string; name: string; weight: string; price: number; qty: number; customOrder?: boolean }[];
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: 'Paid' | 'Collect at stall';
  utr_reference: string | null;
  status: 'incoming' | 'packed' | 'delivered';
  created_at: string;
}

export default function App() {
  const isAdminRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');
  return isAdminRoute ? <AdminPortal /> : <Storefront />;
}

function Storefront() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [qrZoomed, setQrZoomed] = useState(false);

  const [mode, setMode] = useState<FulfillmentMode>('Tabernacles');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pay via UPI QR');
  const [utrReference, setUtrReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const cartItems = useMemo(() => {
    return MENU_ITEMS.filter((p) => (cart[p.id] || 0) > 0).map((p) => ({
      ...p,
      qty: cart[p.id],
    }));
  }, [cart]);

  const totalCount = useMemo(() => cartItems.reduce((sum, i) => sum + i.qty, 0), [cartItems]);
  const subtotal = useMemo(() => cartItems.reduce((sum, i) => sum + i.price * i.qty, 0), [cartItems]);
  const hasCustomItem = useMemo(() => cartItems.some((i) => i.customOrder), [cartItems]);

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const handleModeChange = (nextMode: FulfillmentMode) => {
    setMode(nextMode);
    if (nextMode !== 'Tabernacles' && paymentMethod === 'Pay at the stall') {
      setPaymentMethod('Pay via UPI QR');
    }
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (cartItems.length === 0) {
      setErrorMsg('Please add at least one item to your Christmas box.');
      return;
    }
    if (!customerName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile / WhatsApp number.');
      return;
    }
    if (mode !== 'Tabernacles' && !deliveryAddress.trim()) {
      setErrorMsg('Please enter your delivery address.');
      return;
    }

    setSubmitting(true);
    const orderCode = `BZB-${Math.floor(1000 + Math.random() * 9000)}`;
    const pickupPass = mode === 'Tabernacles' ? String(Math.floor(1000 + Math.random() * 9000)) : null;
    const effectivePaymentMethod: PaymentMethod =
      subtotal === 0 ? 'Pay at the stall' : paymentMethod;
    const payStatus: 'Paid' | 'Collect at stall' =
      effectivePaymentMethod === 'Pay at the stall' ? 'Collect at stall' : 'Paid';

    const payload = {
      order_code: orderCode,
      pickup_pass: pickupPass,
      customer_name: customerName.trim(),
      customer_phone: cleanPhone,
      fulfillment_mode: mode,
      delivery_address: mode === 'Tabernacles' ? 'The Tabernacles 2026 Stall' : deliveryAddress.trim(),
      items: cartItems.map(({ id, name, weight, price, qty, customOrder }) => ({
        id,
        name,
        weight,
        price,
        qty,
        customOrder,
      })),
      total_amount: subtotal,
      payment_method: effectivePaymentMethod,
      payment_status: payStatus,
      utr_reference:
        effectivePaymentMethod === 'Pay via UPI QR' && utrReference.trim() ? utrReference.trim() : null,
      status: 'incoming' as const,
    };

    const { data, error } = await supabase.from('orders').insert([payload]).select().single();

    setSubmitting(false);
    if (error) {
      setErrorMsg(`Could not save order: ${error.message}`);
      return;
    }

    const saved = (data as OrderRecord) || {
      ...payload,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };

    setConfirmedOrder(saved);
    setCart({});
  };

  const buildStoreWhatsAppLink = (order: OrderRecord) => {
    const itemLines = order.items
      .map((i) =>
        i.customOrder || i.price === 0
          ? `• ${i.name} (${i.weight}) x${i.qty} — Customised on order`
          : `• ${i.name} (${i.weight}) x${i.qty} — ₹${i.price * i.qty}`
      )
      .join('\n');

    const hasCustom = order.items.some((i) => i.customOrder || i.price === 0);

    const lines = [
      `BreadznBakez — order confirmed`,
      ``,
      `Order: ${order.order_code}`,
      order.pickup_pass ? `Pickup pass: ${order.pickup_pass}` : null,
      `Name: ${order.customer_name}`,
      `Phone: ${order.customer_phone}`,
      `Collection: ${
        order.fulfillment_mode === 'Tabernacles'
          ? 'The Tabernacles 2026 pickup'
          : `${order.fulfillment_mode} (${order.delivery_address})`
      }`,
      ``,
      itemLines,
      ``,
      `Total: ₹${order.total_amount}${hasCustom ? ' + Custom Sponge Cake' : ''}`,
      `Payment: ${order.payment_method}`,
      `Payment status: ${order.payment_status}`,
      order.utr_reference ? `UPI Ref: ${order.utr_reference}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(lines)}`;
  };

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#23140E] font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#1B110C] text-[#FBF6EE] border-b border-[#D4A44C]/30 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <img src={LOGO_URL} alt="BreadznBakez Logo" className="h-11 w-auto object-contain" />
            <div>
              <span className="font-serif text-2xl font-bold tracking-wide text-[#F7E7C4] block leading-none">
                BreadznBakez
              </span>
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#D4A44C]">
                Cakes &amp; More… • Christmas 2026
              </span>
            </div>
          </a>

          <div className="flex items-center gap-3">
            <a
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#D4A44C] hover:text-[#F7E7C4] border border-[#D4A44C]/40 px-3 py-1.5 rounded-full transition"
            >
              <Lock className="w-3.5 h-3.5" /> Store Admin
            </a>
            <button
              onClick={() => {
                setConfirmedOrder(null);
                setDrawerOpen(true);
              }}
              className="relative inline-flex items-center gap-2 bg-[#7E1F24] hover:bg-[#96262C] text-white font-semibold text-sm px-4 py-2 rounded-full shadow transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Box</span>
              {totalCount > 0 && (
                <span className="bg-[#D4A44C] text-[#1B110C] text-xs font-bold px-2 py-0.5 rounded-full">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#23140E] text-[#FBF6EE] border-b border-[#D4A44C]/25">
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-14 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#D4A44C]/15 border border-[#D4A4C]/40 text-[#F2C97D] text-xs font-semibold px-3 py-1 rounded-full mb-4">
              <Sparkles className="w-3.5 h-3.5" /> Small-Batch Artisanal Holiday Bakes
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-[#FFF9F0]">
              Warm Christmas Classics, Baked to Order.
            </h1>
            <p className="mt-4 text-[#E6D8C5] text-base leading-relaxed">
              Handcrafted Rich Rum Cakes, traditional Fruit Cakes, custom Sponge Cakes, Rum Balls, and Grape Meritt—available for stall pickup at{' '}
              <strong className="text-[#F2C97D]">The Tabernacles 2026</strong>, Hyderabad delivery, or pan-India shipping.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#menu"
                className="bg-[#7E1F24] hover:bg-[#96262C] text-white font-semibold px-6 py-3 rounded-xl shadow transition"
              >
                Explore Christmas Menu
              </a>
              <button
                onClick={() => {
                  setConfirmedOrder(null);
                  setDrawerOpen(true);
                }}
                className="border border-[#D4A44C]/60 text-[#F7E7C4] hover:bg-[#D4A44C]/10 font-semibold px-5 py-3 rounded-xl transition"
              >
                Open Pre-Order Box ({totalCount})
              </button>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#D4A44C]/30 shadow-2xl bg-[#1B110C]">
            <img
              src={HERO_BANNER_URL}
              alt="BreadznBakez Warm Christmas Bakery Menu"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>

        {/* High-Contrast Fulfillment Strip */}
        <div className="max-w-6xl mx-auto px-4 pb-10 grid sm:grid-cols-3 gap-4">
          <div className="bg-[#FFF9F0] text-[#23140E] p-4 rounded-xl border border-[#D4A44C]/50 shadow">
            <div className="flex items-center gap-2 font-bold text-[#7E1F24] text-sm">
              <MapPin className="w-4 h-4" /> The Tabernacles 2026 Pickup
            </div>
            <p className="text-xs text-[#4A3529] mt-1">
              Collect fresh at our event stall with your instant 4-digit Pickup Pass. Pay via UPI QR or at the stall.
            </p>
          </div>
          <div className="bg-[#FFF9F0] text-[#23140E] p-4 rounded-xl border border-[#D4A44C]/50 shadow">
            <div className="flex items-center gap-2 font-bold text-[#7E1F24] text-sm">
              <Truck className="w-4 h-4" /> Hyderabad Local Delivery
            </div>
            <p className="text-xs text-[#4A3529] mt-1">
              Dispatched across Hyderabad on <strong>Dec 20, 2026</strong> via Rapido / Uber Parcel.
            </p>
          </div>
          <div className="bg-[#FFF9F0] text-[#23140E] p-4 rounded-xl border border-[#D4A44C]/50 shadow">
            <div className="flex items-center gap-2 font-bold text-[#7E1F24] text-sm">
              <Package className="w-4 h-4" /> Outstation Shipping
            </div>
            <p className="text-xs text-[#4A3529] mt-1">
              Pan-India courier dispatch cutoff <strong>Dec 15, 2026</strong> so your bakes arrive before Christmas.
            </p>
          </div>
        </div>
      </section>

      {/* Menu Grid */}
      <main id="menu" className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs uppercase tracking-[0.2em] text-[#7E1F24] font-bold">
            Holiday Pre-Order Menu
          </span>
          <h2 className="font-serif text-3xl md:text-4xl font-bold mt-1">
            Festive Cakes, Treats &amp; Traditional Drinks
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {MENU_ITEMS.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E5D7C3] overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="relative bg-[#F5ECE0] aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute top-3 left-3 bg-[#1B110C]/90 text-[#F2C97D] text-[11px] font-semibold px-2.5 py-1 rounded-full">
                    {item.badge}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-2xl font-bold text-[#23140E]">{item.name}</h3>
                      {item.customOrder ? (
                        <span className="font-bold text-xs uppercase tracking-wide text-[#7E1F24] bg-[#FFF4F2] border border-[#7E1F24]/30 px-2.5 py-1 rounded-full shrink-0">
                          Customised on order
                        </span>
                      ) : (
                        <span className="font-bold text-lg text-[#7E1F24]">₹{item.price}</span>
                      )}
                    </div>
                    <p className="text-xs text-[#7A6252] mt-0.5">
                      {item.customOrder ? (
                        <>Customised on order • Shelf life: {item.shelfLife}</>
                      ) : (
                        <>Pack: {item.weight} • Shelf life: {item.shelfLife}</>
                      )}
                    </p>
                    <p className="text-sm text-[#4A3529] mt-2.5 leading-relaxed">{item.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#F0E6D8] flex items-center justify-between">
                    {qty === 0 ? (
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        className="w-full bg-[#7E1F24] hover:bg-[#96262C] text-white font-semibold text-sm py-2.5 rounded-xl transition flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />{' '}
                        {item.customOrder ? 'Request Custom Order' : 'Add to Christmas Box'}
                      </button>
                    ) : (
                      <div className="w-full flex items-center justify-between bg-[#FBF6EE] border border-[#D4A44C] rounded-xl px-3 py-1.5">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="p-1 text-[#7E1F24] hover:bg-[#EEDFC9] rounded-lg"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-bold text-sm">{qty} in box</span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="p-1 text-[#7E1F24] hover:bg-[#EEDFC9] rounded-lg"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#1B110C] text-[#D8C7B2] py-8 px-4 border-t border-[#D4A44C]/30 text-center text-xs">
        <p className="font-serif text-lg text-[#F7E7C4]">BreadznBakez — Cakes &amp; More…</p>
        <p className="mt-1">
          WhatsApp Support: +91 83094 39159 / +91 70328 98937 •{' '}
          <a href="https://www.facebook.com/BreadznBakez" target="_blank" rel="noreferrer" className="underline text-[#D4A44C]">
            Facebook Page
          </a>{' '}
          •{' '}
          <a href="/admin" className="underline text-[#D4A44C]">
            Store Admin
          </a>
        </p>
      </footer>

      {/* Checkout Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-5
