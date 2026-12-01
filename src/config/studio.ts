export interface SocialLink {
  label: string;
  href: string;
  handle: string;
}

export interface NavItem {
  label: string;
  to: string;
}

export interface BankTransferDetails {
  bankName: string;
  accountNumber: string;
  accountName: string;
}

export interface StudioConfig {
  name: string;
  legalName: string;
  principalName: string;
  tagline: string;
  originLine: string;
  audienceLine: string;
  location: string;
  availability: string;
  email: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  bankTransfer: BankTransferDetails;
  skills: string[];
  contactFormEndpoint: string;
  socials: SocialLink[];
  navLinks: NavItem[];
  seo: {
    siteName: string;
    defaultTitle: string;
    defaultDescription: string;
  };
}

/**
 * Central Studio Configuration
 * Update studio name, contact details, bank transfer info, or social URLs here.
 */
export const studioConfig: StudioConfig = {
  name: 'BEE HIVE',
  legalName: 'BEE HIVE Digital Studio',
  principalName: 'Akingbehin Bibioluwa',
  tagline: 'Independent digital design and full-stack product engineering.',
  originLine: 'INDEPENDENT DIGITAL STUDIO · NIGERIA / WORLDWIDE',
  audienceLine:
    'Built for salons, restaurants, sports clubs, shops, and ambitious brands ready to run smoothly online.',
  location: 'Nigeria · Working Worldwide',
  availability: 'Accepting new client builds',
  email: 'bibakingbehin@gmail.com',
  whatsappNumber: '2348142377233',
  whatsappDisplay: '0814 237 7233',
  whatsappUrl:
    'https://wa.me/2348142377233?text=Hello%20BEE%20HIVE%2C%20I%20would%20like%20to%20book%20a%20call%20to%20discuss%20a%20project.',
  bankTransfer: {
    bankName: 'Moniepoint',
    accountNumber: '8142377233',
    accountName: 'Akingbehin Bibioluwa',
  },
  skills: [
    'React',
    'Next.js',
    'TypeScript',
    'Supabase',
    'Paystack',
    'Node.js & Express',
    'Tailwind CSS',
    'Three.js',
    'Gemini AI',
  ],
  contactFormEndpoint: import.meta.env.VITE_CONTACT_FORM_ENDPOINT ?? '',
  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/dfwbee',
      handle: 'github.com/dfwbee',
    },
    {
      label: 'WhatsApp',
      href: 'https://wa.me/2348142377233',
      handle: '0814 237 7233',
    },
    {
      label: 'Email',
      href: 'mailto:bibakingbehin@gmail.com',
      handle: 'bibakingbehin@gmail.com',
    },
  ],
  navLinks: [
    { label: 'Work', to: '/work' },
    { label: 'Services', to: '/services' },
    { label: 'Book', to: '/book' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
  seo: {
    siteName: 'BEE HIVE',
    defaultTitle: 'BEE HIVE — Independent Digital Studio',
    defaultDescription:
      'BEE HIVE is an independent digital studio led by Akingbehin Bibioluwa, designing and building websites, booking systems, and full-stack digital products.',
  },
};
