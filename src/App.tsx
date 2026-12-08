import React, { useState, useEffect, useCallback } from 'react';
import {
  ShoppingBag,
  ShieldCheck,
  Phone,
  MapPin,
  Clock,
  Plus,
  Minus,
  Trash2,
  RefreshCw,
  Send,
  BookOpen,
  ChefHat,
  Sparkles,
  X,
  ClipboardPaste,
  Lock,
  ExternalLink,
  MessageCircle,
  PackageCheck
} from 'lucide-react';

const SUPABASE_URL = 'https://gpbvmqubhwmpcvvjccti.supabase.co';
const SUPABASE_KEY = 'sb_publishable_uzWkgKzcPFI3rOdkZHmANQ_jQCym1r0';

const WHATSAPP_PRIMARY = '918309439159';
const ADMIN_PIN = '1987';
const AUTO_REFRESH_MS = 3 * 60 * 1000; // Every 3 minutes

// Replace 'breadznbakez-21' with your exact Amazon Associates tag once confirmed
const AMAZON_TAG = 'breadznbakez-21';

function amazonSearchLink(keywords: string) {
  const q = encodeURIComponent(keywords);
  return `https://www.amazon.in/s?k=${q}&tag=${encodeURIComponent(AMAZON_TAG)}`;
}

function normalizeWhatsAppPhone(rawPhone?: string): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return null;
}

interface Product {
  id: string;
  name: string;
  weight: string;
  price: number;
  category: 'Christmas Cakes' | 'Truffles & Savouries' | 'Classic Bakes';
  badge?: string;
  description: string;
  image: string;
}

interface CartItem extends Product {
  quantity: number;
}

type OrderStatus = 'Pending' | 'Confirmed' | 'Packed' | 'Baking' | 'Out for Delivery' | 'Delivered';

interface OrderRecord {
  id?: string;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  delivery_area: string;
  items: { name: string; quantity: number; price: number }[];
  total_amount: number;
  payment_method: string;
  status: OrderStatus;
  raw_whatsapp_text?: string;
  created_at?: string;
}

interface BlogArticle {
  id: string;
  title: string;
  summary: string;
  sections: { heading: string; body: string }[];
  amazonRecs: { label: string; note: string; query: string }[];
}

const MENU_ITEMS: Product[] = [
  {
    id: 'rich-rum-cake',
    name: 'Rich Rum Cake',
    weight: '500g',
    price: 675,
    category: 'Christmas Cakes',
    badge: 'Bestseller',
    description:
      'Small-batch Christmas Rich Rum Cake generously loaded with rum-soaked cherries, raisins, and toasted walnuts.',
    image:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rich%20Rum%20Cake%20with%20Cherries%20and%20Walnuts.png?updatedAt=1796466509714'
  },
  {
    id: 'christmas-fruit-cake',
    name: 'Festive Christmas Fruit Cake',
    weight: '500g',
    price: 475,
    category: 'Christmas Cakes',
    badge: 'Classic',
    description:
      'Traditional spiced Christmas fruit cake studded with glazed cherries, candied peel, and roasted festive nuts.',
    image:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Festive%20Christmas%20Fruit%20Cake%20in%20Gold%20Glow.png?updatedAt=1796466509696'
  },
  {
    id: 'christmas-rum-balls',
    name: 'Christmas Rum Balls',
    weight: '5 Pieces',
    price: 200,
    category: 'Truffles & Savouries',
    badge: 'Party Favourite',
    description:
      'Decadent dark chocolate and aged rum truffles rolled in cocoa dust, chocolate vermicelli, and chopped walnuts.',
    image:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Christmas%20Rum%20Balls%20Dessert%20Display.png?updatedAt=1796466509321'
  },
  {
    id: 'plain-sponge-cake',
    name: 'Plain Vanilla Sponge Cake',
    weight: '500g',
    price: 300,
    category: 'Classic Bakes',
    description:
      'Soft, airy, freshly baked vanilla sponge cake—perfect for evening tea, gifting, or custom cream frosting.',
    image:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rustic%20Plain%20Sponge%20Cake%20Advertisement.png?updatedAt=1796466509329'
  }
];

const BAKING_BLOGS: BlogArticle[] = [
  {
    id: 'maturing-christmas-rum-cakes',
    title: 'How to Mature & Store Christmas Rum Cakes for Deep Festive Flavour',
    summary:
      'Direct answer: Maturing a rum-soaked fruit cake in an airtight container at cool room temperature or in the fridge lets warm spices and fruit sugars meld evenly without drying out the crumb.',
    sections: [
      {
        heading: 'Why Fruit & Nut Soaking Matters Before Baking',
        body: 'Soaking raisins, glazed cherries, candied peel, and chopped walnuts ahead of time hydrates dried fruit so it stays tender inside a dense holiday cake batter. Measuring dry spices and flour accurately with a digital kitchen scale ensures consistent moisture in every loaf or round tin.'
      },
      {
        heading: 'How to Store Rich Rum Cake & Festive Fruit Cake',
        body: 'Once completely cooled on a wire cooling rack, wrap the cake tightly in parchment or food-grade wrap and place it inside an airtight cake box. In Hyderabad’s warm climate, store in a cool, dry cupboard away from direct sunlight or in a sealed container in the refrigerator for longer shelf life.'
      }
    ],
    amazonRecs: [
      {
        label: 'Heavy-Duty Round & Loaf Cake Tins on Amazon',
        note: 'Even heat distribution for dense fruit & sponge cakes',
        query: 'non stick round cake tin baking pan'
      },
      {
        label: 'Digital Kitchen Weighing Scale on Amazon',
        note: 'Accurate gram measurements for flour, sugar & spices',
        query: 'digital kitchen scale grams'
      },
      {
        label: 'Stainless Steel Cooling Rack on Amazon',
        note: 'Prevents soggy bottoms while cakes cool',
        query: 'wire cooling rack for baking'
      }
    ]
  },
  {
    id: 'rum-balls-and-sponge-baking-guide',
    title: 'Crafting Chocolate Rum Truffles & Soft Vanilla Sponge Cakes at Home',
    summary:
      'Direct answer: For soft vanilla sponge cakes, fold dry ingredients gently so trapped air stays intact; for chocolate rum balls, chill the truffle mixture before rolling so coatings adhere cleanly.',
    sections: [
      {
        heading: 'Tips for Light, Even Vanilla Sponge Cakes',
        body: 'Bring eggs and butter or oil to room temperature before mixing, preheat your oven thoroughly, and avoid over-mixing once flour is folded in. Line the base of your baking tin with parchment paper for clean release and even golden edges.'
      },
      {
        heading: 'Rolling & Coating Christmas Rum Balls',
        body: 'Combine crumbled cake, dark chocolate or cocoa, nuts, and rum/flavouring until a cohesive dough forms, then chill for 30–45 minutes before shaping into bite-sized balls. Roll in unsweetened cocoa powder, chocolate vermicelli, or finely crushed walnuts right before serving or gifting.'
      }
    ],
    amazonRecs: [
      {
        label: 'Dark Cooking Chocolate & Cocoa Powder on Amazon',
        note: 'Great for truffles, ganache & festive coatings',
        query: 'dark compound chocolate cocoa powder baking'
      },
      {
        label: 'Parchment Baking Paper Rolls on Amazon',
        note: 'Easy tin lining and mess-free prep',
        query: 'baking parchment paper roll'
      },
      {
        label: 'Food-Grade Cake & Dessert Boxes on Amazon',
        note: 'Sturdy boxes for gifting cakes and rum balls',
        query: 'cake box bakery packaging'
      }
    ]
  }
];

async function supabaseFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || `HTTP ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

function buildStatusWhatsAppUrl(order: OrderRecord, statusOverride?: OrderStatus): string {
  const currentStatus = statusOverride || order.status;
  const itemsText = Array.isArray(order.items)
    ? order.items.map((it) => `• ${it.name} x${it.quantity}`).join('\n')
    : '';

  const statusLine =
    currentStatus === 'Packed'
      ? '📦 *Status Update: Your order is PACKED* and ready for dispatch!'
      : `📋 *Order Status Update: ${currentStatus}*`;

  const message = [
    `🎄 *BreadznBakez Order Update (${order.order_code})*`,
    `Hi ${order.customer_name || 'there'},`,
    statusLine,
    itemsText ? `\n*Items:*\n${itemsText}` : '',
    `\n*Total:* ₹${order.total_amount}`,
    `*Delivery Area:* ${order.delivery_area || 'Hyderabad'}`,
    `\nThank you for ordering from *BreadznBakez*!`
  ]
    .filter(Boolean)
    .join('\n');

  const phone = normalizeWhatsAppPhone(order.customer_phone);
  const base = phone ? `https://wa.me/${phone}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'menu' | 'blog' | 'about' | 'admin'>(() =>
    window.location.pathname.toLowerCase().includes('/admin') ? 'admin' : 'menu'
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);

  // Admin PIN lock state
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('bnb_admin_unlocked') === '1';
    } catch {
      return false;
    }
  });
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  // Checkout fields
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI / GPay' | 'Cash on Delivery (Hyderabad)'>('UPI / GPay');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [lastOrderBanner, setLastOrderBanner] = useState<string | null>(null);

  // Admin state
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [waImportText, setWaImportText] = useState('');
  const [importingWa, setImportingWa] = useState(false);
  const [justPackedId, setJustPackedId] = useState<string | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(window.location.pathname.toLowerCase().includes('/admin') ? 'admin' : 'menu');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadCloudOrders = useCallback(async (silent = false) => {
    if (!silent) setLoadingOrders(true);
    setSyncError(null);
    try {
      const data = await supabaseFetch('breadznbakez_orders?select=*&order=created_at.desc');
      setOrders(Array.isArray(data) ? data : []);
      setLastSyncedAt(new Date().toLocaleTimeString('en-IN'));
      localStorage.setItem('bnb_orders_cache', JSON.stringify(data || []));
    } catch {
      setSyncError(
        'Could not reach cloud database—check that the breadznbakez_orders table SQL was run in Supabase.'
      );
      const cached = localStorage.getItem('bnb_orders_cache');
      if (cached) setOrders(JSON.parse(cached));
    } finally {
      if (!silent) setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'admin' && adminUnlocked) {
      loadCloudOrders(false);
      const intervalId = window.setInterval(() => {
        loadCloudOrders(true);
      }, AUTO_REFRESH_MS);
      return () => window.clearInterval(intervalId);
    }
  }, [activeTab, adminUnlocked, loadCloudOrders]);

  const navigateTab = (tab: 'menu' | 'blog' | 'about' | 'admin') => {
    setActiveTab(tab);
    setPinError(null);
    const targetPath = tab === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setAdminUnlocked(true);
      setPinInput('');
      setPinError(null);
      try {
        sessionStorage.setItem('bnb_admin_unlocked', '1');
      } catch {
        // ignore storage errors
      }
    } else {
      setPinError('Incorrect PIN. Please try again.');
    }
  };

  const handleLockAdmin = () => {
    setAdminUnlocked(false);
    setPinInput('');
    try {
      sessionStorage.removeItem('bnb_admin_unlocked');
    } catch {
      // ignore storage errors
    }
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmittingOrder(true);
    const orderCode = `BNB-${Math.floor(1000 + Math.random() * 9000)}`;

    const itemLines = cart
      .map((i) => `• ${i.name} (${i.weight}) x${i.quantity} = ₹${i.price * i.quantity}`)
      .join('\n');

    const whatsappMessage = [
      `🎄 *New BreadznBakez Order (${orderCode})*`,
      `Name: ${customerName || 'Customer'}`,
      `Phone: ${customerPhone || 'Not provided'}`,
      `Delivery Address / City: ${deliveryArea || 'Hyderabad'}`,
      `Payment Preference: ${paymentMethod}`,
      ``,
      `*Order Summary:*`,
      itemLines,
      ``,
      `*Items Subtotal: ₹${cartTotal}*`,
      `_(Delivery charges payable directly to delivery partner)_`
    ].join('\n');

    const newOrder: OrderRecord = {
      order_code: orderCode,
      customer_name: customerName.trim() || 'Website Customer',
      customer_phone: customerPhone.trim() || 'N/A',
      delivery_area: deliveryArea.trim() || 'Hyderabad',
      items: cart.map((i) => ({ name: `${i.name} (${i.weight})`, quantity: i.quantity, price: i.price })),
      total_amount: cartTotal,
      payment_method: paymentMethod,
      status: 'Pending',
      raw_whatsapp_text: whatsappMessage
    };

    try {
      await supabaseFetch('breadznbakez_orders', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(newOrder)
      });
    } catch {
      const existing = JSON.parse(localStorage.getItem('bnb_orders_cache') || '[]');
      localStorage.setItem(
        'bnb_orders_cache',
        JSON.stringify([{ ...newOrder, created_at: new Date().toISOString() }, ...existing])
      );
    } finally {
      setSubmittingOrder(false);
      setLastOrderBanner(orderCode);
      setCart([]);
      setCartOpen(false);
      const waUrl = `https://wa.me/${WHATSAPP_PRIMARY}?text=${encodeURIComponent(whatsappMessage)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleImportWhatsAppOrder = async () => {
    if (!waImportText.trim()) return;
    setImportingWa(true);
    const codeMatch = waImportText.match(/BNB-\d{4}/i);
    const totalMatch = waImportText.match(/₹\s*(\d+)/);
    const nameMatch = waImportText.match(/Name:\s*(.+)/i);
    const phoneMatch = waImportText.match(/Phone:\s*(.+)/i);
    const areaMatch = waImportText.match(/(?:Delivery|Address|City).*?:\s*(.+)/i);

    const importedOrder: OrderRecord = {
      order_code: codeMatch ? codeMatch[0].toUpperCase() : `WA-${Math.floor(1000 + Math.random() * 9000)}`,
      customer_name: nameMatch ? nameMatch[1].trim() : 'WhatsApp Inquiry',
      customer_phone: phoneMatch ? phoneMatch[1].trim() : 'From WhatsApp',
      delivery_area: areaMatch ? areaMatch[1].trim() : 'Hyderabad',
      items: [{ name: 'Imported WhatsApp Order (see notes)', quantity: 1, price: totalMatch ? Number(totalMatch[1]) : 0 }],
      total_amount: totalMatch ? Number(totalMatch[1]) : 0,
      payment_method: 'WhatsApp Confirmed',
      status: 'Confirmed',
      raw_whatsapp_text: waImportText.trim()
    };

    try {
      await supabaseFetch('breadznbakez_orders', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(importedOrder)
      });
      setWaImportText('');
      await loadCloudOrders(false);
    } catch {
      alert('Failed to save to cloud. Make sure the SQL table was created in Supabase.');
    } finally {
      setImportingWa(false);
    }
  };

  const updateOrderStatus = async (order: OrderRecord, newStatus: OrderStatus) => {
    const key = order.id || order.order_code;
    setOrders((prev) =>
      prev.map((o) => ((o.id || o.order_code) === key ? { ...o, status: newStatus } : o))
    );

    if (newStatus === 'Packed') {
      setJustPackedId(key);
    } else if (justPackedId === key) {
      setJustPackedId(null);
    }

    if (!order.id) return;
    try {
      await supabaseFetch(`breadznbakez_orders?id=eq.${order.id}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch {
      loadCloudOrders(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#140c07] text-[#f7efe6] font-sans selection:bg-amber-500 selection:text-black">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-[#140c07]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <button
            onClick={() => navigateTab('menu')}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-400/50 bg-amber-500/10 text-amber-400">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <div className="font-serif text-lg font-bold tracking-wide text-amber-300">
                BreadznBakez
              </div>
              <div className="text-[10px] tracking-[0.2em] text-amber-200/70 uppercase">
                Cakes &amp; More...
              </div>
            </div>
          </button>

          <nav className="flex items-center gap-2 sm:gap-5 text-sm">
            <button
              onClick={() => navigateTab('menu')}
              className={`hidden sm:inline-block transition ${
                activeTab === 'menu' ? 'text-amber-300 font-semibold' : 'text-amber-100/75 hover:text-amber-200'
              }`}
            >
              Christmas Menu
            </button>
            <button
              onClick={() => navigateTab('blog')}
              className={`hidden md:inline-flex items-center gap-1.5 transition ${
                activeTab === 'blog' ? 'text-amber-300 font-semibold' : 'text-amber-100/75 hover:text-amber-200'
              }`}
            >
              <BookOpen className="h-4 w-4" /> Baking Blog
            </button>
            <button
              onClick={() => navigateTab('about')}
              className={`hidden sm:inline-block transition ${
                activeTab === 'about' ? 'text-amber-300 font-semibold' : 'text-amber-100/75 hover:text-amber-200'
              }`}
            >
              About &amp; Contact
            </button>

            <button
              onClick={() => navigateTab('admin')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'admin'
                  ? 'bg-amber-400 text-black'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Admin
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/20 transition"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-amber-400" />
              Order ({cartCount})
            </button>
          </nav>
        </div>
      </header>

      {/* Order Confirmation Banner */}
      {lastOrderBanner && (
        <div className="border-b border-emerald-500/30 bg-emerald-950/80 px-4 py-3 text-center text-sm text-emerald-200">
          <span className="font-semibold">Order {lastOrderBanner} logged!</span> Complete your message on WhatsApp to confirm delivery slot.{' '}
          <button
            onClick={() => setLastOrderBanner(null)}
            className="ml-3 underline text-emerald-300 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* MAIN MENU VIEW */}
      {activeTab === 'menu' && (
        <main className="mx-auto max-w-6xl px-4 py-10">
          <section className="mb-12 rounded-2xl border border-amber-500/25 bg-gradient-to-br from-[#23140b] via-[#1a0f08] to-[#120904] p-7 sm:p-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 mb-4">
              <Sparkles className="h-3.5 w-3.5" /> Christmas &amp; Festive 2026 Pre-Orders Open
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-amber-200 leading-tight max-w-2xl">
              Small-Batch Christmas Rum Cakes, Fruit Cakes &amp; Truffles
            </h1>
            <p className="mt-4 max-w-2xl text-sm sm:text-base text-amber-100/80 leading-relaxed">
              Handcrafted fresh in Hyderabad using aged rum, toasted walnuts, and festive spices. Same-day &amp; scheduled delivery across Hyderabad plus pan-India courier shipping for cakes and rum balls.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs text-amber-200/90">
              <span className="rounded-lg border border-amber-500/20 bg-black/30 px-3 py-2">
                📍 Hyderabad Local Delivery
              </span>
              <span className="rounded-lg border border-amber-500/20 bg-black/30 px-3 py-2">
                📦 Pan-India Courier Available
              </span>
              <span className="rounded-lg border border-amber-500/20 bg-black/30 px-3 py-2">
                💳 UPI / GPay or COD (Hyderabad)
              </span>
            </div>
          </section>

          <section>
            <div className="mb-6 flex items-end justify-between">
              <div>
                <h2 className="font-serif text-2xl font-bold text-amber-300">
                  Christmas &amp; Festive Menu
                </h2>
                <p className="text-xs text-amber-100/65 mt-1">
                  Add items to your order bag and checkout directly via WhatsApp
                </p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
              {MENU_ITEMS.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-amber-500/20 bg-[#1c110a] transition hover:border-amber-400/50"
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-black/40">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      />
                      {item.badge && (
                        <span className="absolute top-3 left-3 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-black shadow">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-serif text-lg font-bold text-amber-200">
                            {item.name}
                          </h3>
                          <span className="shrink-0 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-semibold text-amber-300">
                            {item.weight}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-amber-100/75 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-amber-500/15 pt-4">
                        <div>
                          <span className="text-xl font-bold text-amber-300">₹{item.price}</span>
                        </div>

                        {inCart ? (
                          <div className="flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-500/10 px-2 py-1">
                            <button
                              onClick={() => updateQty(item.id, -1)}
                              className="p-1 text-amber-300 hover:text-white"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[20px] text-center text-sm font-bold text-amber-200">
                              {inCart.quantity}
                            </span>
                            <button
                              onClick={() => updateQty(item.id, 1)}
                              className="p-1 text-amber-300 hover:text-white"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-black hover:bg-amber-300 transition"
                          >
                            <Plus className="h-3.5 w-3.5" /> Add to Order
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      )}

      {/* SEO & LLM-FRIENDLY BAKING BLOG VIEW */}
      {activeTab === 'blog' && (
        <main className="mx-auto max-w-4xl px-4 py-12 space-y-8">
          <header className="border-b border-amber-500/20 pb-6">
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-amber-300">
              Baking Blog &amp; Festive Guides
            </h1>
            <p className="mt-2 text-sm text-amber-100/75 leading-relaxed">
              Practical baking, storage, and gifting notes from BreadznBakez in Hyderabad—plus recommended baking tools available on Amazon.
            </p>
          </header>

          {BAKING_BLOGS.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl border border-amber-500/25 bg-[#1c110a] p-6 sm:p-8 space-y-5"
            >
              <div>
                <h2 className="font-serif text-2xl font-bold text-amber-200">
                  {post.title}
                </h2>
                <p className="mt-3 rounded-xl border border-amber-400/25 bg-black/30 p-4 text-sm text-amber-100/90 leading-relaxed">
                  {post.summary}
                </p>
              </div>

              {post.sections.map((sec) => (
                <section key={sec.heading} className="space-y-1.5">
                  <h3 className="font-serif text-lg font-semibold text-amber-300">
                    {sec.heading}
                  </h3>
                  <p className="text-sm text-amber-100/80 leading-relaxed">
                    {sec.body}
                  </p>
                </section>
              ))}

              <aside className="rounded-xl border border-amber-500/25 bg-[#140c07] p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Recommended Baking Tools on Amazon
                </div>
                <ul className="space-y-2">
                  {post.amazonRecs.map((rec) => (
                    <li
                      key={rec.label}
                      className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100/85"
                    >
                      <span>
                        <strong className="text-amber-200">{rec.label}</strong> — {rec.note}
                      </span>
                      <a
                        href={amazonSearchLink(rec.query)}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-amber-400/15 border border-amber-400/40 px-2.5 py-1 font-semibold text-amber-300 hover:bg-amber-400/25 transition"
                      >
                        View on Amazon <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-amber-100/50">
                  Affiliate disclosure: As an Amazon Associate, BreadznBakez may earn from qualifying purchases at no extra cost to you.
                </p>
              </aside>
            </article>
          ))}
        </main>
      )}

      {/* ABOUT & CONTACT VIEW */}
      {activeTab === 'about' && (
        <main className="mx-auto max-w-4xl px-4 py-12">
          <div className="rounded-2xl border border-amber-500/25 bg-[#1c110a] p-7 sm:p-10 space-y-5">
            <h1 className="font-serif text-3xl font-bold text-amber-300">About BreadznBakez</h1>
            <p className="text-sm text-amber-100/80 leading-relaxed">
              BreadznBakez is a Hyderabad-based small-batch home bakery crafting traditional Christmas rum cakes, spiced fruit cakes, chocolate rum truffles, and vanilla sponge cakes to order.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 pt-2 text-sm text-amber-100/85">
              <div className="rounded-xl border border-amber-500/20 bg-black/25 p-4 space-y-2">
                <div className="font-semibold text-amber-300 flex items-center gap-2">
                  <Phone className="h-4 w-4" /> WhatsApp &amp; Orders
                </div>
                <div>Primary: +91 83094 39159</div>
                <div>Alternate: +91 70328 98937 / +91 99498 96890</div>
              </div>
              <div className="rounded-xl border border-amber-500/20 bg-black/25 p-4 space-y-2">
                <div className="font-semibold text-amber-300 flex items-center gap-2">
                  <MapPin className="h-4 w-4" /> Delivery &amp; Dispatch
                </div>
                <div>Hyderabad Local Delivery (Rapido / Porter / Swiggy Genie)</div>
                <div>Pan-India Courier for Cakes &amp; Rum Balls</div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ADMIN CLOUD ORDER TRACKER (PIN PROTECTED + 3-MIN AUTO-REFRESH + WHATSAPP STATUS SHARE) */}
      {activeTab === 'admin' && (
        <main className="mx-auto max-w-5xl px-4 py-10 space-y-8">
          {!adminUnlocked ? (
            <div className="mx-auto max-w-md rounded-2xl border border-amber-500/30 bg-[#1c110a] p-7 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/10 text-amber-300">
                <Lock className="h-6 w-6" />
              </div>
              <h1 className="font-serif text-2xl font-bold text-amber-300">
                Admin Portal PIN
              </h1>
              <p className="text-xs text-amber-100/70">
                Enter your 4-digit PIN to view and manage BreadznBakez orders.
              </p>

              <form onSubmit={handlePinSubmit} className="space-y-3 text-left">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Enter PIN"
                  autoFocus
                  className="w-full rounded-xl border border-amber-500/30 bg-[#120a05] px-4 py-3 text-center text-lg tracking-[0.4em] text-amber-200 focus:border-amber-400 focus:outline-none"
                />
                {pinError && (
                  <p className="text-center text-xs text-red-400">{pinError}</p>
                )}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-amber-400 py-3 text-sm font-bold text-black hover:bg-amber-300 transition"
                >
                  Unlock Admin Tracker
                </button>
              </form>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-amber-300">
                    Admin Order Tracker (Cloud Synced)
                  </h1>
                  <p className="text-xs text-amber-100/70 mt-1">
                    Auto-refreshes every 3 minutes{lastSyncedAt ? ` • Last synced: ${lastSyncedAt}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => loadCloudOrders(false)}
                    disabled={loadingOrders}
                    className="inline-flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                    {loadingOrders ? 'Refreshing...' : 'Refresh Orders'}
                  </button>
                  <button
                    onClick={handleLockAdmin}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-black/30 px-3 py-2 text-xs font-semibold text-amber-100/75 hover:text-white"
                  >
                    <Lock className="h-3.5 w-3.5" /> Lock
                  </button>
                </div>
              </div>

              {syncError && (
                <div className="rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-xs text-red-200">
                  {syncError}
                </div>
              )}

              {/* Import Order from WhatsApp Message */}
              <div className="rounded-2xl border border-amber-500/25 bg-[#1c110a] p-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-amber-300">
                  <ClipboardPaste className="h-4 w-4" /> Import Order from WhatsApp Message
                </h2>
                <p className="mt-1 text-xs text-amber-100/70">
                  Paste any direct WhatsApp chat order message below to save it into your cloud tracker.
                </p>
                <textarea
                  rows={3}
                  value={waImportText}
                  onChange={(e) => setWaImportText(e.target.value)}
                  placeholder="Paste customer WhatsApp order text here..."
                  className="mt-3 w-full rounded-xl border border-amber-500/25 bg-[#120a05] p-3 text-sm text-amber-100 placeholder-amber-100/35 focus:border-amber-400 focus:outline-none"
                />
                <button
                  onClick={handleImportWhatsAppOrder}
                  disabled={importingWa || !waImportText.trim()}
                  className="mt-3 rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-black hover:bg-amber-300 disabled:opacity-50"
                >
                  {importingWa ? 'Saving...' : 'Add WhatsApp Order to Tracker'}
                </button>
              </div>

              {/* Orders List */}
              {orders.length === 0 ? (
                <div className="rounded-2xl border border-amber-500/20 bg-[#1c110a] p-8 text-center text-sm text-amber-100/70">
                  No orders in the cloud tracker yet. Place a test order from the menu or import a WhatsApp message above.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order, idx) => {
                    const orderKey = order.id || order.order_code;
                    const showPackedPrompt = order.status === 'Packed' || justPackedId === orderKey;
                    return (
                      <div
                        key={order.id || `${order.order_code}-${idx}`}
                        className={`rounded-2xl border p-5 transition ${
                          showPackedPrompt
                            ? 'border-emerald-400/50 bg-[#1a180c]'
                            : 'border-amber-500/25 bg-[#1c110a]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-amber-500/15 pb-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-sm font-bold text-amber-300">
                                {order.order_code}
                              </span>
                              <span className="text-sm font-semibold text-white">
                                — {order.customer_name}
                              </span>
                              {order.status === 'Packed' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                                  <PackageCheck className="h-3 w-3" /> Packed
                                </span>
                              )}
                            </div>
                            <div className="mt-1 text-xs text-amber-100/70">
                              📞 {order.customer_phone} • 📍 {order.delivery_area} • 💳 {order.payment_method}
                            </div>
                            {order.created_at && (
                              <div className="mt-0.5 text-[11px] text-amber-100/45">
                                <Clock className="inline h-3 w-3 mr-1" />
                                {new Date(order.created_at).toLocaleString('en-IN')}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-lg font-bold text-amber-300">₹{order.total_amount}</span>
                            <select
                              value={order.status}
                              onChange={(e) =>
                                updateOrderStatus(order, e.target.value as OrderStatus)
                              }
                              className="rounded-lg border border-amber-400/40 bg-[#120a05] px-3 py-1.5 text-xs font-semibold text-amber-200 focus:outline-none"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Packed">Packed</option>
                              <option value="Baking">Baking</option>
                              <option value="Out for Delivery">Out for Delivery</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </div>
                        </div>

                        <div className="mt-3 space-y-1 text-xs text-amber-100/85">
                          {Array.isArray(order.items) &&
                            order.items.map((it, i) => (
                              <div key={i} className="flex justify-between">
                                <span>
                                  {it.name} × {it.quantity}
                                </span>
                                <span>₹{it.price * it.quantity}</span>
                              </div>
                            ))}
                        </div>

                        {/* Share Order Status on WhatsApp */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-amber-500/15 pt-3">
                          <span className="text-xs text-amber-100/70">
                            {order.status === 'Packed'
                              ? 'Order is marked Packed — send a WhatsApp update to the customer:'
                              : 'Send a live WhatsApp status update to the customer:'}
                          </span>
                          <a
                            href={buildStatusWhatsAppUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                              order.status === 'Packed'
                                ? 'bg-emerald-400 text-black hover:bg-emerald-300'
                                : 'bg-amber-400/15 text-amber-300 border border-amber-400/40 hover:bg-amber-400/25'
                            }`}
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Share {order.status} on WhatsApp
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </main>
      )}

      {/* CART & CHECKOUT DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col border-l border-amber-500/30 bg-[#180e08] p-5">
            <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
              <h2 className="font-serif text-xl font-bold text-amber-300">Your Order Bag</h2>
              <button
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1.5 text-amber-200/70 hover:bg-amber-500/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center text-sm text-amber-100/65">
                <ShoppingBag className="h-10 w-10 text-amber-500/40 mb-3" />
                Your order bag is empty. Add cakes or festive rum balls from the menu!
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="flex flex-1 flex-col overflow-y-auto pt-4">
                <div className="space-y-3 border-b border-amber-500/20 pb-4">
                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/15 bg-black/25 p-3"
                    >
                      <div>
                        <div className="text-sm font-semibold text-amber-200">{item.name}</div>
                        <div className="text-xs text-amber-100/65">
                          ₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="rounded border border-amber-500/30 p-1 text-amber-300"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="rounded border border-amber-500/30 p-1 text-amber-300"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -item.quantity)}
                          className="ml-1 p-1 text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-amber-200 mb-1">
                      Your Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full rounded-lg border border-amber-500/25 bg-[#120a05] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-amber-200 mb-1">
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      required
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-lg border border-amber-500/25 bg-[#120a05] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-amber-200 mb-1">
                      Delivery Area (Hyderabad) or City &amp; Pincode *
                    </label>
                    <input
                      required
                      type="text"
                      value={deliveryArea}
                      onChange={(e) => setDeliveryArea(e.target.value)}
                      placeholder="e.g., Secunderabad / Banjara Hills / Bangalore 560001"
                      className="w-full rounded-lg border border-amber-500/25 bg-[#120a05] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-amber-200 mb-1">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as 'UPI / GPay' | 'Cash on Delivery (Hyderabad)')
                      }
                      className="w-full rounded-lg border border-amber-500/25 bg-[#120a05] px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"
                    >
                      <option value="UPI / GPay">UPI / GPay</option>
                      <option value="Cash on Delivery (Hyderabad)">Cash on Delivery (Hyderabad)</option>
                    </select>
                  </div>
                </div>

                <div className="mt-auto border-t border-amber-500/20 pt-4">
                  <div className="flex items-center justify-between text-base font-bold text-amber-300 mb-3">
                    <span>Items Subtotal</span>
                    <span>₹{cartTotal}</span>
                  </div>
                  <button
                    type="submit"
                    disabled={submittingOrder}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-bold text-black hover:bg-amber-300 transition disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {submittingOrder ? 'Logging Order...' : 'Confirm & Send on WhatsApp'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 border-t border-amber-500/20 bg-[#0e0804] py-10 text-xs text-amber-100/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:grid-cols-3">
          <div className="space-y-2">
            <div className="font-serif text-base font-bold text-amber-300">BreadznBakez</div>
            <p className="leading-relaxed">
              Small-batch festive cakes, rum balls &amp; custom sponges baked fresh in Hyderabad. Pay online via UPI or COD, confirm on WhatsApp, and pay delivery charges directly to the delivery partner.
            </p>
            <div className="pt-2 space-y-1 text-amber-200/85">
              <div>Phone / WhatsApp: +91 83094 39159</div>
              <div>Alternate: +91 70328 98937 / +91 99498 96890</div>
              <div>Email: katsfestivecandles@gmail.com</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-semibold uppercase tracking-wider text-amber-300">Quick Links</div>
            <ul className="space-y-1.5">
              <li>
                <button onClick={() => navigateTab('menu')} className="hover:text-amber-300">
                  Christmas 2026 Menu
                </button>
              </li>
              <li>
                <button onClick={() => navigateTab('blog')} className="hover:text-amber-300">
                  Baking Blog &amp; Guides
                </button>
              </li>
              <li>
                <button onClick={() => navigateTab('about')} className="hover:text-amber-300">
                  About Us &amp; Contact
                </button>
              </li>
              <li>
                <button onClick={() => navigateTab('admin')} className="hover:text-amber-300">
                  Admin Order Tracker
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-semibold uppercase tracking-wider text-amber-300">
              Delivery &amp; Policies
            </div>
            <p className="leading-relaxed">
              All bakes are prepared fresh upon order confirmation. Local Hyderabad deliveries are dispatched via third-party courier partners; outstation orders ship via tracked courier.
            </p>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-6xl border-t border-amber-500/10 px-4 pt-4 flex flex-wrap justify-between gap-2 text-[11px] text-amber-100/50">
          <span>© 2026 BreadznBakez — Cakes &amp; More... All rights reserved.</span>
          <span>Baked fresh in Hyderabad, India</span>
        </div>
      </footer>
    </div>
  );
}
