export interface NavItem {
  label: string;
  href: string;
}

export interface GiscusConfig {
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
}

export interface SiteConfig {
  author: string;
  title: string;
  description: string;
  email: string;
  social: {
    github: string;
    linkedin: string;
    x: string;
  };
  nav: readonly NavItem[];
  giscus: GiscusConfig;
  cfAnalyticsToken: string;
}

export const SITE_CONFIG: SiteConfig = {
  author: 'Sathish Kumar Soundharajan',
  title: 'Sathish Kumar Soundharajan',
  description:
    'Platform Architecture Engineer with 12+ years building scalable microservices, distributed systems, and high-concurrency AWS cloud architectures.',
  email: 'hi@sathishsoundharajan.com',
  social: {
    github: 'https://github.com/sathishsoundharajan',
    linkedin: 'https://www.linkedin.com/in/sathishkumarsoundharajan/',
    x: 'https://x.com/sathish_builds',
  },
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Writing', href: '/writing' },
    { label: 'About', href: '/about' },
    { label: 'Resume', href: '/resume' },
  ],
  giscus: {
    repo: 'sathishsoundharajan/sathishsoundharajan.com',
    repoId: 'R_kgDOWohgPg',
    category: 'Announcements',
    categoryId: 'DIC_kwDOWohgPs4DOz1w',
  },
  // Optional Cloudflare Web Analytics token (disable Dashboard auto-injection if set)
  cfAnalyticsToken: '',
};
