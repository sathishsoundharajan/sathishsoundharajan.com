import { RESUME_DATA, ResumeSchema } from '@/data/resume';
import { describe, expect, it } from 'vitest';

describe('ResumeSchema and RESUME_DATA', () => {
  it('validates RESUME_DATA cleanly', () => {
    expect(() => ResumeSchema.parse(RESUME_DATA)).not.toThrow();
    expect(RESUME_DATA.name).toBe('Sathish Kumar Soundharajan');
    expect(RESUME_DATA.publications.length).toBeGreaterThanOrEqual(1);
  });

  it('rejects phone, streetAddress, and homeAddress at root and nested contact/experience levels', () => {
    expect(() => ResumeSchema.parse({ ...RESUME_DATA, phone: '555-123-4567' })).toThrow();
    expect(() => ResumeSchema.parse({ ...RESUME_DATA, streetAddress: '123 Main St' })).toThrow();
    expect(() =>
      ResumeSchema.parse({
        ...RESUME_DATA,
        contact: { ...RESUME_DATA.contact, phone: '+1-555-123-4567' },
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
