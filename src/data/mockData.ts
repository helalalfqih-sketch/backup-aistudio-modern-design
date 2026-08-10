import { Product, Category, OrderStatus, NotificationItem } from '../types';
import { CATALOG_PART_1 } from './catalogPart1';
import { CATALOG_PART_2 } from './catalogPart2';

export const STORE_INFO = {
  name: 'INDEXES STORE | متجر إندكس',
  tagline: 'PREMIUM QUALITY',
  phone: '967771370740',
  whatsappNumber: '967771370740',
  formattedPhone: '+967 771 370 740',
  address: 'صنعاء - شارع بيون - مقابل صيدلية الرعاية الصحية',
  governorates: [
    'أمانة العاصمة (صنعاء)',
    'محافظة صنعاء',
    'عدن',
    'تعز',
    'إب',
    'الحديدة',
    'حضرموت (المكلا/سيئون)',
    'ذمار',
    'عمران',
    'حجة',
    'صعدة',
    'البيضاء',
    'شبوة',
    'المهرة',
    'مأرب',
    'لحج',
    'أبين'
  ],
  freeShippingThresholdYER: 30000,
  freeShippingThresholdSAR: 215,
};

export const MODERN_ELECTRONICS: Product[] = [
  {
    id: 'idx-elec-1',
    name: 'ساعة ذكية AMOLED Ultra 9 Max',
    subtitle: 'شاشة AMOLED مقاس 2.04 بوصة عالية الدقة',
    description: 'ساعة ذكية متطورة وفاخرة تتميز بشاشة AMOLED فائقة الوضوح ضد الخدش، تدعم المكالمات الصوتیة المباشرة عبر البلوتوث وتتبع كافة الأنشطة الرياضية ونبض القلب ونسبة الأكسجين، مقاومة للماء والسباحة مع بطارية تدوم حتى 8 أيام.',
    priceYER: 34000,
    originalPriceYER: 45000,
    discountBadge: 'خصم 24%',
    rating: 4.9,
    reviewsCount: 142,
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
    ],
    category: 'smartwatches',
    inStock: true,
    stockCount: 8,
    isBestSeller: true,
    isBestOffer: true,
    isFeatured: true,
    isNewArrival: true,
    specs: {
      'الشاشة': '2.04 بوصة AMOLED Super Retina',
      'البطارية': '480mAh (تدوم حتى 8 أيام)',
      'الاتصال': 'بلوتوث 5.3 (مكالمات صوتية HD)',
      'المقاومة للماء': 'IP68 مقاومة كاملة للماء',
      'الضمان': 'سنة كاملة من متجر إندكس'
    },
    colors: ['#000000', '#7B3FFF', '#C0C0C0']
  },
  {
    id: 'idx-elec-2',
    name: 'سماعات أذن لاسلكية Pro ANC الجيل الثالث',
    subtitle: 'إلغاء ضوضاء نشط متطور وشحن لاسلكي',
    description: 'سماعات لاسلكية احترافية بتقنية إلغاء الضوضاء النشط (ANC) والصوت المحيطي النقية مع ميكروفون مزدوج عالي الدقة للمكالمات الواضحة في أعتى الظروف، علبة شحن ذكية وبطارية تدوم حتى 32 ساعة.',
    priceYER: 25000,
    originalPriceYER: 32000,
    discountBadge: 'خصم 22%',
    rating: 4.8,
    reviewsCount: 118,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80'
    ],
    category: 'audio',
    inStock: true,
    isBestSeller: true,
    isFeatured: true,
    specs: {
      'عزل الضوضاء': 'نشط حتى 38dB',
      'البطارية': '7 ساعات متواصلة (32 ساعة مع العلبة)',
      'الشحن': 'USB-C وشحن لاسلكي سريع',
      'الضمان': 'سنة كاملة'
    },
    colors: ['#FFFFFF', '#100B1A', '#3B82F6']
  },
  {
    id: 'idx-elec-3',
    name: 'عطر العود الملكي الفاخر - إندكس إكسترا',
    subtitle: 'ثبات أسطوري وتركيز زيوت نادرة',
    description: 'تركيبة عطرية حصرية تجمع بين دهن العود الكمبودي المعتق ونفحات الورد الطائفي وعنبر الحوت الخالص. عطر فخم يمنحك حضوراً أسطورياً في المناسبات الرسمية مع ثبات يستمر لأكثر من 48 ساعة.',
    priceYER: 22000,
    originalPriceYER: 28000,
    discountBadge: 'خصم 21%',
    rating: 5.0,
    reviewsCount: 89,
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=800&q=80'
    ],
    category: 'perfumes',
    inStock: true,
    stockCount: 5,
    isBestOffer: true,
    isFeatured: true,
    specs: {
      'الحجم': '100 مل',
      'التركيز': 'Eau de Parfum مكثف جداً',
      'الثبات': 'أكثر من 48 ساعة متواصلة',
      'المنشأ': 'تركيبة خاصة حصرياً لمتجر إندكس'
    }
  },
  {
    id: 'idx-elec-4',
    name: 'ساعة رياضية تكتيكية Titanium GPS Ultra',
    subtitle: 'هيكل تيتانيوم وزجاج ياقوتي مضاد للصدمات',
    description: 'ساعة تكتيكية فائقة التحمل للمغامرات مع بوصلة بوصلة ثلاثية المحاور ومقياس ضغط جوي وارتفاع. هيكل من التيتانيوم الصلب، بطارية تعمل حتى 20 يوماً وتتبع كامل للخرائط والمسارات الرياضية.',
    priceYER: 54000,
    originalPriceYER: 68000,
    discountBadge: 'خصم 20%',
    rating: 4.9,
    reviewsCount: 95,
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
    ],
    category: 'smartwatches',
    inStock: true,
    isNewArrival: true,
    isFeatured: true,
    specs: {
      'المادة': 'تيتانيوم وزجاج ياقوتي غير قابل للخدش',
      'نظام GPS': 'مزدوج النطاق خماسي الأقمار',
      'مقاومة الماء': '100 متر (10 ATM)',
      'الضمان': 'سنتين'
    },
    colors: ['#000000', '#4B5563', '#D97706']
  },
  {
    id: 'idx-elec-5',
    name: 'سماعات رأس لاسلكية Studio Sound Max ANC',
    subtitle: 'صوت سينمائي عالي النقاوة مع عزل ضوضاء فعال',
    description: 'سماعات فوق الأذن احترافية توفر تجربة صوتية سينمائية بتقنية Hi-Res Audio ومحركات صوتية مقاس 40 مم. وسائد أذن مريحة من الذاكرة الرغوية وبطارية عملاقة تدوم حتى 50 ساعة متواصلة.',
    priceYER: 39500,
    originalPriceYER: 49000,
    discountBadge: 'خصم 19%',
    rating: 4.7,
    reviewsCount: 104,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80'
    ],
    category: 'audio',
    inStock: true,
    isBestSeller: true,
    specs: {
      'الصوت': 'Hi-Res Audio 40mm Drivers',
      'البطارية': '50 ساعة تشغيل متواصل',
      'الاتصال': 'بلوتوث 5.3 + كابل AUX',
      'الوزن': '240 جرام خفيف ومريح'
    },
    colors: ['#1A1A1A', '#Silver', '#2563EB']
  },
  {
    id: 'idx-elec-6',
    name: 'عطر لورد المسك الأبيض والبخور الفاخر',
    subtitle: 'نفحات مسكية ناعمة مع لمسة بخورية راقية',
    description: 'عطر فريد يمزج بين المسك الأبيض النقي والبخور الكمبودي الفاخر مع لمسات زهرية خفيفة. مثالي للاستخدام اليومي والمناسبات الخاصة للرجال والنساء.',
    priceYER: 24000,
    originalPriceYER: 30000,
    discountBadge: 'خصم 20%',
    rating: 4.9,
    reviewsCount: 67,
    image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=800&q=80',
    category: 'perfumes',
    inStock: true,
    specs: {
      'الحجم': '100 مل',
      'التركيز': 'Eau de Parfum',
      'الثبات': 'أكثر من 36 ساعة'
    }
  },
  {
    id: 'idx-elec-7',
    name: 'مكبر صوت بلوتوث RGB Party Boom 60W',
    subtitle: 'صوت جهير قوي جداً وإضاءة RGB تفاعلية',
    description: 'مكبر صوت محمول بقوة 60 واط مع إضاءة ديناميكية متعددة الألوان تتناغم مع الموسيقى. مقاوم للمياه IPX7، بطارية ضخمة 8000mAh تدوم 18 ساعة ومدخل ميكروفون للحفلات.',
    priceYER: 37500,
    originalPriceYER: 48000,
    discountBadge: 'خصم 22%',
    rating: 4.8,
    reviewsCount: 76,
    image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
    category: 'audio',
    inStock: true,
    isBestOffer: true,
    specs: {
      'القوة الصوتية': '60W RMS Pure Bass',
      'البطارية': '8000mAh (تيدوم 18 ساعة)',
      'المقاومة': 'IPX7 مضاد بالكامل للماء',
      'المنافذ': 'Bluetooth 5.3 / AUX / USB / SD'
    }
  },
  {
    id: 'idx-elec-8',
    name: 'شاحن ذكي سريع 120W GaN Turbo Multi-Port',
    subtitle: 'شحن 4 أجهزة بنفس الوقت بأقصى سرعة',
    description: 'شاحن جداري ذكي بتقنية نتريد الغاليوم (GaN III) المتطورة. يحتوي على 3 منافذ Type-C بقدرة 100W ومنفذ USB-A كوالكوم 3.0، يشحن اللابتوب والهواتف بأقصى درجات الأمان.',
    priceYER: 21000,
    originalPriceYER: 27000,
    discountBadge: 'خصم 22%',
    rating: 4.8,
    reviewsCount: 130,
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80',
    category: 'accessories',
    inStock: true,
    specs: {
      'القدرة القصوى': '120W Power Delivery 3.0',
      'المنافذ': '3x USB-C PD + 1x USB-A QC4',
      'تقنية الشحن': 'GaN III الموفرة للطاقة والمضادة للحرارة'
    }
  },
  {
    id: 'idx-elec-9',
    name: 'بروجكتر سينمائي ذكي 4K Ultra HD Portable',
    subtitle: 'شاشة سينمائية حتى 200 بوصة ونظام نظام أندرويد ذكي',
    description: 'جهاز عرض سينمائي محمول يدعم عرض بدقة 4K مع تركيز تلقائي وسماعات هيتشار مدمجة. يحتوي على واي فاي مزدوج وبلوتوث وتطبيقات نتفليكس ويوتيوب مدمجة.',
    priceYER: 68000,
    originalPriceYER: 85000,
    discountBadge: 'خصم 20%',
    rating: 4.9,
    reviewsCount: 52,
    image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80',
    category: 'accessories',
    inStock: true,
    isFeatured: true,
    specs: {
      'الدقة': '4K Ultra HD Supported (Native 1080p)',
      'السطوع': '900 ANSI Lumens',
      'النظام': 'Android 11.0 Smart TV',
      'حجم الشاشة': '40 - 200 بوصة'
    }
  },
  {
    id: 'idx-elec-10',
    name: 'طقم عطر وبخور إندكس VIP الملكي',
    subtitle: 'صندوق فاخر يحتوي على عطر ومعمول بخور ومبخرة',
    description: 'مجموعة هدايا حصرية فاخرة تشمل عطر عودي خاص 100 مل + قارورة معمول بخور دوسري معتق + مبخرة كريستالية فاخرة. الهدية الأرقى للأعراس والمناسبات.',
    priceYER: 45000,
    originalPriceYER: 58000,
    discountBadge: 'صندوق هدايا',
    rating: 5.0,
    reviewsCount: 48,
    image: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=800&q=80',
    category: 'perfumes',
    inStock: true,
    isNewArrival: true,
    specs: {
      'المحتويات': 'عطر 100مل + معمول بخور 50غ + مبخرة كريستال',
      'التغليف': 'صندوق خشبي مخملي مبطن بجلد فاخر'
    }
  },
  {
    id: 'idx-elec-11',
    name: 'ساعة ذكية للأطفال مع تتبع GPS ومكالمات فيديو',
    subtitle: 'أمان كامل لطفلك مع تحديد الموقع المباشر 4G',
    description: 'ساعة ذكية مخصصة للأطفال مزودة بشريحة SIM 4G، كاميرا لمكالمات الفيديو المباشرة، زر طوارئ SOS وتتبع دقيق للموقع عبر GPS لمنح الوالدين طمأنينة كاملة.',
    priceYER: 28000,
    originalPriceYER: 35000,
    discountBadge: 'خصم 20%',
    rating: 4.7,
    reviewsCount: 81,
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80',
    category: 'smartwatches',
    inStock: true,
    specs: {
      'الشريحة': 'دعم 4G VoLTE مع مكالمات فيديو',
      'التتبع': 'GPS + LBS + Wi-Fi دقيق جداً',
      'خاصية SOS': 'زر استغاثة فورية للوالدين',
      'المقاومة': 'IP67 مقاوم للماء والرذاذ'
    },
    colors: ['#2563EB', '#EC4899', '#10B981']
  },
  {
    id: 'idx-elec-12',
    name: 'كاميرا مراقبة خارجية بالذكاء الاصطناعي والطاقة الشمسية',
    subtitle: 'بدون أسلاك ولا كهرباء مع رؤية ليلية ملونة 2K',
    description: 'كاميرا مراقبة لاسلكية تعمل بالكامل بكتل اللوح الشمسي وبطارية ليثيوم قابلة لإعادة الشحن. كشف حركة بالذكاء الاصطناعي وترسل تنبيهات فورية للهاتف مع إنذار صوني وإضاءة.',
    priceYER: 38000,
    originalPriceYER: 48000,
    discountBadge: 'خصم 21%',
    rating: 4.8,
    reviewsCount: 63,
    image: 'https://images.unsplash.com/photo-1557324232-b8917d3c3dcb?auto=format&fit=crop&w=800&q=80',
    category: 'accessories',
    inStock: true,
    specs: {
      'الدقة': '2K Quad HD Ultra Clear',
      'الطاقة': 'لوح شمسي مدمج + بطارية 10000mAh',
      'الرؤية الليلية': 'ليلة ملونة بفضل كشاف LED المدمج',
      'الاتصال': 'Wi-Fi / شريحة SIM 4G'
    }
  }
];

export const PRODUCTS: Product[] = [
  ...MODERN_ELECTRONICS,
  ...CATALOG_PART_1,
  ...CATALOG_PART_2
];

const getCategoryCount = (catId: string) => {
  if (catId === 'all') return PRODUCTS.length;
  return PRODUCTS.filter(p => p.category === catId).length;
};

export const CATEGORIES: Category[] = [
  { id: 'all', name: 'الكل', icon: 'grid_view', count: PRODUCTS.length },
  { id: 'tools', name: 'أدوات ومعدات', icon: 'build', count: getCategoryCount('tools') },
  { id: 'automotive', name: 'مستلزمات السيارات', icon: 'directions_car', count: getCategoryCount('automotive') },
  { id: 'health_fitness', name: 'الصحة واللياقة', icon: 'fitness_center', count: getCategoryCount('health_fitness') },
  { id: 'home_appliances', name: 'أجهزة ومنزل', icon: 'kitchen', count: getCategoryCount('home_appliances') },
  { id: 'baby_kids', name: 'مستلزمات الأطفال', icon: 'child_care', count: getCategoryCount('baby_kids') },
  { id: 'smartwatches', name: 'ساعات ذكية', icon: 'watch', count: getCategoryCount('smartwatches') },
  { id: 'audio', name: 'سماعات وصوتيات', icon: 'headphones', count: getCategoryCount('audio') },
  { id: 'perfumes', name: 'عطور وبخور', icon: 'sanitizer', count: getCategoryCount('perfumes') },
  { id: 'accessories', name: 'إكسسوارات وهواتف', icon: 'smartphone', count: getCategoryCount('accessories') },
];

export const MOCK_ORDERS: OrderStatus[] = [
  {
    id: 'ord-101',
    orderNumber: 'IND-8921',
    customerName: 'أحمد عبدالله باوزير',
    phone: '771234567',
    governorate: 'أمانة العاصمة (صنعاء)',
    address: 'شارع حدة - بجانب مركز صخر التكنولوجي',
    items: [
      { productName: 'ساعة ذكية AMOLED Ultra 8', quantity: 1, price: 28000 },
      { productName: 'سماعات لاسلكية Pro ANC', quantity: 1, price: 21000 }
    ],
    totalPriceYER: 49000,
    status: 'out_for_delivery',
    statusLabel: 'جاري التوصيل الآن مع المندوب 🛵',
    date: '06 أغسطس 2026',
    paymentMethod: 'الدفع عند الاستلام (نقداً)'
  },
  {
    id: 'ord-102',
    orderNumber: 'IND-7734',
    customerName: 'سارة محمد الحيمي',
    phone: '779876543',
    governorate: 'عدن',
    address: 'المنصورة - حي ريمي - بجانب جولة الكراع',
    items: [
      { productName: 'عطر عود الملكي الفاخر', quantity: 2, price: 16800 }
    ],
    totalPriceYER: 33600,
    status: 'shipped',
    statusLabel: 'تم الشحن عبر مكتب التوصيل 🚚',
    date: '05 أغسطس 2026',
    paymentMethod: 'حساب بنك الكريمي (حاسب)'
  }
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'تخفيضات الكبرى وصلت! 🔥',
    message: 'خصم حقيقي يصل حتى 30% على جميع الساعات الذكية والسماعات لفترة محدودة.',
    time: 'منذ ساعتين',
    read: false,
    type: 'offer'
  },
  {
    id: 'notif-2',
    title: 'شحن مجاني إلى جميع المحافظات 🚚',
    message: 'اطلب الآن بقيمة 30,000 ريال يمني أو أكثر واحصل على شحن مجاني مباشر لباب بيتك.',
    time: 'منذ يوم واحد',
    read: true,
    type: 'offer'
  },
  {
    id: 'notif-3',
    title: 'طلبك رقم #IND-8921 خرج للتوصيل',
    message: 'سيقوم مندوب متجر إندكس بالتواصل معك خلال الساعات القادمة لتسليم الطلب.',
    time: 'منذ 3 ساعات',
    read: false,
    type: 'order'
  }
];

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    title: 'الساعات الذكية الأكثر مبيعاً 2026',
    subtitle: 'تقنيات متطورة، شاشة AMOLED وتصميم فاخر مقاوم للماء',
    badge: '🔥 عرض حاص لفترة محدودة',
    cta: 'تسوق الساعات الآن',
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1200&q=80',
    categoryId: 'smartwatches'
  },
  {
    id: 'slide-2',
    title: 'تشكيلة عطور العود والبخور الفاخرة',
    subtitle: 'ثبات يدوم طويلاً مع تركيبة عطرية يمنية ملكية مميزة',
    badge: '✨ أصالة وأناقة',
    cta: 'تصفح العطور',
    image: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=1200&q=80',
    categoryId: 'perfumes'
  },
  {
    id: 'slide-3',
    title: 'عزل الضوضاء الحقيقي وتجربة صوتية نقية',
    subtitle: 'سماعات Pro ANC مع ضمان لمدة سنة كاملة من متجر إندكس',
    badge: '🎧 خصم 25% اليوم',
    cta: 'اطلب سماعاتك',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
    categoryId: 'audio'
  }
];
