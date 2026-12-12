import { z } from 'zod';
import { normalizeEgyptPhone } from '../../common/phone.js'; 

const phone = z.string().transform((v, ctx) => {
  const n = normalizeEgyptPhone(v);
  if (!n) {
    ctx.addIssue({ code: 'custom', message: 'validation.INVALID_PHONE' });
    return z.NEVER;
  }
  return n;
});

export const signupSchema = z.object({
  phone,
  password: z.string().min(8).max(72),
  fullName: z.string().trim().min(2).max(100),
  gradeLevel: z.string().trim().max(50).optional(),
  parentPhone: phone.optional(),
  email: z.email().trim().toLowerCase()
});

export const loginSchema = z.object({
  phone,
  password: z.string().min(1).max(72),
});

export type SignupDto = z.output<typeof signupSchema>;
export type LoginDto = z.output<typeof loginSchema>;