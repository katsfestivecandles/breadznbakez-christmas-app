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
  PackageCheck,
  Truck,
  ArrowLeft,
  ArrowRight,
  Tag,
  HelpCircle
} from 'lucide-react';

const SUPABASE_URL = 'https://gpbvmqubhwmpcvvjccti.supabase.co';
const SUPABASE_KEY = 'sb_publishable_uzWkgKzcPFI3rOdkZHmANQ_jQCym1r0';

const WHATSAPP_PRIMARY = '918309439159';
const ADMIN_PIN = '1987';
const AUTO_REFRESH_MS = 3 * 60 * 1000; // Every 3 minutes
const AMAZON_TAG = 'breadznbakez-21';

function toSeoSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function amazonAffiliateUrl(keywords: string) {
  return `https://www.amazon.in/s?k=${encodeURIComponent(keywords)}&tag=${encodeURIComponent(AMAZON_TAG)}`;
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

type OrderStatus = 'Received' | 'Confirmed' | 'Baking' | 'Packed' | 'Dispatched' | 'Delivered';

const ORDER_STATUSES: OrderStatus[] = [
  'Received',
  'Confirmed',
  'Baking',
  'Packed',
  'Dispatched',
  'Delivered'
];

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
  dispatch_notes?: string;
  raw_whatsapp_text?: string;
  created_at?: string;
}

interface AffiliateProduct {
  name: string;
  useCase: string;
  amazonQuery: string;
}

interface BlogPost {
  slug: string;
  cluster: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  title: string;
  metaDescription: string;
  readTime: string;
  publishedDate: string;
  heroImage: string;
  directAnswer: string;
  sections: {
    heading: string;
    paragraphs: string[];
    inlineAffiliate?: { anchorText: string; query: string };
  }[];
  faqs: { question: string; answer: string }[];
  kitchenProducts: AffiliateProduct[];
  relatedSlugs: string[];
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

const SEED_BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-mature-and-store-christmas-rum-cake-hyderabad',
    cluster: 'Christmas Rum Cake',
    primaryKeyword: 'Christmas rum cake Hyderabad',
    secondaryKeywords: [
      'how to mature rum cake',
      'rich plum rum cake storage',
      'homemade Christmas rum cake recipe tips'
    ],
    title: 'How to Mature & Store a Christmas Rich Rum Cake for Deep Holiday Flavour',
    metaDescription:
      'Learn how small-batch Christmas rich rum cakes are matured with rum-soaked cherries and walnuts, plus the best airtight storage method in Hyderabad.',
    readTime: '4 min read',
    publishedDate: 'December 2026',
    heroImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rich%20Rum%20Cake%20with%20Cherries%20and%20Walnuts.png?updatedAt=1796466509714',
    directAnswer:
      'To mature a Christmas Rich Rum Cake properly, cool it completely on a wire rack after baking, wrap it tightly in parchment paper and foil, and store it in an airtight container at cool room temperature (or refrigerated in warm Indian weather) for 1 to 3 weeks so the rum, spices, and dried fruits meld into a moist, rich crumb.',
    sections: [
      {
        heading: '1. Pre-Soaking Dried Cherries, Raisins & Walnuts',
        paragraphs: [
          'The secret behind an authentic Christmas rum cake starts long before the oven is preheated. Plumping dark raisins, glazed cherries, candied orange peel, and chopped walnuts in aged rum keeps the fruit juicy during slow baking rather than drawing moisture out of the cake batter.',
          'When preparing small batches in our Hyderabad kitchen, we weigh every fruit, spice, and flour batch to the exact gram so every 500g loaf bakes evenly without sinking fruit.'
        ],
        inlineAffiliate: {
          anchorText: 'digital kitchen weighing scale in grams',
          query: 'digital kitchen weighing scale grams baking'
        }
      },
      {
        heading: '2. Slow Baking in Heavy-Gauge Cake Tins',
        paragraphs: [
          'Dense fruit and rum batters need gentle, steady heat so the exterior caramelizes to a deep mahogany brown without drying the center. Lining the pan with unbleached parchment paper prevents edge scorching and lets the cake release cleanly.'
        ],
        inlineAffiliate: {
          anchorText: 'heavy-duty non-stick round cake tin',
          query: 'heavy duty non stick round cake tin 7 inch'
        }
      },
      {
        heading: '3. How to Store Your Rum Cake in Hyderabad & Across India',
        paragraphs: [
          'Once baked and cooled on a stainless steel wire rack, wrap your cake snugly in baking parchment and seal it inside an airtight food-grade container. Keep it away from direct afternoon sunlight; if room temperatures rise above 28°C, store the sealed box in the fridge and bring slices to room temperature 20 minutes before serving.'
        ],
        inlineAffiliate: {
          anchorText: 'airtight food-grade cake storage container',
          query: 'airtight cake storage container box'
        }
      }
    ],
    faqs: [
      {
        question: 'How long does a Christmas Rich Rum Cake stay fresh?',
        answer:
          'When kept wrapped in an airtight container in a cool spot or refrigerator, a traditional rum cake stays moist and flavourful for 3 to 4 weeks.'
      },
      {
        question: 'Can BreadznBakez ship Christmas Rum Cake outside Hyderabad?',
        answer:
          'Yes. Our 500g Rich Rum Cakes are sealed in food-grade packaging for pan-India courier delivery as well as same-day or scheduled delivery across Hyderabad.'
      }
    ],
    kitchenProducts: [
      {
        name: 'Digital Kitchen Weighing Scale (1g Precision)',
        useCase: 'Essential for balancing fruit-to-batter ratios in rum cakes',
        amazonQuery: 'digital kitchen weighing scale 1g'
      },
      {
        name: 'Heavy-Duty Round Baking Tin (7-inch)',
        useCase: 'Distributes oven heat evenly for 500g Christmas cakes',
        amazonQuery: '7 inch round cake tin baking'
      },
      {
        name: 'Unbleached Baking Parchment Paper Roll',
        useCase: 'Prevents sticking and protects caramelized fruit edges',
        amazonQuery: 'unbleached baking parchment paper roll'
      }
    ],
    relatedSlugs: [
      'christmas-fruit-cake-gifting-and-courier-packing-india',
      'chocolate-rum-balls-no-bake-festive-truffle-guide'
    ]
  },
  {
    slug: 'christmas-fruit-cake-gifting-and-courier-packing-india',
    cluster: 'Festive Fruit Cake & Gifting',
    primaryKeyword: 'Christmas fruit cake gift box India',
    secondaryKeywords: [
      'festive fruit cake online Hyderabad',
      'how to pack fruit cake for courier',
      'Christmas hamper cake ideas'
    ],
    title: 'Christmas Fruit Cake Gifting Guide: How We Pack & Ship Cakes Across India',
    metaDescription:
      'Discover how traditional spiced Christmas fruit cakes are packed for corporate and family gifting in Hyderabad and pan-India courier transit.',
    readTime: '3 min read',
    publishedDate: 'December 2026',
    heroImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Festive%20Christmas%20Fruit%20Cake%20in%20Gold%20Glow.png?updatedAt=1796466509696',
    directAnswer:
      'Dense, spiced Christmas fruit cakes are ideal for festive gifting and courier shipping across India because their low-moisture, fruit-rich crumb holds its structure during transit when double-wrapped in parchment and cushioned inside a sturdy corrugated bakery box.',
    sections: [
      {
        heading: 'Why Traditional Fruit Cake Is Ideal for Holiday Gifting',
        paragraphs: [
          'Unlike fragile whipped-cream sponges that require cold-chain transport, a classic 500g Festive Christmas Fruit Cake is sturdy, aromatic with cinnamon, nutmeg, and clove, and easy to slice for family gatherings or office hampers.'
        ]
      },
      {
        heading: 'Three-Layer Packing Method for Transit Protection',
        paragraphs: [
          'To ensure every cake arrives intact from Hyderabad to Mumbai, Bengaluru, Delhi, or Chennai, we wrap the cooled cake in greaseproof parchment, seal it in a snug inner bakery box, and pad the outer shipping carton with bubble cushioning.'
        ],
        inlineAffiliate: {
          anchorText: 'sturdy kraft bakery gift boxes',
          query: 'kraft bakery cake gift boxes 8x8'
        }
      },
      {
        heading: 'Pairing Fruit Cake with Festive Hampers',
        paragraphs: [
          'For Christmas and New Year hampers, pair a 500g Festive Christmas Fruit Cake with a 5-piece box of dark chocolate rum balls and decorative ribbon tags for a ready-to-gift festive box.'
        ],
        inlineAffiliate: {
          anchorText: 'Christmas satin ribbon & gift tags',
          query: 'christmas satin ribbon gift tags hamper'
        }
      }
    ],
    faqs: [
      {
        question: 'What is the weight and price of BreadznBakez Festive Christmas Fruit Cake?',
        answer:
          'Our Festive Christmas Fruit Cake is baked in a 500g size priced at ₹475, available for Hyderabad local delivery and pan-India courier.'
      },
      {
        question: 'How early should I pre-order Christmas cakes for corporate or family gifting?',
        answer:
          'Pre-ordering 3 to 5 days ahead for Hyderabad local delivery and 6 to 8 days ahead for outstation courier ensures timely festive arrival.'
      }
    ],
    kitchenProducts: [
      {
        name: '8x8 Inch Thick Kraft Bakery Cake Boxes',
        useCase: 'Protects 500g cakes during gifting and courier transit',
        amazonQuery: '8x8 inch bakery cake box'
      },
      {
        name: 'Whole Cinnamon, Cloves & Nutmeg Spice Set',
        useCase: 'Freshly ground warm spices for Christmas fruit cakes',
        amazonQuery: 'whole cinnamon nutmeg cloves spice combo'
      }
    ],
    relatedSlugs: [
      'how-to-mature-and-store-christmas-rum-cake-hyderabad',
      'chocolate-rum-balls-no-bake-festive-truffle-guide'
    ]
  },
  {
    slug: 'chocolate-rum-balls-no-bake-festive-truffle-guide',
    cluster: 'Chocolate Rum Balls',
    primaryKeyword: 'Christmas rum balls recipe and tips',
    secondaryKeywords: [
      'dark chocolate rum truffles Hyderabad',
      'how to coat rum balls evenly',
      'Christmas party dessert bites'
    ],
    title: 'Christmas Rum Balls Guide: Achieving Fudgy Dark Chocolate Truffles Every Time',
    metaDescription:
      'Master the texture of dark chocolate Christmas rum balls—from chilling times to rolling in cocoa powder, chocolate sprinkles, and chopped walnuts.',
    readTime: '4 min read',
    publishedDate: 'December 2026',
    heroImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Christmas%20Rum%20Balls%20Dessert%20Display.png?updatedAt=1796466509321',
    directAnswer:
      'The key to smooth, fudgy Christmas rum balls is blending finely crumbed sponge cake with melted dark couverture or compound chocolate and aged rum, chilling the mixture for at least 40 minutes until firm, and rolling immediately in cocoa powder, chocolate vermicelli, or toasted walnuts.',
    sections: [
      {
        heading: 'Balancing Dark Chocolate, Cake Crumb & Aged Rum',
        paragraphs: [
          'Too much liquid makes truffles sticky and hard to shape, while too little makes them crumbly. Using a finely textured vanilla or chocolate sponge base bound with melted dark chocolate gives each truffle a smooth, melt-in-the-mouth bite.'
        ],
        inlineAffiliate: {
          anchorText: 'dark couverture baking chocolate slab',
          query: 'dark couverture chocolate slab baking'
        }
      },
      {
        heading: 'Three Classic Festive Coatings',
        paragraphs: [
          'For visual variety on a Christmas dessert platter, divide chilled truffles into three batches: dust one batch in unsweetened Dutch-processed cocoa powder, roll the second in dark chocolate vermicelli sprinkles, and press finely chopped roasted walnuts onto the third.'
        ],
        inlineAffiliate: {
          anchorText: 'unsweetened Dutch cocoa powder & chocolate sprinkles',
          query: 'dutch processed cocoa powder chocolate sprinkles'
        }
      },
      {
        heading: 'Serving & Cupcake Liner Presentation',
        paragraphs: [
          'Place each finished truffle inside a mini brown fluted paper liner so guests can pick them up cleanly at parties and so pieces never stick together inside gift boxes.'
        ],
        inlineAffiliate: {
          anchorText: 'mini brown truffle paper liners',
          query: 'mini brown truffle paper cups liners'
        }
      }
    ],
    faqs: [
      {
        question: 'How many pieces come in a BreadznBakez Christmas Rum Balls pack?',
        answer:
          'Each pack includes 5 handcrafted dark chocolate & aged rum truffles for ₹200, freshly rolled to order.'
      },
      {
        question: 'Should chocolate rum balls be refrigerated?',
        answer:
          'Yes—keep them in an airtight box in the refrigerator and take them out 10 minutes before serving for a soft, fudgy texture.'
      }
    ],
    kitchenProducts: [
      {
        name: 'Dark Baking Chocolate Slab (55%–70% Cocoa)',
        useCase: 'Creates a rich, glossy truffle base',
        amazonQuery: 'dark baking chocolate 55 percent'
      },
      {
        name: 'Silicone Mixing Spatula & Bowl Set',
        useCase: 'Folds melted chocolate and cake crumbs cleanly',
        amazonQuery: 'silicone spatula mixing bowl set baking'
      },
      {
        name: 'Mini Fluted Truffle Paper Cups (100 Pack)',
        useCase: 'Clean party presentation and box packing',
        amazonQuery: 'mini truffle paper liners brown'
      }
    ],
    relatedSlugs: [
      'how-to-mature-and-store-christmas-rum-cake-hyderabad',
      'soft-vanilla-sponge-cake-baking-secrets'
    ]
  },
  {
    slug: 'soft-vanilla-sponge-cake-baking-secrets',
    cluster: 'Vanilla Sponge & Home Baking',
    primaryKeyword: 'soft vanilla sponge cake tips',
    secondaryKeywords: [
      'plain sponge cake 500g Hyderabad',
      'why does sponge cake sink in middle',
      'tea time vanilla sponge cake'
    ],
    title: '5 Secrets to Baking a Light, Fluffy Vanilla Sponge Cake Without Sinking',
    metaDescription:
      'Bake a tall, golden vanilla sponge cake every time with room-temperature ingredients, gentle folding, and accurate oven temperature control.',
    readTime: '3 min read',
    publishedDate: 'December 2026',
    heroImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rustic%20Plain%20Sponge%20Cake%20Advertisement.png?updatedAt=1796466509329',
    directAnswer:
      'A plain vanilla sponge cake rises evenly and stays fluffy when you whip room-temperature eggs and sugar until pale and ribbon-like, sift dry flour in two stages, fold gently with a silicone spatula to keep air bubbles intact, and avoid opening the oven door during the first 25 minutes.',
    sections: [
      {
        heading: '1. Start with Room-Temperature Eggs & Pure Vanilla',
        paragraphs: [
          'Cold eggs trap far less air than room-temperature eggs. Whipping eggs and fine sugar with a reliable electric hand mixer builds the microscopic air pockets that give a 500g plain sponge cake its signature light crumb.'
        ],
        inlineAffiliate: {
          anchorText: '300W electric hand mixer for baking',
          query: 'electric hand mixer baking 300w'
        }
      },
      {
        heading: '2. Sift Flour & Fold Gently by Hand',
        paragraphs: [
          'Sifting maida (all-purpose flour) with baking powder removes lumps and aerates the dry mix. Switch from the electric mixer to a wide silicone spatula when folding in flour so you do not deflate the batter.'
        ],
        inlineAffiliate: {
          anchorText: 'fine mesh stainless steel flour sifter',
          query: 'stainless steel flour sifter mesh'
        }
      },
      {
        heading: '3. Verify True Oven Temperature with an Oven Thermometer',
        paragraphs: [
          'Many home OTG and convection ovens run 15°C to 25°C hotter or cooler than their dial setting, which causes domes to crack or centers to sink. Hanging an inexpensive oven thermometer on the middle rack takes the guesswork out of baking.'
        ],
        inlineAffiliate: {
          anchorText: 'hanging stainless steel oven thermometer',
          query: 'oven thermometer stainless steel'
        }
      }
    ],
    faqs: [
      {
        question: 'Can I order a fresh Plain Vanilla Sponge Cake for custom icing at home?',
        answer:
          'Yes! Our 500g Plain Vanilla Sponge Cake (₹300) is baked fresh to order—ideal for evening tea or decorating at home with whipped cream or berries.'
      }
    ],
    kitchenProducts: [
      {
        name: 'Electric Hand Mixer with Stainless Beaters',
        useCase: 'Whips eggs and sugar to full ribbon volume',
        amazonQuery: 'electric hand mixer baking'
      },
      {
        name: 'Stainless Steel Oven Thermometer',
        useCase: 'Prevents under-baked centers and over-browned tops',
        amazonQuery: 'oven thermometer analog'
      }
    ],
    relatedSlugs: [
      'chocolate-rum-balls-no-bake-festive-truffle-guide',
      'christmas-fruit-cake-gifting-and-courier-packing-india'
    ]
  }
];

function mapSupabasePostToBlogPost(row: any): BlogPost {
  const paragraphs = String(row.body_markdown || '')
    .split(/\n\s*\n/)
    .map((p: string) => p.trim())
    .filter(Boolean);
  const seoSlug = toSeoSlug(row.slug || row.title || 'baking-guide');
  const query = row.amazon_query || 'cake baking tin digital kitchen scale';

  return {
    slug: seoSlug,
    cluster: row.cluster || 'Christmas Rum Cake',
    primaryKeyword: row.primary_keyword || row.title,
    secondaryKeywords: Array.isArray(row.secondary_keywords) ? row.secondary_keywords : [],
    title: row.title,
    metaDescription: row.meta_description || row.direct_answer || '',
    readTime: '4 min read',
    publishedDate: row.published_at
      ? new Date(row.published_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
      : 'Weekly Guide',
    heroImage:
      row.hero_image ||
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rich%20Rum%20Cake%20with%20Cherries%20and%20Walnuts.png?updatedAt=1796466509714',
    directAnswer: row.direct_answer || paragraphs[0] || '',
    sections: [
      {
        heading: 'Weekly Kitchen Guide & Practical Method',
        paragraphs: paragraphs.length > 0 ? paragraphs : [row.direct_answer || ''],
        inlineAffiliate: {
          anchorText: row.amazon_label || 'recommended baking gear',
          query
        }
      }
    ],
    faqs: [
      {
        question: `How can I order fresh bakes related to "${row.primary_keyword || row.title}"?`,
        answer:
          'Select your items on the BreadznBakez Christmas Menu to place an order for Hyderabad local delivery or pan-India courier via WhatsApp.'
      }
    ],
    kitchenProducts: [
      {
        name: row.amazon_label || 'Recommended Baking Essentials',
        useCase: `Curated Amazon pick for ${row.primary_keyword || 'home baking'}`,
        amazonQuery: query
      }
    ],
    relatedSlugs: SEED_BLOG_POSTS.slice(0, 2).map((p) => p.slug)
  };
}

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

function mergeOrders(cloudList: OrderRecord[], cachedList: OrderRecord[]): OrderRecord[] {
  const map = new Map<string, OrderRecord>();
  // Put cached first, then overwrite/merge with cloud so nothing disappears
  for (const item of [...cachedList, ...cloudList]) {
    const key = item.id || `${item.order_code}-${item.created_at || ''}`;
    const existing = map.get(key);
    map.set(key, existing ? { ...existing, ...item } : item);
  }
  return Array.from(map.values()).sort((a, b) => {
    const tA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const tB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return tB - tA;
  });
}

function buildStatusWhatsAppUrl(order: OrderRecord, statusOverride?: OrderStatus): string {
  const currentStatus = statusOverride || order.status;
  const itemsText = Array.isArray(order.items)
    ? order.items.map((it) => `• ${it.name} x${it.quantity}`).join('\n')
    : '';

  let statusLine = `📋 *Order Status Update: ${currentStatus}*`;
  if (currentStatus === 'Packed') {
    statusLine = '📦 *Your order is PACKED* and ready for dispatch!';
  } else if (currentStatus === 'Dispatched') {
    statusLine = order.dispatch_notes
      ? `🚚 *Your order is DISPATCHED!* (${order.dispatch_notes})`
      : '🚚 *Your order is DISPATCHED* and on the way!';
  } else if (currentStatus === 'Received') {
    statusLine = '✅ *We have RECEIVED your order* and are preparing it.';
  }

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
  const [activeTab, setActiveTab] = useState<'menu' | 'blog' | 'about' | 'admin'>(() => {
    const p = window.location.pathname.toLowerCase();
    if (p.includes('/admin')) return 'admin';
    if (p.includes('/blog')) return 'blog';
    if (p.includes('/about')) return 'about';
    return 'menu';
  });

  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/blog\/([^/]+)/i);
    return match ? toSeoSlug(match[1]) : null;
  });
  const [selectedCluster, setSelectedCluster] = useState<string>('All');
  const [autoPosts, setAutoPosts] = useState<BlogPost[]>([]);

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
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('bnb_orders_cache') || '[]');
    } catch {
      return [];
    }
  });
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [waImportText, setWaImportText] = useState('');
  const [importingWa, setImportingWa] = useState(false);
  const [highlightedOrderKey, setHighlightedOrderKey] = useState<string | null>(null);

  // Load weekly auto-posted blogs from Supabase if available
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const rows = await supabaseFetch('breadznbakez_posts?select=*&order=published_at.desc');
        if (active && Array.isArray(rows) && rows.length > 0) {
          setAutoPosts(rows.map(mapSupabasePostToBlogPost));
        }
      } catch {
        // Ignore if weekly blog table isn't used yet
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const allBlogPosts = [...autoPosts, ...SEED_BLOG_POSTS];

  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname.toLowerCase();
      if (p.includes('/admin')) {
        setActiveTab('admin');
        setSelectedBlogSlug(null);
      } else if (p.includes('/blog')) {
        setActiveTab('blog');
        const m = window.location.pathname.match(/^\/blog\/([^/]+)/i);
        setSelectedBlogSlug(m ? toSeoSlug(m[1]) : null);
      } else if (p.includes('/about')) {
        setActiveTab('about');
        setSelectedBlogSlug(null);
      } else {
        setActiveTab('menu');
        setSelectedBlogSlug(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const activePost = allBlogPosts.find((b) => toSeoSlug(b.slug) === toSeoSlug(selectedBlogSlug || '')) || null;

  useEffect(() => {
    if (activeTab === 'blog' && activePost) {
      document.title = `${activePost.title} | BreadznBakez Hyderabad`;
      const descTag = document.querySelector('meta[name="description"]');
      if (descTag) descTag.setAttribute('content', activePost.metaDescription);
    } else if (activeTab === 'blog') {
      document.title = 'Baking Blog & Weekly Guides | BreadznBakez Hyderabad';
    } else {
      document.title = 'BreadznBakez — Christmas Rum Cakes, Fruit Cakes & Truffles in Hyderabad';
    }
  }, [activeTab, activePost]);

  const loadCloudOrders = useCallback(async (silent = false) => {
    if (!silent) setLoadingOrders(true);
    let cached: OrderRecord[] = [];
    try {
      cached = JSON.parse(localStorage.getItem('bnb_orders_cache') || '[]');
    } catch {
      cached = [];
    }

    try {
      const data = await supabaseFetch('breadznbakez_orders?select=*&order=created_at.desc');
      const cloudList = Array.isArray(data) ? data : [];
      const merged = mergeOrders(cloudList, cached);
      setOrders(merged);
      setSyncNotice(null);
      setLastSyncedAt(new Date().toLocaleTimeString('en-IN'));
      localStorage.setItem('bnb_orders_cache', JSON.stringify(merged));
    } catch {
      if (cached.length > 0) setOrders(cached);
      setSyncNotice('Showing saved orders while reconnecting to cloud database.');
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

  const navigateTab = (tab: 'menu' | 'blog' | 'about' | 'admin', blogSlug: string | null = null) => {
    setActiveTab(tab);
    setSelectedBlogSlug(blogSlug ? toSeoSlug(blogSlug) : null);
    setPinError(null);
    let targetPath = '/';
    if (tab === 'admin') targetPath = '/admin';
    else if (tab === 'blog') targetPath = blogSlug ? `/blog/${toSeoSlug(blogSlug)}` : '/blog';
    else if (tab === 'about') targetPath = '/about';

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
        // ignore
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
      // ignore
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
      status: 'Received',
      raw_whatsapp_text: whatsappMessage,
      created_at: new Date().toISOString()
    };

    try {
      await supabaseFetch('breadznbakez_orders', {
        method: 'POST',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify(newOrder)
      });
    } catch {
      // Cache locally so it still shows up
    } finally {
      const existing = JSON.parse(localStorage.getItem('bnb_orders_cache') || '[]');
      localStorage.setItem('bnb_orders_cache', JSON.stringify([newOrder, ...existing]));
      setOrders((prev) => mergeOrders([newOrder], prev));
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
    const lines = waImportText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const codeMatch = waImportText.match(/BNB-\d{4}/i);
    const totalMatch = waImportText.match(/₹\s*(\d+)/);
    const nameMatch = waImportText.match(/Name:\s*(.+)/i);
    const phoneMatch = waImportText.match(/Phone:\s*(.+)/i);
    const areaMatch = waImportText.match(/(?:Delivery|Address|City).*?:\s*(.+)/i);

    const parsedName = nameMatch ? nameMatch[1].trim() : lines[0] || 'WhatsApp Inquiry';
    const parsedItemSummary =
      lines.length > 1 && !nameMatch ? lines.slice(1).join(' • ') : waImportText.trim();

    const importedOrder: OrderRecord = {
      order_code: codeMatch ? codeMatch[0].toUpperCase() : `WA-${Math.floor(1000 + Math.random() * 9000)}`,
      customer_name: parsedName,
      customer_phone: phoneMatch ? phoneMatch[1].trim() : 'From WhatsApp',
      delivery_area: areaMatch ? areaMatch[1].trim() : 'Hyderabad',
      items: [
        {
          name: parsedItemSummary.slice(0, 140),
          quantity: 1,
          price: totalMatch ? Number(totalMatch[1]) : 0
        }
      ],
      total_amount: totalMatch ? Number(totalMatch[1]) : 0,
      payment_method: 'WhatsApp Confirmed',
      status: 'Received',
      raw_whatsapp_text: waImportText.trim(),
      created_at: new Date().toISOString()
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
      const cached = JSON.parse(localStorage.getItem('bnb_orders_cache') || '[]');
      localStorage.setItem('bnb_orders_cache', JSON.stringify([importedOrder, ...cached]));
      setOrders((prev) => mergeOrders([importedOrder], prev));
      setWaImportText('');
      setSyncNotice('Imported to local tracker; cloud sync will retry automatically.');
    } finally {
      setImportingWa(false);
    }
  };

  const updateOrderStatus = async (order: OrderRecord, newStatus: OrderStatus) => {
    const key = order.id || order.order_code;
    const updatedList = orders.map((o) =>
      (o.id || o.order_code) === key ? { ...o, status: newStatus } : o
    );
    setOrders(updatedList);
    try {
      localStorage.setItem('bnb_orders_cache', JSON.stringify(updatedList));
    } catch {
      // ignore
    }

    if (newStatus === 'Packed' || newStatus === 'Dispatched') {
      setHighlightedOrderKey(key);
    } else if (highlightedOrderKey === key) {
      setHighlightedOrderKey(null);
    }

    if (!order.id) return;
    try {
      await supabaseFetch(`breadznbakez_orders?id=eq.${order.id}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch {
      // keep optimistic state
    }
  };

  const updateDispatchNotes = async (order: OrderRecord, notes: string) => {
    const key = order.id || order.order_code;
    const updatedList = orders.map((o) =>
      (o.id || o.order_code) === key ? { ...o, dispatch_notes: notes } : o
    );
    setOrders(updatedList);
    try {
      localStorage.setItem('bnb_orders_cache', JSON.stringify(updatedList));
    } catch {
      // ignore
    }
    if (!order.id) return;
    try {
      await supabaseFetch(`breadznbakez_orders?id=eq.${order.id}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ dispatch_notes: notes })
      });
    } catch {
      // ignore
    }
  };

  const clusters = ['All', ...Array.from(new Set(allBlogPosts.map((p) => p.cluster)))];
  const filteredPosts =
    selectedCluster === 'All'
      ? allBlogPosts
      : allBlogPosts.filter((p) => p.cluster === selectedCluster);

  const visibleOrders =
    statusFilter === 'All' ? orders : orders.filter((o) => o.status === statusFilter);

  const receivedCount = orders.filter((o) => o.status === 'Received' || o.status === 'Pending' as any).length;
  const packedCount = orders.filter((o) => o.status === 'Packed').length;
  const dispatchedCount = orders.filter((o) => o.status === 'Dispatched').length;

  return (
    <div className="min-h-screen bg-[#140c07] text-[#f7efe6] font-sans selection:bg-amber-500 selection:text-black">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-[#140c07]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <button onClick={() => navigateTab('menu')} className="flex items-center gap-3 text-left">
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
              onClick={() => navigateTab('blog', null)}
              className={`inline-flex items-center gap-1.5 transition ${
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

      {/* BLOG VIEW: CLICKABLE FULL ARTICLES + WEEKLY AUTO-POST SUPPORT + SEO SLUGS + AMAZON LINKS */}
      {activeTab === 'blog' && (
        <main className="mx-auto max-w-5xl px-4 py-10">
          {!activePost ? (
            <div className="space-y-8">
              <header className="border-b border-amber-500/20 pb-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300 mb-3">
                  <BookOpen className="h-3.5 w-3.5" /> Weekly Baking Journal &amp; Festive Guides
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-amber-300">
                  Festive Baking Guides, Storage Tips &amp; Kitchen Tools
                </h1>
                <p className="mt-2 max-w-3xl text-sm text-amber-100/75 leading-relaxed">
                  New SEO-indexed guides publish every week with clean slugs, structured answers for search and AI crawlers, and Amazon links to the baking tools we recommend.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-amber-200/70 mr-1">
                    Topic Clusters:
                  </span>
                  {clusters.map((cluster) => (
                    <button
                      key={cluster}
                      onClick={() => setSelectedCluster(cluster)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        selectedCluster === cluster
                          ? 'bg-amber-400 text-black'
                          : 'border border-amber-500/30 bg-[#1c110a] text-amber-200/85 hover:border-amber-400/60'
                      }`}
                    >
                      {cluster}
                    </button>
                  ))}
                </div>
              </header>

              <div className="grid gap-6 md:grid-cols-2">
                {filteredPosts.map((post) => {
                  const cleanSlug = toSeoSlug(post.slug);
                  return (
                    <article
                      key={cleanSlug}
                      onClick={() => navigateTab('blog', cleanSlug)}
                      className="group cursor-pointer flex flex-col overflow-hidden rounded-2xl border border-amber-500/25 bg-[#1c110a] transition hover:border-amber-400/60 hover:bg-[#22150c]"
                    >
                      <div className="relative h-52 w-full overflow-hidden bg-black/40">
                        <img
                          src={post.heroImage}
                          alt={post.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-3 left-3 rounded-full bg-[#140c07]/90 border border-amber-400/40 px-3 py-1 text-[11px] font-semibold text-amber-300">
                          {post.cluster}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <div className="flex items-center gap-2 text-[11px] text-amber-100/60 mb-2">
                            <span>{post.publishedDate}</span>
                            <span>•</span>
                            <span>{post.readTime}</span>
                          </div>
                          <h2 className="font-serif text-xl font-bold text-amber-200 group-hover:text-amber-300 transition leading-snug">
                            {post.title}
                          </h2>
                          <p className="mt-2.5 text-xs text-amber-100/75 leading-relaxed line-clamp-3">
                            {post.metaDescription}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-amber-500/15 flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] text-amber-200/60">
                            /blog/{cleanSlug}
                          </span>
                          <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-amber-300 group-hover:translate-x-0.5 transition">
                            Read Guide <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <article className="mx-auto max-w-3xl space-y-8">
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    '@context': 'https://schema.org',
                    '@graph': [
                      {
                        '@type': 'BlogPosting',
                        headline: activePost.title,
                        description: activePost.metaDescription,
                        image: activePost.heroImage,
                        url: `https://breadznbakez.katsfestivecandles.shop/blog/${toSeoSlug(activePost.slug)}`,
                        keywords: [activePost.primaryKeyword, ...activePost.secondaryKeywords].join(', '),
                        author: { '@type': 'Organization', name: 'BreadznBakez' },
                        publisher: { '@type': 'Organization', name: 'BreadznBakez' }
                      },
                      {
                        '@type': 'FAQPage',
                        mainEntity: activePost.faqs.map((f) => ({
                          '@type': 'Question',
                          name: f.question,
                          acceptedAnswer: { '@type': 'Answer', text: f.answer }
                        }))
                      }
                    ]
                  })
                }}
              />

              <button
                onClick={() => navigateTab('blog', null)}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-[#1c110a] px-3.5 py-2 text-xs font-semibold text-amber-200 hover:border-amber-400 transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to All Baking Guides
              </button>

              <header className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-amber-400 px-3 py-0.5 font-bold text-black">
                    {activePost.cluster}
                  </span>
                  <span className="text-amber-100/65">
                    {activePost.publishedDate} • {activePost.readTime}
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-amber-200 leading-tight">
                  {activePost.title}
                </h1>

                <div className="rounded-2xl border-l-4 border-amber-400 bg-[#1c110a] p-5 text-sm text-amber-100/90 leading-relaxed">
                  <strong className="text-amber-300 block mb-1">Quick Answer:</strong>
                  {activePost.directAnswer}
                </div>

                <div className="overflow-hidden rounded-2xl border border-amber-500/20 max-h-80">
                  <img
                    src={activePost.heroImage}
                    alt={activePost.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </header>

              <div className="space-y-8 text-base text-amber-100/85 leading-relaxed">
                {activePost.sections.map((sec) => (
                  <section key={sec.heading} className="space-y-3">
                    <h2 className="font-serif text-2xl font-bold text-amber-300">
                      {sec.heading}
                    </h2>
                    {sec.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                    {sec.inlineAffiliate && (
                      <p className="text-sm text-amber-200/90 pt-1">
                        👉 Kitchen pick:{' '}
                        <a
                          href={amazonAffiliateUrl(sec.inlineAffiliate.query)}
                          target="_blank"
                          rel="sponsored noopener noreferrer"
                          className="underline decoration-amber-400 font-semibold text-amber-300 hover:text-white inline-flex items-center gap-1"
                        >
                          Check {sec.inlineAffiliate.anchorText} on Amazon{' '}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </p>
                    )}
                  </section>
                ))}
              </div>

              <aside className="rounded-2xl border border-amber-400/35 bg-[#1c110a] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-xl font-bold text-amber-300">
                    Baking Gear &amp; Supplies on Amazon
                  </h2>
                  <span className="text-[11px] uppercase tracking-wider text-amber-200/60">
                    Affiliate Links
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {activePost.kitchenProducts.map((prod) => (
                    <div
                      key={prod.name}
                      className="flex flex-col justify-between rounded-xl border border-amber-500/20 bg-[#140c07] p-4"
                    >
                      <div>
                        <div className="text-sm font-bold text-amber-200">{prod.name}</div>
                        <p className="mt-1 text-xs text-amber-100/70">{prod.useCase}</p>
                      </div>
                      <a
                        href={amazonAffiliateUrl(prod.amazonQuery)}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-black hover:bg-amber-300 transition"
                      >
                        View on Amazon <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-amber-100/50">
                  Affiliate disclosure: As an Amazon Associate, BreadznBakez earns from qualifying purchases at no extra cost to you.
                </p>
              </aside>

              <section className="rounded-2xl border border-amber-500/20 bg-[#180f09] p-6 space-y-4">
                <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-amber-300">
                  <HelpCircle className="h-5 w-5" /> Frequently Asked Questions
                </h2>
                <div className="space-y-4">
                  {activePost.faqs.map((faq) => (
                    <div
                      key={faq.question}
                      className="border-b border-amber-500/15 pb-3 last:border-none last:pb-0"
                    >
                      <h3 className="text-sm font-bold text-amber-200">{faq.question}</h3>
                      <p className="mt-1 text-xs text-amber-100/80 leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-4 border-t border-amber-500/20 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-xl font-bold text-amber-300">
                    More in This Keyword Cluster
                  </h2>
                  <button
                    onClick={() => navigateTab('menu')}
                    className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-black hover:bg-amber-300 transition"
                  >
                    Order Fresh Bakes →
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {allBlogPosts
                    .filter((p) => toSeoSlug(p.slug) !== toSeoSlug(activePost.slug))
                    .slice(0, 2)
                    .map((rel) => (
                      <button
                        key={toSeoSlug(rel.slug)}
                        onClick={() => navigateTab('blog', rel.slug)}
                        className="text-left rounded-xl border border-amber-500/25 bg-[#1c110a] p-4 hover:border-amber-400/60 transition"
                      >
                        <div className="text-[11px] font-semibold text-amber-300 mb-1">
                          {rel.cluster}
                        </div>
                        <div className="font-serif text-base font-bold text-amber-100">
                          {rel.title}
                        </div>
                      </button>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Tag className="h-3.5 w-3.5 text-amber-300/70 mt-0.5" />
                  {[activePost.primaryKeyword, ...activePost.secondaryKeywords].map((kw) => (
                    <span
                      key={kw}
                      className="rounded-md border border-amber-500/20 bg-black/30 px-2.5 py-0.5 text-[11px] text-amber-100/65"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </section>
            </article>
          )}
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

      {/* ADMIN ORDER TRACKER (ALL PAST & PRESENT ORDERS + RECEIVED -> PACKED -> DISPATCHED + WHATSAPP SHARE) */}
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
                Enter your PIN to view all past and present BreadznBakez orders.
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
                {pinError && <p className="text-center text-xs text-red-400">{pinError}</p>}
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
                    Admin Order Tracker (All Orders)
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
                    {loadingOrders ? 'Syncing...' : 'Refresh Now'}
                  </button>
                  <button
                    onClick={handleLockAdmin}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-black/30 px-3 py-2 text-xs font-semibold text-amber-100/75 hover:text-white"
                  >
                    <Lock className="h-3.5 w-3.5" /> Lock
                  </button>
                </div>
              </div>

              {/* Pipeline Counters: Received -> Packed -> Dispatched */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  onClick={() => setStatusFilter('All')}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    statusFilter === 'All'
                      ? 'border-amber-400 bg-amber-500/15'
                      : 'border-amber-500/20 bg-[#1c110a]'
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-wider text-amber-200/70">
                    All Orders
                  </div>
                  <div className="mt-1 text-2xl font-bold text-amber-300">{orders.length}</div>
                </button>

                <button
                  onClick={() => setStatusFilter('Received')}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    statusFilter === 'Received'
                      ? 'border-amber-400 bg-amber-500/15'
                      : 'border-amber-500/20 bg-[#1c110a]'
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-wider text-amber-200/70">
                    Received
                  </div>
                  <div className="mt-1 text-2xl font-bold text-amber-200">{receivedCount}</div>
                </button>

                <button
                  onClick={() => setStatusFilter('Packed')}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    statusFilter === 'Packed'
                      ? 'border-emerald-400 bg-emerald-500/15'
                      : 'border-amber-500/20 bg-[#1c110a]'
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-wider text-emerald-300/80">
                    Packed
                  </div>
                  <div className="mt-1 text-2xl font-bold text-emerald-300">{packedCount}</div>
                </button>

                <button
                  onClick={() => setStatusFilter('Dispatched')}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    statusFilter === 'Dispatched'
                      ? 'border-sky-400 bg-sky-500/15'
                      : 'border-amber-500/20 bg-[#1c110a]'
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-wider text-sky-300/80">
                    Dispatched
                  </div>
                  <div className="mt-1 text-2xl font-bold text-sky-300">{dispatchedCount}</div>
                </button>
              </div>

              {syncNotice && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-950/40 p-3.5 text-xs text-amber-200">
                  {syncNotice}
                </div>
              )}

              {/* Import Order from WhatsApp Message */}
              <div className="rounded-2xl border border-amber-500/25 bg-[#1c110a] p-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-amber-300">
                  <ClipboardPaste className="h-4 w-4" /> Import Order from WhatsApp Message
                </h2>
                <p className="mt-1 text-xs text-amber-100/70">
                  Paste any direct WhatsApp order message to log it as Received and track it through Packed and Dispatched.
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
              {visibleOrders.length === 0 ? (
                <div className="rounded-2xl border border-amber-500/20 bg-[#1c110a] p-8 text-center text-sm text-amber-100/70">
                  No orders in this filter yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleOrders.map((order, idx) => {
                    const orderKey = order.id || `${order.order_code}-${idx}`;
                    const isPackedOrDispatched =
                      order.status === 'Packed' ||
                      order.status === 'Dispatched' ||
                      highlightedOrderKey === orderKey;

                    return (
                      <div
                        key={orderKey}
                        className={`rounded-2xl border p-5 transition ${
                          order.status === 'Dispatched'
                            ? 'border-sky-400/50 bg-[#121922]'
                            : isPackedOrDispatched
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
                              {order.status === 'Dispatched' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 border border-sky-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                                  <Truck className="h-3 w-3" /> Dispatched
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
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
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

                        {/* Optional Dispatch / Courier Note */}
                        {(order.status === 'Packed' ||
                          order.status === 'Dispatched' ||
                          order.dispatch_notes) && (
                          <div className="mt-3">
                            <input
                              type="text"
                              value={order.dispatch_notes || ''}
                              onChange={(e) => updateDispatchNotes(order, e.target.value)}
                              placeholder="Optional courier / rider / tracking info (e.g., Porter / DTDC #123)"
                              className="w-full rounded-lg border border-amber-500/20 bg-black/30 px-3 py-1.5 text-xs text-amber-100 placeholder-amber-100/35 focus:border-amber-400 focus:outline-none"
                            />
                          </div>
                        )}

                        {/* Share Order Status on WhatsApp */}
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-amber-500/15 pt-3">
                          <span className="text-xs text-amber-100/70">
                            Notify customer on WhatsApp with current status:
                          </span>
                          <a
                            href={buildStatusWhatsAppUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                              order.status === 'Dispatched'
                                ? 'bg-sky-400 text-black hover:bg-sky-300'
                                : order.status === 'Packed'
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
                <button onClick={() => navigateTab('blog', null)} className="hover:text-amber-300">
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
