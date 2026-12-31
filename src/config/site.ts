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
  brandName: string;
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
  brandName: 'Sathish Kumar',
  title: 'Sathish Kumar Soundharajan',
  description:
    'Staff Software Engineer in Mountain View, CA with 12+ years architecting distributed systems, Agentic AI gateways (UCP/ACP/MCP), enterprise security, and high-scale commerce platforms.',
  email: 'hi@sathishsoundharajan.com',
  social: {
    github: 'https://github.com/sathishsoundharajan',
    linkedin: 'https://www.linkedin.com/in/sathishkumarsoundharajan/',
    x: 'https://x.com/sathish_builds',
  },
  nav: [
    { label: 'Start Here', href: '/start-here' },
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
  // Cloudflare Web Analytics token (keep Dashboard auto-injection disabled to avoid duplicates)
  cfAnalyticsToken: 'f0e6165666ee4b2fa1a4589690757fce',
};
