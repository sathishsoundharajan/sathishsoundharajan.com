import { SITE_CONFIG } from '@/config/site';
import { z } from 'zod';

export const ContactSchema = z
  .object({
    email: z.string().email(),
    website: z.string().url(),
    github: z.string().url(),
    linkedin: z.string().url(),
  })
  .strict();

export const ExperienceItemSchema = z
  .object({
    company: z.string().min(1),
    role: z.string().min(1),
    period: z.string().min(1),
    location: z.string().min(1),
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

export const EducationItemSchema = z
  .object({
    institution: z.string().min(1),
    degree: z.string().min(1),
    period: z.string().min(1),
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
    education: z.array(EducationItemSchema).min(1),
  })
  .strict();

export type ResumeData = z.infer<typeof ResumeSchema>;

export const RESUME_DATA: ResumeData = ResumeSchema.parse({
  name: SITE_CONFIG.author,
  headline: 'Software Engineer — Distributed Systems & Cloud Architecture',
  // TODO: Update city/region before live launch
  locationCityRegion: 'United States',
  summary:
    'Software engineer specializing in high-concurrency cloud architecture, real-time data aggregation, and resilient e-commerce systems on AWS.',
  contact: {
    email: SITE_CONFIG.email,
    website: 'https://sathishsoundharajan.com',
    github: SITE_CONFIG.social.github,
    linkedin: SITE_CONFIG.social.linkedin,
  },
  experience: [
    {
      company: 'Samsung Electronics America (Samsung.com)',
      // TODO: Update exact title, dates, and additional impact bullets before live launch
      role: 'Software Engineer — E-Commerce Platform',
      period: 'Present',
      location: 'United States',
      highlights: [
        'Co-architected a stateless Bulk Arbitration Engine using Amazon CloudFront and AWS Lambda Response Streaming to eliminate 1-hour pricing cache lag and checkout cart shock during peak events such as Black Friday.',
        'Co-authored the AWS Architecture Blog case study documenting progressive chunked pricing delivery and >6 MB payload handling for high-density product listing pages.',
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
        'Case study on replacing stateful hourly pricing caches with a stateless CloudFront + AWS Lambda Response Streaming architecture.',
    },
  ],
  skills: [
    {
      category: 'Cloud & Architecture',
      items: ['AWS Lambda', 'Response Streaming', 'Amazon CloudFront', 'Distributed Systems'],
    },
    {
      category: 'Engineering & Delivery',
      items: ['TypeScript', 'Node.js', 'API Design', 'Performance Optimization', 'Edge Caching'],
    },
  ],
  education: [
    {
      // TODO: Update with exact university, degree, and graduation year before live launch
      institution: 'Update University Name',
      degree: 'B.S. / M.S. in Computer Science or Engineering',
      period: 'Update Year',
    },
  ],
});
