import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Phone,
  Mail,
  Truck,
  Package,
  Clock,
  ShieldCheck,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Sparkles,
  FileText,
  ArrowLeft,
  MessageCircle,
  Info,
  Smartphone,
} from 'lucide-react';

type PageView = 'store' | 'blog' | 'about' | 'disclosure' | 'privacy' | 'terms';
type DeliveryMode = 'hyderabad' | 'outstation';

interface Product {
  id: string;
  name: string;
  subtitle: string;
  price: number | null;
  priceLabel: string;
  description: string;
  shelfLife: string;
  image: string;
  badge?: string;
  isCustom?: boolean;
}

interface CartItem {
  product: Product;
  quantity: number;
  customNote?: string;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string[];
  recommendedGear: {
    name: string;
    whyWeUseIt: string;
    amazonUrl: string;
  }[];
}

const LOGO_URL =
  'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Christmas%20Rum%20Balls%20Dessert%20Display.png?updatedAt=1796466509321';

const PRODUCTS: Product[] = [
  {
    id: 'rich-rum-cake',
    name: 'Rich Rum Cake (500g)',
    subtitle: 'Aged Rum, Cherries & Walnuts',
    price: 675,
    priceLabel: '₹675',
    description:
      'Dark, moist, small-batch spiced fruit cake generously soaked in aged rum and topped with glazed cherries and crunchy walnuts.',
    shelfLife: '6–8 months in a cool, dry place',
    image:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rich%20Rum%20Cake%20with%20Cherries%20and%20Walnuts.png?updatedAt=1796466509714',
    badge: 'Bestseller',
  },
  {
    id: 'christmas-fruit-cake',
    name: 'Christmas Fruit Cake (500g)',
    subtitle: 'Candied Peel, Raisins & Warm Spices',
    price: 475,
    priceLabel: '₹475',
    description:
      'Traditional festive fruit cake richly studded with candied citrus peel, plump raisins, cherries, and warm holiday spices.',
    shelfLife: '6–8 months in a cool, dry place',
    image:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Festive%20Christmas%20Fruit%20Cake%20Advertisement.png?updatedAt=1796145240790',
    badge: 'Classic Holiday Bake',
  },
  {
    id: 'rum-balls',
    name: 'Christmas Rum Balls (Box of 5)',
    subtitle: 'Chocolate-Rum Truffles in Coconut',
    price: 200,
    priceLabel: '₹200',
    description:
      'Velvety dark chocolate and rum-infused cake truffles rolled in fine desiccated coconut and finished with a festive cherry crown.',
    shelfLife: '6–8 months in a cool, dry place',
    image:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Festive%20Christmas%20Fruit%20Cake%20in%20Gold%20Glow.png?updatedAt=1796466509696',
  },
  {
    id: 'custom-sponge-cake',
    name: 'Plain / Custom Sponge Cake',
    subtitle: 'Freshly Baked Vanilla Butter Sponge',
    price: null,
    priceLabel: 'Customised on Order',
    description:
      'Light, airy, buttery vanilla sponge cake baked fresh to order. Available plain, dusted with icing sugar, or customised for your celebration.',
    shelfLife: 'Best enjoyed fresh (store in airtight container)',
    image:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rustic%20Plain%20Sponge%20Cake%20Advertisement.png?updatedAt=1796466509329',
    badge: 'Made to Order',
    isCustom: true,
  },
];

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'store-fruit-cake',
    title: 'How to Store Rich Rum & Fruit Cakes for 6 to 8 Months Without Drying Out',
    slug: 'how-to-store-rum-fruit-cake',
    date: 'December 2026',
    readTime: '4 min read',
    excerpt:
      'Proper wrapping and airtight storage keep artisanal fruit cakes moist, rich, and aromatic for months. Here is our exact bakery storage method.',
    content: [
      'Traditional plum cakes, aged rum cakes, and dense fruit cakes actually improve in flavour over time as the dried fruits, spices, and moisture mellow together. However, exposure to air or humidity can quickly dry out the crumb.',
      'Step 1: Wrap tightly in double-layered parchment paper first, followed by a snug layer of food-grade aluminium foil so no air pockets remain.',
      'Step 2: Place the wrapped cake inside a heavy-duty airtight lock container away from direct sunlight, heat sources, or strong-smelling spices.',
      'Step 3: Always use a clean, dry knife when slicing and immediately re-seal the cut edge with parchment paper.',
    ],
    recommendedGear: [
      {
        name: 'Airtight BPA-Free Cake Storage Container',
        whyWeUseIt:
          'Prevents moisture loss and keeps pantry odours from affecting aged fruit cakes.',
        amazonUrl: 'https://www.amazon.in/s?k=airtight+cake+storage+container&tag=yourtag-21',
      },
      {
        name: 'Unbleached Baking Parchment Paper Rolls',
        whyWeUseIt:
          'Essential for wrapping rum cakes tightly without sticking to the glazed fruit topping.',
        amazonUrl: 'https://www.amazon.in/s?k=unbleached+baking+parchment+paper&tag=yourtag-21',
      },
    ],
  },
  {
    id: 'home-baking-essentials',
    title: '5 Essential Baking Tools We Rely on for Even, Moist Sponge & Fruit Cakes',
    slug: 'essential-baking-tools-sponge-fruit-cakes',
    date: 'December 2026',
    readTime: '5 min read',
    excerpt:
      'From heavy-gauge cake tins to accurate digital kitchen scales, small equipment upgrades make the biggest difference in crumb texture.',
    content: [
      'Whether you are baking a delicate vanilla sponge or a dense holiday fruit cake, uneven heat distribution and inaccurate flour measurements are the two biggest culprits behind sunken centres or dry edges.',
      'Measuring ingredients by weight in grams rather than cups ensures every batch turns out identical. Pairing a digital scale with heavy-duty anodized aluminium round cake pans gives an even golden crust every time.',
    ],
    recommendedGear: [
      {
        name: 'Digital Kitchen Weighing Scale (1g Precision)',
        whyWeUseIt:
          'Ensures exact flour, butter, and dried-fruit ratios for consistent small-batch bakes.',
        amazonUrl: 'https://www.amazon.in/s?k=digital+kitchen+weighing+scale+grams&tag=yourtag-21',
      },
      {
        name: 'Heavy-Gauge Anodized Aluminium Round Cake Tin',
        whyWeUseIt:
          'Distributes oven heat evenly so fruit cakes bake through without burning the edges.',
        amazonUrl: 'https://www.amazon.in/s?k=anodized+aluminium+round+cake+tin&tag=yourtag-21',
      },
    ],
  },
];

const WHATSAPP_PRIMARY = '918309439159';
const WHATSAPP_SECONDARY = '917032898937';
const PHONE_PRIMARY_DISPLAY = '+91 83094 39159';
const PHONE_SECONDARY_DISPLAY = '+91 70328 98937';
const CONTACT_EMAIL = 'katsfestivecandles@gmail.com';

export function App() {
  const [activePage, setActivePage] = useState<PageView>('store');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('hyderabad');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customSpongeNote, setCustomSpongeNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage, selectedPost]);

  const addToCart = (product: Product, note?: string) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && (item.customNote || '') === (note || '')
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      return [...prev, { product, quantity: 1, customNote: note }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (index: number, delta: number) => {
    setCart((prev) => {
      const updated = [...prev];
      const nextQty = updated[index].quantity + delta;
      if (nextQty <= 0) {
        updated.splice(index, 1);
      } else {
        updated[index].quantity = nextQty;
      }
      return updated;
    });
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (item.product.price ? item.product.price * item.quantity : 0),
    0
  );
  const hasCustomItem = cart.some((item) => item.product.isCustom);

  const buildWhatsAppOrderUrl = (phoneNumber: string) => {
    const lines = [
      `Hello BreadznBakez! I would like to confirm my Christmas 2026 order:`,
      ``,
      ...cart.map((item, idx) => {
        const priceStr = item.product.price
          ? `₹${item.product.price * item.quantity}`
          : 'Custom Quote';
        const noteStr = item.customNote ? ` (${item.customNote})` : '';
        return `${idx + 1}. ${item.product.name}${noteStr} x${item.quantity} — ${priceStr}`;
      }),
      ``,
      `Items Subtotal: ₹${subtotal}${hasCustomItem ? ' + Custom Sponge quote' : ''}`,
      `Payment Method: PhonePe (payment screenshot attached / to be shared)`,
      `Delivery Option: ${
        deliveryMode === 'hyderabad'
          ? 'Hyderabad Local Delivery (Dispatch: Dec 20, 2026 via Rapido / Uber Parcel)'
          : 'Outstation Pan-India Courier (Cutoff: Dec 15, 2026)'
      }`,
      `Delivery Charges: To be paid directly to the delivery partner`,
      customerName ? `Customer Name: ${customerName}` : '',
      customerPhone ? `Customer Phone/Mobile: ${customerPhone}` : '',
      customerAddress ? `Delivery Address: ${customerAddress}` : '',
    ].filter(Boolean);

    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div className="min-h-screen bg-[#1a0f0a] text-[#fdf6e9] flex flex-col font-sans">
      {/* Top Dispatch & Contact Bar */}
      <div className="bg-[#7c1d1d] text-[#fdf6e9] text-xs sm:text-sm py-2 px-4 border-b border-amber-500/30">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
          <div>
            <span className="font-semibold">Christmas 2026 Pre-Orders:</span> Outstation Cutoff{' '}
            <span className="underline">Dec 15</span> • Hyderabad Dispatch{' '}
            <span className="underline">Dec 20</span> • Pay via PhonePe &amp; confirm on WhatsApp
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
            <a href={`tel:${WHATSAPP_PRIMARY}`} className="hover:underline font-medium">
              📞 {PHONE_PRIMARY_DISPLAY}
            </a>
            <span>•</span>
            <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline font-medium">
              ✉️ {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#1a0f0a]/95 backdrop-blur-md border-b border-amber-500/20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => {
              setActivePage('store');
              setSelectedPost(null);
            }}
            className="text-left group flex items-center gap-3"
          >
            <img
              src={LOGO_URL}
              alt="BreadznBakez — Cakes & More logo"
              className="w-11 h-11 rounded-full object-cover border border-amber-400/50 shrink-0"
            />
            <div>
              <div className="text-2xl sm:text-3xl font-serif font-bold tracking-wide text-amber-300 group-hover:text-amber-200 transition">
                BreadznBakez
              </div>
              <div className="text-[11px] tracking-[0.25em] uppercase text-amber-100/70">
                Cakes &amp; More…
              </div>
            </div>
          </button>

          <nav className="flex items-center gap-2 sm:gap-5 text-sm">
            <button
              onClick={() => {
                setActivePage('store');
                setSelectedPost(null);
              }}
              className={`px-3 py-1.5 rounded-full transition ${
                activePage === 'store'
                  ? 'bg-amber-500 text-[#1a0f0a] font-semibold'
                  : 'text-amber-100/80 hover:text-amber-300'
              }`}
            >
              Christmas Menu
            </button>
            <button
              onClick={() => {
                setActivePage('blog');
                setSelectedPost(null);
              }}
              className={`px-3 py-1.5 rounded-full transition flex items-center gap-1.5 ${
                activePage === 'blog'
                  ? 'bg-amber-500 text-[#1a0f0a] font-semibold'
                  : 'text-amber-100/80 hover:text-amber-300'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Baking Blog
            </button>
            <button
              onClick={() => setActivePage('about')}
              className={`hidden sm:inline-block px-3 py-1.5 rounded-full transition ${
                activePage === 'about'
                  ? 'bg-amber-500 text-[#1a0f0a] font-semibold'
                  : 'text-amber-100/80 hover:text-amber-300'
              }`}
            >
              About &amp; Contact
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 px-3.5 py-2 rounded-full flex items-center gap-2 transition"
            >
              <ShoppingBag className="w-4 h-4 text-amber-300" />
              <span className="font-medium">Order ({totalItems})</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Router */}
      <main className="flex-1">
        {activePage === 'store' && (
          <>
            {/* Hero Section */}
            <section className="relative overflow-hidden border-b border-amber-500/20 bg-gradient-to-b from-[#2b160d] to-[#1a0f0a] py-12 sm:py-16 px-4">
              <div className="max-w-5xl mx-auto text-center space-y-5">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5" />
                  Small-Batch Artisanal Christmas Bakes • Hyderabad
                </div>
                <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#fdf6e9] leading-tight">
                  Festive Cakes &amp; Holiday Treats <br className="hidden sm:inline" />
                  <span className="text-amber-300">Baked Fresh for Christmas 2026</span>
                </h1>
                <p className="max-w-2xl mx-auto text-amber-100/80 text-base sm:text-lg">
                  Handcrafted Rich Rum Cakes, classic Christmas Fruit Cakes, velvety Rum Balls, and
                  custom celebration sponges—available for Hyderabad local delivery and pan-India
                  courier shipping. Pay via PhonePe and confirm your order on WhatsApp.
                </p>

                {/* Delivery Mode & Direct Payment Banner */}
                <div className="max-w-3xl mx-auto pt-4">
                  <div className="bg-[#24130b] border border-amber-500/30 rounded-2xl p-4 sm:p-5 text-left space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-amber-300 uppercase tracking-wider">
                        1. Choose Your Delivery Option:
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => setDeliveryMode('hyderabad')}
                          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition flex items-center justify-center gap-1.5 ${
                            deliveryMode === 'hyderabad'
                              ? 'bg-amber-500 text-[#1a0f0a] border-amber-400 font-semibold'
                              : 'bg-[#1a0f0a] text-amber-100/80 border-amber-500/20 hover:border-amber-400/50'
                          }`}
                        >
                          <Truck className="w-4 h-4" />
                          Hyderabad Local
                        </button>
                        <button
                          onClick={() => setDeliveryMode('outstation')}
                          className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition flex items-center justify-center gap-1.5 ${
                            deliveryMode === 'outstation'
                              ? 'bg-amber-500 text-[#1a0f0a] border-amber-400 font-semibold'
                              : 'bg-[#1a0f0a] text-amber-100/80 border-amber-500/20 hover:border-amber-400/50'
                          }`}
                        >
                          <Package className="w-4 h-4" />
                          Outstation Courier
                        </button>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3 text-xs sm:text-sm text-amber-100/85 bg-[#1a0f0a]/70 p-3.5 rounded-xl border border-amber-500/15">
                      <div className="flex items-start gap-2.5">
                        <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          {deliveryMode === 'hyderabad' ? (
                            <>
                              <strong className="text-amber-200">Hyderabad Dispatch:</strong>{' '}
                              Scheduled for <strong>December 20, 2026</strong> via Rapido / Uber
                              Parcel.
                            </>
                          ) : (
                            <>
                              <strong className="text-amber-200">Pan-India Shipping:</strong> Order
                              before <strong>December 15, 2026</strong> for timely Christmas
                              courier dispatch.
                            </>
                          )}
                        </div>
                      </div>
                      <div className="flex items-start gap-2.5">
                        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-amber-200">Delivery Charges:</strong> Paid
                          directly to the delivery partner upon dispatch or arrival. Order items via{' '}
                          <strong className="text-amber-200">PhonePe</strong> &amp; confirm on{' '}
                          <strong className="text-amber-200">WhatsApp</strong>.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Menu Grid */}
            <section className="max-w-6xl mx-auto px-4 py-12">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-2">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300">
                    Christmas Specials Menu
                  </h2>
                  <p className="text-sm text-amber-100/75 mt-1">
                    All festive cakes &amp; rum balls stay fresh for{' '}
                    <span className="text-amber-200 font-medium">6 to 8 months</span> when stored
                    in a cool, dry place.
                  </p>
                </div>
                <div className="text-xs text-amber-200/80 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg">
                  * Menu prices exclude delivery charges (paid directly to delivery partner)
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {PRODUCTS.map((product) => (
                  <div
                    key={product.id}
                    className="bg-[#24130b] border border-amber-500/25 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-amber-400/50 transition shadow-lg"
                  >
                    <div>
                      <div className="relative h-52 overflow-hidden bg-[#140b07]">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover hover:scale-105 transition duration-500"
                          loading="lazy"
                        />
                        {product.badge && (
                          <span className="absolute top-3 left-3 bg-[#7c1d1d] text-amber-100 text-[11px] font-semibold px-2.5 py-1 rounded-full border border-amber-400/30">
                            {product.badge}
                          </span>
                        )}
                      </div>

                      <div className="p-5 space-y-2.5">
                        <h3 className="text-lg font-serif font-bold text-amber-200 leading-snug">
                          {product.name}
                        </h3>
                        <p className="text-xs font-medium text-amber-400">{product.subtitle}</p>
                        <p className="text-sm text-amber-100/80 leading-relaxed">
                          {product.description}
                        </p>
                        <div className="pt-1 text-xs text-amber-200/70 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                          <span>{product.shelfLife}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0 space-y-3">
                      <div className="pt-3 border-t border-amber-500/15 flex items-center justify-between">
                        <span className="text-xl font-bold text-amber-300">
                          {product.priceLabel}
                        </span>
                        {product.price && (
                          <span className="text-[11px] text-amber-100/60">+ direct delivery</span>
                        )}
                      </div>

                      {product.isCustom ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={customSpongeNote}
                            onChange={(e) => setCustomSpongeNote(e.target.value)}
                            placeholder="Weight / flavour note (e.g. 1kg Vanilla)"
                            className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-amber-100 placeholder:text-amber-100/40 focus:outline-none focus:border-amber-400"
                          />
                          <button
                            onClick={() => {
                              addToCart(product, customSpongeNote || 'Custom Size / Flavour');
                              setCustomSpongeNote('');
                            }}
                            className="w-full bg-amber-500 hover:bg-amber-400 text-[#1a0f0a] font-semibold py-2.5 px-4 rounded-xl text-sm transition flex items-center justify-center gap-2"
                          >
                            <Plus className="w-4 h-4" />
                            Request Custom Order
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => addToCart(product)}
                          className="w-full bg-amber-500 hover:bg-amber-400 text-[#1a0f0a] font-semibold py-2.5 px-4 rounded-xl text-sm transition flex items-center justify-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          Add to Order
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Baking Blog Preview Strip */}
            <section className="max-w-6xl mx-auto px-4 pb-14">
              <div className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 sm:p-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-serif font-bold text-amber-300">
                      From Our Bakery Journal
                    </h2>
                    <p className="text-sm text-amber-100/75 mt-1">
                      Cake storage tips, festive baking guides, and kitchen tools we genuinely use.
                    </p>
                  </div>
                  <button
                    onClick={() => setActivePage('blog')}
                    className="text-sm font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
                  >
                    Read All Articles →
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {BLOG_POSTS.map((post) => (
                    <article
                      key={post.id}
                      className="bg-[#1a0f0a] border border-amber-500/20 rounded-xl p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="text-xs text-amber-400">
                          {post.date} • {post.readTime}
                        </div>
                        <h3 className="text-lg font-serif font-bold text-amber-200">
                          {post.title}
                        </h3>
                        <p className="text-sm text-amber-100/75">{post.excerpt}</p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedPost(post);
                          setActivePage('blog');
                        }}
                        className="self-start text-xs font-semibold uppercase tracking-wider text-amber-300 hover:text-amber-200"
                      >
                        Read Guide →
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* Google & Amazon Associates Compliant Baking Blog View */}
        {activePage === 'blog' && (
          <section className="max-w-4xl mx-auto px-4 py-12 space-y-8">
            <div className="bg-amber-500/10 border border-amber-400/30 rounded-xl p-4 text-xs sm:text-sm text-amber-100/90">
              <strong>Affiliate Disclosure:</strong> As an Amazon Associate I earn from qualifying
              purchases. Some articles below include links to baking tools and storage containers
              we recommend; if you purchase through these links, we may earn a small commission at
              no extra cost to you.{' '}
              <button
                onClick={() => setActivePage('disclosure')}
                className="underline text-amber-300 hover:text-amber-200 ml-1"
              >
                Read Full Disclosure
              </button>
            </div>

            {selectedPost ? (
              <article className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 sm:p-10 space-y-6">
                <button
                  onClick={() => setSelectedPost(null)}
                  className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-amber-200"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to All Baking Guides
                </button>

                <div className="space-y-2">
                  <div className="text-xs text-amber-400 uppercase tracking-wider">
                    BreadznBakez Baking Journal • {selectedPost.date} • {selectedPost.readTime}
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-serif font-bold text-amber-200 leading-tight">
                    {selectedPost.title}
                  </h1>
                </div>

                <div className="space-y-4 text-amber-100/85 leading-relaxed text-base">
                  {selectedPost.content.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                <div className="pt-6 border-t border-amber-500/20 space-y-4">
                  <h2 className="text-xl font-serif font-bold text-amber-300">
                    Recommended Baking &amp; Storage Gear
                  </h2>
                  <p className="text-xs text-amber-100/70">
                    Note: Product availability and pricing are updated live on Amazon.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {selectedPost.recommendedGear.map((gear, idx) => (
                      <div
                        key={idx}
                        className="bg-[#1a0f0a] border border-amber-500/25 rounded-xl p-4 flex flex-col justify-between space-y-3"
                      >
                        <div className="space-y-1.5">
                          <h3 className="font-semibold text-amber-200">{gear.name}</h3>
                          <p className="text-xs text-amber-100/75 leading-relaxed">
                            {gear.whyWeUseIt}
                          </p>
                        </div>
                        <a
                          href={gear.amazonUrl}
                          target="_blank"
                          rel="nofollow sponsored noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-[#1a0f0a] font-semibold text-xs py-2.5 px-4 rounded-lg transition"
                        >
                          Check Price on Amazon
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ) : (
              <div className="space-y-6">
                <div>
                  <h1 className="text-3xl font-serif font-bold text-amber-300">
                    BreadznBakez Baking Journal &amp; Guides
                  </h1>
                  <p className="text-sm text-amber-100/80 mt-1">
                    Practical baking tutorials, fruit cake storage advice, and equipment guides from
                    our Hyderabad kitchen.
                  </p>
                </div>

                <div className="space-y-6">
                  {BLOG_POSTS.map((post) => (
                    <article
                      key={post.id}
                      className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 space-y-3"
                    >
                      <div className="text-xs text-amber-400">
                        {post.date} • {post.readTime}
                      </div>
                      <h2 className="text-2xl font-serif font-bold text-amber-200">{post.title}</h2>
                      <p className="text-sm text-amber-100/80 leading-relaxed">{post.excerpt}</p>
                      <button
                        onClick={() => setSelectedPost(post)}
                        className="inline-flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-semibold px-4 py-2 rounded-xl transition"
                      >
                        Read Full Article →
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* About & Contact Page */}
        {activePage === 'about' && (
          <section className="max-w-3xl mx-auto px-4 py-12 space-y-6">
            <div className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 sm:p-10 space-y-6">
              <h1 className="text-3xl font-serif font-bold text-amber-300">
                About BreadznBakez — Cakes &amp; More…
              </h1>
              <p className="text-amber-100/85 leading-relaxed">
                <strong>BreadznBakez — Cakes &amp; More…</strong> is an artisanal bakery based in{' '}
                <strong>Hyderabad, Telangana, India</strong>, specialising in small-batch aged
                Christmas Rum Cakes, classic Fruit Cakes, chocolate-rum truffles, and custom
                celebration sponge cakes.
              </p>
              <p className="text-amber-100/85 leading-relaxed">
                Every cake is baked in small batches using quality dried fruits, warm whole spices,
                and real butter so your festive orders arrive fresh and stay moist for 6 to 8 months
                when stored in a cool, dry place.
              </p>

              <div className="bg-[#1a0f0a] border border-amber-500/20 rounded-xl p-5 space-y-3">
                <h2 className="text-lg font-serif font-bold text-amber-200">
                  Direct Contact, PhonePe &amp; WhatsApp Ordering
                </h2>
                <ul className="space-y-2.5 text-sm text-amber-100/85">
                  <li className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Primary Phone / WhatsApp / PhonePe: <strong>{PHONE_PRIMARY_DISPLAY}</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Alternate Phone / WhatsApp: <strong>{PHONE_SECONDARY_DISPLAY}</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Email: <strong>{CONTACT_EMAIL}</strong>
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Payment &amp; Order Confirmation: Pay via <strong>PhonePe</strong> and confirm
                      your order on <strong>WhatsApp</strong>. Delivery charges are paid directly to
                      the delivery partner.
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Location: Hyderabad, Telangana (Local parcel dispatch on Dec 20 &amp;
                      pan-India shipping before Dec 15)
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </section>
        )}

        {/* Affiliate Disclosure Page */}
        {activePage === 'disclosure' && (
          <section className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 sm:p-10 space-y-5 text-amber-100/85 leading-relaxed">
              <h1 className="text-3xl font-serif font-bold text-amber-300">
                Affiliate &amp; Advertising Disclosure
              </h1>
              <p className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-200 font-medium">
                “As an Amazon Associate I earn from qualifying purchases.”
              </p>
              <p>
                <strong>BreadznBakez</strong> (<code>breadznbakez.katsfestivecandles.shop</code>)
                participates in the Amazon Associates Program, an affiliate advertising program
                designed to provide a means for sites to earn advertising fees by advertising and
                linking to Amazon.in and affiliated Amazon storefronts.
              </p>
              <p>
                <strong>Editorial Integrity:</strong> We only publish baking guides and recommend
                kitchen equipment, bakeware, and cake storage accessories relevant to home baking
                and dessert preparation. Clicking an affiliate link never increases the price you
                pay on Amazon.
              </p>
            </div>
          </section>
        )}

        {/* Privacy Policy Page */}
        {activePage === 'privacy' && (
          <section className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 sm:p-10 space-y-5 text-amber-100/85 leading-relaxed text-sm sm:text-base">
              <h1 className="text-3xl font-serif font-bold text-amber-300">Privacy Policy</h1>
              <p>
                <strong>Effective Date:</strong> December 2026
              </p>
              <p>
                At <strong>BreadznBakez — Cakes &amp; More…</strong>, we respect your privacy. When
                you place a bakery order via WhatsApp or contact us via phone or email (
                {CONTACT_EMAIL}), we only use your name, mobile/phone number, and delivery address to
                coordinate and fulfil your order.
              </p>
              <h2 className="text-xl font-serif font-bold text-amber-200 pt-2">
                Cookies, Analytics &amp; Affiliate Tracking
              </h2>
              <p>
                We may use standard website analytics tools (such as Google Analytics) to understand
                site traffic and improve our menu and baking blog. Additionally, when you click an
                outbound Amazon affiliate link on our Baking Blog, Amazon may place a tracking
                cookie on your browser to attribute qualifying purchases in accordance with
                Amazon&apos;s Privacy Notice.
              </p>
              <p>
                You can disable cookies at any time through your browser settings. We never sell or
                rent your personal information to third parties.
              </p>
            </div>
          </section>
        )}

        {/* Terms & Shipping Policy Page */}
        {activePage === 'terms' && (
          <section className="max-w-3xl mx-auto px-4 py-12">
            <div className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 sm:p-10 space-y-5 text-amber-100/85 leading-relaxed text-sm sm:text-base">
              <h1 className="text-3xl font-serif font-bold text-amber-300">
                Terms, Delivery &amp; Refund Policy
              </h1>
              <h2 className="text-xl font-serif font-bold text-amber-200">
                1. Payments &amp; Direct Delivery Charges
              </h2>
              <p>
                Orders can be paid via <strong>PhonePe</strong> and confirmed on{' '}
                <strong>WhatsApp</strong> ({PHONE_PRIMARY_DISPLAY} / {PHONE_SECONDARY_DISPLAY}).
                Listed menu prices cover the freshly baked product only.{' '}
                <strong>
                  All delivery and courier charges are to be paid directly by the customer to the
                  delivery partner
                </strong>{' '}
                (such as Rapido, Uber Parcel, or outstation courier service) based on actual
                distance/weight rates at dispatch.
              </p>
              <h2 className="text-xl font-serif font-bold text-amber-200">
                2. Christmas 2026 Dispatch Schedule
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Outstation Pan-India Orders:</strong> Must be confirmed on or before{' '}
                  <strong>December 15, 2026</strong>.
                </li>
                <li>
                  <strong>Hyderabad Local Delivery:</strong> Scheduled dispatch on{' '}
                  <strong>December 20, 2026</strong>.
                </li>
              </ul>
              <h2 className="text-xl font-serif font-bold text-amber-200">
                3. Perishable Food Policy &amp; Storage
              </h2>
              <p>
                Because our cakes and truffles are freshly baked food items made to order, returns
                and exchanges are not accepted once dispatched. Please store Rich Rum Cakes, Fruit
                Cakes, and Rum Balls in an airtight container in a cool, dry place to enjoy their
                full 6 to 8 month shelf life.
              </p>
            </div>
          </section>
        )}
      </main>

      {/* Compliant Footer with Contact Info & Policy Links */}
      <footer className="bg-[#120905] border-t border-amber-500/20 text-amber-100/75 text-xs sm:text-sm">
        <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
          <div className="grid sm:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <img
                  src={LOGO_URL}
                  alt="BreadznBakez logo"
                  className="w-8 h-8 rounded-full object-cover border border-amber-400/40"
                />
                <span className="text-xl font-serif font-bold text-amber-300">BreadznBakez</span>
              </div>
              <p className="text-xs leading-relaxed">
                Small-batch festive cakes, rum balls &amp; custom sponges baked fresh in Hyderabad.
                Pay via PhonePe, confirm on WhatsApp, and pay delivery charges directly to the
                delivery partner.
              </p>
              <div className="text-xs space-y-1 text-amber-200/90 pt-1">
                <div>Phone / WhatsApp: {PHONE_PRIMARY_DISPLAY}</div>
                <div>Alternate Phone / WhatsApp: {PHONE_SECONDARY_DISPLAY}</div>
                <div>Email: {CONTACT_EMAIL}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-amber-200 uppercase tracking-wider text-xs">
                Quick Links
              </div>
              <div className="flex flex-col space-y-1.5 text-xs">
                <button
                  onClick={() => setActivePage('store')}
                  className="text-left hover:text-amber-300"
                >
                  Christmas 2026 Menu
                </button>
                <button
                  onClick={() => {
                    setSelectedPost(null);
                    setActivePage('blog');
                  }}
                  className="text-left hover:text-amber-300"
                >
                  Baking Blog &amp; Guides
                </button>
                <button
                  onClick={() => setActivePage('about')}
                  className="text-left hover:text-amber-300"
                >
                  About Us &amp; Contact
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-amber-200 uppercase tracking-wider text-xs">
                Policies &amp; Disclosures
              </div>
              <div className="flex flex-col space-y-1.5 text-xs">
                <button
                  onClick={() => setActivePage('disclosure')}
                  className="text-left hover:text-amber-300 flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  Affiliate Disclosure
                </button>
                <button
                  onClick={() => setActivePage('privacy')}
                  className="text-left hover:text-amber-300"
                >
                  Privacy Policy
                </button>
                <button
                  onClick={() => setActivePage('terms')}
                  className="text-left hover:text-amber-300"
                >
                  Terms, Delivery &amp; Refund Policy
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-amber-500/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-amber-100/60">
            <div>© 2026 BreadznBakez — Cakes &amp; More… All rights reserved.</div>
            <div>As an Amazon Associate I earn from qualifying purchases.</div>
          </div>
        </div>
      </footer>

      {/* Slide-over Order Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-[#1f110a] border-l border-amber-500/30 h-full flex flex-col justify-between p-6 overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
                <h2 className="text-xl font-serif font-bold text-amber-300">Your Festive Order</h2>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-1.5 rounded-lg text-amber-200 hover:bg-amber-500/20"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-12 text-center text-amber-100/70 space-y-3">
                  <ShoppingBag className="w-10 h-10 mx-auto text-amber-400/50" />
                  <p>Your order basket is empty.</p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="text-sm text-amber-300 underline"
                  >
                    Browse Christmas Specials
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {cart.map((item, idx) => (
                      <div
                        key={`${item.product.id}-${idx}`}
                        className="bg-[#2a170e] border border-amber-500/20 rounded-xl p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="font-semibold text-sm text-amber-200">
                            {item.product.name}
                          </div>
                          {item.customNote && (
                            <div className="text-xs text-amber-400">{item.customNote}</div>
                          )}
                          <div className="text-xs text-amber-100/75">
                            {item.product.price
                              ? `₹${item.product.price} each`
                              : 'Custom price confirmed on WhatsApp'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(idx, -1)}
                            className="p-1 rounded-lg bg-[#1a0f0a] border border-amber-500/30 text-amber-200"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-semibold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(idx, 1)}
                            className="p-1 rounded-lg bg-[#1a0f0a] border border-amber-500/30 text-amber-200"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Mode & Customer Details */}
                  <div className="space-y-3 pt-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300">
                      Delivery Method
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setDeliveryMode('hyderabad')}
                        className={`py-2 px-3 rounded-xl text-xs border ${
                          deliveryMode === 'hyderabad'
                            ? 'bg-amber-500 text-[#1a0f0a] font-semibold border-amber-400'
                            : 'bg-[#1a0f0a] text-amber-100/80 border-amber-500/20'
                        }`}
                      >
                        Hyderabad (Dec 20)
                      </button>
                      <button
                        onClick={() => setDeliveryMode('outstation')}
                        className={`py-2 px-3 rounded-xl text-xs border ${
                          deliveryMode === 'outstation'
                            ? 'bg-amber-500 text-[#1a0f0a] font-semibold border-amber-400'
                            : 'bg-[#1a0f0a] text-amber-100/80 border-amber-500/20'
                        }`}
                      >
                        Outstation (By Dec 15)
                      </button>
                    </div>

                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-sm text-amber-100 placeholder:text-amber-100/40"
                    />
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Your Mobile / WhatsApp Number"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-sm text-amber-100 placeholder:text-amber-100/40"
                    />
                    <textarea
                      rows={2}
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Delivery Address & Pincode"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-sm text-amber-100 placeholder:text-amber-100/40"
                    />
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-amber-500/20 space-y-3 mt-6">
                <div className="flex items-center justify-between text-base font-bold text-amber-200">
                  <span>Items Subtotal</span>
                  <span>
                    ₹{subtotal}
                    {hasCustomItem ? ' + Custom Quote' : ''}
                  </span>
                </div>

                {/* PhonePe & Direct Delivery Notice */}
                <div className="p-3 rounded-xl bg-purple-950/50 border border-purple-400/30 text-xs text-amber-100/95 space-y-1">
                  <div className="font-semibold text-purple-200 flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-purple-300 shrink-0" />
                    Pay via PhonePe &amp; Confirm on WhatsApp
                  </div>
                  <p className="text-amber-100/80">
                    Pay item subtotal via <strong>PhonePe</strong> ({PHONE_PRIMARY_DISPLAY}) and
                    share your payment screenshot on WhatsApp to confirm your order.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-100/90 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Delivery Charges:</strong> Paid directly to the delivery partner upon
                    dispatch/delivery.
                  </span>
                </div>

                <a
                  href={buildWhatsAppOrderUrl(WHATSAPP_PRIMARY)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-green-600 hover:bg-green-500 text-white font-semibold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  Confirm Order on WhatsApp ({PHONE_PRIMARY_DISPLAY})
                </a>
                <a
                  href={buildWhatsAppOrderUrl(WHATSAPP_SECONDARY)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#2a170e] hover:bg-[#361e12] border border-amber-500/30 text-amber-200 font-medium py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition"
                >
                  Alternate WhatsApp ({PHONE_SECONDARY_DISPLAY})
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
