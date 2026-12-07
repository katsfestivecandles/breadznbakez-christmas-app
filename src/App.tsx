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
  QrCode,
  Copy,
  Check,
  Lock,
  ClipboardList,
  Settings,
  Trash2,
  Import,
} from 'lucide-react';

type PageView = 'store' | 'blog' | 'about' | 'disclosure' | 'privacy' | 'terms' | 'admin';
type DeliveryMode = 'hyderabad' | 'outstation';
type OrderStatus = 'Pending UPI' | 'Paid & Confirmed' | 'Dispatched' | 'Delivered';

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

interface CustomerOrder {
  orderId: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  deliveryMode: DeliveryMode;
  itemsSummary: string;
  subtotal: number;
  hasCustomQuote: boolean;
  upiRef?: string;
  status: OrderStatus;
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

// === STORE & PAYMENT CONFIGURATION ===
const ADMIN_PASSCODE = 'breadz2026';
const DEFAULT_UPI_ID = '8309439159@ybl'; // Replace with your exact PhonePe / GPay UPI ID
const DEFAULT_PAYEE_NAME = 'BreadznBakez';
const WHATSAPP_PRIMARY = '918309439159';
const WHATSAPP_SECONDARY = '917032898937';
const PHONE_PRIMARY_DISPLAY = '+91 83094 39159';
const PHONE_SECONDARY_DISPLAY = '+91 70328 98937';
const CONTACT_EMAIL = 'katsfestivecandles@gmail.com';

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

const INITIAL_BLOG_POSTS: BlogPost[] = [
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

function generateOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BNB-${num}`;
}

export function App() {
  const [activePage, setActivePage] = useState<PageView>(() =>
    typeof window !== 'undefined' && window.location.pathname === '/admin' ? 'admin' : 'store'
  );
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('hyderabad');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customSpongeNote, setCustomSpongeNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [upiRefInput, setUpiRefInput] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState<string>(() => generateOrderId());
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [showQrBox, setShowQrBox] = useState(true);

  // Persistent Store Config & Orders
  const [upiId, setUpiId] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_UPI_ID;
    return localStorage.getItem('bnb_upi_id') || DEFAULT_UPI_ID;
  });
  const [payeeName, setPayeeName] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_PAYEE_NAME;
    return localStorage.getItem('bnb_payee_name') || DEFAULT_PAYEE_NAME;
  });
  const [orders, setOrders] = useState<CustomerOrder[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('bnb_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(() => {
    if (typeof window === 'undefined') return INITIAL_BLOG_POSTS;
    try {
      const saved = localStorage.getItem('bnb_blog_posts');
      return saved ? JSON.parse(saved) : INITIAL_BLOG_POSTS;
    } catch {
      return INITIAL_BLOG_POSTS;
    }
  });

  // Admin Auth & UI State
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [adminTab, setAdminTab] = useState<'orders' | 'blogs' | 'settings'>('orders');
  const [whatsappImportText, setWhatsappImportText] = useState('');

  // Admin New Blog Post State
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostAnswer, setNewPostAnswer] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [newGearName, setNewGearName] = useState('');
  const [newGearBestFor, setNewGearBestFor] = useState('');
  const [newGearUrl, setNewGearUrl] = useState('');

  useEffect(() => {
    localStorage.setItem('bnb_upi_id', upiId);
  }, [upiId]);

  useEffect(() => {
    localStorage.setItem('bnb_payee_name', payeeName);
  }, [payeeName]);

  useEffect(() => {
    localStorage.setItem('bnb_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('bnb_blog_posts', JSON.stringify(blogPosts));
  }, [blogPosts]);

  // Sync browser URL when switching to/from /admin
  const navigateTo = (page: PageView) => {
    setActivePage(page);
    setSelectedPost(null);
    if (typeof window !== 'undefined') {
      const targetPath = page === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
  };

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname === '/admin') {
        setActivePage('admin');
      } else {
        setActivePage('store');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activePage, selectedPost]);

  // Inject SEO / GEO JSON-LD Structured Data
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

  // Build NPCI Standard UPI URI & QR Code URL (supports PhonePe, GPay, Paytm, BHIM)
  const buildUpiUri = () => {
    const params = new URLSearchParams({
      pa: upiId.trim(),
      pn: payeeName.trim() || 'BreadznBakez',
      cu: 'INR',
      tn: `Order ${currentOrderId}`,
    });
    if (subtotal > 0) {
      params.set('am', subtotal.toFixed(2));
    }
    return `upi://pay?${params.toString()}`;
  };

  const upiUri = buildUpiUri();
  const upiQrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(
    upiUri
  )}`;

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const recordOrderAndGetWhatsAppUrl = (phoneNumber: string) => {
    const itemsList = cart.map((item) => {
      const noteStr = item.customNote ? ` (${item.customNote})` : '';
      return `${item.product.name}${noteStr} x${item.quantity}`;
    });

    const newOrder: CustomerOrder = {
      orderId: currentOrderId,
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: customerName || 'Customer',
      customerPhone: customerPhone || 'Not provided',
      customerAddress: customerAddress || 'Not provided',
      deliveryMode,
      itemsSummary: itemsList.join(', '),
      subtotal,
      hasCustomQuote: hasCustomItem,
      upiRef: upiRefInput.trim() || undefined,
      status: upiRefInput.trim() ? 'Paid & Confirmed' : 'Pending UPI',
    };

    setOrders((prev) => {
      const exists = prev.some((o) => o.orderId === currentOrderId);
      if (exists) return prev;
      return [newOrder, ...prev];
    });

    const lines = [
      `Hello BreadznBakez! Please confirm my order (${currentOrderId}):`,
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
      `Payment Method: PhonePe / GPay / UPI (${upiId})`,
      upiRefInput.trim()
        ? `UPI Transaction Ref / UTR: ${upiRefInput.trim()}`
        : `Payment Status: Paying via UPI / Screenshot attached`,
      `Delivery Option: ${
        deliveryMode === 'hyderabad'
          ? 'Hyderabad Local Delivery (Rapido / Uber Parcel)'
          : 'Outstation Pan-India Courier'
      }`,
      `Delivery Charges: To be paid directly to the delivery partner`,
      customerName ? `Customer Name: ${customerName}` : '',
      customerPhone ? `Customer Mobile: ${customerPhone}` : '',
      customerAddress ? `Delivery Address: ${customerAddress}` : '',
    ].filter(Boolean);

    // Prepare fresh ID for next order
    setCurrentOrderId(generateOrderId());

    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const quickWhatsAppOrderUrl = `https://wa.me/${WHATSAPP_PRIMARY}?text=${encodeURIComponent(
    'Hello BreadznBakez! I would like to place an order.'
  )}`;

  const handleImportWhatsAppMessage = () => {
    if (!whatsappImportText.trim()) return;
    const idMatch = whatsappImportText.match(/BNB-\d{4}/);
    const amountMatch = whatsappImportText.match(/Items Subtotal:\s*₹(\d+)/);
    const nameMatch = whatsappImportText.match(/Customer Name:\s*(.+)/);
    const phoneMatch = whatsappImportText.match(/Customer Mobile:\s*(.+)/);
    const addressMatch = whatsappImportText.match(/Delivery Address:\s*(.+)/);
    const utrMatch = whatsappImportText.match(/UTR:\s*(.+)/);
    const isOutstation = /Outstation/i.test(whatsappImportText);

    const imported: CustomerOrder = {
      orderId: idMatch ? idMatch[0] : generateOrderId(),
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: nameMatch ? nameMatch[1].trim() : 'WhatsApp Customer',
      customerPhone: phoneMatch ? phoneMatch[1].trim() : 'Via WhatsApp',
      customerAddress: addressMatch ? addressMatch[1].trim() : 'Shared in WhatsApp',
      deliveryMode: isOutstation ? 'outstation' : 'hyderabad',
      itemsSummary: whatsappImportText.split('\n').slice(1, 5).join(' | '),
      subtotal: amountMatch ? Number(amountMatch[1]) : 0,
      hasCustomQuote: /Custom/i.test(whatsappImportText),
      upiRef: utrMatch ? utrMatch[1].trim() : undefined,
      status: utrMatch ? 'Paid & Confirmed' : 'Pending UPI',
    };

    setOrders((prev) => [imported, ...prev]);
    setWhatsappImportText('');
  };

  const updateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: nextStatus } : o))
    );
  };

  const buildCustomerUpdateWhatsAppUrl = (order: CustomerOrder) => {
    const cleanPhone = order.customerPhone.replace(/\D/g, '');
    const targetPhone =
      cleanPhone.length === 10
        ? `91${cleanPhone}`
        : cleanPhone.length >= 11
          ? cleanPhone
          : WHATSAPP_PRIMARY;

    const msg = [
      `Hello ${order.customerName}! Update on your BreadznBakez order *${order.orderId}*:`,
      `Status: *${order.status}*`,
      `Items: ${order.itemsSummary}`,
      `Items Subtotal: ₹${order.subtotal}`,
      `Reminder: Delivery charges are payable directly to the delivery partner upon dispatch/arrival.`,
      `Thank you for ordering from BreadznBakez!`,
    ].join('\n');

    return `https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`;
  };

  const handlePublishNewBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostAnswer.trim()) return;

    const newPost: BlogPost = {
      id: `post-${Date.now()}`,
      title: newPostTitle.trim(),
      slug: newPostTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      date: 'December 2026',
      readTime: '4 min read',
      coverImage: BRAND_LOGO_URL,
      coverAlt: newPostTitle.trim(),
      directAnswer: newPostAnswer.trim(),
      keyTakeaways: [newPostAnswer.trim()],
      excerpt: newPostAnswer.trim(),
      sections: [
        {
          heading: 'Bakery Guide & Tips',
          body: newPostBody
            .split('\n')
            .map((p) => p.trim())
            .filter(Boolean),
        },
      ],
      recommendedGear: newGearUrl.trim()
        ? [
            {
              id: `gear-${Date.now()}`,
              name: newGearName.trim() || 'Recommended Baking Essential',
              category: 'Bakery Pick',
              bestFor: newGearBestFor.trim() || 'Home baking & cake prep',
              whyWeUseIt: 'Selected by our Hyderabad kitchen team.',
              affiliateUrl: newGearUrl.trim(),
              ctaLabel: 'Check Price on Amazon',
            },
          ]
        : [],
    };

    setBlogPosts((prev) => [newPost, ...prev]);
    setNewPostTitle('');
    setNewPostAnswer('');
    setNewPostBody('');
    setNewGearName('');
    setNewGearBestFor('');
    setNewGearUrl('');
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
            onClick={() => navigateTo('store')}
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
              onClick={() => navigateTo('store')}
              className={`px-3 py-1.5 rounded-full transition ${
                activePage === 'store'
                  ? 'bg-amber-500 text-[#1a0f0a] font-semibold'
                  : 'text-amber-100/80 hover:text-amber-300'
              }`}
            >
              Christmas Menu
            </button>
            <button
              onClick={() => navigateTo('blog')}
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
              onClick={() => navigateTo('about')}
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
                  courier shipping. Pay via PhonePe, GPay, or Scan UPI and confirm on WhatsApp.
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
                        <Info className="w-4 h-4 text-amber-400
