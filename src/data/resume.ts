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
  headline: 'Staff Software Engineer — AI/ML Systems, Distributed Architecture & Cloud',
  locationCityRegion: 'Mountain View, California',
  summary:
    'Staff Software Engineer with 12+ years of experience leading AI/ML commerce initiatives, high-scale distributed microservices (60,000 carts/min), enterprise security (1B+ encrypted records), and low-latency AWS/GCP architectures.',
  contact: {
    email: SITE_CONFIG.email,
    website: 'https://sathishsoundharajan.com',
    github: SITE_CONFIG.social.github,
    linkedin: SITE_CONFIG.social.linkedin,
    x: SITE_CONFIG.social.x,
  },
  experience: [
    {
      company: 'Samsung Electronics',
      role: 'Staff Software Engineer',
      period: 'Feb. 2025 – Present',
      shortYears: '2025 – now',
      location: 'Mountain View, CA',
      focus:
        'AI/ML commerce, XGBoost fraud engine ($10M/yr prevented), multi-lingual LLM/RAG shopping assistant & AWS Lambda Response Streaming',
      highlights: [
        'Fraud Prevention (ML): Architected a Reseller Fraud Detection Engine using XGBoost and GCP, preventing $10M in annual losses by identifying high-volume arbitrage rings.',
        'Conversational Commerce: Leading architecture of a multi-lingual AI shopping assistant using qwen3:32b LLMs and RAG, taking it from prototype to a funded enterprise program.',
        'Real-Time Pricing Architecture: Co-architected a stateless Bulk Arbitration Engine using Amazon CloudFront and AWS Lambda Response Streaming to eliminate 1-hour pricing cache lag on Samsung.com (featured on the AWS Architecture Blog, June 2026).',
        'Strategic Innovation: Bridging Generative AI prototypes with core Order Management systems to deliver production commerce experiences.',
      ],
    },
    {
      company: 'Samsung Electronics',
      role: 'Staff Software Engineer',
      period: 'Apr. 2024 – Feb. 2025',
      shortYears: '2024 – 2025',
      location: 'Chennai, India',
      focus:
        'Field-Level Encryption across 30+ microservices (1B+ records), IAM/SSO & CCPA, 15+ engineer platform governance & Kubernetes/Nginx',
      highlights: [
        'Enterprise Security (FLE): Spearheaded the Field-Level Encryption framework securing PII across 30+ microservices, completing a zero-downtime migration for 1B+ user records via a custom Joi-traversal plugin.',
        'Identity & Access Management (IAM): Served as authoritative SME for Single Sign-On (SSO) and Identity Management, leading CCPA compliance technical execution.',
        'Platform Governance: Managed 15+ engineers (FTE and contract) across Payments, Rewards, and Voucher Management, driving architecture reviews and Definition of Done standards.',
        'Infrastructure Optimization: Tuned Nginx routing within Kubernetes to improve service mesh performance and cut entry-point latency.',
      ],
    },
    {
      company: 'Samsung Electronics',
      role: 'Senior Technical Lead',
      period: 'Apr. 2021 – Mar. 2024',
      shortYears: '2021 – 2024',
      location: 'Chennai, India',
      focus:
        'DAG Order Management across 20+ microservices (1.5s → 500ms), CockroachDB at 60k carts/min & OpenTelemetry migration',
      highlights: [
        'Order Management Engine: Architected a distributed DAG-based state machine orchestrating 20+ microservices; reduced critical endpoint latency from 1.5s to 500ms via Node.js profiling.',
        'Scale Engineering: Led migration to CockroachDB to absorb 60,000 carts/minute (10x traffic spike) during flagship launches.',
        'Observability: Directed migration from legacy ELK to an on-premise OpenTelemetry (OTel) platform, lowering cloud observability costs.',
      ],
    },
    {
      company: 'Samsung Electronics',
      role: 'Senior Software Engineer',
      period: 'Jun. 2020 – Mar. 2021',
      shortYears: '2020 – 2021',
      location: 'Chennai, India',
      focus:
        'Trade-In engine (+60% MX sales), Samsung VIP/Care+ subscription billing (RabbitMQ Outbox) & heuristic fraud detection',
      highlights: [
        'Trade-In Program: Engineered backend services and a flexible discount orchestration engine for dynamic grading and triage partner integrations, driving a 60% increase in MX device sales.',
        'Subscription Engine: Built the recurring revenue platform for Samsung VIP and Care+ using RabbitMQ and the Outbox Pattern for resilient billing cycles (10% of total sales benefits).',
        'Fraud Prevention: Collaborated on the initial heuristic-based Fraud Detection Engine to block high-risk transactions.',
      ],
    },
    {
      company: 'Photon',
      role: 'Technical Lead',
      period: 'Apr. 2018 – May 2020',
      shortYears: '2018 – 2020',
      location: 'Chennai, India',
      focus:
        'State Street Enterprise Application Inventory (fintech risk compliance) & Samsung idempotent refund platform (-5% loss)',
      highlights: [
        'State Street (Fintech): Led end-to-end design of the Enterprise Application Inventory risk-compliance platform tracking bank software lifecycles with Risk Mitigation Profiles.',
        'Samsung (eCommerce): Designed the Customer Satisfaction & Refund Application, cutting annual financial loss by 5% via a custom idempotency framework preventing duplicate payouts.',
        'Leadership: Partnered with Platform VPs on long-term roadmaps and architectural design reviews.',
      ],
    },
    {
      company: 'Photon',
      role: 'Senior Software Engineer',
      period: 'Apr. 2016 – Mar. 2018',
      shortYears: '2016 – 2018',
      location: 'Chennai, India',
      focus:
        "L'Oréal Digital Innovation Framework (Node.js / Layer 7 API Gateway), JMeter performance lead & reusable packages",
      highlights: [
        "L'Oréal: Built the Digital Innovation Framework, a unified Node.js and Layer 7 API Gateway solution standardizing deployments across global brands.",
        'Performance Engineering: Served as performance lead, profiling components with JMeter and tuning the framework for enterprise-scale traffic.',
        'Developer Experience: Created reusable internal Node.js packages (Singleton and Command patterns) to accelerate onboarding for new brand teams.',
      ],
    },
    {
      company: 'Photon',
      role: 'Software Engineer',
      period: 'Jan. 2014 – Mar. 2016',
      shortYears: '2014 – 2016',
      location: 'Chennai, India',
      focus:
        'American Eagle Node.js/OAuth2/Redis middleware & Milla Networks IoT orchestration engine (acquired by Comcast)',
      highlights: [
        'American Eagle Outfitters: Built high-traffic Node.js middleware bridging modern web apps with legacy Oracle ATG, adding OAuth2/JWT security and Redis caching.',
        'Milla Networks (IoT, acquired by Comcast): Built the "Rosetta Stone" translation layer for an IoT orchestration engine integrating Nest and Philips Hue devices via real-time streams.',
        'Database Engineering: Created a custom DynamoDB mapper bridging JSON application data with low-level NoSQL APIs.',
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
      category: 'AI / ML & Agents',
      items: [
        'Python',
        'FastAPI',
        'LLMs (qwen3)',
        'RAG',
        'AI Agents',
        'Vector Embeddings',
        'XGBoost',
      ],
    },
    {
      category: 'Backend & Languages',
      items: [
        'Node.js',
        'TypeScript',
        'JavaScript',
        'GraphQL',
        'Hapi.js',
        'Express.js',
        'React.js',
        'OAuth2 / JWT',
      ],
    },
    {
      category: 'Data & Messaging',
      items: [
        'PostgreSQL',
        'CockroachDB',
        'Redis',
        'KeyDB',
        'DynamoDB',
        'Elasticsearch',
        'RabbitMQ',
      ],
    },
    {
      category: 'Cloud, Scale & Observability',
      items: [
        'AWS (Lambda, Response Streaming, CloudFront, S3)',
        'GCP',
        'Kubernetes',
        'Nginx',
        'Docker',
        'OpenTelemetry',
        'Layer 7 API Gateway',
        'JMeter',
      ],
    },
  ],
  certifications: [
    {
      name: 'JSNSD: OpenJS Node.js Services Developer',
      issuer: 'The Linux Foundation',
      date: 'Sep. 2020',
      credentialId: 'LF-3bh52myi1z',
    },
  ],
  awards: [
    {
      title: '1st Prize — Hackathon',
      organization: 'Samsung Electronics Pvt Ltd.',
      date: 'Jun. 2022',
      details:
        'Built and integrated platform observability services emitting traces and metrics to surface bottlenecks proactively.',
    },
    {
      title: 'Best Employee of the Year',
      organization: 'Samsung Electronics Pvt Ltd.',
      date: 'Jun. 2022',
    },
    {
      title: 'Building Best Teams',
      organization: 'Samsung Electronics Pvt Ltd.',
      date: 'Nov. 2020',
    },
    {
      title: 'Mission Possible — Hackathon',
      organization: 'Samsung Electronics Pvt Ltd.',
      date: 'Jan. 2018',
      details: 'Developed and integrated a "Buy at Your Own Price" commerce concept.',
    },
  ],
  education: [
    {
      institution: 'Anna University (Shri Angalamman College of Engineering and Technology)',
      degree: 'B.E. in Electronics and Communication Engineering',
      period: 'Jun. 2009 – Apr. 2013',
      location: 'Chennai, India',
    },
  ],
});
