export interface ServiceDiscipline {
  index: string;
  id: string;
  title: string;
  summary: string;
  deliverables: string[];
  outcomeFocus: string;
}

export interface PricingTier {
  id: string;
  index: string;
  name: string;
  priceNgn: number;
  priceDisplay: string;
  rangeSummary: string;
  depositDisplay: string;
  depositAmount: number;
  timeline: string;
  idealFor: string;
  summary: string;
  includes: string[];
}

export interface PricingRangeItem {
  name: string;
  range: string;
  category: string;
  tierId: string;
}

export const servicesData: ServiceDiscipline[] = [
  {
    index: '01',
    id: 'web-design',
    title: 'Web Design',
    summary:
      'Distinctive visual identities and responsive interfaces structured around clarity, brand character, and effortless usability.',
    deliverables: [
      'Website design',
      'Responsive interfaces',
      'UI/UX design',
      'Landing pages',
      'Brand-aligned digital experiences',
    ],
    outcomeFocus: 'Designed from first principles so businesses never look like a generic template.',
  },
  {
    index: '02',
    id: 'web-development',
    title: 'Web Development',
    summary:
      'Clean, maintainable full-stack engineering connecting crisp frontend interactions with reliable backends, auth, and APIs.',
    deliverables: [
      'Frontend development',
      'Backend development',
      'Database integration',
      'Authentication systems',
      'API integration',
      'Responsive web applications',
    ],
    outcomeFocus: 'Built for speed, accessibility, and real-world reliability across devices.',
  },
  {
    index: '03',
    id: 'digital-products',
    title: 'Digital Products',
    summary:
      'End-to-end operational platforms tailored to how your business actually schedules, quotes, collects deposits, and serves customers.',
    deliverables: [
      'Booking systems',
      'Business management platforms',
      'Custom web applications',
      'Admin dashboards',
      'Interactive digital solutions',
    ],
    outcomeFocus: 'Complete systems engineered to replace manual chat friction with smooth workflows.',
  },
];

export const pricingTiers: PricingTier[] = [
  {
    id: 'brand-landing',
    index: '01',
    name: 'Brand Landing & Launch Site',
    priceNgn: 100000,
    priceDisplay: 'From ₦100,000',
    rangeSummary: '₦100k – ₦300k across Basic to Full Brand Launch',
    depositAmount: 50000,
    depositDisplay: '₦50,000 (50% to start)',
    timeline: '1–2 Weeks',
    idealFor: 'New businesses, campaigns, creators & clean launch sites',
    summary:
      'Calm, responsive brand presence with clear copy structure, WhatsApp routing, and search metadata.',
    includes: [
      'Basic Landing Page (₦100k – ₦150k)',
      'Premium Brand Website (₦150k – ₦220k)',
      'Brand Launch Website (₦220k – ₦300k)',
      'Mobile-first build & Vercel deployment',
    ],
  },
  {
    id: 'business-catalogue',
    index: '02',
    name: 'Business Website & Catalogue',
    priceNgn: 200000,
    priceDisplay: 'From ₦200,000',
    rangeSummary: '₦200k – ₦400k across Starter to Full Catalogue',
    depositAmount: 100000,
    depositDisplay: '₦100,000 (50% to start)',
    timeline: '2–3 Weeks',
    idealFor: 'Shops, restaurants, hardware suppliers & multi-service brands',
    summary:
      'Multi-page business website with filterable service or product menus and WhatsApp/email RFQ or order routing.',
    includes: [
      'Starter Business Website (₦200k – ₦280k)',
      'Business Website & Catalogue (₦280k – ₦400k)',
      'Structured WhatsApp / email order capture',
      'Analytics & SEO metadata setup',
    ],
  },
  {
    id: 'booking-platform',
    index: '03',
    name: 'Booking & Deposit Platform',
    priceNgn: 350000,
    priceDisplay: 'From ₦350,000',
    rangeSummary: '₦350k – ₦650k across Basic to Advanced Booking',
    depositAmount: 175000,
    depositDisplay: '₦175,000 (50% to start)',
    timeline: '3–4 Weeks',
    idealFor: 'Salons, beauty studios, sports clubs, clinics & lounges',
    summary:
      'Appointment or pitch scheduling platform with customer login, automated deposit calculation, and admin rate controls.',
    includes: [
      'Basic Booking Platform (₦350k – ₦450k)',
      'Advanced Booking Platform (₦450k – ₦650k)',
      'Paystack / transfer + deposit engine (e.g. 30%)',
      'Admin control panel & WhatsApp/email alerts',
    ],
  },
  {
    id: 'fullstack-app',
    index: '04',
    name: 'Full-Stack Web Application',
    priceNgn: 600000,
    priceDisplay: 'From ₦600,000',
    rangeSummary: '₦600k – ₦1.5m across Starter to Advanced Systems',
    depositAmount: 300000,
    depositDisplay: '₦300,000 (50% to start)',
    timeline: '4–6 Weeks',
    idealFor: 'Helpdesks, e-commerce checkouts, portals & multi-role ops',
    summary:
      'Custom web applications with relational databases, role-based dashboards, order tracking, and asset/SLA workflows.',
    includes: [
      'Starter Full-Stack Application (₦600k – ₦900k)',
      'Advanced Web Application (₦900k – ₦1.5m)',
      'Custom auth, roles & database schemas',
      'Payment checkout, QR passes & staff consoles',
    ],
  },
  {
    id: 'ai-product',
    index: '05',
    name: 'AI-Powered Web Product',
    priceNgn: 800000,
    priceDisplay: 'From ₦800,000',
    rangeSummary: '₦800k – ₦2m+ depending on model & workflow scope',
    depositAmount: 400000,
    depositDisplay: '₦400,000 (50% to start)',
    timeline: '4–8 Weeks',
    idealFor: 'AI SaaS products, smart assistants & interactive AI tools',
    summary:
      'End-to-end AI web software featuring structured LLM workflows, custom interfaces, accounts, and backend orchestration.',
    includes: [
      'AI-Powered Product (₦800k – ₦2m+)',
      'Structured Gemini / AI backend integration',
      'Interactive multi-mode product UX',
      'Production deployment & post-launch support',
    ],
  },
];

export const pricingBreakdown: PricingRangeItem[] = [
  { name: 'Basic Landing Page', range: '₦100k – ₦150k', category: 'Landing & Brand', tierId: 'brand-landing' },
  { name: 'Premium Brand Website', range: '₦150k – ₦220k', category: 'Landing & Brand', tierId: 'brand-landing' },
  { name: 'Brand Launch Website', range: '₦220k – ₦300k', category: 'Landing & Brand', tierId: 'brand-landing' },
  { name: 'Starter Business Website', range: '₦200k – ₦280k', category: 'Business & Catalogue', tierId: 'business-catalogue' },
  { name: 'Business Website & Catalogue', range: '₦280k – ₦400k', category: 'Business & Catalogue', tierId: 'business-catalogue' },
  { name: 'Basic Booking Platform', range: '₦350k – ₦450k', category: 'Booking & Deposits', tierId: 'booking-platform' },
  { name: 'Advanced Booking Platform', range: '₦450k – ₦650k', category: 'Booking & Deposits', tierId: 'booking-platform' },
  { name: 'Starter Full-Stack Application', range: '₦600k – ₦900k', category: 'Full-Stack Apps', tierId: 'fullstack-app' },
  { name: 'Advanced Web Application', range: '₦900k – ₦1.5m', category: 'Full-Stack Apps', tierId: 'fullstack-app' },
  { name: 'AI-Powered Product', range: '₦800k – ₦2m+', category: 'AI Products', tierId: 'ai-product' },
];

export const processPhases = [
  {
    step: '01',
    title: 'Discovery & Architecture',
    detail:
      'Understanding business constraints, customer journeys, and operational workflows before writing a single line of interface code.',
  },
  {
    step: '02',
    title: 'Design Systems & Prototyping',
    detail:
      'Establishing typography, spatial rhythm, and interactive prototypes that feel intentional on desktop and mobile alike.',
  },
  {
    step: '03',
    title: 'Full-Stack Engineering',
    detail:
      'Building frontend interfaces, database schemas, payment or notification integrations, and role-based dashboards in cohesive TypeScript.',
  },
  {
    step: '04',
    title: 'Verification & Launch',
    detail:
      'Rigorous cross-device testing, SEO metadata setup, performance tuning, and production deployment ready to scale.',
  },
];
