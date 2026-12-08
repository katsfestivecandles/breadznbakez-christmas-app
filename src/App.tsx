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
  HelpCircle,
  CheckCircle2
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

function normalizeOrderStatus(raw?: string): OrderStatus {
  if (!raw) return 'Received';
  const clean = raw.trim().toLowerCase();
  if (clean === 'pending' || clean === 'received' || clean === 'new') return 'Received';
  if (clean === 'confirmed') return 'Confirmed';
  if (clean === 'baking') return 'Baking';
  if (clean === 'packed') return 'Packed';
  if (clean === 'dispatched' || clean === 'out for delivery') return 'Dispatched';
  if (clean === 'delivered') return 'Delivered';
  return 'Received';
}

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
      'how to mature rum cake at home',
      'rich plum rum cake storage India',
      'Christmas rum cake shelf life',
      'best rum cake in Hyderabad'
    ],
    title: 'How to Mature & Store a Christmas Rich Rum Cake for Deep Holiday Flavour',
    metaDescription:
      'Complete 2026 guide on soaking dried fruits, baking, maturing, and storing a traditional Christmas rich rum cake in Hyderabad and warm Indian climates.',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    heroImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rich%20Rum%20Cake%20with%20Cherries%20and%20Walnuts.png?updatedAt=1796466509714',
    directAnswer:
      'To mature a Christmas Rich Rum Cake properly, cool it completely on a wire rack after baking, wrap it tightly in unbleached parchment paper and food-grade wrap, and store it inside an airtight container in a cool spot (or refrigerated in warm Indian weather) for 1 to 3 weeks so the aged rum, warm spices, and soaked fruits meld into a moist, rich crumb.',
    sections: [
      {
        heading: '1. Why Pre-Soaking Cherries, Raisins & Walnuts Transforms the Crumb',
        paragraphs: [
          'An authentic Christmas Rich Rum Cake owes its deep aroma and tender bite to the preparation that happens days before the oven is even switched on. When dried black raisins, golden sultanas, glazed red cherries, candied citrus peel, and chopped walnuts are soaked in dark rum and warm spices, the fruit plumps up with moisture instead of pulling hydration out of the surrounding cake batter during a long, slow bake.',
          'In our Hyderabad kitchen, every batch of Rich Rum Cake is measured by weight rather than volume cups. Weighing flour, brown sugar, butter, and soaked fruit to the exact gram keeps the batter dense enough to suspend heavy walnuts and cherries evenly from top to bottom without sinking.',
          'If you are baking at home, store your soaking fruit in a clean glass jar with a tight lid and gently swirl it once a day so the spices distribute evenly through the fruit.'
        ],
        inlineAffiliate: {
          anchorText: 'digital kitchen weighing scale with 1g precision',
          query: 'digital kitchen weighing scale grams baking'
        }
      },
      {
        heading: '2. Slow Baking & Feeding the Cake After It Leaves the Oven',
        paragraphs: [
          'Rich fruit and rum batters contain a high proportion of caramelized sugar and dried fruit, which can scorch at high temperatures. Baking at a steady, moderate heat inside a thick-walled tin lined with two layers of baking parchment protects the sides and base while allowing the center to cook through gently.',
          'The moment the cake comes out of the oven and rests for 15 minutes, bakers traditionally brush a light glaze of rum over the warm surface using a silicone pastry brush. Because the crumb is still warm and porous, it absorbs the aroma cleanly without turning soggy.'
        ],
        inlineAffiliate: {
          anchorText: 'heavy-duty non-stick round cake tin',
          query: 'heavy duty non stick round cake tin 7 inch'
        }
      },
      {
        heading: '3. How to Mature & Store Your Rum Cake in Hyderabad’s Climate',
        paragraphs: [
          'Once the cake has cooled completely to room temperature on a stainless steel wire rack, wrap it tightly in unbleached parchment paper followed by an outer layer of foil or cling wrap, and place it inside an airtight cake box. Wrapping prevents air circulation from drying out the edges while locking in the warm notes of cinnamon, nutmeg, and toasted walnuts.',
          'In cooler December evenings in Hyderabad, a dark kitchen cupboard works well for 1 to 2 weeks of maturing. If daytime indoor temperatures rise above 27°C, place the sealed airtight container in the refrigerator and let individual slices rest at room temperature for 20 minutes before serving with afternoon coffee or dessert wine.'
        ],
        inlineAffiliate: {
          anchorText: 'airtight food-grade cake storage container',
          query: 'airtight cake storage container box'
        }
      },
      {
        heading: '4. Serving & Slicing Tips for Clean, Crumb-Free Wedges',
        paragraphs: [
          'Because a 500g Rich Rum Cake is packed with whole walnuts and plump cherries, using a sharp serrated bread knife with a gentle sawing motion prevents pressing down on the fruit. Wipe the blade clean with a warm damp cloth between slices so every piece shows clean, jewel-toned cross-sections on your Christmas platter.'
        ]
      }
    ],
    faqs: [
      {
        question: 'How long does a Christmas Rich Rum Cake stay fresh?',
        answer:
          'When wrapped tightly in parchment and kept inside an airtight container in a cool cupboard or refrigerator, a traditional rum cake stays moist and flavourful for 3 to 4 weeks.'
      },
      {
        question: 'Can BreadznBakez deliver Christmas Rum Cake across Hyderabad and other cities?',
        answer:
          'Yes. Our 500g Rich Rum Cakes (₹675) are freshly baked in Hyderabad for same-day or scheduled local delivery as well as sealed pan-India courier shipping.'
      },
      {
        question: 'Should I warm up rum cake before eating?',
        answer:
          'You can enjoy it at cool room temperature, or warm a slice for 8 to 10 seconds in the microwave to release the aroma of aged rum, dark sugar, and toasted walnuts.'
      }
    ],
    kitchenProducts: [
      {
        name: 'Digital Kitchen Weighing Scale (1g Precision)',
        useCase: 'Balances fruit, spice, and flour ratios accurately in every batch',
        amazonQuery: 'digital kitchen weighing scale 1g'
      },
      {
        name: 'Heavy-Duty Round Baking Tin (7-inch)',
        useCase: 'Provides steady, even heat for dense 500g Christmas cakes',
        amazonQuery: '7 inch round cake tin baking'
      },
      {
        name: 'Unbleached Baking Parchment Paper Roll',
        useCase: 'Lines tins and wraps cakes cleanly during maturing',
        amazonQuery: 'unbleached baking parchment paper roll'
      },
      {
        name: 'Stainless Steel Wire Cooling Rack',
        useCase: 'Allows airflow underneath warm cakes to prevent condensation',
        amazonQuery: 'wire cooling rack for baking'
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
      'how to pack cake for courier shipping India',
      'corporate Christmas cake hampers',
      'spiced plum fruit cake 500g'
    ],
    title: 'Christmas Fruit Cake Gifting Guide: How We Pack & Ship Cakes Across India',
    metaDescription:
      'Learn why traditional spiced Christmas fruit cakes make the best holiday gifts and how 3-layer bakery packaging protects cakes during pan-India courier transit.',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    heroImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Festive%20Christmas%20Fruit%20Cake%20in%20Gold%20Glow.png?updatedAt=1796466509696',
    directAnswer:
      'Traditional spiced Christmas fruit cakes are the most reliable cakes for festive gifting and courier shipping across India because their dense, fruit-rich crumb contains no perishable dairy frosting and holds its shape in transit when sealed in greaseproof parchment and cushioned inside a corrugated bakery box.',
    sections: [
      {
        heading: '1. Why Spiced Christmas Fruit Cake Outperforms Cream Cakes for Gifting',
        paragraphs: [
          'During December, families and offices in Hyderabad often send holiday treats to relatives, clients, and colleagues across Bengaluru, Mumbai, Chennai, Delhi, and Pune. Fresh cream and mousse cakes require refrigerated vans and spoil within hours in transit, whereas a classic 500g Festive Christmas Fruit Cake is naturally shelf-stable, travel-friendly, and stays delicious for weeks.',
          'Each slice combines caramelized brown sugar, warm cinnamon, clove, and nutmeg with glazed cherries, raisins, and roasted nuts—making it an effortless tea-time centerpiece for hosts entertaining guests throughout Christmas and New Year week.'
        ]
      },
      {
        heading: '2. Our Three-Layer Courier Packing System for Zero Transit Damage',
        paragraphs: [
          'Shipping baked goods across state lines requires snug immobilization so the cake never shifts inside its box. First, the completely cooled cake is wrapped tightly in greaseproof parchment paper and sealed in a food-safe pouch to lock in moisture and aroma.',
          'Second, the wrapped cake is seated inside a rigid 8x8-inch kraft bakery box sized specifically to match the 500g cake diameter so there is no side-to-side sliding. Third, the bakery box is cushioned inside an outer corrugated shipping carton with protective wrap and fragile handling labels.'
        ],
        inlineAffiliate: {
          anchorText: 'sturdy 8x8 inch kraft bakery gift boxes',
          query: 'kraft bakery cake gift boxes 8x8'
        }
      },
      {
        heading: '3. Building a Memorable Christmas Dessert Hamper',
        paragraphs: [
          'If you are assembling custom Christmas hampers for friends or corporate teams, pair a 500g Festive Christmas Fruit Cake with a 5-piece box of dark chocolate rum balls, a jar of roasted spiced nuts, and a handwritten festive gift tag tied with gold or crimson satin ribbon.',
          'Keeping each baked item individually wrapped inside the hamper ensures flavours stay distinct while giving the recipient an impressive unboxing experience.'
        ],
        inlineAffiliate: {
          anchorText: 'Christmas satin ribbon and festive gift tags',
          query: 'christmas satin ribbon gift tags hamper'
        }
      },
      {
        heading: '4. Recommended Ordering Timeline for Local & Outstation Deliveries',
        paragraphs: [
          'For local Hyderabad orders (dispatched via Porter, Rapido, or Swiggy Genie), placing your order 2 to 3 days ahead secures your preferred baking batch. For pan-India courier shipments, booking 6 to 8 days before Christmas Eve gives courier partners comfortable transit time.'
        ]
      }
    ],
    faqs: [
      {
        question: 'What is the weight and price of BreadznBakez Festive Christmas Fruit Cake?',
        answer:
          'Our Festive Christmas Fruit Cake is baked in a 500g size priced at ₹475, available for both Hyderabad local delivery and pan-India courier shipping.'
      },
      {
        question: 'Does the Festive Christmas Fruit Cake contain alcohol?',
        answer:
          'Our Festive Christmas Fruit Cake focuses on warm Christmas spices, glazed cherries, and roasted nuts, while our Rich Rum Cake (₹675) is matured with dark rum.'
      },
      {
        question: 'How should recipients store a fruit cake received by courier?',
        answer:
          'Unpack the outer shipping carton, keep the cake wrapped inside its inner airtight box in a cool dry place or refrigerator, and slice as needed.'
      }
    ],
    kitchenProducts: [
      {
        name: '8x8 Inch Thick Kraft Bakery Cake Boxes',
        useCase: 'Protects 500g cakes cleanly during gifting and courier transit',
        amazonQuery: '8x8 inch bakery cake box'
      },
      {
        name: 'Whole Cinnamon, Cloves & Nutmeg Spice Combo',
        useCase: 'Freshly ground aromatic spices for authentic holiday fruit cake',
        amazonQuery: 'whole cinnamon nutmeg cloves spice combo'
      },
      {
        name: 'Festive Satin Ribbon & Gift Tag Set',
        useCase: 'Finishes cake boxes for corporate and family Christmas hampers',
        amazonQuery: 'christmas satin ribbon gift tags'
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
      'chocolate rum truffles Hyderabad',
      'how to roll rum balls without sticking',
      'best coatings for chocolate rum balls',
      'Christmas party finger desserts'
    ],
    title: 'Christmas Rum Balls Guide: Achieving Fudgy Dark Chocolate Truffles Every Time',
    metaDescription:
      'Step-by-step guide to making and storing dark chocolate Christmas rum balls—covering ganache ratios, chilling times, and cocoa, sprinkle, and walnut coatings.',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    heroImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Christmas%20Rum%20Balls%20Dessert%20Display.png?updatedAt=1796466509321',
    directAnswer:
      'To make fudgy, restaurant-quality Christmas rum balls that hold a round shape, blend finely crumbed sponge cake with melted dark chocolate and aged rum, chill the truffle mixture for 40 to 45 minutes until firm, and roll immediately in unsweetened cocoa powder, chocolate vermicelli, or toasted walnuts.',
    sections: [
      {
        heading: '1. Getting the Chocolate-to-Crumb Ratio Right',
        paragraphs: [
          'The most common mistake when making chocolate rum balls at home is adding too much liquid or binding with thin sugar syrup, which leaves the truffles sticky and prone to flattening on the plate. Using finely crumbed vanilla or chocolate sponge bound with warm melted dark chocolate creates a smooth truffle ganache core that sets firm when chilled yet melts effortlessly on the palate.',
          'Choose a good-quality dark baking chocolate (55% to 70% cocoa) so the deep cocoa notes balance the sweetness of the sponge crumb and the warmth of aged rum.'
        ],
        inlineAffiliate: {
          anchorText: 'dark couverture baking chocolate slab',
          query: 'dark couverture chocolate slab baking'
        }
      },
      {
        heading: '2. Why Chilling Before Rolling Is Essential',
        paragraphs: [
          'Right after folding melted chocolate, cake crumbs, crushed walnuts, and rum together in a mixing bowl, the mixture will feel soft and glossy. Cover the bowl and refrigerate for 40 to 45 minutes until firm to the touch.',
          'Scoop uniform portions with a small spoon or melon baller, roll quickly between cool palms, and drop each sphere straight into your coating bowl while the surface is slightly tacky so the topping adheres evenly.'
        ],
        inlineAffiliate: {
          anchorText: 'silicone spatula and mixing bowl set',
          query: 'silicone spatula mixing bowl set baking'
        }
      },
      {
        heading: '3. Three Classic Holiday Coatings for a Platter Assortment',
        paragraphs: [
          'Rolling every truffle in a single topping looks uniform, but offering three complementary finishes turns a simple box into a bakery-style assortment: unsweetened Dutch-processed cocoa powder for a bittersweet velvet finish, dark chocolate vermicelli sprinkles for crunch, and finely chopped roasted walnuts for nutty texture.'
        ],
        inlineAffiliate: {
          anchorText: 'Dutch-processed cocoa powder and chocolate sprinkles',
          query: 'dutch processed cocoa powder chocolate sprinkles'
        }
      },
      {
        heading: '4. Plating & Box Storage Tips for Parties',
        paragraphs: [
          'Seat each finished rum ball in a mini brown fluted paper liner so guests can pick them up cleanly without chocolate smudges, and store the box in the refrigerator. Take the box out 10 minutes before serving so the dark chocolate center softens to a rich truffle consistency.'
        ],
        inlineAffiliate: {
          anchorText: 'mini brown fluted truffle paper cups',
          query: 'mini brown truffle paper cups liners'
        }
      }
    ],
    faqs: [
      {
        question: 'How many pieces come in a BreadznBakez Christmas Rum Balls box?',
        answer:
          'Each pack contains 5 handcrafted dark chocolate & aged rum truffles for ₹200, freshly rolled and coated to order.'
      },
      {
        question: 'Can Christmas Rum Balls be sent by courier outside Hyderabad?',
        answer:
          'Yes! Because they are dense dark chocolate truffles without whipped cream, our rum balls travel well in sealed boxes via courier across India.'
      },
      {
        question: 'How long do chocolate rum balls last in the fridge?',
        answer:
          'Stored in an airtight container in the refrigerator, chocolate rum balls stay fresh and fudgy for up to 2 weeks.'
      }
    ],
    kitchenProducts: [
      {
        name: 'Dark Baking Chocolate Slab (55%–70% Cocoa)',
        useCase: 'Forms a smooth, rich truffle binder without excess sweetness',
        amazonQuery: 'dark baking chocolate 55 percent'
      },
      {
        name: 'Dutch-Processed Unsweetened Cocoa Powder',
        useCase: 'Gives truffles a deep, dark velvet outer dusting',
        amazonQuery: 'dutch processed cocoa powder baking'
      },
      {
        name: 'Mini Fluted Brown Truffle Paper Liners',
        useCase: 'Keeps truffles separated in gift boxes and party platters',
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
      'plain vanilla sponge cake 500g Hyderabad',
      'why does sponge cake sink in the middle',
      'tea time sponge cake recipe tips',
      'how to bake fluffy sponge cake in OTG'
    ],
    title: '5 Secrets to Baking a Light, Fluffy Vanilla Sponge Cake Without Sinking',
    metaDescription:
      'Discover 5 proven bakery techniques to bake a tall, golden 500g plain vanilla sponge cake with an even crumb and zero center sinking.',
    readTime: '5 min read',
    publishedDate: 'December 2026',
    heroImage:
      'https://ik.imagekit.io/KatsFestiveCandles/Breads%20N%20Bakez%20/Rustic%20Plain%20Sponge%20Cake%20Advertisement.png?updatedAt=1796466509329',
    directAnswer:
      'A plain vanilla sponge cake rises evenly and stays soft without sinking when you whip room-temperature eggs and sugar until pale and thick, sift flour twice, fold dry ingredients gently by hand with a silicone spatula, and keep the oven door closed for the first 25 minutes of baking.',
    sections: [
      {
        heading: '1. Whip Room-Temperature Eggs & Sugar to Full Ribbon Stage',
        paragraphs: [
          'A classic vanilla sponge relies heavily on mechanical aeration—the tiny air bubbles whipped into eggs and sugar before flour ever enters the bowl. Cold eggs straight from the fridge resist whipping and produce a heavier, denser crumb.',
          'Bring eggs to room temperature for 30 minutes, add pure vanilla extract and fine sugar, and beat with a 300W electric hand mixer until the mixture triples in volume and leaves a thick ribbon trail across the surface for 3 seconds when lifted.'
        ],
        inlineAffiliate: {
          anchorText: '300W electric hand mixer with stainless beaters',
          query: 'electric hand mixer baking 300w'
        }
      },
      {
        heading: '2. Double-Sift Flour & Fold Gently by Hand',
        paragraphs: [
          'Dumping all-purpose flour (maida) and baking powder directly into whipped eggs crushes the air pockets you just created. Sift the dry ingredients twice through a fine-mesh stainless steel sifter, add them in two gentle additions, and fold in a figure-eight motion with a wide silicone spatula.',
          'Stop folding the very second no dry flour streaks remain—over-mixing develops gluten and makes a tea sponge chewy instead of tender.'
        ],
        inlineAffiliate: {
          anchorText: 'fine-mesh stainless steel flour sifter',
          query: 'stainless steel flour sifter mesh'
        }
      },
      {
        heading: '3. Line the Base Only So the Sponge Can Climb the Tin',
        paragraphs: [
          'Grease and line the bottom circle of your cake pan with parchment paper, but leave the vertical inner walls ungreased. Sponge batter needs slight grip against the metal sides to climb upward as it bakes; heavily greased walls can cause the cake to slide inward and dome unevenly as it cools.'
        ]
      },
      {
        heading: '4. Verify True Oven Heat & Never Peek Early',
        paragraphs: [
          'Many home OTG and convection ovens run 15°C to 25°C hotter or cooler than their printed dial. Hanging an analog stainless steel oven thermometer on the middle rack lets you preheat accurately so the crumb sets before the top browns.',
          'Keep the oven door shut for the first 25 minutes—a sudden rush of cool kitchen air collapses delicate air cells before the cake structure sets, which is the number-one cause of a sunken center.'
        ],
        inlineAffiliate: {
          anchorText: 'hanging stainless steel oven thermometer',
          query: 'oven thermometer stainless steel'
        }
      }
    ],
    faqs: [
      {
        question: 'Can I order a fresh Plain Vanilla Sponge Cake from BreadznBakez?',
        answer:
          'Yes! Our 500g Plain Vanilla Sponge Cake (₹300) is baked fresh to order in Hyderabad—enjoy it warm with evening tea or frost it at home with whipped cream and fresh berries.'
      },
      {
        question: 'How do I keep a plain sponge cake soft the next day?',
        answer:
          'Wrap the cooled sponge tightly in cling wrap or store it inside an airtight cake dome at room temperature so moisture stays sealed inside the crumb.'
      }
    ],
    kitchenProducts: [
      {
        name: 'Electric Hand Mixer with Stainless Beaters',
        useCase: 'Whips eggs and sugar rapidly to full ribbon volume',
        amazonQuery: 'electric hand mixer baking'
      },
      {
        name: 'Fine-Mesh Stainless Steel Flour Sifter',
        useCase: 'Aerates flour and baking powder for a lump-free crumb',
        amazonQuery: 'stainless steel flour sifter'
      },
      {
        name: 'Analog Stainless Steel Oven Thermometer',
        useCase: 'Shows exact rack temperature inside home OTG ovens',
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
    readTime: '5 min read',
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

// For sb_publishable_ keys, send ONLY the `apikey` header (never Authorization: Bearer)
async function supabaseFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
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
  for (const raw of [...cachedList, ...cloudList]) {
    const item: OrderRecord = { ...raw, status: normalizeOrderStatus(raw.status) };
    const key = item.id || item.order_code;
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
  const currentStatus = normalizeOrderStatus(statusOverride || order.status);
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

  // Always require PIN 1987 on fresh load so /admin never opens without PIN
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(false);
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
      const raw = JSON.parse(localStorage.getItem('bnb_orders_cache') || '[]');
      return Array.isArray(raw)
        ? raw.map((o: any) => ({ ...o, status: normalizeOrderStatus(o.status) }))
        : [];
    } catch {
      return [];
    }
  });
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [cloudConnected, setCloudConnected] = useState<boolean>(false);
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
        // Ignore if weekly blog table is empty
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
      const cloudList: OrderRecord[] = (Array.isArray(data) ? data : []).map((o: any) => ({
        ...o,
        status: normalizeOrderStatus(o.status)
      }));

      // Push any local-only orders to Supabase so mobile and desktop share them
      const cloudCodes = new Set(cloudList.map((o) => o.order_code));
      const unsyncedLocal = cached.filter((o) => !o.id && o.order_code && !cloudCodes.has(o.order_code));

      if (unsyncedLocal.length > 0) {
        for (const localOrder of unsyncedLocal) {
          const { id: _omit, ...payload } = localOrder;
          try {
            await supabaseFetch('breadznbakez_orders', {
              method: 'POST',
              headers: { Prefer: 'return=minimal' },
              body: JSON.stringify(payload)
            });
          } catch {
            // continue
          }
        }
        const refreshed = await supabaseFetch('breadznbakez_orders?select=*&order=created_at.desc');
        const finalCloud: OrderRecord[] = (Array.isArray(refreshed) ? refreshed : cloudList).map(
          (o: any) => ({ ...o, status: normalizeOrderStatus(o.status) })
        );
        setOrders(finalCloud);
        localStorage.setItem('bnb_orders_cache', JSON.stringify(finalCloud));
      } else {
        const merged = mergeOrders(cloudList, cached);
        setOrders(merged);
        localStorage.setItem('bnb_orders_cache', JSON.stringify(merged));
      }

      setCloudConnected(true);
      setSyncNotice(null);
      setLastSyncedAt(new Date().toLocaleTimeString('en-IN'));
    } catch (err: any) {
      setCloudConnected(false);
      if (cached.length > 0) {
        setOrders(cached.map((o) => ({ ...o, status: normalizeOrderStatus(o.status) })));
      }
      setSyncNotice(
        `Cloud sync error: ${err?.message || 'Run the SQL table & GRANT statements in Supabase'}.`
      );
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
    } else {
      setPinError('Incorrect PIN. Please enter PIN 1987.');
    }
  };

  const handleLockAdmin = () => {
    setAdminUnlocked(false);
    setPinInput('');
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
      // Cache locally so it still shows up and auto-syncs later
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
    } catch (err: any) {
      const cached = JSON.parse(localStorage.getItem('bnb_orders_cache') || '[]');
      localStorage.setItem('bnb_orders_cache', JSON.stringify([importedOrder, ...cached]));
      setOrders((prev) => mergeOrders([importedOrder], prev));
      setWaImportText('');
      setSyncNotice(`Saved locally (${err?.message || 'cloud retry pending'}).`);
    } finally {
      setImportingWa(false);
    }
  };

  const updateOrderStatus = async (order: OrderRecord, rawNewStatus: string) => {
    const newStatus = normalizeOrderStatus(rawNewStatus);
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

    const filterParam = order.id
      ? `id=eq.${order.id}`
      : `order_code=eq.${encodeURIComponent(order.order_code)}`;
    try {
      await supabaseFetch(`breadznbakez_orders?${filterParam}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (err: any) {
      setSyncNotice(`Status updated on screen; cloud save failed: ${err?.message || 'check permissions'}`);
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
    const filterParam = order.id
      ? `id=eq.${order.id}`
      : `order_code=eq.${encodeURIComponent(order.order_code)}`;
    try {
      await supabaseFetch(`breadznbakez_orders?${filterParam}`, {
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
    statusFilter === 'All'
      ? orders
      : orders.filter((o) => normalizeOrderStatus(o.status) === statusFilter);

  const receivedCount = orders.filter((o) => normalizeOrderStatus(o.status) === 'Received').length;
  const packedCount = orders.filter((o) => normalizeOrderStatus(o.status) === 'Packed').length;
  const dispatchedCount = orders.filter((o) => normalizeOrderStatus(o.status) === 'Dispatched').length;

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

      {/* BLOG VIEW */}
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
                  In-depth 600–800 word guides organized by topic clusters for organic search—covering Christmas rum cake maturing, pan-India fruit cake packing, dark chocolate rum truffles, and sponge cake baking essentials.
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

      {/* ADMIN ORDER TRACKER */}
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
                  <div className="flex items-center gap-2.5">
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-amber-300">
                      Admin Order Tracker (All Orders)
                    </h1>
                    {cloudConnected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Cloud Synced
                      </span>
                    )}
                  </div>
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
                <div className="rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-200">
                  {syncNotice}
                </div>
              )}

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

              {visibleOrders.length === 0 ? (
                <div className="rounded-2xl border border-amber-500/20 bg-[#1c110a] p-8 text-center text-sm text-amber-100/70">
                  No orders in this filter yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleOrders.map((order, idx) => {
                    const currentStatus = normalizeOrderStatus(order.status);
                    const orderKey = order.id || `${order.order_code}-${idx}`;
                    const isPackedOrDispatched =
                      currentStatus === 'Packed' ||
                      currentStatus === 'Dispatched' ||
                      highlightedOrderKey === orderKey;

                    return (
                      <div
                        key={orderKey}
                        className={`rounded-2xl border p-5 transition ${
                          currentStatus === 'Dispatched'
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
                              {currentStatus === 'Packed' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                                  <PackageCheck className="h-3 w-3" /> Packed
                                </span>
                              )}
                              {currentStatus === 'Dispatched' && (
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
                              value={currentStatus}
                              onChange={(e) =>
                                updateOrderStatus(order, e.target.value)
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

                        {(currentStatus === 'Packed' ||
                          currentStatus === 'Dispatched' ||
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

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-amber-500/15 pt-3">
                          <span className="text-xs text-amber-100/70">
                            Notify customer on WhatsApp with current status:
                          </span>
                          <a
                            href={buildStatusWhatsAppUrl(order, currentStatus)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                              currentStatus === 'Dispatched'
                                ? 'bg-sky-400 text-black hover:bg-sky-300'
                                : currentStatus === 'Packed'
                                ? 'bg-emerald-400 text-black hover:bg-emerald-300'
                                : 'bg-amber-400/15 text-amber-300 border border-amber-400/40 hover:bg-amber-400/25'
                            }`}
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Share {currentStatus} on WhatsApp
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
