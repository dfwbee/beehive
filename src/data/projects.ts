export type ProjectStatus = 'live' | 'in-development';

export interface ProjectVisualScreen {
  label: string;
  caption: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  slug: string;
  index: string;
  title: string;
  category: string;
  status: ProjectStatus;
  statusLabel: string;
  year: string;
  locationOrDomain: string;
  shortDescription: string;
  liveUrl?: string;
  heroImage: string;
  heroImageAlt: string;
  paletteReference: string[];
  overview: string;
  problem: string;
  objectives: string[];
  role: string[];
  designApproach: string;
  developmentApproach: string;
  technologies: string[];
  implementedFeatures: string[];
  plannedFeatures?: string[];
  visualBreakdown: ProjectVisualScreen[];
}

export const projectsData: ProjectItem[] = [
  {
    id: 'is-it-me',
    slug: 'is-it-me',
    index: '01',
    title: 'Is It Me?',
    category: 'AI-powered web application',
    status: 'live',
    statusLabel: 'Live',
    year: '2026',
    locationOrDomain: 'Conversational AI',
    shortDescription:
      'An interactive AI conflict court with Standard Verdict, Courtroom Mode, and WhatsApp Chat Analyzer for balanced interpersonal perspective.',
    liveUrl: 'https://isitme.vercel.app/',
    heroImage: '/assets/aistudio/Screenshot_2026-11-30_at_10.14.14_aeb6292a.png',
    heroImageAlt: 'Live screenshot of Is It Me AI conflict court application',
    paletteReference: ['#0D111C', '#F4F1EA', '#C9A45C'],
    overview:
      'Is It Me? is a live, anonymous AI-assisted perspective engine built to unpack everyday romantic, friendship, family, workplace, and roommate disagreements. It combines three dedicated modes — Standard Verdict, Courtroom Mode, and Chat Analyzer — inside a calm dark interface.',
    problem:
      'When people are caught inside a disagreement, venting to friends often reinforces one-sided bias. Users needed an immediate, private space where they could lay out a conflict or paste a chat transcript and receive structured perspective without account sign-up walls.',
    objectives: [
      'Provide zero-friction anonymous access without forcing login before first value.',
      'Offer three distinct reasoning formats: Standard Verdict, Courtroom Mode (Prosecution, Defense, Final Judgment, Sentence), and WhatsApp Chat Analyzer.',
      'Give users control over relationship context and verdict tone before generating analysis.',
      'Present dual-party perspectives clearly so the output feels sharp and fair.',
    ],
    role: [
      'Product concept, UX flow architecture, and dark editorial interface design',
      'Frontend state machine for mode selection, intake, loading, and verdict screens',
      'Prompt engineering for Standard, Courtroom, and Chat Analyzer outputs',
      'Serverless API integration and Vercel production deployment',
    ],
    designApproach:
      'Built on a deep midnight canvas with high-contrast cream typography and warm rose-gold italic emphasis. The landing view leads straight into the three core analysis cards with minimal visual friction.',
    developmentApproach:
      'Engineered as a responsive single-page web application with explicit screen-state transitions, real-time character counting up to 2,000 characters, relationship/tone controls, and structured AI inference endpoints.',
    technologies: [
      'HTML5 & Modular CSS',
      'JavaScript / TypeScript',
      'AI Inference API Integration',
      'Structured Prompt Architecture',
      'Vercel Serverless Hosting',
    ],
    implementedFeatures: [
      'Three entry modes: Standard Verdict, Courtroom Mode (Prosecution · Defense · Final Judgment · Sentence), and WhatsApp Chat Analyzer',
      'Five relationship context presets: Romantic, Friendship, Family, Workplace, and Roommates',
      'Three selectable verdict tones: Brutal, Balanced, and Gentle',
      '2,000-character guided input with live character counter and validation',
      'Staged analysis loading indicator and side-by-side You vs. Them result breakdown',
    ],
    visualBreakdown: [
      {
        label: 'Three Analysis Modes',
        caption: 'Tailored entry workflows for how users document an interpersonal dispute.',
        items: [
          'Standard Verdict · Full AI breakdown of a situation',
          'Courtroom Mode · Prosecution, Defense, Final Judgment & Sentence',
          'Chat Analyzer · Pasted WhatsApp conversation analysis',
        ],
      },
      {
        label: 'Contextual Calibration',
        caption: 'Controls that shape how the AI weighs boundaries and communication cues.',
        items: [
          'Relationship · Romantic / Friendship / Family / Workplace / Roommates',
          'Tone Engine · Brutal / Balanced / Gentle',
        ],
      },
    ],
  },
  {
    id: 'toks-n-trays',
    slug: 'toks-n-trays',
    index: '02',
    title: "Toks 'N' Trays",
    category: 'Food and lifestyle brand website',
    status: 'live',
    statusLabel: 'Live',
    year: '2026',
    locationOrDomain: 'Ibadan, Nigeria',
    shortDescription:
      'A full-stack culinary storefront and order-tracking platform for handmade Nigerian soups, stews, and stone-baked pizzas.',
    liveUrl: 'https://www.toksntrays.com/',
    heroImage: '/assets/aistudio/Screenshot_2026-11-30_at_10.14.39_cb668272.png',
    heroImageAlt: "Live screenshot of Toks 'N' Trays culinary e-commerce homepage",
    paletteReference: ['#0D0C0C', '#F2B5C8', '#ECE8DD'],
    overview:
      "Toks 'N' Trays brings homemade luxury to Ibadan through slow-simmered Nigerian soups, stew collections, and stone-baked pizzas delivered in sealed trays. The platform converts social-media demand into a structured e-commerce and live order-tracking experience.",
    problem:
      'Food brands operating solely through social DMs lose time answering repetitive menu, pricing, delivery fee, and order-status questions. The brand needed a cohesive storefront where customers could browse, pay online, and track fulfillment.',
    objectives: [
      'Showcase Soup Bowls, Stew Collections, and Stone-Baked Pizzas with luxury editorial styling.',
      'Support customer accounts alongside streamlined ordering and cart persistence.',
      'Integrate Paystack inline payments with transparent delivery calculation at checkout.',
      'Provide live order tracking by ID, customer assistance widget, and an internal admin route.',
    ],
    role: [
      'Brand-aligned UI/UX design and responsive storefront layout',
      'Frontend application engineering with React Router and cart state management',
      'Backend integration for customer accounts, orders, and Paystack checkout',
      'Admin management views and live order tracking workflow',
    ],
    designApproach:
      'Anchored by moody culinary photography, serif display headlines ("Made With Love, Served On A Tray"), thin geometric framing, and blush-pink action buttons that give homemade meals a luxury hospitality presence.',
    developmentApproach:
      'Built as a multi-route React SPA paired with Paystack inline payment initialization, persistent cart drawer state, customer account routes (/login, /signup, /account), order tracking (/track/:orderId), and an /admin console.',
    technologies: [
      'React & TypeScript',
      'React Router',
      'Paystack Inline Checkout',
      'Supabase / Order Backend',
      'Responsive CSS / Tailwind',
    ],
    implementedFeatures: [
      'Categorized culinary catalog covering Soup Bowls, Stew Collection, and Stone-Baked Pizzas',
      'Interactive slide-out cart drawer with quantity updates and subtotal calculation',
      'Paystack inline card/transfer checkout plus WhatsApp ordering support',
      'Customer registration, login, password reset, and personal account history',
      'Order confirmation, public order ID tracking (/track/:orderId), and /admin management',
    ],
    visualBreakdown: [
      {
        label: 'Storefront Routes',
        caption: 'Structured customer journey from discovery to post-purchase tracking.',
        items: ['/menu · Categorized dishes', '/checkout · Paystack & delivery calculation'],
      },
      {
        label: 'Fulfillment & Operations',
        caption: 'Dedicated tracking and administration surfaces built into the same platform.',
        items: ['/track/:orderId · Order status lookup', '/admin · Order & catalog management'],
      },
    ],
  },
  {
    id: 'smart-it-helpdesk',
    slug: 'smart-it-helpdesk',
    index: '03',
    title: 'Smart IT Helpdesk',
    category: 'Enterprise ticketing & asset platform',
    status: 'live',
    statusLabel: 'Live',
    year: '2026',
    locationOrDomain: 'IT Operations & SLA',
    shortDescription:
      'A role-based Next.js IT helpdesk for logging support requests, tracking SLA time limits by priority, and managing hardware assets.',
    liveUrl: 'https://supporthub-nu.vercel.app/',
    heroImage: '/assets/aistudio/Screenshot_2026-11-16_at_11.06.10_36bc234d.png',
    heroImageAlt: 'Live screenshot of Smart IT Helpdesk split login and radar interface',
    paletteReference: ['#1C1B18', '#F6F1E7', '#B85A3A'],
    overview:
      'Smart IT Helpdesk (SupportHub) is a production Next.js IT service management application designed to keep internal support requests accountable. Users sign in to log tickets and monitor only their own requests, while IT staff manage the priority queue, SLA timers, and asset inventory.',
    problem:
      'Internal IT requests sent through ad-hoc chats frequently get buried without ownership, priority deadlines, or visibility into hardware inventory. Teams needed one structured queue with automatic overdue detection.',
    objectives: [
      'Separate end-user ticket visibility from staff queue administration cleanly.',
      'Enforce priority-based SLA time limits with live overdue detection.',
      'Give IT staff a real-time overview of Open, In Progress, Resolved, and Overdue tickets.',
      'Track organizational hardware assets alongside support tickets.',
    ],
    role: [
      'Information architecture and split-screen editorial/operational UI design',
      'Next.js frontend engineering with Auth, Tickets, Assets, and Notifications providers',
      'Role-based ticket filtering and SLA overdue calculation logic',
      'Production deployment and optimization on Vercel',
    ],
    designApproach:
      'Uses a distinctive split-screen onboarding canvas pairing a deep charcoal telemetry radar panel ("Log it. Track it. Close it.") with a warm stone authentication card, carrying terracotta and charcoal hierarchy into the ticket dashboard.',
    developmentApproach:
      'Built on Next.js with modular React context providers (`AuthProvider`, `TicketsProvider`, `AssetsProvider`, `NotificationsProvider`), priority SLA deadline tracking, staff assignment sorting, and live queue refresh.',
    technologies: [
      'Next.js (App Router)',
      'React & TypeScript',
      'Role-Based Auth & Providers',
      'SLA Priority Engine',
      'Vercel Deployment',
    ],
    implementedFeatures: [
      'User sign-up, sign-in, and scoped personal ticket visibility',
      'Priority-driven SLA time limits with automatic overdue flagging',
      'Operational metrics dashboard tracking Total, Open, In Progress, Resolved, and Overdue counts',
      'Staff queue management, ticket assignment, and quick ticket creation (/tickets?new=1)',
      'Integrated IT asset tracking and real-time notifications',
    ],
    visualBreakdown: [
      {
        label: 'Queue & SLA Engine',
        caption: 'Live operational breakdown across ticket lifecycle states.',
        items: [
          'Ticket States · Open / In Progress / Resolved',
          'SLA Monitor · Priority time limits with overdue alerting',
        ],
      },
      {
        label: 'Role Separation',
        caption: 'Clean access boundaries between staff operators and requesters.',
        items: [
          'Requesters · Log tickets and track personal submissions',
          'IT Staff · Manage unassigned queue, assignees, and IT assets',
        ],
      },
    ],
  },
  {
    id: '5startech-communication',
    slug: '5startech-communication',
    index: '04',
    title: '5Startech Communication',
    category: 'Technology business website',
    status: 'live',
    statusLabel: 'Live',
    year: '2026',
    locationOrDomain: 'Lagos, Nigeria',
    shortDescription:
      'A structured enterprise hardware showcase and rapid RFQ quotation portal for a Lagos computing, printer, and CCTV surveillance provider.',
    liveUrl: 'https://5startechcommunication.vercel.app/',
    heroImage: '/assets/aistudio/Screenshot_2026-11-30_at_10.14.55_c41c8383.png',
    heroImageAlt: 'Live screenshot of 5Startech Communication enterprise hardware website',
    paletteReference: ['#0F172A', '#FFFFFF', '#1E40AF'],
    overview:
      '5Startech Communication supplies new and certified Grade A+ refurbished business laptops, office desktops, laser printers, Hikvision CCTV/NVR surveillance, and structured cabling across Lagos and Nigeria. The website pairs CAC-verified corporate credibility with direct technical RFQ routing.',
    problem:
      'Corporate IT buyers in Lagos rarely purchase multi-unit laptops or CCTV installations via blind automated carts — they need exact specs, written warranty terms, pro-forma invoices, and direct access to engineering technicians.',
    objectives: [
      'Present computing hardware, printers, CCTV/NVR arrays, and chip-level repair services clearly.',
      'Highlight CAC registration, FIRS TIN compliance, and same-day Lagos dispatch.',
      'Replace generic contact forms with a structured RFQ modal tied to specific hardware.',
      'Route pre-filled quote requests straight to the WhatsApp Technical Desk or Email.',
    ],
    role: [
      'Information architecture and technical B2B interface design',
      'Frontend engineering in React, TypeScript, and Tailwind CSS',
      'Structured RFQ modal state & WhatsApp/Email payload formatting',
      'Admin route architecture and Vercel deployment',
    ],
    designApproach:
      'Anchored in crisp technical typography (Archivo, IBM Plex Sans, and IBM Plex Mono) with high-contrast light and dark modes, procurement highlight tabs (Workstations, CCTV & NVR, Networking), and direct WhatsApp technical desk access.',
    developmentApproach:
      'Built as a responsive React application featuring context-managed light/dark theming, pre-filled RFQ modal state tied to hardware items, quantity/timeline selectors, and a lazy-loaded admin portal route.',
    technologies: [
      'React & TypeScript',
      'Tailwind CSS',
      'Light/Dark Theme Context',
      'WhatsApp & Email RFQ Routing',
      'Vercel Deployment',
    ],
    implementedFeatures: [
      'Commercial procurement highlights with category tabs (Workstations, CCTV & NVR, Networking)',
      'Hardware catalog across Dell Latitude, HP EliteBook, OptiPlex, Printers, and CCTV/NVR',
      'Context-aware RFQ modal capturing quantity (1 to 15+ corporate fleet), timeline, and Lagos address',
      'One-click formatted quote dispatch to WhatsApp Technical Desk or Email',
      'Theme switcher and lazy-loaded admin portal route',
    ],
    visualBreakdown: [
      {
        label: 'Quote Qualification Flow',
        caption: 'Captures real procurement parameters rather than simulating checkout.',
        items: [
          'Item pre-fill · Hardware model or CCTV channel count',
          'Scale & Timeline · Single unit to Corporate Fleet · Same-day / 48-72h',
        ],
      },
      {
        label: 'Dispatch Channels',
        caption: 'Routes validated inquiries straight to human technicians.',
        items: ['WhatsApp Technical Desk · Pre-serialized RFQ', 'Direct Email · Structured inquiry'],
      },
    ],
  },
  {
    id: 'dants-arena',
    slug: 'dants-arena',
    index: '05',
    title: 'Dants Arena',
    category: 'Sports and booking platform',
    status: 'live',
    statusLabel: 'Live',
    year: '2026',
    locationOrDomain: 'Abeokuta, Ogun State',
    shortDescription:
      'A digital pitch-booking and facility platform for Abeokuta’s premier 5-a-side football arena with slot scheduling and QR reception check-in.',
    liveUrl: 'https://thedantsarena.com.ng/',
    heroImage: '/assets/aistudio/Screenshot_2026-11-30_at_10.15.09_7a5660c5.png',
    heroImageAlt: 'Live screenshot of Dants Arena 5-a-side football booking platform',
    paletteReference: ['#090D0A', '#00E676', '#FFFFFF'],
    overview:
      'Dants Arena is a premier 5-a-side football and recreation facility in Abeokuta, Ogun State. The platform digitizes pitch discovery, player registration, slot booking, online payment, and QR-verified arrival check-in while outlining upcoming facility phases.',
    problem:
      'Managing daily pitch hours from 6:00 AM to 10:00 PM over phone calls leads to double-bookings, slow transfer verification, and reception bottlenecks when teams arrive to play.',
    objectives: [
      'Communicate facility standards clearly, separating active amenities from upcoming phases.',
      'Guide players through a 4-step booking flow: Sign Up, Pick Slot, Pay Online, Show QR & Play.',
      'Provide registered players with a dedicated dashboard for managing reservations.',
      'Create a high-energy athletic identity with custom pitch geometry.',
    ],
    role: [
      'Visual direction, athletic typography, and custom pitch diagram design',
      'Frontend marketing experience and interactive login/signup modal flows',
      'Player dashboard, real-time slot booking logic, and QR pass workflow',
      'Backend integration and production domain deployment',
    ],
    designApproach:
      'Built on a deep stadium black canvas with kinetic neon-emerald outline typography ("PLAY HARD. WIN LOUDER."), perspective pitch grid lines, and crisp facility status badges separating active amenities from upcoming expansions.',
    developmentApproach:
      'Built a fast marketing and booking entry experience paired with a /dashboard route for authenticated players, modal onboarding, real-time date/time slot selection, online checkout, and QR reception pass generation.',
    technologies: [
      'HTML5, CSS3 & JavaScript',
      'Custom SVG Pitch Architecture',
      'User Auth & Dashboard Routing (/dashboard)',
      'Online Payment & QR Check-In Flow',
    ],
    implementedFeatures: [
      'Facility breakdown separating Available Now vs. Opening Soon amenities',
      'Operating schedule clarity (6:00 AM – 10:00 PM daily) and Abeokuta venue details',
      'Authentication modals (Log In / Join Now) and player /dashboard route',
      'Four-step booking architecture: Account creation, slot picking, online payment, and QR reception pass',
    ],
    visualBreakdown: [
      {
        label: '4-Step Player Journey',
        caption: 'Eliminates manual phone booking from registration to kick-off.',
        items: [
          '01 Account · Quick signup',
          '02 Slot Picker · Real-time availability',
          '03 Online Pay · Card or transfer',
          '04 QR Check-In · Scan at reception',
        ],
      },
      {
        label: 'Facility Roadmap Clarity',
        caption: 'Transparent distinction between active and upcoming venue phases.',
        items: ['Active · 5-A-Side LED Astroturf Pitch & Parking', 'Upcoming · Gym, Lounge, Viewing Center & Bar'],
      },
    ],
  },
  {
    id: 'jojo-esthetiques',
    slug: 'jojo-esthetiques',
    index: '06',
    title: 'Jojo Esthetiques',
    category: 'Beauty appointment and booking platform',
    status: 'in-development',
    statusLabel: 'In development',
    year: 'In Progress',
    locationOrDomain: 'Nail Studio Platform',
    shortDescription:
      'A specialized nail studio booking application engineered around admin-controlled pricing, automated 30% deposit math, and multi-channel client alerts.',
    heroImage: '/assets/aistudio/Screenshot_2026-11-30_at_13.50.55_85108c33.png',
    heroImageAlt:
      'Live preview screenshot of Jojo Esthetiques nail studio booking and client sign-in interface',
    paletteReference: ['#F9F2EE', '#6D2234', '#E8D8D2'],
    overview:
      'Jojo Esthetiques is an active full-stack build designed for a modern nail studio that needs structured appointment commitments rather than casual DM inquiries. Note: This platform is currently in development and not yet publicly launched.',
    problem:
      'Beauty studios frequently face last-minute cancellations and pricing confusion across nail lengths and add-on treatments. Collecting partial deposits manually via chat creates reconciliation errors.',
    objectives: [
      'Let clients browse nail services, select lengths/options, and book available time slots independently.',
      'Calculate a mandatory 30% booking deposit dynamically from admin-managed service rates.',
      'Give the studio administrator direct control over services, pricing tiers, and booking schedules.',
      'Automate booking confirmations and reminders across Email and WhatsApp.',
    ],
    role: [
      'Product architecture, data modeling, and UI/UX design',
      'Frontend customer booking flow and pricing/deposit calculation logic',
      'Authentication architecture and customer/admin dashboard engineering',
      'Notification workflow planning for Email and WhatsApp triggers',
    ],
    designApproach:
      'Calm, tactile editorial styling where service rows pair duration, base rate, and instant 30% deposit visibility in tabular numerals — for example, ₦9,000 long nails automatically surfaces a ₦2,700 deposit.',
    developmentApproach:
      'Architected around a single source of truth for service pricing managed by the admin dashboard. Updating a rate immediately propagates to the public catalog and 30% deposit calculation engine.',
    technologies: [
      'React & TypeScript',
      'Supabase Auth & Database',
      'Dynamic Deposit Calculation Engine',
      'Admin Management Console',
      'Email & WhatsApp Notification Hooks',
    ],
    implementedFeatures: [
      'Product architecture, booking UX wireframes, and interface system',
      'Interactive 30% deposit calculation model (e.g. ₦9,000 service → ₦2,700 deposit)',
      'Service catalog data model and admin/customer role separation',
    ],
    plannedFeatures: [
      'Customer registration, login, and personal appointment history dashboard',
      'Live time-slot availability calendar and conflict prevention',
      'Admin dashboard for real-time service creation, price updates, and booking status control',
      'Automated Email and WhatsApp confirmation & reminder dispatch',
    ],
    visualBreakdown: [
      {
        label: 'Planned Deposit Engine',
        caption: 'Transparent automated math ensures zero ambiguity at checkout.',
        items: [
          'Example · Long Nails set priced at ₦9,000',
          'Calculated 30% Deposit · ₦2,700 due to lock slot (₦6,300 balance at studio)',
        ],
      },
      {
        label: 'Dual-Role Dashboards (In Development)',
        caption: 'Planned separation between client self-service and studio administration.',
        items: [
          'Customer · Book, view upcoming visits & deposit receipts',
          'Admin · Edit service prices, manage slots & trigger notifications',
        ],
      },
    ],
  },
  {
    id: 'omera',
    slug: 'omera',
    index: '07',
    title: 'OMÉRA',
    category: 'Fashion, bespoke commerce, and digital brand experience',
    status: 'in-development',
    statusLabel: 'In development',
    year: 'In Progress',
    locationOrDomain: 'Bespoke Fashion Atelier',
    shortDescription:
      'A bespoke luxury fashion house experience uniting seasonal lookbooks, client measurement profiles, AI-assisted design ideation, and QR atelier passes.',
    heroImage: '/assets/aistudio/Screenshot_2026-11-30_at_13.51.46_42f067b4.png',
    heroImageAlt:
      'Live preview screenshot of OMÉRA fashion atelier sign-in and consultation portal',
    paletteReference: ['#E8BFC4', '#F6F1E7', '#1B3A2B'],
    overview:
      'OMÉRA is an ongoing digital brand and bespoke atelier platform crafted around a distinctive pink, cream, and forest green visual identity. Currently in development, the platform bridges editorial fashion storytelling with practical bespoke tailoring workflows.',
    problem:
      'Bespoke fashion brands often split their presence awkwardly between static portfolio websites and scattered spreadsheets for client measurements, fitting dates, and custom garment notes.',
    objectives: [
      'Create an editorial fashion homepage and curated seasonal lookbook worthy of a luxury house.',
      'Digitize bespoke client profiles, body measurements, and private consultation bookings.',
      'Introduce an AI-assisted design studio to help clients explore silhouette and fabric directions.',
      'Issue client-specific QR codes linking physical atelier visits directly to digital fitting records.',
    ],
    role: [
      'Creative direction, visual system (pink, cream, forest green), and editorial layout',
      'Frontend experience design for collections, lookbook, and bespoke studio',
      'Full-stack architecture for client measurement profiles and admin workflows',
      'QR code identity linking and AI-assisted design studio integration',
    ],
    designApproach:
      'Anchored in high-fashion monograph proportions — generous margins, expressive editorial serif titles, and a disciplined palette balancing soft pink, warm cream, and deep forest green.',
    developmentApproach:
      'Structured into modular domains: public editorial discovery (Homepage, Collections, Lookbook), bespoke client workspace (Measurements, Consultation Booking, Client QR Pass), AI-assisted design exploration, and an internal atelier Admin Dashboard.',
    technologies: [
      'React & TypeScript',
      'Editorial Motion & Lookbook Architecture',
      'Supabase Client Profile & Measurement DB',
      'QR Code Pass Generation',
      'AI-Assisted Design Studio Module',
    ],
    implementedFeatures: [
      'Brand visual direction and pink, cream, and forest green design language',
      'Editorial homepage, collections, and lookbook layout prototypes',
      'Data architecture for bespoke client measurement records and QR pass mapping',
    ],
    plannedFeatures: [
      'Live client portal with saved body measurements and fitting history',
      'Bespoke Studio & AI-assisted garment design exploration workspace',
      'Private consultation booking flow and automated client-specific QR code generation',
      'Atelier Admin Dashboard for managing collections, client profiles, and fitting schedules',
    ],
    visualBreakdown: [
      {
        label: 'Atelier Visual System',
        caption: 'Distinctive three-tone palette guiding both editorial and utility views.',
        items: ['Rose Pink · Editorial warmth', 'Warm Cream · Canvas clarity', 'Forest Green · Architectural depth'],
      },
      {
        label: 'Planned Bespoke Modules (In Development)',
        caption: 'Uniting digital client records with in-person atelier fittings.',
        items: [
          'Client Profiles · Saved measurements & consultation booking',
          'QR Pass & AI Studio · Scannable fitting ID & garment ideation',
        ],
      },
    ],
  },
];

export function getProjectBySlug(slug: string | undefined): ProjectItem | undefined {
  if (!slug) return undefined;
  return projectsData.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string) {
  const idx = projectsData.findIndex((p) => p.slug === slug);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  const prev = projectsData[(idx - 1 + projectsData.length) % projectsData.length];
  const next = projectsData[(idx + 1) % projectsData.length];
  return { prev, next };
}
