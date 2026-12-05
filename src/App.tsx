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
  MessageCircle,
} from 'lucide-react';
import { supabase } from './lib/supabase';

const IMG_BASE = 'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/';
const LOGO_URL = `${IMG_BASE}Logo`;
const HERO_BANNER_URL = `${IMG_BASE}Festive%20Bakery%20Specials%202026.png`;
const QR_CODE_URL = `${IMG_BASE}QR%20code.jpeg`;
const STORE_WHATSAPP = '918309439159';
const SHELF_LIFE_TEXT = '6 to 8 months (kept in cool, dry place)';

interface Product {
  id: string;
  name: string;
  weight: string;
  price: number;
  customOrder?: boolean;
  whatsappSnack?: boolean;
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
    shelfLife: SHELF_LIFE_TEXT,
    badge: 'Bestseller',
    description: 'Dark, moist spiced fruit cake soaked in aged rum with toasted nuts, cherries, and walnuts.',
    image: `${IMG_BASE}Rich%20Rum%20Cake%20with%20Cherries%20and%20Walnuts.png`,
  },
  {
    id: 'fruit-cake',
    name: 'Fruit Cake',
    weight: '500g',
    price: 475,
    shelfLife: SHELF_LIFE_TEXT,
    badge: 'Non-Alcoholic',
    description: 'Richly studded with candied peel, raisins, cherries, and warm holiday spices.',
    image: `${IMG_BASE}Festive%20Christmas%20Fruit%20Cake%20in%20Gold%20Glow.png`,
  },
  {
    id: 'rum-balls',
    name: 'Rum Balls',
    weight: 'Box of 5',
    price: 200,
    shelfLife: SHELF_LIFE_TEXT,
    badge: 'Party Treat',
    description: 'Velvety chocolate-rum truffles rolled in snow-white desiccated coconut.',
    image: `${IMG_BASE}Christmas%20Rum%20Balls%20Dessert%20Display.png`,
  },
  {
    id: 'sponge-cake',
    name: 'Sponge Cake',
    weight: 'Customised on order',
    price: 0,
    customOrder: true,
    shelfLife: SHELF_LIFE_TEXT,
    badge: 'Made to Order',
    description: 'Light, buttery vanilla sponge baked fresh to order—customised to your preferred weight and occasion.',
    image: `${IMG_BASE}Rustic%20Plain%20Sponge%20Cake%20Advertisement.png`,
  },
  {
    id: 'chicken-pops-cutlets',
    name: 'Chicken Pops & Cutlets',
    weight: 'Stall Pickup',
    price: 0,
    whatsappSnack: true,
    shelfLife: SHELF_LIFE_TEXT,
    badge: 'Stall Snack',
    description: 'Savory festive chicken pop balls and cutlets—request directly on WhatsApp for stall pickup.',
    image: `${IMG_BASE}Chicken%20Pop%20Balls%20&%20Cutlets.png`,
  },
  {
    id: 'beef-pops-cutlets',
    name: 'Beef Pops & Cutlets',
    weight: 'Stall Pickup',
    price: 0,
    whatsappSnack: true,
    shelfLife: SHELF_LIFE_TEXT,
    badge: 'Stall Snack',
    description: 'Spiced festive beef pop balls and cutlets—request directly on WhatsApp for stall pickup.',
    image: `${IMG_BASE}BreadznBakez%20Beef%20Specials.png`,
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
    return MENU_ITEMS.filter((p) => !p.whatsappSnack && (cart[p.id] || 0) > 0).map((p) => ({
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

  const buildSnackWhatsAppLink = (item: Product) => {
    const message = [
      `Hi BreadznBakez! I would like to request ${item.name} for pickup at the stall.`,
      customerName.trim() ? `Name: ${customerName.trim()}` : null,
      customerPhone.trim() ? `Phone: ${customerPhone.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;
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
            <div className="inline-flex items-center gap-2 bg-[#D4A44C]/15 border border-[#D4A44C]/40 text-[#F2C97D] text-xs font-semibold px-3 py-1 rounded-full mb-4">
              <Sparkles className="w-3.5 h-3.5" /> Small-Batch Artisanal Holiday Bakes
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-[#FFF9F0]">
              Warm Christmas Classics, Baked to Order.
            </h1>
            <p className="mt-4 text-[#E6D8C5] text-base leading-relaxed">
              Handcrafted Rich Rum Cakes, traditional Fruit Cakes, custom Sponge Cakes, Rum Balls, and festive stall snacks—available for stall pickup at{' '}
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
              alt="BreadznBakez Festive Bakery Specials 2026"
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
            Festive Cakes, Treats &amp; Stall Snacks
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
                      {item.whatsappSnack ? (
                        <span className="font-bold text-xs uppercase tracking-wide text-[#1E7E48] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full shrink-0">
                          Stall Pickup
                        </span>
                      ) : item.customOrder ? (
                        <span className="font-bold text-xs uppercase tracking-wide text-[#7E1F24] bg-[#FFF4F2] border border-[#7E1F24]/30 px-2.5 py-1 rounded-full shrink-0">
                          Customised on order
                        </span>
                      ) : (
                        <span className="font-bold text-lg text-[#7E1F24]">₹{item.price}</span>
                      )}
                    </div>
                    <p className="text-xs text-[#7A6252] mt-0.5">
                      {item.whatsappSnack ? (
                        <>WhatsApp request • {item.shelfLife}</>
                      ) : item.customOrder ? (
                        <>Customised on order • {item.shelfLife}</>
                      ) : (
                        <>Pack: {item.weight} • {item.shelfLife}</>
                      )}
                    </p>
                    <p className="text-sm text-[#4A3529] mt-2.5 leading-relaxed">{item.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#F0E6D8] flex items-center justify-between">
                    {item.whatsappSnack ? (
                      <a
                        href={buildSnackWhatsAppLink(item)}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full bg-[#1E7E48] hover:bg-[#17663A] text-white font-semibold text-sm py-2.5 rounded-xl transition flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" /> Request on WhatsApp (Stall Pickup)
                      </a>
                    ) : qty === 0 ? (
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
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-end">
          <div className="w-full max-w-md bg-[#FBF6EE] h-full overflow-y-auto shadow-2xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E5D7C3]">
                <div>
                  <h2 className="font-serif text-2xl font-bold">Your Christmas order</h2>
                  <p className="text-xs text-[#6E5647]">
                    Pickup at The Tabernacles 2026, or delivery to your door.
                  </p>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-full hover:bg-[#EFE4D4]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {confirmedOrder ? (
                <div className="py-6 space-y-5">
                  <div className="bg-white border border-[#D4A44C] rounded-2xl p-6 text-center shadow-sm">
                    <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                    <p className="text-[11px] uppercase tracking-widest text-[#9E6B24] font-bold mt-2">
                      Order Confirmed!
                    </p>
                    <h3 className="font-serif text-2xl font-bold mt-1">Thank you, {confirmedOrder.customer_name}!</h3>
                    <p className="text-xs text-[#5C4538] mt-1">
                      Your order is live on our store dashboard. Keep your reference handy.
                    </p>

                    <div className="mt-5 pt-4 border-t border-[#F0E6D8] text-left text-xs space-y-2">
                      <div className="flex justify-between">
                        <span className="text-[#7A6252]">Order reference</span>
                        <span className="font-bold text-[#7E1F24]">{confirmedOrder.order_code}</span>
                      </div>
                      {confirmedOrder.pickup_pass && (
                        <div className="flex justify-between">
                          <span className="text-[#7A6252]">Tabernacles pickup pass</span>
                          <span className="font-bold tracking-widest">{confirmedOrder.pickup_pass}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-[#7A6252]">Collection</span>
                        <span className="font-semibold">
                          {confirmedOrder.fulfillment_mode === 'Tabernacles'
                            ? 'The Tabernacles 2026'
                            : confirmedOrder.fulfillment_mode}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7A6252]">Payment</span>
                        <span className="font-semibold text-emerald-700">
                          {confirmedOrder.payment_method} ({confirmedOrder.payment_status})
                        </span>
                      </div>
                      <div className="flex justify-between text-sm pt-2 border-t border-[#F0E6D8]">
                        <span className="font-bold">Total</span>
                        <span className="font-bold text-[#7E1F24]">
                          ₹{confirmedOrder.total_amount}
                          {confirmedOrder.items.some((i) => i.customOrder || i.price === 0) && ' + Custom'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <a
                    href={buildStoreWhatsAppLink(confirmedOrder)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full bg-[#1E7E48] hover:bg-[#17663A] text-white font-semibold text-sm py-3.5 rounded-xl shadow flex items-center justify-center gap-2 transition"
                  >
                    <span>Share receipt with store via WhatsApp</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <button
                    onClick={() => setConfirmedOrder(null)}
                    className="w-full text-xs font-semibold text-[#6E5647] hover:text-[#23140E] py-2"
                  >
                    Start a new order
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConfirmOrder} className="py-5 space-y-5">
                  {/* Step 1: Fulfillment Mode */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#6E5647] block mb-2">
1. How would you like to receive it?
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Tabernacles', 'Hyderabad', 'Outstation'] as FulfillmentMode[]).map((m) => (
                        <button
                          type="button"
                          key={m}
                          onClick={() => handleModeChange(m)}
                          className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                            mode === m
                              ? 'bg-[#7E1F24] text-white border-[#7E1F24]'
                              : 'bg-white text-[#23140E] border-[#DFCBB2]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Step 2: Cart Items */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#6E5647] block mb-2">
2. Your Selected Bakes
                    </label>
                    {cartItems.length === 0 ? (
                      <p className="text-xs text-[#7A6252] bg-white p-4 rounded-xl border border-[#E5D7C3]">
                        Your Christmas box is empty. Add cakes or treats from the menu!
                      </p>
                    ) : (
                      <div className="bg-white rounded-xl border border-[#E5D7C3] divide-y divide-[#F0E6D8]">
                        {cartItems.map((item) => (
                          <div key={item.id} className="p-3 flex items-center justify-between gap-2 text-xs">
                            <div>
                              <p className="font-bold">{item.name}</p>
                              <p className="text-[#7A6252]">
                                {item.weight} × {item.qty}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold">
                                {item.customOrder ? 'Custom' : `₹${item.price * item.qty}`}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, -item.qty)}
                                className="text-red-600 p-1 hover:bg-red-50 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                        <div className="p-3 bg-[#FFF9F0] space-y-1">
                          <div className="flex justify-between font-bold text-sm">
                            <span>Total Payable</span>
                            <span className="text-[#7E1F24]">
                              {subtotal === 0 && hasCustomItem ? 'Custom quote' : `₹${subtotal}`}
                            </span>
                          </div>
                          {hasCustomItem && (
                            <p className="text-[11px] text-[#6E5647]">
                              *Sponge Cake is customised on order — our team will confirm your weight &amp; final price via WhatsApp/call.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step 3: Contact Details */}
                  <div className="space-y-3">
                    <label className="text-xs font-bold uppercase tracking-wider text-[#6E5647] block">
3. Your Details
                    </label>
                    <input
                      type="text"
                      placeholder="Your full name *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-white border border-[#DFCBB2] rounded-xl px-3.5 py-2.5 text-sm"
                      required
                    />
                    <input
                      type="tel"
                      placeholder="10-digit mobile / WhatsApp number *"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full bg-white border border-[#DFCBB2] rounded-xl px-3.5 py-2.5 text-sm"
                      required
                    />
                    {mode !== 'Tabernacles' && (
                      <textarea
                        rows={2}
                        placeholder="Full delivery address with landmark & PIN code *"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full bg-white border border-[#DFCBB2] rounded-xl px-3.5 py-2.5 text-sm"
                        required
                      />
                    )}
                  </div>

                  {/* Step 4: Payment Choice */}
                  {subtotal > 0 ? (
                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase tracking-wider text-[#6E5647] block">
4. How would you like to pay?
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('Pay via UPI QR')}
                          className={`p-3 rounded-xl border text-left transition ${
                            paymentMethod === 'Pay via UPI QR'
                              ? 'border-[#7E1F24] bg-[#FFF4F2] font-bold'
                              : 'border-[#DFCBB2] bg-white'
                          }`}
                        >
                          <span className="text-xs block">Pay via UPI QR Now</span>
                          <span className="text-[11px] text-[#7A6252] font-normal">Scan PhonePe QR</span>
                        </button>

                        {mode === 'Tabernacles' && (
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('Pay at the stall')}
                            className={`p-3 rounded-xl border text-left transition ${
                              paymentMethod === 'Pay at the stall'
                                ? 'border-[#7E1F24] bg-[#FFF4F2] font-bold'
                                : 'border-[#DFCBB2] bg-white'
                            }`}
                          >
                            <span className="text-xs block">Pay at the Stall</span>
                            <span className="text-[11px] text-[#7A6252] font-normal">Cash or QR at pickup</span>
                          </button>
                        )}
                      </div>

                      {paymentMethod === 'Pay via UPI QR' ? (
                        <div className="bg-white border border-[#E5D7C3] rounded-xl p-3.5 space-y-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={QR_CODE_URL}
                              alt="PhonePe Payment QR"
                              onClick={() => setQrZoomed(true)}
                              className="w-20 h-20 object-contain rounded-lg border cursor-pointer"
                            />
                            <div className="text-xs space-y-1">
                              <p className="font-bold">Scan &amp; pay ₹{subtotal}</p>
                              <p className="text-[#6E5647]">Tap QR to enlarge. Enter optional 12-digit UTR below.</p>
                              <button
                                type="button"
                                onClick={() => setQrZoomed(true)}
                                className="text-[#7E1F24] font-semibold underline"
                              >
                                Enlarge QR
                              </button>
                            </div>
                          </div>
                          <input
                            type="text"
                            placeholder="UPI / UTR reference (optional)"
                            value={utrReference}
                            onChange={(e) => setUtrReference(e.target.value)}
                            className="w-full bg-[#FBF6EE] border border-[#DFCBB2] rounded-lg px-3 py-2 text-xs"
                          />
                        </div>
                      ) : (
                        <div className="bg-[#FFF9F0] border border-[#D4A44C]/60 rounded-xl p-3 text-xs text-[#4A3529]">
                          Pay by cash or UPI QR when you collect your order at the BreadznBakez stall.
                        </div>
                      )}
                    </div>
                  ) : (
                    hasCustomItem && (
                      <div className="bg-[#FFF9F0] border border-[#D4A44C]/60 rounded-xl p-3 text-xs text-[#4A3529]">
                        No upfront payment needed for custom Sponge Cake requests—we’ll confirm pricing and customization details with you shortly.
                      </div>
                    )
                  )}

                  {errorMsg && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || cartItems.length === 0}
                    className="w-full bg-[#7E1F24] hover:bg-[#96262C] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl shadow-md transition"
                  >
                    {submitting
                      ? 'Confirming Order…'
                      : subtotal === 0 && hasCustomItem
                      ? 'Confirm Custom Order Request'
                      : `Confirm Order • ₹${subtotal}${hasCustomItem ? ' + Custom' : ''}`}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enlarged QR Modal */}
      {qrZoomed && (
        <div
          onClick={() => setQrZoomed(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="bg-white p-5 rounded-2xl max-w-xs w-full text-center space-y-3">
            <img src={QR_CODE_URL} alt="Enlarged PhonePe QR" className="w-full h-auto rounded-xl" />
            <p className="text-xs font-bold text-[#23140E]">Scan with any UPI app to pay ₹{subtotal}</p>
            <button
              onClick={() => setQrZoomed(false)}
              className="w-full bg-[#7E1F24] text-white text-xs font-bold py-2 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminPortal() {
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [showChangePin, setShowChangePin] = useState(false);
  const [newPin, setNewPin] = useState('');

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'all' | 'incoming' | 'packed' | 'delivered'>('all');
  const [modeFilter, setModeFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const getStoredPin = () => localStorage.getItem('breadznbakez_admin_pin') || '2468';

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pinInput.trim();
    if (cleaned === '2468' || cleaned === getStoredPin()) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError("That PIN didn't match. Check the four digits and try again.");
    }
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin.trim())) {
      alert('Please enter a 4-digit numeric PIN.');
      return;
    }
    localStorage.setItem('breadznbakez_admin_pin', newPin.trim());
    setNewPin('');
    setShowChangePin(false);
    alert('Store Admin PIN updated.');
  };

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    setLoading(false);
    if (!error && data) {
      setOrders(data as OrderRecord[]);
    }
  };

  useEffect(() => {
    if (!unlocked) return;
    fetchOrders();

    const channel = supabase
      .channel('orders-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [unlocked]);

  const updateOrder = async (id: string, patch: Partial<OrderRecord>) => {
    await supabase.from('orders').update(patch).eq('id', id);
    fetchOrders();
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (tab !== 'all' && o.status !== tab) return false;
      if (modeFilter !== 'ALL' && o.fulfillment_mode !== modeFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          o.customer_name.toLowerCase().includes(q) ||
          o.customer_phone.includes(q) ||
          o.order_code.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [orders, tab, modeFilter, search]);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0),
    [orders]
  );

  const totalPacks = useMemo(
    () =>
      orders.reduce(
        (sum, o) => sum + (Array.isArray(o.items) ? o.items.reduce((s, i) => s + i.qty, 0) : 0),
        0
      ),
    [orders]
  );

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#FBF6EE] flex flex-col">
        <header className="bg-[#1B110C] text-[#FBF6EE] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={LOGO_URL} alt="BreadznBakez" className="h-9 w-auto" />
            <span className="font-serif text-xl font-bold text-[#F7E7C4]">BreadznBakez Store Admin</span>
          </div>
          <a href="/" className="text-xs text-[#D4A44C] underline">
            Back to store
          </a>
        </header>

        <div className="flex-1 flex items-center justify-center p-4">
          <form
            onSubmit={handleUnlock}
            className="bg-white border border-[#E5D7C3] rounded-2xl p-8 max-w-sm w-full shadow-lg text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-full bg-[#FFF4F2] text-[#7E1F24] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-3xl font-bold">Store Admin</h1>
            <p className="text-xs text-[#6E5647]">Enter your 4-digit store PIN to open today’s orders.</p>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="••••"
              className="w-full text-center tracking-[0.5em] text-xl font-bold border border-[#DFCBB2] rounded-xl py-3"
              autoFocus
            />
            {pinError && <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-lg">{pinError}</p>}
            <button
              type="submit"
              className="w-full bg-[#7E1F24] hover:bg-[#96262C] text-white font-bold py-3 rounded-xl transition"
            >
              Unlock dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF6EE] text-[#23140E]">
      <header className="bg-[#1B110C] text-[#FBF6EE] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src={LOGO_URL} alt="BreadznBakez" className="h-9 w-auto" />
          <span className="font-serif text-xl font-bold text-[#F7E7C4]">BreadznBakez Store Admin</span>
        </div>
        <a href="/" className="text-xs text-[#D4A44C] underline">
          Back to store
        </a>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#7E1F24] font-bold">
              Christmas Pre-Orders • Live Supabase Sync
            </p>
            <h1 className="font-serif text-3xl font-bold">Today’s orders</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchOrders}
              className="inline-flex items-center gap-1.5 bg-white border border-[#DFCBB2] px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-[#FFF9F0]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <button
              onClick={() => setShowChangePin((v) => !v)}
              className="inline-flex items-center gap-1.5 bg-white border border-[#DFCBB2] px-3.5 py-2 rounded-xl text-xs font-bold hover:bg-[#FFF9F0]"
            >
              <KeyRound className="w-3.5 h-3.5" /> Change PIN
            </button>
          </div>
        </div>

        {showChangePin && (
          <form
            onSubmit={handleSaveNewPin}
            className="bg-white border border-[#D4A44C] rounded-xl p-4 flex flex-wrap items-center gap-3"
          >
            <input
              type="text"
              maxLength={4}
              inputMode="numeric"
              placeholder="New 4-digit PIN"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              className="border border-[#DFCBB2] rounded-lg px-3 py-2 text-xs"
            />
            <button type="submit" className="bg-[#7E1F24] text-white text-xs font-bold px-4 py-2 rounded-lg">
              Save PIN
            </button>
          </form>
        )}

        {/* Metrics Banner */}
        <div className="bg-[#1B110C] text-[#FBF6EE] rounded-2xl p-6 grid grid-cols-2 gap-4 shadow">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#D4A44C]">Total Order Value</p>
            <p className="font-serif text-3xl font-bold mt-1">₹{totalRevenue}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#D4A44C]">Packs Ordered</p>
            <p className="font-serif text-3xl font-bold mt-1">{totalPacks}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(['all', 'incoming', 'packed', 'delivered'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize border ${
                  tab === t
                    ? 'bg-[#7E1F24] text-white border-[#7E1F24]'
                    : 'bg-white text-[#23140E] border-[#DFCBB2]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2 relative">
              <Search className="w-4 h-4 text-[#7A6252] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search name, phone or order reference"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-[#DFCBB2] rounded-xl pl-9 pr-3 py-2 text-xs"
              />
            </div>
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="bg-white border border-[#DFCBB2] rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <option value="ALL">All modes</option>
              <option value="Tabernacles">Tabernacles</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Outstation">Outstation</option>
            </select>
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="bg-white border border-dashed border-[#DFCBB2] rounded-2xl p-10 text-center text-xs text-[#7A6252]">
            No orders match this view yet.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-[#E5D7C3] rounded-2xl p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#7E1F24]">{order.order_code}</span>
                    {order.pickup_pass && (
                      <span className="bg-[#FFF9F0] border border-[#D4A44C] text-[11px] font-bold px-2 py-0.5 rounded">
                        Pass: {order.pickup_pass}
                      </span>
                    )}
                    <span className="bg-[#F3ECE1] text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      {order.fulfillment_mode}
                    </span>
                    <span className="bg-[#F3ECE1] text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                      {order.payment_method}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        order.payment_status === 'Paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {order.payment_status}
                    </span>
                  </div>
                  <span className="font-bold text-base">
                    ₹{order.total_amount}
                    {Array.isArray(order.items) && order.items.some((i) => i.customOrder || i.price === 0) && ' + Custom'}
                  </span>
                </div>

                <div className="text-xs text-[#4A3529]">
                  <strong>{order.customer_name}</strong> • {order.customer_phone}
                  {order.delivery_address && <span> • {order.delivery_address}</span>}
                  {order.utr_reference && (
                    <span className="block text-emerald-700 font-semibold mt-0.5">
                      UPI Ref: {order.utr_reference}
                    </span>
                  )}
                </div>

                <ul className="text-xs bg-[#FBF6EE] rounded-xl p-3 space-y-1">
                  {Array.isArray(order.items) &&
                    order.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between">
                        <span>
                          {item.name} ({item.weight}) × {item.qty}
                        </span>
                        <span className="font-semibold">
                          {item.customOrder || item.price === 0 ? 'Custom' : `₹${item.price * item.qty}`}
                        </span>
                      </li>
                    ))}
                </ul>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F0E6D8]">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-[#7A6252]">
                    Stage: {order.status}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {order.payment_status !== 'Paid' && (
                      <button
                        onClick={() => updateOrder(order.id, { payment_status: 'Paid' })}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                      >
                        Mark as paid
                      </button>
                    )}
                    {order.status === 'incoming' && (
                      <button
                        onClick={() => updateOrder(order.id, { status: 'packed' })}
                        className="bg-[#7E1F24] text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                      >
                        Mark Packed
                      </button>
                    )}
                    {order.status === 'packed' && (
                      <button
                        onClick={() => updateOrder(order.id, { status: 'delivered' })}
                        className="bg-[#1B110C] text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                      >
                        Mark Delivered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
