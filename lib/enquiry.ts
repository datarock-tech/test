export type EnquiryErrors = Partial<Record<'name' | 'email' | 'message', string>>;

export const LIMITS = { name: 120, email: 200, phone: 40, company: 160, message: 5000 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEnquiry(d: { name?: string; email?: string; message?: string }): EnquiryErrors {
  const e: EnquiryErrors = {};
  const name = (d.name ?? '').trim(), email = (d.email ?? '').trim(), message = (d.message ?? '').trim();
  if (!name) e.name = 'Enter your name.';
  if (!email) e.email = 'Enter your email address.';
  else if (!EMAIL.test(email)) e.email = 'Enter an email address like name@company.com.';
  if (message.length < 10) e.message = 'Tell us a little about your project (at least 10 characters).';
  return e;
}

export const INTERESTS = ['Enterprise software', 'Web application', 'Mobile app', 'Cloud solutions', 'Guru Kudumbam', 'Wheel Notes', 'Something else'];
