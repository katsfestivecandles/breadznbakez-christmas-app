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
  Banknote,
  AlertCircle,
} from 'lucide-react';

type PageView = 'store' | 'blog' | 'about' | 'disclosure' | 'privacy' | 'terms' | 'admin';
type DeliveryMode = 'hyderabad' | 'outstation';
type PaymentMethod = 'upi' | 'cod';
type OrderStatus =
  | 'Pending UPI'
  | 'COD Pending'
  | 'Paid & Confirmed'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered';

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
  paymentMethod: PaymentMethod;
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

const ADMIN_PASSCODE = '1987';
const DEFAULT_UPI_ID = '8309439159@ybl';
const DEFAULT_PAYEE_NAME = 'BreadznBakez';
const DEFAULT_FACEBOOK_REVIEW_URL = 'https://www.facebook.com/BreadznBakez';
const UPI_QR_IMAGE_URL =
  'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/QR%20code.jpeg?updatedAt=1796149160326';
const WHATSAPP_PRIMARY = '918309439159';
const WHATSAPP_SECONDARY = '917032898937';
const WHATSAPP_TERTIARY = '919949896890';
const PHONE_PRIMARY_DISPLAY = '+91 83094 39159';
const PHONE_SECONDARY_DISPLAY = '+91 70328 98937';
const PHONE_TERTIARY_DISPLAY = '+91 99498 96890';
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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customSpongeNote, setCustomSpongeNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [upiRefInput, setUpiRefInput] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState<string>(() => generateOrderId());
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [showQrBox, setShowQrBox] = useState(true);

  const [upiId, setUpiId] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_UPI_ID;
    return localStorage.getItem('bnb_upi_id') || DEFAULT_UPI_ID;
  });
  const [payeeName, setPayeeName] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_PAYEE_NAME;
    return localStorage.getItem('bnb_payee_name') || DEFAULT_PAYEE_NAME;
  });
  const [facebookReviewUrl, setFacebookReviewUrl] = useState<string>(() => {
    if (typeof window === 'undefined') return DEFAULT_FACEBOOK_REVIEW_URL;
    return localStorage.getItem('bnb_fb_review_url') || DEFAULT_FACEBOOK_REVIEW_URL;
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

  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');
  const [adminTab, setAdminTab] = useState<'orders' | 'blogs' | 'settings'>('orders');
  const [whatsappImportText, setWhatsappImportText] = useState('');

  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostAnswer, setNewPostAnswer] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [newGearName, setNewGearName] = useState('');
  const [newGearBestFor, setNewGearBestFor] = useState('');
  const [newGearUrl, setNewGearUrl] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('bnb_upi_id', upiId);
    } catch {}
  }, [upiId]);
  useEffect(() => {
    try {
      localStorage.setItem('bnb_payee_name', payeeName);
    } catch {}
  }, [payeeName]);
  useEffect(() => {
    try {
      localStorage.setItem('bnb_fb_review_url', facebookReviewUrl);
    } catch {}
  }, [facebookReviewUrl]);
  useEffect(() => {
    try {
      localStorage.setItem('bnb_orders', JSON.stringify(orders));
    } catch {}
  }, [orders]);
  useEffect(() => {
    try {
      localStorage.setItem('bnb_blog_posts', JSON.stringify(blogPosts));
    } catch {}
  }, [blogPosts]);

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
      telephone: [PHONE_PRIMARY_DISPLAY, PHONE_SECONDARY_DISPLAY, PHONE_TERTIARY_DISPLAY],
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
    const cleanNote = note || '';
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id && (item.customNote || '') === cleanNote
      );
      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1, customNote: cleanNote || undefined }];
    });
    setCheckoutError('');
    setIsCartOpen(true);
  };

  const updateQuantity = (index: number, delta: number) => {
    setCart((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((_, idx) => idx !== index);
      }
      return prev.map((item, idx) => (idx === index ? { ...item, quantity: nextQty } : item));
    });
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (item.product.price ? item.product.price * item.quantity : 0),
    0
  );
  const hasCustomItem = cart.some((item) => item.product.isCustom);

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleConfirmOrder = (phoneNumber: string) => {
    const trimmedName = customerName.trim();
    const cleanDigits = customerPhone.replace(/\D/g, '');
    const trimmedAddress = customerAddress.trim();

    if (!trimmedName) {
      setCheckoutError('Please enter your name so we can log and confirm your order.');
      return;
    }
    if (cleanDigits.length < 10) {
      setCheckoutError('Please enter a valid 10-digit mobile / WhatsApp number.');
      return;
    }
    if (!trimmedAddress) {
      setCheckoutError('Please enter your delivery address & pincode.');
      return;
    }

    setCheckoutError('');
    const formattedPhone =
      cleanDigits.length === 10 ? `+91 ${cleanDigits}` : customerPhone.trim();

    const itemsList = cart.map((item) => {
      const noteStr = item.customNote ? ` (${item.customNote})` : '';
      return `${item.product.name}${noteStr} x${item.quantity}`;
    });
    const initialStatus: OrderStatus =
      paymentMethod === 'cod'
        ? 'COD Pending'
        : upiRefInput.trim()
          ? 'Paid & Confirmed'
          : 'Pending UPI';

    const newOrder: CustomerOrder = {
      orderId: currentOrderId,
      createdAt: new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: trimmedName,
      customerPhone: formattedPhone,
      customerAddress: trimmedAddress,
      deliveryMode,
      paymentMethod,
      itemsSummary: itemsList.join(', '),
      subtotal,
      hasCustomQuote: hasCustomItem,
      upiRef: paymentMethod === 'upi' && upiRefInput.trim() ? upiRefInput.trim() : undefined,
      status: initialStatus,
    };
    setOrders((prev) => {
      const exists = prev.some((o) => o.orderId === currentOrderId);
      if (exists) return prev;
      return [newOrder, ...prev];
    });

    const paymentLine =
      paymentMethod === 'cod'
        ? `Payment Method: Cash on Delivery (COD)`
        : `Payment Method: Online UPI / PhonePe / GPay (${upiId})`;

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
      paymentLine,
      paymentMethod === 'upi'
        ? upiRefInput.trim()
          ? `UPI Transaction Ref / UTR: ${upiRefInput.trim()}`
          : `Payment Status: Paying via UPI / Screenshot attached`
        : `Payment Status: Cash on Delivery (COD)`,
      `Delivery Option: ${
        deliveryMode === 'hyderabad'
          ? 'Hyderabad Local Delivery (Rapido / Uber Parcel)'
          : 'Outstation Pan-India Courier'
      }`,
      `Delivery Charges: To be paid directly to the delivery partner`,
      `Customer Name: ${trimmedName}`,
      `Customer Mobile: ${formattedPhone}`,
      `Delivery Address: ${trimmedAddress}`,
    ];

    setCurrentOrderId(generateOrderId());
    setUpiRefInput('');
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const quickWhatsAppOrderUrl = `https://wa.me/${WHATSAPP_PRIMARY}?text=${encodeURIComponent(
    'Hello BreadznBakez! I would like to place an order.'
  )}`;

  const handleImportWhatsAppMessage = () => {
    if (!whatsappImportText.trim()) return;
    const idMatch = whatsappImportText.match(/BNB-\d{4}/);
    const amountMatch = whatsappImportText.match(/Items Subtotal:\s*₹(\d+)/);
    const nameMatch = whatsappImportText.match(/(?:Customer\s*)?Name:\s*(.+)/i);
    const phoneMatch = whatsappImportText.match(
      /(?:Customer\s*)?(?:Mobile|Phone|WhatsApp):\s*(\+?[\d\s-]{10,16})/i
    );
    const addressMatch = whatsappImportText.match(/(?:Delivery\s*)?Address:\s*(.+)/i);
    const utrMatch = whatsappImportText.match(/UTR:\s*(.+)/i);
    const isOutstation = /Outstation/i.test(whatsappImportText);
    const isCod = /Cash on Delivery|\bCOD\b/i.test(whatsappImportText);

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
      paymentMethod: isCod ? 'cod' : 'upi',
      itemsSummary: whatsappImportText.split('\n').slice(1, 5).join(' | '),
      subtotal: amountMatch ? Number(amountMatch[1]) : 0,
      hasCustomQuote: /Custom/i.test(whatsappImportText),
      upiRef: !isCod && utrMatch ? utrMatch[1].trim() : undefined,
      status: isCod ? 'COD Pending' : utrMatch ? 'Paid & Confirmed' : 'Pending UPI',
    };
    setOrders((prev) => [imported, ...prev]);
    setWhatsappImportText('');
  };

  const getCustomerWhatsAppPhone = (order: CustomerOrder) => {
    const cleanPhone = order.customerPhone.replace(/\D/g, '');
    return cleanPhone.length === 10
      ? `91${cleanPhone}`
      : cleanPhone.length >= 11
        ? cleanPhone
        : WHATSAPP_PRIMARY;
  };

  const openPackedWhatsApp = (order: CustomerOrder) => {
    const targetPhone = getCustomerWhatsAppPhone(order);
    const msg = [
      `Hello ${order.customerName}! Your BreadznBakez order *${order.orderId}* is now *Packed* and getting ready for dispatch.`,
      `Items: ${order.itemsSummary}`,
      `Delivery Mode: ${order.deliveryMode === 'hyderabad' ? 'Hyderabad Local' : 'Outstation Courier'}`,
      `Reminder: Delivery charges are payable directly to the delivery partner.`,
      `Thank you for ordering from BreadznBakez!`,
    ].join('\n');
    window.open(
      `https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const openDeliveredWhatsApp = (order: CustomerOrder) => {
    const targetPhone = getCustomerWhatsAppPhone(order);
    const reviewLink = facebookReviewUrl.trim() || DEFAULT_FACEBOOK_REVIEW_URL;
    const msg = [
      `Hello ${order.customerName}! Your BreadznBakez order *${order.orderId}* has been *Delivered*.`,
      `Items: ${order.itemsSummary}`,
      `We hope you enjoy your festive treats! If you loved them, please leave us a review on Facebook:`,
      reviewLink,
      `Thank you for ordering from BreadznBakez!`,
    ].join('\n');
    window.open(
      `https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const updateOrderStatus = (orderId: string, nextStatus: OrderStatus) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: nextStatus } : o))
    );
    if (targetOrder) {
      const updatedOrder: CustomerOrder = { ...targetOrder, status: nextStatus };
      if (nextStatus === 'Packed') {
        openPackedWhatsApp(updatedOrder);
      } else if (nextStatus === 'Delivered') {
        openDeliveredWhatsApp(updatedOrder);
      }
    }
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
  };

  const buildCustomerUpdateWhatsAppUrl = (order: CustomerOrder) => {
    const targetPhone = getCustomerWhatsAppPhone(order);
    const reviewLink = facebookReviewUrl.trim() || DEFAULT_FACEBOOK_REVIEW_URL;
    const lines = [
      `Hello ${order.customerName}! Update on your BreadznBakez order *${order.orderId}*:`,
      `Status: *${order.status}*`,
      `Payment: *${order.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Online UPI'}*`,
      `Items: ${order.itemsSummary}`,
      `Items Subtotal: ₹${order.subtotal}`,
      order.status === 'Delivered'
        ? `Your order is delivered! Please share your review on Facebook: ${reviewLink}`
        : `Reminder: Delivery charges are payable directly to the delivery partner upon dispatch/arrival.`,
      `Thank you for ordering from BreadznBakez!`,
    ];
    return `https://wa.me/${targetPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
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
      <div className="bg-[#7c1d1d] text-[#fdf6e9] text-xs sm:text-sm py-2.5 px-4 border-b border-amber-500/30">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <a
              href={`tel:+${WHATSAPP_PRIMARY}`}
              className="inline-flex items-center gap-1.5 font-semibold hover:text-amber-200 underline underline-offset-2"
            >
              <Phone className="w-3.5 h-3.5" />
              Call to Order: {PHONE_PRIMARY_DISPLAY}
            </a>
            <span className="text-amber-300/60">|</span>
            <a
              href={`tel:+${WHATSAPP_TERTIARY}`}
              className="inline-flex items-center gap-1.5 font-semibold hover:text-amber-200 underline underline-offset-2"
            >
              {PHONE_TERTIARY_DISPLAY}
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

      <header className="sticky top-0 z-40 bg-[#1a0f0a]/95 backdrop-blur-md border-b border-amber-500/20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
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

          <nav className="flex items-center gap-2 sm:gap-4 text-sm">
            <button
              type="button"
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
              type="button"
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
              type="button"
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
              type="button"
              onClick={() => navigateTo('admin')}
              className={`px-3 py-1.5 rounded-full transition flex items-center gap-1.5 ${
                activePage === 'admin'
                  ? 'bg-amber-500 text-[#1a0f0a] font-semibold'
                  : 'text-amber-100/80 hover:text-amber-300'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              Admin
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 px-3.5 py-2 rounded-full flex items-center gap-2 transition"
            >
              <ShoppingBag className="w-4 h-4 text-amber-300" />
              <span className="font-medium">Order ({totalItems})</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {activePage === 'store' && (
          <>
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
                  courier shipping. Pay online via UPI or choose Cash on Delivery (COD) and confirm
                  on WhatsApp.
                </p>

                <div className="max-w-3xl mx-auto pt-4">
                  <div className="bg-[#24130b] border border-amber-500/30 rounded-2xl p-4 sm:p-5 text-left space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-amber-300 uppercase tracking-wider">
                        1. Choose Your Delivery Option:
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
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
                          type="button"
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
                          directly to the delivery partner upon dispatch or arrival. Choose{' '}
                          <strong className="text-amber-200">Online UPI</strong> or{' '}
                          <strong className="text-amber-200">COD</strong> &amp; confirm on{' '}
                          <strong className="text-amber-200">WhatsApp</strong>.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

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
                  Menu prices exclude delivery charges (paid directly to delivery partner)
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
                            type="button"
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
                          type="button"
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
                    type="button"
                    onClick={() => navigateTo('blog')}
                    className="text-sm font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
                  >
                    Read All Articles →
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {blogPosts.map((post) => (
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
                          type="button"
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

        {activePage === 'admin' && (
          <section className="max-w-5xl mx-auto px-4 py-12 space-y-6">
            {!isAdminUnlocked ? (
              <div className="max-w-md mx-auto bg-[#24130b] border border-amber-500/30 rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h1 className="text-xl font-serif font-bold text-amber-300">
                      BreadznBakez Admin Panel
                    </h1>
                    <p className="text-xs text-amber-100/70">
                      Enter your bakery passcode to view &amp; manage orders
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (passcodeInput.trim() === ADMIN_PASSCODE) {
                      setIsAdminUnlocked(true);
                      setPasscodeError('');
                    } else {
                      setPasscodeError('Incorrect passcode.');
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="Enter Admin Passcode"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-sm text-amber-100 placeholder:text-amber-100/40"
                    />
                    {passcodeError && (
                      <p className="text-xs text-red-400 mt-1.5">{passcodeError}</p>
                    )}
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-400 text-[#1a0f0a] font-semibold py-2.5 px-4 rounded-xl text-sm transition"
                  >
                    Unlock Order Dashboard
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#24130b] border border-amber-500/25 rounded-2xl p-5">
                  <div>
                    <h1 className="text-2xl font-serif font-bold text-amber-300">
                      Bakery Admin &amp; Order Tracker
                    </h1>
                    <p className="text-xs text-amber-100/75 mt-0.5">
                      Track orders placed on this browser or import customer messages pasted from
                      WhatsApp.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setAdminTab('orders')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                        adminTab === 'orders'
                          ? 'bg-amber-500 text-[#1a0f0a]'
                          : 'bg-[#1a0f0a] text-amber-200 border border-amber-500/25'
                      }`}
                    >
                      <ClipboardList className="w-4 h-4" />
                      Orders ({orders.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('blogs')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                        adminTab === 'blogs'
                          ? 'bg-amber-500 text-[#1a0f0a]'
                          : 'bg-[#1a0f0a] text-amber-200 border border-amber-500/25'
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      Publish Guide
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('settings')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                        adminTab === 'settings'
                          ? 'bg-amber-500 text-[#1a0f0a]'
                          : 'bg-[#1a0f0a] text-amber-200 border border-amber-500/25'
                      }`}
                    >
                      <Settings className="w-4 h-4" />
                      UPI &amp; Review Settings
                    </button>
                  </div>
                </div>

                {adminTab === 'orders' && (
                  <div className="space-y-6">
                    <div className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-5 space-y-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-amber-200">
                        <Import className="w-4 h-4 text-amber-400" />
                        Import Order from WhatsApp Message
                      </div>
                      <p className="text-xs text-amber-100/70">
                        Paste any incoming WhatsApp order message here to log and track it on your
                        device.
                      </p>
                      <textarea
                        rows={3}
                        value={whatsappImportText}
                        onChange={(e) => setWhatsappImportText(e.target.value)}
                        placeholder="Paste customer WhatsApp order text here..."
                        className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl p-3 text-xs text-amber-100 placeholder:text-amber-100/40"
                      />
                      <button
                        type="button"
                        onClick={handleImportWhatsAppMessage}
                        className="bg-amber-500 hover:bg-amber-400 text-[#1a0f0a] font-semibold text-xs px-4 py-2 rounded-xl transition"
                      >
                        Add WhatsApp Order to Tracker
                      </button>
                    </div>

                    {orders.length === 0 ? (
                      <div className="bg-[#24130b] border border-amber-500/20 rounded-2xl p-10 text-center text-sm text-amber-100/70">
                        No orders logged in this browser yet. Confirm an order from the cart or
                        paste a WhatsApp order message above to track it here.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {orders.map((order) => (
                          <div
                            key={order.orderId}
                            className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-5 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/15 pb-3">
                              <div>
                                <span className="font-bold text-amber-300 mr-2">
                                  {order.orderId}
                                </span>
                                <span className="text-xs text-amber-100/60">{order.createdAt}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <select
                                  value={order.status}
                                  onChange={(e) =>
                                    updateOrderStatus(
                                      order.orderId,
                                      e.target.value as OrderStatus
                                    )
                                  }
                                  className="bg-[#1a0f0a] border border-amber-500/35 rounded-lg px-2.5 py-1 text-xs text-amber-200"
                                >
                                  <option value="Pending UPI">Pending UPI</option>
                                  <option value="COD Pending">COD Pending</option>
                                  <option value="Paid & Confirmed">Paid &amp; Confirmed</option>
                                  <option value="Packed">Packed</option>
                                  <option value="Dispatched">Dispatched</option>
                                  <option value="Delivered">Delivered</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => deleteOrder(order.orderId)}
                                  title="Delete order"
                                  className="p-1.5 rounded-lg text-red-300 hover:bg-red-500/20"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3 text-xs text-amber-100/85">
                              <div>
                                <div>
                                  <strong className="text-amber-200">Customer:</strong>{' '}
                                  {order.customerName} ({order.customerPhone})
                                </div>
                                <div>
                                  <strong className="text-amber-200">Payment:</strong>{' '}
                                  {order.paymentMethod === 'cod'
                                    ? 'Cash on Delivery (COD)'
                                    : 'Online UPI'}
                                  {order.upiRef ? ` (UTR: ${order.upiRef})` : ''}
                                </div>
                                <div>
                                  <strong className="text-amber-200">Delivery:</strong>{' '}
                                  {order.deliveryMode === 'hyderabad'
                                    ? 'Hyderabad Local'
                                    : 'Outstation Courier'}{' '}
                                  — {order.customerAddress}
                                </div>
                              </div>
                              <div>
                                <div>
                                  <strong className="text-amber-200">Items:</strong>{' '}
                                  {order.itemsSummary}
                                </div>
                                <div>
                                  <strong className="text-amber-200">Subtotal:</strong> ₹
                                  {order.subtotal}
                                </div>
                              </div>
                            </div>

                            <div className="pt-1 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  const packedOrder: CustomerOrder = { ...order, status: 'Packed' };
                                  setOrders((prev) =>
                                    prev.map((o) =>
                                      o.orderId === order.orderId ? packedOrder : o
                                    )
                                  );
                                  openPackedWhatsApp(packedOrder);
                                }}
                                className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-[#1a0f0a] text-xs font-semibold px-3.5 py-2 rounded-xl transition"
                              >
                                <Package className="w-3.5 h-3.5" />
                                Mark Packed &amp; Notify Client
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const deliveredOrder: CustomerOrder = {
                                    ...order,
                                    status: 'Delivered',
                                  };
                                  setOrders((prev) =>
                                    prev.map((o) =>
                                      o.orderId === order.orderId ? deliveredOrder : o
                                    )
                                  );
                                  openDeliveredWhatsApp(deliveredOrder);
                                }}
                                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Mark Delivered + FB Review Link
                              </button>

                              <a
                                href={buildCustomerUpdateWhatsAppUrl(order)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Send Status Update on WhatsApp
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {adminTab === 'blogs' && (
                  <form
                    onSubmit={handlePublishNewBlog}
                    className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 space-y-4"
                  >
                    <h2 className="text-lg font-serif font-bold text-amber-200">
                      Publish New Baking Guide
                    </h2>
                    <input
                      type="text"
                      required
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                      placeholder="Article Title"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-sm text-amber-100"
                    />
                    <textarea
                      rows={2}
                      required
                      value={newPostAnswer}
                      onChange={(e) => setNewPostAnswer(e.target.value)}
                      placeholder="Quick Direct Answer (for AEO / featured snippets)"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl p-3 text-sm text-amber-100"
                    />
                    <textarea
                      rows={4}
                      value={newPostBody}
                      onChange={(e) => setNewPostBody(e.target.value)}
                      placeholder="Full Guide Paragraphs (one paragraph per line)"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl p-3 text-sm text-amber-100"
                    />
                    <div className="grid sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={newGearName}
                        onChange={(e) => setNewGearName(e.target.value)}
                        placeholder="Optional Amazon Tool Name"
                        className="bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-amber-100"
                      />
                      <input
                        type="text"
                        value={newGearBestFor}
                        onChange={(e) => setNewGearBestFor(e.target.value)}
                        placeholder="Best For (e.g. Cake storage)"
                        className="bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-amber-100"
                      />
                      <input
                        type="url"
                        value={newGearUrl}
                        onChange={(e) => setNewGearUrl(e.target.value)}
                        placeholder="Amazon Affiliate URL"
                        className="bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3 py-2 text-xs text-amber-100"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-amber-500 hover:bg-amber-400 text-[#1a0f0a] font-semibold text-sm px-5 py-2.5 rounded-xl transition"
                    >
                      Publish to Baking Blog
                    </button>
                  </form>
                )}

                {adminTab === 'settings' && (
                  <div className="bg-[#24130b] border border-amber-500/25 rounded-2xl p-6 space-y-4 max-w-lg">
                    <h2 className="text-lg font-serif font-bold text-amber-200">
                      PhonePe / UPI &amp; Facebook Review Configuration
                    </h2>
                    <div className="space-y-1.5">
                      <label className="text-xs text-amber-300">UPI ID (VPA)</label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2 text-sm text-amber-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-amber-300">Payee Display Name</label>
                      <input
                        type="text"
                        value={payeeName}
                        onChange={(e) => setPayeeName(e.target.value)}
                        className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2 text-sm text-amber-100"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-amber-300">
                        Facebook Review Link (Sent on Delivery)
                      </label>
                      <input
                        type="url"
                        value={facebookReviewUrl}
                        onChange={(e) => setFacebookReviewUrl(e.target.value)}
                        placeholder="https://www.facebook.com/BreadznBakez"
                        className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2 text-sm text-amber-100"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {activePage === 'blog' && (
          <section className="max-w-4xl mx-auto px-4 py-12 space-y-8">
            <div className="bg-amber-500/10 border border-amber-400/30 rounded-xl p-4 text-xs sm:text-sm text-amber-100/90">
              <strong>Affiliate Disclosure:</strong> As an Amazon Associate I earn from qualifying
              purchases. Some articles below include links to baking tools and storage containers
              we recommend; if you purchase through these links, we may earn a small commission at
              no extra cost to you.{' '}
              <button
                type="button"
                onClick={() => navigateTo('disclosure')}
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
                    type="button"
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

                  <div className="bg-[#1a0f0a] border-l-4 border-amber-400 rounded-r-xl p-4 space-y-1.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                      Quick Answer
                    </div>
                    <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed">
                      {selectedPost.directAnswer}
                    </p>
                  </div>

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

                  {selectedPost.recommendedGear.length > 0 && (
                    <div className="pt-6 border-t border-amber-500/20 space-y-5">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-serif font-bold text-amber-300">
                          Recommended Baking &amp; Storage Gear
                        </h2>
                        <p className="text-xs text-amber-100/70 mt-1">
                          Availability and current prices are shown live on Amazon. No static
                          prices are listed.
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
                  )}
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
                  {blogPosts.map((post) => (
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
                          type="button"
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
                  Direct Contact, UPI / COD &amp; WhatsApp Ordering
                </h2>
                <ul className="space-y-2.5 text-sm text-amber-100/85">
                  <li className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Primary Phone / WhatsApp / UPI:{' '}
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
                      Alternate Phone / WhatsApp 2:{' '}
                      <a
                        href={`tel:+${WHATSAPP_SECONDARY}`}
                        className="font-semibold underline text-amber-200"
                      >
                        {PHONE_SECONDARY_DISPLAY}
                      </a>
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      Alternate Phone / WhatsApp 3:{' '}
                      <a
                        href={`tel:+${WHATSAPP_TERTIARY}`}
                        className="font-semibold underline text-amber-200"
                      >
                        {PHONE_TERTIARY_DISPLAY}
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
                      Payment &amp; Order Confirmation: Choose <strong>Pay Online via UPI</strong>{' '}
                      or <strong>Cash on Delivery (COD)</strong> and confirm on{' '}
                      <strong>WhatsApp</strong>. Delivery charges are paid directly to the delivery
                      partner.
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
                Orders can be paid via <strong>Online UPI</strong> or{' '}
                <strong>Cash on Delivery (COD)</strong> and confirmed on <strong>WhatsApp</strong> (
                {PHONE_PRIMARY_DISPLAY} / {PHONE_SECONDARY_DISPLAY} / {PHONE_TERTIARY_DISPLAY}).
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
                type="button"
                onClick={() => navigateTo('disclosure')}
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
                Pay online via UPI or COD, confirm on WhatsApp, and pay delivery charges directly to
                the delivery partner.
              </p>
              <div className="text-xs space-y-1 text-amber-200/90 pt-1">
                <div>
                  Phone / WhatsApp:{' '}
                  <a href={`tel:+${WHATSAPP_PRIMARY}`} className="underline">
                    {PHONE_PRIMARY_DISPLAY}
                  </a>
                </div>
                <div>
                  Alternate Phone / WhatsApp 2:{' '}
                  <a href={`tel:+${WHATSAPP_SECONDARY}`} className="underline">
                    {PHONE_SECONDARY_DISPLAY}
                  </a>
                </div>
                <div>
                  Alternate Phone / WhatsApp 3:{' '}
                  <a href={`tel:+${WHATSAPP_TERTIARY}`} className="underline">
                    {PHONE_TERTIARY_DISPLAY}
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
                  type="button"
                  onClick={() => navigateTo('store')}
                  className="text-left hover:text-amber-300"
                >
                  Christmas 2026 Menu
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('blog')}
                  className="text-left hover:text-amber-300"
                >
                  Baking Blog &amp; Guides
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('about')}
                  className="text-left hover:text-amber-300"
                >
                  About Us &amp; Contact
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('admin')}
                  className="text-left hover:text-amber-300"
                >
                  Admin Order Tracker
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-semibold text-amber-200 uppercase tracking-wider text-xs">
                Policies &amp; Disclosures
              </div>
              <div className="flex flex-col space-y-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => navigateTo('disclosure')}
                  className="text-left hover:text-amber-300 flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  Affiliate Disclosure
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('privacy')}
                  className="text-left hover:text-amber-300"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('terms')}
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

      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-[#1f110a] border-l border-amber-500/30 h-full flex flex-col justify-between p-6 overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
                <div>
                  <h2 className="text-xl font-serif font-bold text-amber-300">Your Festive Order</h2>
                  <p className="text-[11px] text-amber-100/60">Ref: {currentOrderId}</p>
                </div>
                <button
                  type="button"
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
                    type="button"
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
                            type="button"
                            onClick={() => updateQuantity(idx, -1)}
                            className="p-1 rounded-lg bg-[#1a0f0a] border border-amber-500/30 text-amber-200"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-sm font-semibold w-5 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(idx, 1)}
                            className="p-1 rounded-lg bg-[#1a0f0a] border border-amber-500/30 text-amber-200"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 pt-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300">
                      Delivery Method
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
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
                        type="button"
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
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (checkoutError) setCheckoutError('');
                      }}
                      placeholder="Your Name *"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-sm text-amber-100 placeholder:text-amber-100/40"
                    />
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (checkoutError) setCheckoutError('');
                      }}
                      placeholder="Your Mobile / WhatsApp Number *"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-sm text-amber-100 placeholder:text-amber-100/40"
                    />
                    <textarea
                      rows={2}
                      required
                      value={customerAddress}
                      onChange={(e) => {
                        setCustomerAddress(e.target.value);
                        if (checkoutError) setCheckoutError('');
                      }}
                      placeholder="Delivery Address & Pincode *"
                      className="w-full bg-[#1a0f0a] border border-amber-500/30 rounded-xl px-3.5 py-2.5 text-sm text-amber-100 placeholder:text-amber-100/40"
                    />

                    {checkoutError && (
                      <div className="p-2.5 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
                        <span>{checkoutError}</span>
                      </div>
                    )}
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

                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Payment Option
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('upi')}
                      className={`py-2 px-3 rounded-xl text-xs border flex items-center justify-center gap-1.5 ${
                        paymentMethod === 'upi'
                          ? 'bg-purple-600 text-white font-semibold border-purple-400'
                          : 'bg-[#1a0f0a] text-amber-100/80 border-amber-500/20'
                      }`}
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      Pay Online via UPI
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`py-2 px-3 rounded-xl text-xs border flex items-center justify-center gap-1.5 ${
                        paymentMethod === 'cod'
                          ? 'bg-amber-500 text-[#1a0f0a] font-semibold border-amber-400'
                          : 'bg-[#1a0f0a] text-amber-100/80 border-amber-500/20'
                      }`}
                    >
                      <Banknote className="w-3.5 h-3.5" />
                      Cash on Delivery (COD)
                    </button>
                  </div>
                </div>

                {paymentMethod === 'upi' ? (
                  <div className="p-3.5 rounded-xl bg-purple-950/50 border border-purple-400/30 text-xs text-amber-100/95 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-purple-200 flex items-center gap-1.5">
                        <QrCode className="w-4 h-4 text-purple-300 shrink-0" />
                        Pay via PhonePe / GPay / UPI
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowQrBox((v) => !v)}
                        className="text-[11px] underline text-purple-200"
                      >
                        {showQrBox ? 'Hide QR' : 'Show QR'}
                      </button>
                    </div>

                    {showQrBox && (
                      <div className="flex flex-col items-center bg-white p-2.5 rounded-xl">
                        <img
                          src={UPI_QR_IMAGE_URL}
                          alt="BreadznBakez UPI QR Code"
                          className="w-40 h-40 object-contain"
                        />
                      </div>
                    )}

                    <div className="flex items-center justify-between bg-[#1a0f0a] px-3 py-2 rounded-lg border border-purple-400/25">
                      <span className="font-mono text-xs text-amber-200">{upiId}</span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="inline-flex items-center gap-1 text-[11px] text-purple-200 hover:text-white"
                      >
                        {copiedUpi ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-400" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy UPI
                          </>
                        )}
                      </button>
                    </div>

                    <input
                      type="text"
                      value={upiRefInput}
                      onChange={(e) => setUpiRefInput(e.target.value)}
                      placeholder="Optional: 12-digit UPI UTR / Ref No."
                      className="w-full bg-[#1a0f0a] border border-purple-400/30 rounded-lg px-3 py-2 text-xs text-amber-100 placeholder:text-amber-100/40"
                    />
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-[#2a170e] border border-amber-400/30 text-xs text-amber-100/90 space-y-1">
                    <div className="font-semibold text-amber-200 flex items-center gap-1.5">
                      <Banknote className="w-4 h-4 text-amber-300 shrink-0" />
                      Cash on Delivery (COD) Selected
                    </div>
                    <p className="text-amber-100/75">
                      Confirm your order on WhatsApp below. Item payment and delivery charges are
                      settled at delivery/dispatch as coordinated on WhatsApp.
                    </p>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-100/90 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Delivery Charges:</strong> Paid directly to the delivery partner upon
                    dispatch/delivery.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleConfirmOrder(WHATSAPP_PRIMARY)}
                  className="w-full bg-green-600 hover:bg-green-500 text-white font-semibold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  Confirm Order on WhatsApp ({PHONE_PRIMARY_DISPLAY})
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmOrder(WHATSAPP_SECONDARY)}
                    className="w-full bg-[#2a170e] hover:bg-[#361e12] border border-amber-500/30 text-amber-200 font-medium py-2.5 px-3 rounded-xl text-[11px] flex items-center justify-center gap-1.5 transition"
                  >
                    WhatsApp 2 ({PHONE_SECONDARY_DISPLAY})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleConfirmOrder(WHATSAPP_TERTIARY)}
                    className="w-full bg-[#2a170e] hover:bg-[#361e12] border border-amber-500/30 text-amber-200 font-medium py-2.5 px-3 rounded-xl text-[11px] flex items-center justify-center gap-1.5 transition"
                  >
                    WhatsApp 3 ({PHONE_TERTIARY_DISPLAY})
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
