import { RESUME_DATA, ResumeSchema } from '@/data/resume';
import { describe, expect, it } from 'vitest';

describe('ResumeSchema and RESUME_DATA', () => {
  it('validates RESUME_DATA with verified experience, publications, certifications, and awards', () => {
    expect(() => ResumeSchema.parse(RESUME_DATA)).not.toThrow();
    expect(RESUME_DATA.name).toBe('Sathish Kumar Soundharajan');
    expect(RESUME_DATA.contact.x).toBe('https://x.com/sathish_builds');
    expect(RESUME_DATA.contact.linkedin).toBe(
      'https://www.linkedin.com/in/sathishkumarsoundharajan/',
    );
    expect(RESUME_DATA.locationCityRegion).toBe('Mountain View, California');
    expect(RESUME_DATA.experience.length).toBeGreaterThanOrEqual(7);
    expect(RESUME_DATA.publications.length).toBeGreaterThanOrEqual(1);
    expect(RESUME_DATA.certifications.length).toBeGreaterThanOrEqual(1);
    expect(RESUME_DATA.awards.length).toBeGreaterThanOrEqual(1);
  });

  it('rejects phone, streetAddress, and homeAddress at root and nested levels', () => {
    expect(() => ResumeSchema.parse({ ...RESUME_DATA, phone: '555-123-4567' })).toThrow();
    expect(() => ResumeSchema.parse({ ...RESUME_DATA, streetAddress: '123 Main St' })).toThrow();
    expect(() => ResumeSchema.parse({ ...RESUME_DATA, homeAddress: '123 Main St' })).toThrow();
    expect(() =>
      ResumeSchema.parse({
        ...RESUME_DATA,
        contact: { ...RESUME_DATA.contact, phone: '+91-9566435505' },
      }),
    ).toThrow();
    expect(() =>
      ResumeSchema.parse({
        ...RESUME_DATA,
        experience: [{ ...RESUME_DATA.experience[0], streetAddress: '123 Main St' }],
      }),
    ).toThrow();
  });
});
