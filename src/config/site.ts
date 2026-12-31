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
    // Populate from https://giscus.app once GitHub Discussions is enabled on the public repo
    repo: '',
    repoId: '',
    category: '',
    categoryId: '',
  },
  // Optional Cloudflare Web Analytics token (disable Dashboard auto-injection if set)
  cfAnalyticsToken: '',
};
