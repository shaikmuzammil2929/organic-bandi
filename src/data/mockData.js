export const DELIVERY_LOCATIONS = [
  'Tellapur, Hyderabad – 502032',
  'Gachibowli, Hyderabad – 500032',
  'Kondapur, Hyderabad – 500084',
  'Nallagandla, Hyderabad – 500019',
  'Madhapur, Hyderabad – 500081',
];

export const DELIVERY_SLOTS = [
  'Tomorrow, 9 AM – 12 PM',
  'Tomorrow, 2 PM – 5 PM',
  'Today, 6 PM – 9 PM',
];

export const SAVED_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home',
    type: 'Home',
    name: 'Priya',
    address: 'Flat 302, Sai Residency, Tellapur, Hyderabad – 502032',
    phone: '+91 8179993229',
  },
  {
    id: 'addr-2',
    label: 'Family',
    type: 'Family',
    name: 'Priya',
    address: 'H.No. 12-34, Jubilee Enclave, Kondapur, Hyderabad – 500084',
    phone: '+91 8179993229',
  },
  {
    id: 'addr-3',
    label: 'Friend',
    type: 'Friend',
    name: 'Priya',
    address: 'Plot No. 45, Green Valley, Gachibowli, Hyderabad – 500032',
    phone: '+91 8179993229',
  },
  {
    id: 'addr-4',
    label: 'Other',
    type: 'Other',
    name: 'Priya',
    address: 'Office – 5th Floor, Tech Park, Hitech City, Hyderabad – 500081',
    phone: '+91 8179993229',
  },
];

export const AVAILABLE_COUPONS = [
  { code: 'ORGANIC20', discount: 20, desc: 'Flat ₹20 OFF on organic groceries' },
  { code: 'FRESH50', discount: 50, desc: 'Flat ₹50 OFF on orders above ₹499' },
  { code: 'BANDI10', discount: 30, desc: '₹30 OFF for loyal Organic Bandi members' },
];

export const HOME_QUICK_CATEGORIES = [
  { id: 'groceries', label: 'Groceries', image: '/images/cat-groceries.jpg' },
  { id: 'snacks', label: 'Snacks', image: '/images/cat-snacks.jpg' },
  { id: 'fresh-food', label: 'Fresh Food', image: '/images/cat-fresh-food.jpg' },
  { id: 'catering', label: 'Catering', image: '/images/cat-catering.jpg' },
];

export const ALL_CATEGORIES = [
  { id: 'fresh-food', title: 'Organic\nFresh Food', image: '/images/cat-fresh-food.jpg', icon: 'leaf' },
  { id: 'groceries', title: 'Organic\nGroceries', image: '/images/cat-groceries.jpg', icon: 'wheat' },
  { id: 'snacks', title: 'Organic\nSnacks', image: '/images/cat-snacks.jpg', icon: 'cookie' },
  { id: 'catering', title: 'Organic\nCatering', image: '/images/cat-catering.jpg', icon: 'utensils' },
];

export const SHOP_TOP_CATEGORIES = [
  { id: 'all', label: 'All', icon: 'grid' },
  { id: 'fresh-food', label: 'Fresh Food', icon: 'bowl' },
  { id: 'groceries', label: 'Groceries', icon: 'wheat' },
  { id: 'snacks', label: 'Snacks', icon: 'cookie' },
  { id: 'catering', label: 'Catering', icon: 'utensils' },
];

export const SHOP_SUB_FILTERS = ['All', 'Rice', 'Pulses', 'Millets', 'Oils', 'Snacks'];

export const PRODUCTS = [
  {
    id: 'brown-rice',
    name: 'Organic Brown Rice',
    weight: '1 kg',
    price: 180,
    mrp: 220,
    discount: '18% OFF',
    category: 'groceries',
    subFilter: 'Rice',
    image: '/images/prod-brown-rice.jpg',
    gallery: ['/images/prod-brown-rice.jpg', '/images/cat-groceries.jpg', '/images/cat-flours.jpg', '/images/cat-fresh-food.jpg'],
    about: 'Naturally grown whole-grain brown rice, with a nutty flavour, wholesome texture and rich natural goodness. A healthy and satisfying choice for everyday meals.',
    highlights: [
      { title: 'Whole Grain', desc: 'Unpolished & nutrient-rich', icon: 'grain' },
      { title: 'Naturally Grown', desc: 'Grown without harmful chemicals', icon: 'sprout' },
      { title: 'Freshly Packed', desc: 'Hygienic, airtight packaging for lasting freshness', icon: 'pack' },
    ],
    specs: { Weight: '1 kg', Type: 'Brown Rice', Storage: 'Cool & dry place' },
    featured: true,
    popularRank: 1,
  },
  {
    id: 'mixed-nuts',
    name: 'Organic Mixed Nuts',
    weight: '250 g',
    price: 320,
    mrp: 380,
    discount: '16% OFF',
    category: 'snacks',
    subFilter: 'Snacks',
    image: '/images/prod-mixed-nuts.jpg',
    gallery: ['/images/prod-mixed-nuts.jpg', '/images/cat-snacks.jpg', '/images/prod-brown-rice.jpg', '/images/cat-drinks.jpg'],
    about: 'Handpicked organic cashews, almonds, and walnuts roasted lightly for a crunchy, protein-rich everyday snack without preservatives.',
    highlights: [
      { title: '100% Natural', desc: 'Zero artificial flavours', icon: 'sprout' },
      { title: 'Rich Protein', desc: 'Heart-healthy daily energy', icon: 'grain' },
      { title: 'Freshly Packed', desc: 'Resealable freshness pouch', icon: 'pack' },
    ],
    specs: { Weight: '250 g', Type: 'Assorted Dry Fruits', Storage: 'Airtight container' },
    featured: true,
    popularRank: 2,
  },
  {
    id: 'toor-dal',
    name: 'Organic Toor Dal',
    weight: '1 kg',
    price: 160,
    mrp: 200,
    discount: '20% OFF',
    category: 'groceries',
    subFilter: 'Pulses',
    image: '/images/prod-toor-dal.jpg',
    gallery: ['/images/prod-toor-dal.jpg', '/images/cat-groceries.jpg', '/images/prod-brown-rice.jpg', '/images/cat-fresh-food.jpg'],
    about: 'Unpolished, farm-fresh organic toor dal that cooks quickly into rich, aromatic sambar and everyday dals packed with plant protein.',
    highlights: [
      { title: 'Unpolished Dal', desc: 'Retains natural fibre', icon: 'grain' },
      { title: 'Chemical Free', desc: 'Zero synthetic pesticides', icon: 'sprout' },
      { title: 'Freshly Packed', desc: 'Clean, moisture-proof pack', icon: 'pack' },
    ],
    specs: { Weight: '1 kg', Type: 'Split Pigeon Peas', Storage: 'Cool & dry place' },
    featured: false,
    popularRank: 3,
  },
  {
    id: 'desi-ghee',
    name: 'Organic Desi Ghee',
    weight: '500 ml',
    price: 499,
    mrp: 549,
    discount: '9% OFF',
    category: 'dairy',
    subFilter: 'Oils',
    image: '/images/prod-desi-ghee.jpg',
    gallery: ['/images/prod-desi-ghee.jpg', '/images/cat-oils.jpg', '/images/cat-dairy.png', '/images/cat-fresh-food.jpg'],
    about: 'Traditional bilona-churned A2 organic cow ghee with rich golden granules, authentic aroma, and pure Ayurvedic nourishment.',
    highlights: [
      { title: 'Bilona Churned', desc: 'Traditional curd method', icon: 'grain' },
      { title: 'Grass-Fed A2', desc: 'Pure indigenous cow milk', icon: 'sprout' },
      { title: 'Glass Jar Pack', desc: 'Zero plastic contact', icon: 'pack' },
    ],
    specs: { Weight: '500 ml', Type: 'A2 Cow Ghee', Storage: 'Room temperature' },
    featured: false,
    popularRank: 4,
  },
  {
    id: 'fox-tail-millet',
    name: 'Organic Foxtail Millet',
    weight: '1 kg',
    price: 145,
    mrp: 175,
    discount: '17% OFF',
    category: 'flours',
    subFilter: 'Millets',
    image: '/images/cat-flours.jpg',
    gallery: ['/images/cat-flours.jpg', '/images/prod-brown-rice.jpg', '/images/cat-groceries.jpg', '/images/cat-drinks.jpg'],
    about: 'Low-GI, high-fibre organic foxtail millet sourced directly from Telangana organic farmers—ideal for pongal, upma, and millet rice.',
    highlights: [
      { title: 'High Fibre', desc: 'Supports steady energy', icon: 'grain' },
      { title: 'Farm Direct', desc: 'Rain-fed organic harvest', icon: 'sprout' },
      { title: 'Freshly Packed', desc: 'Hygienic sealed pouch', icon: 'pack' },
    ],
    specs: { Weight: '1 kg', Type: 'Siridhanya Millet', Storage: 'Cool & dry place' },
    featured: false,
    popularRank: 5,
  },
  {
    id: 'crispy-murukku',
    name: 'Organic Rice Murukku',
    weight: '200 g',
    price: 110,
    mrp: 130,
    discount: '15% OFF',
    category: 'snacks',
    subFilter: 'Snacks',
    image: '/images/cat-snacks.jpg',
    gallery: ['/images/cat-snacks.jpg', '/images/prod-mixed-nuts.jpg', '/images/cat-oils.jpg', '/images/cat-fresh-food.jpg'],
    about: 'Traditional crispy South Indian spiral murukku crafted with organic rice flour, cold-pressed groundnut oil, and roasted cumin.',
    highlights: [
      { title: 'Cold-Pressed', desc: 'Fried in pure groundnut oil', icon: 'grain' },
      { title: 'No Maida', desc: '100% organic rice flour', icon: 'sprout' },
      { title: 'Crispy Pack', desc: 'Small-batch fresh crunch', icon: 'pack' },
    ],
    specs: { Weight: '200 g', Type: 'Traditional Snack', Storage: 'Airtight jar' },
    featured: false,
    popularRank: 6,
  },
  {
    id: 'turmeric-powder',
    name: 'Organic Salem Turmeric',
    weight: '250 g',
    price: 95,
    mrp: 120,
    discount: '21% OFF',
    category: 'spices',
    subFilter: 'All',
    image: '/images/cat-spices.png',
    gallery: ['/images/cat-spices.png', '/images/cat-groceries.jpg', '/images/cat-pickles.jpg', '/images/cat-fresh-food.jpg'],
    about: 'High-curcumin single-origin Salem turmeric stone-ground in small batches for vibrant colour, immunity support, and earthy aroma.',
    highlights: [
      { title: 'High Curcumin', desc: 'Natural golden potency', icon: 'grain' },
      { title: 'Stone Ground', desc: 'Retains essential oils', icon: 'sprout' },
      { title: 'Zero Fillers', desc: '100% pure spice powder', icon: 'pack' },
    ],
    specs: { Weight: '250 g', Type: 'Turmeric Powder', Storage: 'Cool & dry place' },
    featured: false,
    popularRank: 7,
  },
  {
    id: 'south-thali',
    name: 'Organic Veg Thali Meal',
    weight: '1 Plate',
    price: 240,
    mrp: 280,
    discount: '14% OFF',
    category: 'fresh-food',
    subFilter: 'All',
    image: '/images/cat-fresh-food.jpg',
    gallery: ['/images/cat-fresh-food.jpg', '/images/cat-catering.jpg', '/images/prod-brown-rice.jpg', '/images/prod-toor-dal.jpg'],
    about: 'Wholesome homestyle organic South Indian thali prepared fresh daily with organic rice, sambar, seasonal poriyal, curd, and sweet.',
    highlights: [
      { title: 'Cooked Fresh', desc: 'Prepared to order daily', icon: 'grain' },
      { title: '100% Organic', desc: 'Zero artificial colours', icon: 'sprout' },
      { title: 'Eco Packed', desc: 'Hot & hygienic delivery', icon: 'pack' },
    ],
    specs: { Weight: '1 Full Meal', Type: 'Fresh Vegetarian Thali', Storage: 'Consume fresh' },
    featured: false,
    popularRank: 8,
  },
  {
    id: 'cold-pressed-oil',
    name: 'Cold-Pressed Coconut Oil',
    weight: '500 ml',
    price: 295,
    mrp: 350,
    discount: '16% OFF',
    category: 'oils',
    subFilter: 'Oils',
    image: '/images/cat-oils.jpg',
    gallery: ['/images/cat-oils.jpg', '/images/prod-desi-ghee.jpg', '/images/cat-groceries.jpg', '/images/cat-fresh-food.jpg'],
    about: 'Wood-pressed virgin coconut oil extracted at low temperatures from sun-dried organic coconuts—ideal for cooking and wellness.',
    highlights: [
      { title: 'Wood Pressed', desc: 'Cold extraction retains nutrients', icon: 'grain' },
      { title: 'Unrefined', desc: 'Zero hexane or bleaching', icon: 'sprout' },
      { title: 'Pure Aroma', desc: 'Fresh coconut goodness', icon: 'pack' },
    ],
    specs: { Weight: '500 ml', Type: 'Wood-Pressed Oil', Storage: 'Cool & dry place' },
    featured: false,
    popularRank: 9,
  },
  {
    id: 'a2-paneer',
    name: 'Organic A2 Fresh Paneer',
    weight: '200 g',
    price: 135,
    mrp: 160,
    discount: '16% OFF',
    category: 'dairy',
    subFilter: 'All',
    image: '/images/cat-dairy.png',
    gallery: ['/images/cat-dairy.png', '/images/prod-desi-ghee.jpg', '/images/cat-fresh-food.jpg', '/images/cat-catering.jpg'],
    about: 'Soft, creamy cottage cheese made daily from grass-fed organic A2 cow milk using natural lemon juice—zero preservatives.',
    highlights: [
      { title: 'A2 Cow Milk', desc: 'Easy to digest & rich', icon: 'grain' },
      { title: 'Made Daily', desc: 'Soft, melt-in-mouth cubes', icon: 'sprout' },
      { title: 'Chilled Pack', desc: 'Farm-fresh cold chain', icon: 'pack' },
    ],
    specs: { Weight: '200 g', Type: 'Fresh Paneer', Storage: 'Refrigerate at 4°C' },
    featured: false,
    popularRank: 10,
  },
  {
    id: 'mango-pickle',
    name: 'Homemade Mango Pickle',
    weight: '300 g',
    price: 175,
    mrp: 210,
    discount: '17% OFF',
    category: 'pickles',
    subFilter: 'All',
    image: '/images/cat-pickles.jpg',
    gallery: ['/images/cat-pickles.jpg', '/images/cat-spices.png', '/images/cat-oils.jpg', '/images/prod-brown-rice.jpg'],
    about: 'Authentic Andhra-style Avakaya mango pickle sun-cured with organic raw mangoes, cold-pressed sesame oil, and hand-pounded spices.',
    highlights: [
      { title: 'Sun-Cured', desc: 'Traditional recipe', icon: 'grain' },
      { title: 'Sesame Oil', desc: 'Cold-pressed & aromatic', icon: 'sprout' },
      { title: 'Glass Jar', desc: 'Zero chemical preservatives', icon: 'pack' },
    ],
    specs: { Weight: '300 g', Type: 'Avakaya Mango Pickle', Storage: 'Use dry spoon' },
    featured: false,
    popularRank: 11,
  },
  {
    id: 'ragi-malt-drink',
    name: 'Organic Ragi & Beet Mix',
    weight: '250 g',
    price: 210,
    mrp: 250,
    discount: '16% OFF',
    category: 'drinks',
    subFilter: 'Millets',
    image: '/images/cat-drinks.jpg',
    gallery: ['/images/cat-drinks.jpg', '/images/cat-flours.jpg', '/images/prod-mixed-nuts.jpg', '/images/cat-dairy.png'],
    about: 'Nutrient-dense sprouted ragi and beetroot health mix blended with organic jaggery and cardamom for kids and adults.',
    highlights: [
      { title: 'Sprouted Ragi', desc: 'High calcium & iron', icon: 'grain' },
      { title: 'No Refined Sugar', desc: 'Naturally sweetened', icon: 'sprout' },
      { title: 'Instant Mix', desc: 'Ready in 2 minutes', icon: 'pack' },
    ],
    specs: { Weight: '250 g', Type: 'Health Drink Mix', Storage: 'Airtight container' },
    featured: false,
    popularRank: 12,
  },
  {
    id: 'red-chili-pickle',
    name: 'Organic Red Chili Pickle',
    weight: '300 g',
    price: 165,
    mrp: 195,
    discount: '15% OFF',
    category: 'pickles',
    subFilter: 'All',
    image: '/images/cat-pickles.jpg',
    gallery: ['/images/cat-pickles.jpg', '/images/cat-spices.png', '/images/cat-oils.jpg', '/images/cat-fresh-food.jpg'],
    about: 'Tangy, spicy Pandu Mirchi pickle made with sun-ripened organic red chillies, tamarind, garlic, and cold-pressed oil.',
    highlights: [
      { title: 'Farm Chillies', desc: 'Rich natural colour', icon: 'grain' },
      { title: 'Cold-Pressed', desc: 'No refined oils', icon: 'sprout' },
      { title: 'Glass Jar', desc: 'Sealed for freshness', icon: 'pack' },
    ],
    specs: { Weight: '300 g', Type: 'Red Chili Pickle', Storage: 'Cool & dry place' },
    featured: false,
    popularRank: 13,
  },
  {
    id: 'coriander-masala',
    name: 'Organic Coriander Masala',
    weight: '200 g',
    price: 125,
    mrp: 150,
    discount: '17% OFF',
    category: 'spices',
    subFilter: 'All',
    image: '/images/cat-spices.png',
    gallery: ['/images/cat-spices.png', '/images/cat-groceries.jpg', '/images/cat-pickles.jpg', '/images/cat-fresh-food.jpg'],
    about: 'Aromatic whole organic coriander seeds and slow-roasted spice blend that elevates curries, dals, and biryanis.',
    highlights: [
      { title: 'Slow Roasted', desc: 'Full-bodied aroma', icon: 'grain' },
      { title: '100% Organic', desc: 'Zero artificial colours', icon: 'sprout' },
      { title: 'Airtight Pack', desc: 'Locks in freshness', icon: 'pack' },
    ],
    specs: { Weight: '200 g', Type: 'Whole & Ground Spices', Storage: 'Cool & dry place' },
    featured: false,
    popularRank: 14,
  },
  {
    id: 'whole-wheat-atta',
    name: 'Organic Khapli Wheat Atta',
    weight: '2 kg',
    price: 195,
    mrp: 230,
    discount: '15% OFF',
    category: 'flours',
    subFilter: 'Millets',
    image: '/images/cat-flours.jpg',
    gallery: ['/images/cat-flours.jpg', '/images/cat-groceries.jpg', '/images/prod-brown-rice.jpg', '/images/cat-fresh-food.jpg'],
    about: 'Stone-milled ancient Emmer (Khapli) wheat flour that stays soft for hours and is gentle on digestion.',
    highlights: [
      { title: 'Chakki Fresh', desc: 'Low-heat stone milling', icon: 'grain' },
      { title: 'Low Gluten', desc: 'Ancient Khapli grain', icon: 'sprout' },
      { title: 'Soft Rotis', desc: 'High bran & nutrition', icon: 'pack' },
    ],
    specs: { Weight: '2 kg', Type: 'Whole Wheat Flour', Storage: 'Cool & dry place' },
    featured: false,
    popularRank: 15,
  },
  {
    id: 'groundnut-oil',
    name: 'Cold-Pressed Groundnut Oil',
    weight: '1 L',
    price: 360,
    mrp: 420,
    discount: '14% OFF',
    category: 'oils',
    subFilter: 'Oils',
    image: '/images/cat-oils.jpg',
    gallery: ['/images/cat-oils.jpg', '/images/prod-desi-ghee.jpg', '/images/cat-groceries.jpg', '/images/cat-snacks.jpg'],
    about: 'Pure wooden-ghani pressed organic groundnut oil with natural nutty aroma and high smoke point for Indian cooking.',
    highlights: [
      { title: 'Wood Ghani', desc: 'Traditional cold-press', icon: 'grain' },
      { title: 'Unrefined', desc: 'Zero chemical solvents', icon: 'sprout' },
      { title: 'Heart Healthy', desc: 'Rich in natural MUFA', icon: 'pack' },
    ],
    specs: { Weight: '1 L', Type: 'Cooking Oil', Storage: 'Cool & dark place' },
    featured: false,
    popularRank: 16,
  },
  {
    id: 'amla-tulsi-drink',
    name: 'Organic Amla & Tulsi Elixir',
    weight: '500 ml',
    price: 260,
    mrp: 310,
    discount: '16% OFF',
    category: 'drinks',
    subFilter: 'All',
    image: '/images/cat-drinks.jpg',
    gallery: ['/images/cat-drinks.jpg', '/images/cat-fresh-food.jpg', '/images/prod-mixed-nuts.jpg', '/images/cat-oils.jpg'],
    about: 'Cold-extracted wild organic amla juice infused with fresh Krishna tulsi and ginger for daily immunity and vitality.',
    highlights: [
      { title: 'Vitamin C Rich', desc: 'Fresh wild amla', icon: 'grain' },
      { title: 'Zero Sugar', desc: 'Pure herbal extract', icon: 'sprout' },
      { title: 'Glass Bottle', desc: 'Safe & hygienic', icon: 'pack' },
    ],
    specs: { Weight: '500 ml', Type: 'Herbal Immunity Drink', Storage: 'Refrigerate after opening' },
    featured: false,
    popularRank: 17,
  },
  {
    id: 'millet-khichdi-bowl',
    name: 'Organic Millet & Dal Khichdi',
    weight: '350 g',
    price: 175,
    mrp: 210,
    discount: '17% OFF',
    category: 'fresh-food',
    subFilter: 'Millets',
    image: '/images/prod-toor-dal.jpg',
    gallery: ['/images/prod-toor-dal.jpg', '/images/cat-fresh-food.jpg', '/images/cat-flours.jpg', '/images/prod-desi-ghee.jpg'],
    about: 'Warm, comforting foxtail millet khichdi slow-cooked with organic moong & toor dal, tempered in A2 desi ghee.',
    highlights: [
      { title: 'A2 Ghee Tempered', desc: 'Rich homestyle taste', icon: 'grain' },
      { title: 'Light & Healthy', desc: 'Balanced gut-friendly meal', icon: 'sprout' },
      { title: 'Hot Delivery', desc: 'Prepared fresh', icon: 'pack' },
    ],
    specs: { Weight: '350 g', Type: 'Fresh Hot Meal', Storage: 'Consume fresh' },
    featured: false,
    popularRank: 18,
  },
  {
    id: 'catering-box-10',
    name: 'Organic Event Meal Box (10 Pax)',
    weight: '10 Meals',
    price: 2490,
    mrp: 2990,
    discount: '17% OFF',
    category: 'catering',
    subFilter: 'All',
    image: '/images/cat-catering.jpg',
    gallery: ['/images/cat-catering.jpg', '/images/cat-fresh-food.jpg', '/images/prod-desi-ghee.jpg', '/images/cat-snacks.jpg'],
    about: 'Complete 100% organic festive buffet & meal box for family gatherings, pujas, and office lunches with biodegradable tableware.',
    highlights: [
      { title: '100% Organic', desc: 'Pure farm ingredients', icon: 'grain' },
      { title: 'Custom Menu', desc: 'Traditional South & North Indian', icon: 'sprout' },
      { title: 'On-Time Setup', desc: 'Hygienic buffet service', icon: 'pack' },
    ],
    specs: { Weight: '10 Guests', Type: 'Catering Package', Storage: 'Served hot' },
    featured: false,
    popularRank: 19,
  },
  {
    id: 'catering-festive-25',
    name: 'Grand Organic Buffet (25 Pax)',
    weight: '25 Meals',
    price: 5990,
    mrp: 6990,
    discount: '14% OFF',
    category: 'catering',
    subFilter: 'All',
    image: '/images/catering-bg.png',
    gallery: ['/images/catering-bg.png', '/images/cat-catering.jpg', '/images/cat-fresh-food.jpg', '/images/cat-snacks.jpg'],
    about: 'Full-service organic buffet catering with live chafing dishes, welcome millet drink, 2 sweets, and organic rice & curries.',
    highlights: [
      { title: 'Full Buffet', desc: 'Chafing dishes & serving staff', icon: 'grain' },
      { title: 'Pure A2 Ghee', desc: 'Zero artificial flavours', icon: 'sprout' },
      { title: 'On-Time Setup', desc: 'Dedicated event manager', icon: 'pack' },
    ],
    specs: { Weight: '25 Guests', Type: 'Full Catering Service', Storage: 'Live hot service' },
    featured: false,
    popularRank: 20,
  },
];

const EXTRA_CATEGORY_PRODUCTS = [
  // Groceries (+4 => 6 total)
  ['sona-masoori-rice', 'Organic Sona Masoori Rice', '5 kg', 460, 540, '15% OFF', 'groceries', 'Rice', '/images/cat-groceries.jpg'],
  ['moong-dal', 'Organic Yellow Moong Dal', '1 kg', 175, 210, '17% OFF', 'groceries', 'Pulses', '/images/cat-flours.jpg'],
  ['urad-dal', 'Organic Black Urad Dal', '1 kg', 185, 220, '16% OFF', 'groceries', 'Pulses', '/images/prod-brown-rice.jpg'],
  ['rajma-red', 'Organic Kashmiri Rajma', '500 g', 140, 170, '18% OFF', 'groceries', 'Pulses', '/images/cat-spices.png'],

  // Snacks (+4 => 6 total)
  ['ragi-murukku', 'Organic Ragi Ribbon Pakoda', '200 g', 115, 140, '18% OFF', 'snacks', 'Snacks', '/images/cat-flours.jpg'],
  ['peanut-chikki', 'Organic Jaggery Peanut Chikki', '250 g', 130, 160, '19% OFF', 'snacks', 'Snacks', '/images/prod-mixed-nuts.jpg'],
  ['roasted-makhana', 'Himalayan Pink Salt Makhana', '100 g', 165, 199, '17% OFF', 'snacks', 'Snacks', '/images/cat-snacks.jpg'],
  ['millet-mixture', 'Organic Navadhanya Mixture', '200 g', 120, 145, '17% OFF', 'snacks', 'Snacks', '/images/cat-groceries.jpg'],

  // Fresh Food (+4 => 6 total)
  ['organic-curd-rice', 'A2 Curd Rice & Pickle Bowl', '350 g', 145, 175, '17% OFF', 'fresh-food', 'Rice', '/images/prod-brown-rice.jpg'],
  ['palak-paneer-meal', 'Organic Palak Paneer & Phulka', '1 Meal', 220, 260, '15% OFF', 'fresh-food', 'All', '/images/cat-dairy.png'],
  ['sprouts-salad-bowl', 'Organic Sprouts & Quinoa Salad', '250 g', 160, 195, '18% OFF', 'fresh-food', 'Millets', '/images/hero-bg.png'],
  ['pongal-ghee-bowl', 'Desi Ghee Millet Pongal', '350 g', 165, 195, '15% OFF', 'fresh-food', 'Millets', '/images/prod-desi-ghee.jpg'],

  // Catering (+4 => 6 total)
  ['catering-puja-15', 'Traditional Puja Prasadam (15 Pax)', '15 Meals', 3490, 3990, '13% OFF', 'catering', 'All', '/images/cat-fresh-food.jpg'],
  ['catering-birthday-30', 'Organic Birthday Feast (30 Pax)', '30 Meals', 6990, 7990, '13% OFF', 'catering', 'All', '/images/catering-bg.png'],
  ['catering-corp-50', 'Corporate Wellness Buffet (50 Pax)', '50 Meals', 11490, 12990, '12% OFF', 'catering', 'All', '/images/hero-bg.png'],
  ['catering-wedding-100', 'Grand Wedding Organic Sadhya (100 Pax)', '100 Meals', 24900, 28500, '13% OFF', 'catering', 'All', '/images/cat-catering.jpg'],

  // Dairy & Paneer (+4 => 6 total)
  ['a2-farm-milk', 'Fresh Organic A2 Cow Milk', '1 L', 95, 110, '14% OFF', 'dairy', 'All', '/images/cat-dairy.png'],
  ['a2-probiotic-curd', 'Clay-Pot Set A2 Curd', '500 g', 85, 100, '15% OFF', 'dairy', 'All', '/images/prod-desi-ghee.jpg'],
  ['farm-white-butter', 'Cultured Organic White Makkhan', '200 g', 190, 225, '16% OFF', 'dairy', 'All', '/images/cat-oils.jpg'],
  ['spiced-buttermilk', 'Mint & Jeera Chaas (4 Bottles)', '4 x 200 ml', 140, 165, '15% OFF', 'dairy', 'All', '/images/cat-drinks.jpg'],

  // Pickles & Chutneys (+4 => 6 total)
  ['gongura-pickle', 'Andhra Organic Gongura Pickle', '300 g', 170, 205, '17% OFF', 'pickles', 'All', '/images/cat-spices.png'],
  ['tomato-thokku', 'Sun-Dried Tomato Thokku', '300 g', 160, 190, '16% OFF', 'pickles', 'All', '/images/cat-pickles.jpg'],
  ['garlic-pickle', 'Cold-Pressed Oil Garlic Pickle', '250 g', 180, 215, '16% OFF', 'pickles', 'All', '/images/cat-oils.jpg'],
  ['amla-pickle', 'Homestyle Organic Amla Pickle', '300 g', 165, 195, '15% OFF', 'pickles', 'All', '/images/cat-fresh-food.jpg'],

  // Spices (+4 => 6 total)
  ['guntur-chili', 'Organic Guntur Red Chili Powder', '250 g', 135, 160, '16% OFF', 'spices', 'All', '/images/cat-pickles.jpg'],
  ['cumin-seeds', 'Unpolished Organic Jeera (Cumin)', '200 g', 145, 175, '17% OFF', 'spices', 'All', '/images/cat-groceries.jpg'],
  ['black-pepper', 'Malabar Tellicherry Black Pepper', '150 g', 195, 230, '15% OFF', 'spices', 'All', '/images/cat-spices.png'],
  ['sambar-powder', 'Traditional Homemade Sambar Powder', '200 g', 130, 155, '16% OFF', 'spices', 'All', '/images/cat-flours.jpg'],

  // Flours & Millets (+4 => 6 total)
  ['ragi-flour', 'Sprouted Organic Ragi Flour', '1 kg', 125, 150, '17% OFF', 'flours', 'Millets', '/images/prod-brown-rice.jpg'],
  ['jowar-flour', 'Stone-Milled Organic Jowar Atta', '1 kg', 115, 140, '18% OFF', 'flours', 'Millets', '/images/cat-flours.jpg'],
  ['little-millet', 'Organic Little Millet (Samai)', '1 kg', 155, 185, '16% OFF', 'flours', 'Millets', '/images/cat-groceries.jpg'],
  ['besan-flour', 'Organic Chana Dal Besan', '500 g', 95, 115, '17% OFF', 'flours', 'Pulses', '/images/prod-toor-dal.jpg'],

  // Oils & Ghee (+4 => 6 total)
  ['sesame-oil', 'Wood-Pressed Gingelly (Sesame) Oil', '500 ml', 285, 330, '14% OFF', 'oils', 'Oils', '/images/cat-oils.jpg'],
  ['mustard-oil', 'Cold-Pressed Kachi Ghani Mustard Oil', '1 L', 340, 395, '14% OFF', 'oils', 'Oils', '/images/prod-desi-ghee.jpg'],
  ['flaxseed-oil', 'Virgin Cold-Pressed Flaxseed Oil', '250 ml', 275, 320, '14% OFF', 'oils', 'Oils', '/images/cat-drinks.jpg'],
  ['buffalo-ghee', 'Pure Bilona Murrah Buffalo Ghee', '500 ml', 520, 580, '10% OFF', 'oils', 'Oils', '/images/cat-dairy.png'],

  // Health Drinks & Mixes (+4 => 6 total)
  ['abc-malt', 'Organic Apple Beetroot Carrot Mix', '250 g', 245, 290, '16% OFF', 'drinks', 'All', '/images/cat-drinks.jpg'],
  ['turmeric-latte', 'Golden Ashwagandha Turmeric Latte', '150 g', 225, 265, '15% OFF', 'drinks', 'All', '/images/cat-spices.png'],
  ['moringa-drink', 'Organic Moringa & Lemon Detox Mix', '150 g', 195, 235, '17% OFF', 'drinks', 'All', '/images/hero-bg.png'],
  ['badam-saffron-mix', 'Organic Badam & Kashmiri Kesar Mix', '200 g', 280, 330, '15% OFF', 'drinks', 'All', '/images/prod-mixed-nuts.jpg'],
];

const LEGACY_CAT_REMAP = {
  dairy: { category: 'groceries', subcategory: 'Dairy & Paneer' },
  spices: { category: 'groceries', subcategory: 'Spices' },
  flours: { category: 'groceries', subcategory: 'Flours & Millets' },
  oils: { category: 'groceries', subcategory: 'Oils & Ghee' },
  pickles: { category: 'snacks', subcategory: 'Pickles & Chutneys' },
  drinks: { category: 'fresh-food', subcategory: 'Health Drinks & Mixes' },
};

const SUBCAT_DEFAULT = {
  groceries: 'Rice & Pulses',
  snacks: 'Healthy Snacks',
  'fresh-food': 'Fresh Meals',
  catering: 'Catering Packages',
};

EXTRA_CATEGORY_PRODUCTS.forEach(([id, name, weight, price, mrp, discount, category, subFilter, image], idx) => {
  PRODUCTS.push({
    id,
    name,
    weight,
    price,
    mrp,
    discount,
    category,
    subFilter,
    image,
    gallery: [image, '/images/cat-groceries.jpg', '/images/cat-fresh-food.jpg', '/images/prod-brown-rice.jpg'],
    about: `100% certified ${name} sourced directly from partner organic farms and packed hygienically to preserve natural nutrients and authentic taste.`,
    highlights: [
      { title: '100% Organic', desc: 'Certified chemical-free harvest', icon: 'sprout' },
      { title: 'Farm Direct', desc: 'Small-batch fresh sourcing', icon: 'grain' },
      { title: 'Freshly Packed', desc: 'Hygienic sealed packaging', icon: 'pack' },
    ],
    specs: { Weight: weight, Type: name, Storage: 'Cool & dry place' },
    featured: false,
    popularRank: 21 + idx,
  });
});

PRODUCTS.forEach((p) => {
  const mapped = LEGACY_CAT_REMAP[p.category];
  if (mapped) {
    p.subcategory = p.subcategory || mapped.subcategory;
    p.category = mapped.category;
  } else {
    p.subcategory = p.subcategory || SUBCAT_DEFAULT[p.category] || 'All';
  }
});

export function normalizeCategoryList(list = []) {
  const legacyIds = new Set(Object.keys(LEGACY_CAT_REMAP));
  const filtered = (Array.isArray(list) ? list : []).filter((c) => !legacyIds.has(c.id));
  return filtered.length ? filtered : ALL_CATEGORIES;
}

export function normalizeProductList(list = []) {
  return (Array.isArray(list) ? list : []).map((p) => {
    const mapped = LEGACY_CAT_REMAP[p.category];
    if (mapped) {
      return { ...p, category: mapped.category, subcategory: p.subcategory || mapped.subcategory };
    }
    return { ...p, subcategory: p.subcategory || SUBCAT_DEFAULT[p.category] || 'All' };
  });
}

export const ORDERS = [
  {
    id: 'OB12456',
    date: '15 Dec 2026, 11:24 AM',
    status: 'Delivered',
    mainImage: '/images/prod-brown-rice.jpg',
    thumbs: ['/images/prod-toor-dal.jpg', '/images/prod-mixed-nuts.jpg', '/images/prod-desi-ghee.jpg'],
    extraCount: 2,
    total: '₹1,280',
    subtitle: '(5 Items)',
    actionLabel: 'Buy Again',
    actionIcon: 'cart',
  },
  {
    id: 'OB12455',
    date: '12 Dec 2026, 04:10 PM',
    status: 'Shipped',
    mainImage: '/images/cat-snacks.jpg',
    thumbs: ['/images/cat-flours.jpg', '/images/cat-spices.png', '/images/prod-mixed-nuts.jpg'],
    extraCount: 1,
    total: '₹640',
    subtitle: '(4 Items)',
    actionLabel: 'Track Order',
    actionIcon: 'pin',
  },
  {
    id: 'OB12454',
    date: '10 Dec 2026, 02:00 PM',
    status: 'Processing',
    mainImage: '/images/cat-pickles.jpg',
    thumbs: ['/images/prod-toor-dal.jpg', '/images/prod-desi-ghee.jpg', '/images/cat-flours.jpg'],
    extraCount: 0,
    total: '₹520',
    subtitle: '(3 Items)',
    actionLabel: 'Order Details',
    actionIcon: 'clock',
  },
  {
    id: 'OB12453',
    date: '05 Dec 2026, 09:30 AM',
    status: 'Cancelled',
    mainImage: '/images/cat-catering.jpg',
    thumbs: [],
    extraCount: 0,
    total: '₹5,000',
    subtitle: '',
    description: 'Organic Catering – Event Order',
    actionLabel: 'View Details',
    actionIcon: 'none',
  },
];

export const ACCOUNT_STATS = [
  { id: 'orders', value: '12', label: 'Total Orders', bg: '#FFF3E4', iconColor: '#8A3B12', icon: 'box' },
  { id: 'wishlist', value: '4', label: 'Wishlist', bg: '#ECF6E2', iconColor: '#2E6B1E', icon: 'heart' },
  { id: 'coupons', value: '3', label: 'My Coupons', bg: '#ECF6E2', iconColor: '#2E6B1E', icon: 'percent' },
  { id: 'rewards', value: '250', label: 'Reward Points', bg: '#FFF3DC', iconColor: '#D98218', icon: 'coin' },
];

export const ACCOUNT_MENU = [
  { id: 'orders', title: 'My Orders', subtitle: 'Track, reorder or view past orders', icon: 'box', danger: false },
  { id: 'addresses', title: 'Saved Addresses', subtitle: 'Manage your delivery addresses', icon: 'pin', danger: false },
  { id: 'wishlist', title: 'Wishlist', subtitle: 'Your saved favourite products', icon: 'heart', danger: false },
  { id: 'coupons', title: 'My Coupons', subtitle: 'View and apply available offers', icon: 'coupon', danger: false },
  { id: 'rewards', title: 'Reward Points', subtitle: 'Your earned points and rewards', icon: 'coins', danger: false },
  { id: 'support', title: 'Help & Support', subtitle: 'Get assistance for your orders', icon: 'headphones', danger: false },
  { id: 'terms', title: 'Terms & Conditions', subtitle: '', icon: 'file', danger: false },
  { id: 'privacy', title: 'Privacy Policy', subtitle: '', icon: 'shield', danger: false },
  { id: 'logout', title: 'Logout', subtitle: '', icon: 'logout', danger: true },
];

export const BUSINESS_INFO = {
  name: 'Organic Bandi',
  tagline: 'Purity First, Quality Always.',
  address: 'Tellapur, Hyderabad – 502032, Telangana',
  phone: '+91 8179993229',
  email: 'support@organicbandi.in',
  hours: 'Mon – Sun: 8:00 AM – 9:00 PM',
  socials: {
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    youtube: 'https://www.youtube.com/',
    whatsapp: 'https://wa.me/918179993229',
  },
};

export const BOTTLE_PRODUCT_IDS = [
  'cold-pressed-oil',
  'groundnut-oil',
  'sesame-oil',
  'mustard-oil',
  'flaxseed-oil',
  'amla-tulsi-drink',
  'a2-farm-milk',
  'desi-ghee',
  'buffalo-ghee',
];

export const HOME_FAQS = [
  {
    q: 'What is Organic Bandi?',
    a: 'Organic Bandi is a farm-to-home organic food and grocery brand dedicated to delivering pure, chemical-free, and traditionally sourced kitchen essentials directly to your doorstep.',
  },
  {
    q: 'What types of products do you offer?',
    a: 'We offer organic groceries, unpolished dals & rice, cold-pressed oils, A2 dairy & bilona ghee, millets & stone-ground flours, traditional snacks, homemade pickles, spices, health mixes, fresh meals, and organic catering services.',
  },
  {
    q: 'How do you maintain product quality?',
    a: 'We partner directly with certified organic farms, process in small batches without synthetic preservatives or artificial colours, and pack in hygienic, airtight food-grade containers.',
  },
  {
    q: 'How can I place an order?',
    a: 'Browse any category or tap Shop, add your favourite organic items to your cart (or tap Buy Now on any product), select your delivery slot and address at Checkout, and place your order.',
  },
  {
    q: 'What payment methods are available?',
    a: 'You can pay seamlessly via UPI (Google Pay, PhonePe, Paytm), Debit/Credit Cards, or Cash on Delivery (COD).',
  },
  {
    q: 'Do you provide delivery across India?',
    a: 'We provide fast same-day and next-day delivery across Hyderabad (Tellapur, Gachibowli, Kondapur, Nallagandla, Madhapur) and ship pantry staples, oils, and pickles across India.',
  },
  {
    q: 'How can I track my order?',
    a: 'Open the My Orders tab from the bottom navigation bar to see real-time order statuses (Processing, Shipped, Delivered) and tap Track Order or Order Details.',
  },
  {
    q: 'How can I contact customer support?',
    a: 'You can call or WhatsApp us at +91 8179993229 or email support@organicbandi.in between 8:00 AM and 9:00 PM any day of the week.',
  },
];

export const DEFAULT_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Ananya Reddy',
    rating: 5,
    comment: 'Super fresh organic brown rice and A2 desi ghee! Delivery in Tellapur was right on time.',
    status: 'approved',
  },
  {
    id: 'rev-2',
    name: 'Karthik Rao',
    rating: 5,
    comment: 'Love the wood-pressed coconut and groundnut oils. Pure aroma just like traditional village oils.',
    status: 'approved',
  },
  {
    id: 'rev-3',
    name: 'Sneha Sharma',
    rating: 5,
    comment: 'Ordered organic snacks and toor dal—clean packaging and authentic homemade taste.',
    status: 'approved',
  },
  {
    id: 'rev-4',
    name: 'Ramesh Naidu',
    rating: 4,
    comment: 'Booked Organic Catering for our family function. Every guest appreciated the pure, healthy food!',
    status: 'approved',
  },
];
