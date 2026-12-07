import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Phone,
  Mail,
  Truck,
  Package,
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
  ListChecks,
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

interface RecommendedLinkItem {
  id: string;
  name: string;
  category: string;
  bestFor: string;
  whyWeUseIt: string;
  affiliateUrl: string;
  ctaLabel?: string;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  date: string;
  readTime: string;
  coverImage: string;
  coverAlt: string;
  directAnswer: string;
  keyTakeaways: string[];
  excerpt: string;
  sections: {
    heading: string;
    body: string[];
    bullets?: string[];
  }[];
  recommendedGear: RecommendedLinkItem[];
}

const BRAND_LOGO_URL =
  'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Logo?updatedAt=1796155499050';

const RUM_BALLS_IMAGE_URL =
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
    image: RUM_BALLS_IMAGE_URL,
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
    coverImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rich%20Rum%20Cake%20with%20Cherries%20and%20Walnuts.png?updatedAt=1796466509714',
    coverAlt: 'Rich Rum Cake with cherries and walnuts stored for festive gifting',
    directAnswer:
      'To keep Rich Rum Cake, Christmas Fruit Cake, and Rum Balls moist for 6 to 8 months, wrap the cake tightly in unbleached parchment paper and food-grade aluminium foil, seal it inside an airtight cake carrier with a lid, and slice only with a clean, dry serrated cake knife.',
    keyTakeaways: [
      'Airtight double-wrapping prevents crumb moisture loss and stops pantry odours from transferring.',
      'Cool, dry pantry storage preserves dense fruit & rum cakes for 6–8 months without refrigeration drying them out.',
      'Always use a clean, dry serrated cake knife when slicing and re-wrap exposed cut edges immediately.',
    ],
    excerpt:
      'Proper wrapping, airtight storage, and clean slicing keep artisanal fruit cakes moist, rich, and aromatic for months. Here is our exact bakery method.',
    sections: [
      {
        heading: 'Why Fruit & Rum Cakes Last 6 to 8 Months',
        body: [
          'Dense festive fruit cakes, aged rum cakes, and chocolate-rum truffles have lower free moisture and richer fruit and spice preservation than frosted layer cakes. When sealed away from air and humidity, flavours actually deepen over several weeks.',
        ],
      },
      {
        heading: 'Step-by-Step Storage & Slicing Method',
        body: [
          'Follow this wrapping and serving routine to preserve moisture from the first slice to the last:',
        ],
        bullets: [
          'Wrap snugly in unbleached baking parchment paper so glazed cherries and walnuts do not stick.',
          'Add a tight outer layer of food-grade aluminium foil to block air and light exposure.',
          'Store inside a locked cake carrier with a lid in a cool, dry cupboard away from direct sunlight.',
          'Use a serrated bread/cake knife to slice cleanly through nuts and dried fruit without tearing the crumb.',
        ],
      },
    ],
    recommendedGear: [
      {
        id: 'cake-carrier',
        name: 'Cake Carrier with Lid',
        category: 'Storage',
        bestFor: 'Airtight multi-month storage & safe transport',
        whyWeUseIt:
          'Keeps whole and sliced fruit cakes sealed away from humidity and pantry odours.',
        affiliateUrl: 'https://link.amazon/B01Zw69tc',
        ctaLabel: 'Check Price on Amazon',
      },
      {
        id: 'parchment-paper',
        name: 'Unbleached Baking Parchment Paper',
        category: 'Wrapping',
        bestFor: 'Non-stick inner wrap & re-sealing cut slices',
        whyWeUseIt:
          'Protects fruit and cherry toppings while keeping cut cake edges from drying out.',
        affiliateUrl: 'https://link.amazon/A0bsW9wtI',
        ctaLabel: 'Check Price on Amazon',
      },
      {
        id: 'aluminium-foil',
        name: 'Food-Grade Aluminium Foil Roll',
        category: 'Barrier Wrap',
        bestFor: 'Outer moisture & air barrier after parchment',
        whyWeUseIt:
          'Creates a firm secondary seal around parchment-wrapped cakes for 6–8 month storage.',
        affiliateUrl: 'https://link.amazon/B0he4VfW9',
        ctaLabel: 'Check Price on Amazon',
      },
      {
        id: 'cake-knife',
        name: 'Serrated Bread & Cake Knife',
        category: 'Serving',
        bestFor: 'Clean slicing without tearing dense fruit crumb',
        whyWeUseIt:
          'Glides smoothly through walnuts, candied peel, and rich sponge without crumbling.',
        affiliateUrl: 'https://link.amazon/B0iA6Lo0Q',
        ctaLabel: 'Check Price on Amazon',
      },
    ],
  },
  {
    id: 'home-baking-essentials',
    title: '4 Essential Baking Tools We Rely on for Even, Moist Sponge & Fruit Cakes',
    slug: 'essential-baking-tools-sponge-fruit-cakes',
    date: 'December 2026',
    readTime: '5 min read',
    coverImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rustic%20Plain%20Sponge%20Cake%20Advertisement.png?updatedAt=1796466509329',
    coverAlt: 'Freshly baked vanilla sponge cake for festive and celebration orders',
    directAnswer:
      'Consistent sponge and fruit cake results rely on four core tools: a digital kitchen weighing scale for gram-level accuracy, an anodized aluminium round cake tin for even oven heat, a silicone spatula set for gentle folding, and a wire cooling rack to prevent soggy bases.',
    keyTakeaways: [
      'Weighing flour, butter, and sugar in grams is far more accurate than volume scoops.',
      'Heavy-gauge anodized aluminium pans conduct heat evenly without scorching dense fruit batters.',
      'Cooling cakes on a wire cooling rack lets steam escape so the bottom crust stays crisp.',
    ],
    excerpt:
      'From heavy-gauge anodized cake tins to accurate digital scales and cooling racks, small equipment upgrades make the biggest difference in crumb texture.',
    sections: [
      {
        heading: 'Precision vs. Guesswork in Home Baking',
        body: [
          'Cup measurements vary depending on how tightly flour or brown sugar is scooped. Weighing ingredients on a digital kitchen scale removes that guesswork so your vanilla sponge stays tender and your fruit cake bakes evenly from edge to centre.',
        ],
      },
      {
        heading: 'Core Tools for Reliable Bakes',
        body: [
          'Whether you bake holiday cakes or celebration sponges regularly, prioritise tools that control heat and handle batter gently:',
        ],
        bullets: [
          'Digital kitchen weighing scale for repeatable flour, butter, and dried-fruit ratios.',
          'Anodized aluminium round cake tin for uniform browning and steady internal baking.',
          'Silicone spatula set to fold fruits and sponge batter cleanly without deflating air.',
          'Wire cooling rack so warm cakes release steam evenly instead of sweating inside the tin.',
        ],
      },
    ],
    recommendedGear: [
      {
        id: 'digital-scale',
        name: 'Digital Kitchen Weighing Scale',
        category: 'Measurement',
        bestFor: 'Exact gram measurements for cakes & batter',
        whyWeUseIt:
          'Keeps crumb texture consistent across every batch without relying on volume cups.',
        affiliateUrl: 'https://link.amazon/B00zcnMFE',
        ctaLabel: 'Check Price on Amazon',
      },
      {
        id: 'anodized-tin',
        name: 'Anodized Aluminium Round Cake Tin',
        category: 'Bakeware',
        bestFor: 'Even oven heat for sponge & fruit cakes',
        whyWeUseIt:
          'Distributes heat evenly so dense holiday cakes bake through without over-browning.',
        affiliateUrl: 'https://link.amazon/B0aPhovul',
        ctaLabel: 'Check Price on Amazon',
      },
      {
        id: 'silicone-spatula',
        name: 'Silicone Spatula Set',
        category: 'Prep Tool',
        bestFor: 'Gentle folding & scraping bowls clean',
        whyWeUseIt:
          'Helps fold dried fruits and sponge batter cleanly without scratching bakeware.',
        affiliateUrl: 'https://link.amazon/B07SdSXbH',
        ctaLabel: 'Check Price on Amazon',
      },
      {
        id: 'cooling-rack',
        name: 'Wire Cooling Rack',
        category: 'Cooling',
        bestFor: 'Airflow cooling to prevent soggy cake bottoms',
        whyWeUseIt:
          'Lets steam escape underneath freshly baked sponges and fruit cakes before wrapping.',
        affiliateUrl: 'https://link.amazon/B0cwvnIPI',
        ctaLabel: 'Check Price on Amazon',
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

  useEffect(() => {
    const scriptId = 'breadznbakez-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    const baseSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Bakery',
      name: 'BreadznBakez — Cakes & More…',
      alternateName: 'BreadznBakez',
      url: 'https://breadznbakez.katsfestivecandles.shop/',
      logo: BRAND_LOGO_URL,
      email: CONTACT_EMAIL,
      telephone: [PHONE_PRIMARY_DISPLAY, PHONE_SECONDARY_DISPLAY],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Secunderabad / Hyderabad',
        addressRegion: 'Telangana',
        addressCountry: 'IN',
      },
      areaServed: ['Hyderabad', 'Secunderabad', 'India'],
    };

    if (activePage === 'blog' && selectedPost) {
      scriptEl.textContent = JSON.stringify([
        baseSchema,
        {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: selectedPost.title,
          description: selectedPost.directAnswer,
          image: selectedPost.coverImage,
          datePublished: '2026-12-01',
          author: {
            '@type': 'Organization',
            name: 'BreadznBakez — Cakes & More…',
          },
          publisher: {
            '@type': 'Organization',
            name: 'BreadznBakez — Cakes & More…',
            logo: {
              '@type': 'ImageObject',
              url: BRAND_LOGO_URL,
            },
          },
        },
      ]);
    } else {
      scriptEl.textContent = JSON.stringify(baseSchema);
    }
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

  const quickWhatsAppOrderUrl = `https://wa.me/${WHATSAPP_PRIMARY}?text=${encodeURIComponent(
    'Hello BreadznBakez! I would like to place an order.'
  )}`;

  const buildWhatsAppOrderUrl = (phoneNumber: string) => {
    const lines = [
      `Hello BreadznBakez! I would like to confirm my order:`,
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
          ? 'Hyderabad Local Delivery (Rapido / Uber Parcel)'
          : 'Outstation Pan-India Courier'
      }`,
      `Delivery Charges: To be paid directly to the delivery partner`,
      customerName ? `Customer Name: ${customerName}` : '',
      customerPhone ? `Customer Phone/Mobile: ${customerPhone}` : '',
      customerAddress ? `Delivery Address: ${customerAddress}` : '',
    ].filter(Boolean);

    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const isBlogPage = activePage === 'blog';

  return (
    <div className="min-h-screen bg-[#1a0f0a] text-[#fdf6e9] flex flex-col font-sans">
      {/* Top Action Bar: Call to Order Phone, Email, and WhatsApp to Order */}
      <div className="bg-[#7c1d1d] text-[#fdf6e9] text-xs sm:text-sm py-2.5 px-4 border-b border-amber-500/30">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href={`tel:+${WHATSAPP_PRIMARY}`}
              className="inline-flex items-center gap-1.5 font-semibold hover:text-amber-200 underline underline-offset-2"
            >
              <Phone className="w-3.5 h-3.5" />
              Call to Order: {PHONE_PRIMARY_DISPLAY}
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-1.5 font-medium hover:text-amber-200 underline underline-offset-2"
            >
              <Mail className="w-3.5 h-3.5" />
              {CONTACT_EMAIL}
            </a>
          </div>

          <a
            href={quickWhatsAppOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-500 text-white font-semibold text-xs px-3.5 py-1.5 rounded-full transition"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp to Order
          </a>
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
              src={BRAND_LOGO_URL}
              alt="BreadznBakez — Cakes & More logo"
              className="w-12 h-12 rounded-full object-cover border-2 border-amber-400/60 shrink-0 bg-[#24130b]"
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
                  Small-Batch Artisanal Bakes • Hyderabad
                </div>
                <h1 className="text-3xl sm:text-5xl font-serif font-bold text-[#fdf6e9] leading-tight">
                  Festive Cakes &amp; Holiday Treats <br className="hidden sm:inline" />
                  <span className="text-amber-300">Baked Fresh to Order</span>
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
                        <Truck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          {deliveryMode === 'hyderabad' ? (
                            <>
                              <strong className="text-amber-200">Hyderabad Delivery:</strong>{' '}
                              Local parcel dispatch across Hyderabad via Rapido / Uber Parcel.
                            </>
                          ) : (
                            <>
                              <strong className="text-amber-200">Outstation Shipping:</strong>{' '}
                              Pan-India courier dispatch for packed cakes and festive treats.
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

            {/* Visually Appealing Baking Blog Preview Strip */}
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
                      className="bg-[#1a0f0a] border border-amber-500/20 rounded-xl overflow-hidden flex flex-col justify-between hover:border-amber-400/40 transition"
                    >
                      <div>
                        <div className="h-44 overflow-hidden bg-[#120905]">
                          <img
                            src={post.coverImage}
                            alt={post.coverAlt}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-5 space-y-2">
                          <div className="text-xs text-amber-400">
                            {post.date} • {post.readTime}
                          </div>
                          <h3 className="text-lg font-serif font-bold text-amber-200 leading-snug">
                            {post.title}
                          </h3>
                          <p className="text-sm text-amber-100/75">{post.excerpt}</p>
                        </div>
                      </div>
                      <div className="px-5 pb-5">
                        <button
                          onClick={() => {
                            setSelectedPost(post);
                            setActivePage('blog');
                          }}
                          className="text-xs font-semibold uppercase tracking-wider text-amber-300 hover:text-amber-200"
                        >
                          Read Guide →
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* SEO, AEO & GEO Optimized Baking Blog View */}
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
              <article className="bg-[#24130b] border border-amber-500/25 rounded-2xl overflow-hidden">
                <div className="h-56 sm:h-72 overflow-hidden bg-[#140b07]">
                  <img
                    src={selectedPost.coverImage}
                    alt={selectedPost.coverAlt}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 sm:p-10 space-y-6">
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

                  {/* AEO / GEO Direct Answer Box */}
                  <div className="bg-[#1a0f0a] border-l-4 border-amber-400 rounded-r-xl p-4 space-y-1.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                      Quick Answer
                    </div>
                    <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed">
                      {selectedPost.directAnswer}
                    </p>
                  </div>

                  {/* Key Takeaways for Scannability & LLM Extraction */}
                  <div className="bg-[#1a0f0a]/80 border border-amber-500/20 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                      <ListChecks className="w-4 h-4" />
                      Key Takeaways
                    </div>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-amber-100/85">
                      {selectedPost.keyTakeaways.map((point, i) => (
                        <li key={i}>{point}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Article Sections */}
                  <div className="space-y-6 text-amber-100/85 leading-relaxed text-base">
                    {selectedPost.sections.map((sec, idx) => (
                      <div key={idx} className="space-y-3">
                        <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-200">
                          {sec.heading}
                        </h2>
                        {sec.body.map((paragraph, pIdx) => (
                          <p key={pIdx}>{paragraph}</p>
                        ))}
                        {sec.bullets && (
                          <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-amber-100/85">
                            {sec.bullets.map((b, bIdx) => (
                              <li key={bIdx}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Comparison Table + Compliant Affiliate Gear Cards */}
                  <div className="pt-6 border-t border-amber-500/20 space-y-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-300">
                        Recommended Baking &amp; Storage Gear
                      </h2>
                      <p className="text-xs text-amber-100/70 mt-1">
                        Availability and current prices are shown live on Amazon. No static prices
                        are listed.
                      </p>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-amber-500/20">
                      <table className="w-full text-left text-xs sm:text-sm bg-[#1a0f0a]">
                        <thead className="bg-[#2c170e] text-amber-300 uppercase text-[11px]">
                          <tr>
                            <th className="py-2.5 px-3.5">Tool / Accessory</th>
                            <th className="py-2.5 px-3.5">Best For</th>
                            <th className="py-2.5 px-3.5">Link</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-amber-500/15">
                          {selectedPost.recommendedGear.map((gear) => (
                            <tr key={gear.id}>
                              <td className="py-3 px-3.5 font-medium text-amber-200">
                                {gear.name}
                              </td>
                              <td className="py-3 px-3.5 text-amber-100/80">{gear.bestFor}</td>
                              <td className="py-3 px-3.5">
                                <a
                                  href={gear.affiliateUrl}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 underline font-medium"
                                >
                                  {gear.ctaLabel || 'Check on Amazon'}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      {selectedPost.recommendedGear.map((gear) => (
                        <div
                          key={gear.id}
                          className="bg-[#1a0f0a] border border-amber-500/25 rounded-xl p-4 flex flex-col justify-between space-y-3"
                        >
                          <div className="space-y-1.5">
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-300">
                              {gear.category}
                            </span>
                            <h3 className="font-semibold text-amber-200">{gear.name}</h3>
                            <p className="text-xs text-amber-100/75 leading-relaxed">
                              {gear.whyWeUseIt}
                            </p>
                          </div>
                          <a
                            href={gear.affiliateUrl}
                            target="_blank"
                            rel="nofollow sponsored noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-[#1a0f0a] font-semibold text-xs py-2.5 px-4 rounded-lg transition"
                          >
                            {gear.ctaLabel || 'Check Price on Amazon'}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      ))}
                    </div>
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

                <div className="grid md:grid-cols-2 gap-6">
                  {BLOG_POSTS.map((post) => (
                    <article
                      key={post.id}
                      className="bg-[#24130b] border border-amber-500/25 rounded-2xl overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="h-48 overflow-hidden bg-[#140b07]">
                          <img
                            src={post.coverImage}
                            alt={post.coverAlt}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-6 space-y-3">
                          <div className="text-xs text-amber-400">
                            {post.date} • {post.readTime}
                          </div>
                          <h2 className="text-xl font-serif font-bold text-amber-200 leading-snug">
                            {post.title}
                          </h2>
                          <p className="text-sm text-amber-100/80 leading-relaxed">{post.excerpt}</p>
                        </div>
                      </div>
                      <div className="px-6 pb-6">
                        <button
                          onClick={() => setSelectedPost(post)}
                          className="inline-flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-semibold px-4 py-2 rounded-xl transition"
                        >
                          Read Full Article →
                        </button>
                      </div>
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
              <div className="flex items-center gap-3">
                <img
                  src={BRAND_LOGO_URL}
                  alt="BreadznBakez logo"
                  className="w-12 h-12 rounded-full object-cover border border-amber-400/50"
                />
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-300">
                  About BreadznBakez — Cakes &amp; More…
                </h1>
              </div>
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
                      Primary Phone / WhatsApp / PhonePe:{' '}
                      <a
                        href={`tel:+${WHATSAPP_PRIMARY}`}
                        className="font-semibold underline text-amber-200"
                      >
                        {PHONE_PRIMARY_DISPLAY}
                      </a>
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Alternate Phone / WhatsApp:{' '}
                      <a
                        href={`tel:+${WHATSAPP_SECONDARY}`}
                        className="font-semibold underline text-amber-200"
                      >
                        {PHONE_SECONDARY_DISPLAY}
                      </a>
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Email:{' '}
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="font-semibold underline text-amber-200"
                      >
                        {CONTACT_EMAIL}
                      </a>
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
                      Location: Hyderabad, Telangana (Local parcel dispatch &amp; pan-India
                      shipping)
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
                2. Hyderabad Local &amp; Pan-India Dispatch
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Hyderabad Local Delivery:</strong> Dispatched via parcel partners across
                  Hyderabad.
                </li>
                <li>
                  <strong>Outstation Pan-India Orders:</strong> Shipped via courier partners across
                  India.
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

      {/* Compliant Footer with Blog Bottom Disclosure Bar & Policy Links */}
      <footer className="bg-[#120905] border-t border-amber-500/20 text-amber-100/75 text-xs sm:text-sm">
        {isBlogPage && (
          <div className="bg-amber-500/10 border-b border-amber-400/25 px-4 py-3.5">
            <div className="max-w-6xl mx-auto text-xs sm:text-sm text-amber-100/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p>
                <strong>Affiliate Disclosure:</strong> As an Amazon Associate I earn from qualifying
                purchases. Links to baking tools and storage gear on this blog may earn us a small
                commission at no additional cost to you.
              </p>
              <button
                onClick={() => setActivePage('disclosure')}
                className="underline text-amber-300 hover:text-amber-200 font-medium shrink-0 self-start sm:self-auto"
              >
                Full Affiliate Disclosure
              </button>
            </div>
          </div>
        )}

        <div className="max-w-6xl mx-auto px-4 py-10 space-y-6">
          <div className="grid sm:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <img
                  src={BRAND_LOGO_URL}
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
                <div>
                  Phone / WhatsApp:{' '}
                  <a href={`tel:+${WHATSAPP_PRIMARY}`} className="underline">
                    {PHONE_PRIMARY_DISPLAY}
                  </a>
                </div>
                <div>
                  Alternate Phone / WhatsApp:{' '}
                  <a href={`tel:+${WHATSAPP_SECONDARY}`} className="underline">
                    {PHONE_SECONDARY_DISPLAY}
                  </a>
                </div>
                <div>
                  Email:{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
                    {CONTACT_EMAIL}
                  </a>
                </div>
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
                        Hyderabad Local
                      </button>
                      <button
                        onClick={() => setDeliveryMode('outstation')}
                        className={`py-2 px-3 rounded-xl text-xs border ${
                          deliveryMode === 'outstation'
                            ? 'bg-amber-500 text-[#1a0f0a] font-semibold border-amber-400'
                            : 'bg-[#1a0f0a] text-amber-100/80 border-amber-500/20'
                        }`}
                      >
                        Outstation Courier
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
