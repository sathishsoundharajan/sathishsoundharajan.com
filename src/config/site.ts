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
  };
  nav: readonly NavItem[];
  giscus: GiscusConfig;
  cfAnalyticsToken: string;
}

export const SITE_CONFIG: SiteConfig = {
  author: 'Sathish Kumar Soundharajan',
  title: 'Sathish Kumar Soundharajan',
  description:
    'Software engineer writing about distributed systems, cloud architecture, and production engineering.',
  email: 'hi@sathishsoundharajan.com',
  social: {
    // TODO: Replace with your exact GitHub profile URL before live launch
    github: 'https://github.com/sathishsoundharajan',
    // TODO: Replace with your exact LinkedIn profile URL before live launch
    linkedin: 'https://www.linkedin.com/in/sathishsoundharajan',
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
