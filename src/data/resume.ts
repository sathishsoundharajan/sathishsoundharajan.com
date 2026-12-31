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
  headline: 'Engineer-III, Platform Architecture — Distributed Systems & Cloud Architecture',
  locationCityRegion: 'Chennai, India',
  summary:
    'Backend and platform architecture engineer with 12+ years of experience designing scalable microservice architectures, high-concurrency e-commerce systems, and low-latency AWS cloud solutions.',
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
      role: 'Engineer-III, Platform Architecture',
      period: 'Apr. 2024 – Present',
      shortYears: '2024 – now',
      location: 'Chennai, India',
      focus:
        '10+ microservices, AWS Lambda Response Streaming & CloudFront real-time pricing, operating cost & API latency',
      highlights: [
        'Co-architected a stateless Bulk Arbitration Engine using Amazon CloudFront and AWS Lambda Response Streaming to eliminate 1-hour pricing cache lag and checkout cart shock during peak events on Samsung.com (featured on the AWS Architecture Blog, June 2026).',
        'Oversee approximately 10 production microservices with reporting technical leads, guiding architecture, development, and production launches.',
        'Partner with business, product, and platform engineering teams to evaluate feature designs, reduce service operating costs, improve API performance, and prioritize technical debt on the engineering roadmap.',
      ],
    },
    {
      company: 'Samsung Electronics',
      role: 'Lead Software Engineer',
      period: 'Apr. 2021 – Mar. 2024',
      shortYears: '2021 – 2024',
      location: 'Chennai, India',
      focus:
        'GraphQL backend, 30% API latency improvement, distributed cron clustering, Node.js/Lambda & subscription billing',
      highlights: [
        'Designed and integrated a GraphQL backend layer across existing services and improved API response time by 30% to handle PreOrder traffic surges.',
        'Diagnosed and resolved memory leaks across microservices and built a shared heap-optimization helper.',
        'Designed and implemented distributed cron clustering to increase message processing throughput, reducing fulfillment processing time by 20%.',
        'Built Node.js (Hapi.js) API microservices, serverless AWS Lambda functions, a subscription billing microservice (Device as a Service and third-party digital subscriptions), and B2B application-stack subscriptions.',
      ],
    },
    {
      company: 'Samsung Electronics',
      role: 'Senior Software Engineer',
      period: 'Jun. 2020 – Mar. 2021',
      shortYears: '2020 – 2021',
      location: 'Chennai, India',
      focus:
        'omnichannel buy-online pick-up-in-store, B2B Trade-in platform (+40% revenue), Kubernetes & Docker tooling',
      highlights: [
        'Built an omnichannel buy-online, pick-up-in-store purchase flow.',
        'Built a B2B Trade-in platform handling device triage notifications and policy charge adjustments, contributing to a 40% increase in revenue.',
        'Improved microservice developer tooling, Kubernetes/Docker conventions, and testing pipelines for faster delivery.',
      ],
    },
    {
      company: 'Photon Interactive',
      role: 'Lead Software Engineer',
      period: 'Jan. 2018 – May 2020',
      shortYears: '2018 – 2020',
      location: 'Chennai, India',
      focus: 'State Street Enterprise Security Framework (ESF) & cloud risk workflow onboarding',
      highlights: [
        'State Street Inc.: Built an Enterprise Security Framework (ESF) onboarding application on top of the Enterprise Workflow Platform to manage application code generation, approval workflows, and Information Security Risk Mitigation Profile (ISRMP) assessments prior to cloud deployment.',
      ],
    },
    {
      company: 'Photon Interactive',
      role: 'Senior Software Engineer',
      period: 'Jan. 2016 – Mar. 2018',
      shortYears: '2016 – 2018',
      location: 'Chennai, India',
      focus: "Milla Networks IoT workflow engine & L'Oréal API management platform",
      highlights: [
        'Milla Networks: Built IoT workflow services connecting physical smart devices (Philips Hue, Nest, SmartThings) with digital services (social networks, geolocation) in a unified workflow engine.',
        "L'Oréal API Management Platform: Designed and built an API management platform handling request routing and aggregation.",
      ],
    },
    {
      company: 'Photon Interactive',
      role: 'Software Engineer',
      period: 'Jan. 2014 – Mar. 2016',
      shortYears: '2014 – 2016',
      location: 'Chennai, India',
      focus: "L'Oréal omnichannel Digital Framework & American Eagle Node.js commerce",
      highlights: [
        "L'Oréal Digital Framework Platform: Built reusable Sitecore components and omnichannel APIs powering mobile and web applications across global brands and regions.",
        'American Eagle Outfitters: Built Node.js proxy and commerce services supporting migration of the e-commerce platform to Node.js.',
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
        'JavaScript',
        'TypeScript',
        'Node.js',
        'GraphQL',
        'Hapi.js',
        'Express.js',
        'React.js',
        'Mocha',
      ],
    },
    {
      category: 'Data & Messaging',
      items: ['PostgreSQL', 'Redis', 'KeyDB', 'CockroachDB', 'Elasticsearch', 'RabbitMQ'],
    },
    {
      category: 'Cloud & Infrastructure',
      items: [
        'AWS (Lambda, Response Streaming, CloudFront, S3)',
        'Kubernetes',
        'Docker',
        'Jenkins',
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
