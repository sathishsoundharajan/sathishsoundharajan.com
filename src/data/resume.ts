import { SITE_CONFIG } from '@/config/site';
import { z } from 'zod';

export const ContactSchema = z
  .object({
    email: z.string().email(),
    website: z.string().url(),
    github: z.string().url(),
    linkedin: z.string().url(),
    x: z.string().url(),
  })
  .strict();

export const ExperienceItemSchema = z
  .object({
    company: z.string().min(1),
    role: z.string().min(1),
    period: z.string().min(1),
    shortYears: z.string().min(1),
    location: z.string().min(1),
    focus: z.string().min(1),
    highlights: z.array(z.string().min(1)).min(1),
  })
  .strict();

export const PublicationSchema = z
  .object({
    title: z.string().min(1),
    publisher: z.string().min(1),
    date: z.string().min(1),
    url: z.string().url(),
    summary: z.string().min(1),
  })
  .strict();

export const SkillGroupSchema = z
  .object({
    category: z.string().min(1),
    items: z.array(z.string().min(1)).min(1),
  })
  .strict();

export const CertificationSchema = z
  .object({
    name: z.string().min(1),
    issuer: z.string().min(1),
    date: z.string().min(1),
    credentialId: z.string().min(1).optional(),
  })
  .strict();

export const AwardSchema = z
  .object({
    title: z.string().min(1),
    organization: z.string().min(1),
    date: z.string().min(1),
    details: z.string().min(1).optional(),
  })
  .strict();

export const EducationItemSchema = z
  .object({
    institution: z.string().min(1),
    degree: z.string().min(1),
    period: z.string().min(1),
    location: z.string().min(1).optional(),
  })
  .strict();

export const ResumeSchema = z
  .object({
    name: z.string().min(1),
    headline: z.string().min(1),
    locationCityRegion: z.string().min(1),
    summary: z.string().min(1),
    contact: ContactSchema,
    experience: z.array(ExperienceItemSchema).min(1),
    publications: z.array(PublicationSchema),
    skills: z.array(SkillGroupSchema).min(1),
    certifications: z.array(CertificationSchema),
    awards: z.array(AwardSchema),
    education: z.array(EducationItemSchema).min(1),
  })
  .strict();

export type ResumeData = z.infer<typeof ResumeSchema>;

export const RESUME_DATA: ResumeData = ResumeSchema.parse({
  name: SITE_CONFIG.author,
  headline:
    'Staff Software Engineer — Distributed Systems, Agentic AI & Security | High-Scale eCommerce',
  locationCityRegion: 'Mountain View, California',
  summary:
    "Staff Software Engineer with 12+ years of experience architecting high-scale distributed systems for global enterprises, delivering core commerce and applied AI platforms at Samsung alongside earlier enterprise client projects for State Street and L'Oreal. Proven track record modernizing legacy commerce infrastructure to SAP Commerce Cloud (CCv2), building a unified AI Gateway (UCP, ACP, MCP), preventing $10M in annual fraud losses, and scaling mission-critical engines to 60,000 carts/minute and 50M requests/day.",
  contact: {
    email: SITE_CONFIG.email,
    website: 'https://sathishsoundharajan.com',
    github: SITE_CONFIG.social.github,
    linkedin: SITE_CONFIG.social.linkedin,
    x: SITE_CONFIG.social.x,
  },
  experience: [
    {
      company: 'Samsung Electronics America',
      role: 'Staff Software Engineer',
      period: 'Feb 2025 – Present',
      shortYears: '2025 – now',
      location: 'Mountain View, CA',
      focus:
        'Unified AI Gateway (UCP/ACP/MCP), SAP CCv2/Java Clean Core modernization, $10M/yr XGBoost fraud engine & 70% TTFB cut via Akamai/Lambda',
      highlights: [
        'Agentic & Conversational Commerce: Architected a unified AI Gateway as a one-stop integration layer for Samsung eCommerce, supporting UCP, ACP, MCP, and agentic LLM orchestration for autonomous cart, promotion, and checkout flows; also led production RAG shopping assistants.',
        'Architecture Governance & Design Sign-Off: Act as a senior subsidiary architecture reviewer alongside global architects, evaluating technical designs across programs and providing subsidiary-level sign-off aligned with global and local architectural principles.',
        'Enterprise Platform Modernization: Leading core checkout, financing (Affirm, PayPal BNPL, carrier financing), and fraud migrations from a legacy Node.js stack to SAP Commerce Cloud (CCv2 / Java), enforcing Clean Core architecture across 7+ cross-team design specs while decommissioning legacy workloads.',
        'Fraud & Risk Engineering: Architected a real-time Reseller Fraud Detection Engine (XGBoost/GCP) preventing $10M in annual losses; led decoupled fraud-provider integrations (Forter, Signifyd) and implemented automated carding-attack mitigation.',
        'Edge Performance & Developer Velocity: Reduced API latency and Time to First Byte (TTFB) by 70% via Akamai edge caching and AWS Lambda response streaming; built a local static-analysis CLI that cut PR quality-check wait times from 90 minutes to under 2 minutes.',
      ],
    },
    {
      company: 'Samsung Electronics',
      role: 'Staff Software Engineer',
      period: 'Apr 2024 – Feb 2025',
      shortYears: '2024 – 2025',
      location: 'Chennai, India',
      focus:
        'Field-Level Encryption across 30+ microservices (1B+ records), 2.6x catalog API scale (53k calls/min), IAM/CCPA & 15+ engineer governance',
      highlights: [
        'Enterprise Security (FLE): Spearheaded the platform-wide Field-Level Encryption framework securing PII across 30+ microservices; achieved zero-downtime migration for 1B+ user records using a custom Joi-traversal plugin, eliminating plain-text PII exposure.',
        'High-Throughput Catalog & Pricing Scale: Scaled core catalog APIs 2.6x (20k to 53k calls/min) and redesigned pricing cache invalidation, cutting peak-launch cache-clear operations from hours to under 10 minutes.',
        'Identity & Platform Governance: Served as SME for SSO, Identity Management, and CCPA technical execution; led a 15+ engineer team governing architecture across Payments, Rewards, and Vouchers, and optimized Kubernetes/Nginx routing to lower entry-point latency.',
      ],
    },
    {
      company: 'Samsung Electronics',
      role: 'Senior Technical Lead',
      period: 'Apr 2021 – Mar 2024',
      shortYears: '2021 – 2024',
      location: 'Chennai, India',
      focus:
        'DAG Order Management across 20+ microservices (1.5s → 500ms), CockroachDB at 60k carts/min, OpenTelemetry & RabbitMQ resilience',
      highlights: [
        'Order Management & Scale Engineering: Architected a DAG-based distributed state machine orchestrating 20+ microservices, reducing critical endpoint latency from 1.5s to 500ms via Node.js profiling; led CockroachDB migration to handle 60,000 carts/minute (10x spike) during flagship launches.',
        'Observability & Cloud Efficiency: Directed migration from legacy ELK to an on-premise OpenTelemetry (OTel) platform and executed legacy infrastructure deprecation, reducing annual cloud and AWS EC2 spend.',
        'Queue Resilience: Implemented distributed cron clustering (reducing fulfillment processing time by 20%) and RabbitMQ producer throttling with circuit breakers to eliminate manual queue intervention during peak events.',
      ],
    },
    {
      company: 'Samsung Electronics',
      role: 'Senior Software Engineer',
      period: 'Jun 2020 – Mar 2021',
      shortYears: '2020 – 2021',
      location: 'Chennai, India',
      focus:
        'Trade-In engine (+60% MX sales, +40% B2B), Samsung VIP/Care+ subscription billing (RabbitMQ Outbox) & fraud engine',
      highlights: [
        'Trade-In & Revenue Growth: Engineered backend services and a flexible discount orchestration engine for the Trade-In program, driving a 60% increase in MX device sales and a 40% lift in B2B revenue.',
        'Subscription & Fraud Platforms: Built the recurring billing platform for Samsung VIP and Care+ using RabbitMQ and the Outbox Pattern (driving 10% of total sales benefits), and collaborated on the initial heuristic-based Fraud Detection Engine.',
      ],
    },
    {
      company: 'Photon Interactive Pvt Ltd.',
      role: 'Technical Lead',
      period: 'Apr 2018 – May 2020',
      shortYears: '2018 – 2020',
      location: 'Chennai, India',
      focus:
        'State Street Enterprise Application Inventory (fintech risk compliance) & Samsung idempotent refund platform (-5% loss)',
      highlights: [
        "Client: State Street (Fintech): Led end-to-end design of the Enterprise Application Inventory (React.js, Node.js), a risk-compliance platform enforcing Information Security Risk Mitigation Profiles across the bank's software lifecycle.",
        'Client: Samsung (eCommerce): Designed the Customer Satisfaction & Refund Application with a custom idempotency framework across multiple payment gateways, reducing annual financial loss by 5%.',
      ],
    },
    {
      company: 'Photon Interactive Pvt Ltd.',
      role: 'Senior Software Engineer',
      period: 'Apr 2016 – Mar 2018',
      shortYears: '2016 – 2018',
      location: 'Chennai, India',
      focus:
        "L'Oreal unified Node.js/Hapi.js & Layer 7 API Gateway platform, reusable packages & JMeter performance profiling",
      highlights: [
        "Client: L'Oreal (Digital Framework): Built a unified Node.js/Hapi.js and Layer 7 API Gateway platform standardizing deployments across global brands; authored reusable Singleton/Command packages and led JMeter performance profiling.",
      ],
    },
    {
      company: 'Photon Interactive Pvt Ltd.',
      role: 'Software Engineer',
      period: 'Jan 2014 – Mar 2016',
      shortYears: '2014 – 2016',
      location: 'Chennai, India',
      focus:
        'American Eagle Node.js/OAuth2/Redis middleware & Milla Networks IoT Rosetta Stone translation layer (acquired by Comcast)',
      highlights: [
        'Client: American Eagle Outfitters & Milla Networks (IoT): Built high-traffic Node.js middleware with OAuth2/JWT and Redis caching bridging modern clients to Oracle ATG; engineered the "Rosetta Stone" IoT translation layer and custom DynamoDB mapper for Milla Networks (acquired by Comcast).',
      ],
    },
  ],
  publications: [
    {
      title: 'How Samsung achieved real-time pricing with AWS Lambda Response Streaming',
      publisher: 'AWS Architecture Blog',
      date: 'June 2026',
      url: 'https://aws.amazon.com/blogs/architecture/how-samsung-achieved-real-time-pricing-with-aws-lambda-response-streaming/',
      summary:
        'Case study on replacing stateful hourly pricing caches with a stateless CloudFront + AWS Lambda Response Streaming Bulk Arbitration Engine.',
    },
  ],
  skills: [
    {
      category: 'Languages & Frameworks',
      items: [
        'Java',
        'Spring Boot',
        'SAP Commerce Cloud (CCv2)',
        'Node.js',
        'Python',
        'FastAPI',
        'React.js',
      ],
    },
    {
      category: 'AI & Machine Learning',
      items: ['Agentic AI (LLMs, RAG, UCP, ACP, MCP)', 'XGBoost'],
    },
    {
      category: 'Data & Storage',
      items: ['PostgreSQL', 'CockroachDB', 'Redis', 'KeyDB', 'Elasticsearch', 'DynamoDB'],
    },
    {
      category: 'Cloud, Distributed Systems & DevOps',
      items: [
        'Kubernetes',
        'Kafka',
        'RabbitMQ',
        'AWS (Lambda, S3, KMS)',
        'GCP',
        'Akamai Edge Caching',
        'Docker',
        'GitHub Actions',
      ],
    },
    {
      category: 'Observability, Security & Architecture',
      items: [
        'OpenTelemetry',
        'Grafana',
        'Prometheus',
        'Dynatrace',
        'Field-Level Encryption (FLE)',
        'OAuth2/SSO',
        'Architecture Governance',
        'Clean Core Standards',
        'System Design',
      ],
    },
  ],
  certifications: [
    {
      name: 'JSNSD: OpenJS Node.js Services Developer',
      issuer: 'The Linux Foundation',
      date: 'Sep 2020',
      credentialId: 'LF-3bh52myi1z',
    },
  ],
  awards: [
    {
      title: 'AWS Hackathon, 1st Place',
      organization: 'Applied AI & Commerce Innovation',
      date: '2025',
    },
    {
      title: 'Best Employee of the Year',
      organization: 'Samsung Electronics',
      date: '2024',
    },
    {
      title: '1st Prize, Samsung Hackathon (Observability & Distributed Tracing)',
      organization: 'Samsung Electronics',
      date: '2022',
    },
    {
      title: 'Building Best Teams Award',
      organization: 'Samsung Electronics',
      date: '2020',
    },
    {
      title: 'Samsung Hackathon "Mission Possible" Winner',
      organization: 'Samsung Electronics',
      date: '2018',
    },
  ],
  education: [
    {
      institution: 'Anna University (Shri Angalamman College of Engineering and Technology)',
      degree: 'B.E. in Electronics and Communication Engineering',
      period: 'Jun 2009 – Apr 2013',
      location: 'Chennai, India',
    },
  ],
});
