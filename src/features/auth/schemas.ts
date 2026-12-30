import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().email('Enter a valid email.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
});

export const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email.'),
});

export const resetSchema = z
  .object({
    token: z.string().trim().min(1, 'Enter your app code.'),
    password: z.string().min(8, 'Use at least 8 characters.'),
    confirm: z.string(),
  })
  .refine((value) => value.password === value.confirm, {
    path: ['confirm'],
    message: 'Passwords do not match.',
  });

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s-]{6,18}$/, 'Enter a valid phone number.');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.'),
  email: z.string().trim().email('Enter a valid email.'),
  phone,
  password: z.string().min(8, 'Use at least 8 characters.'),
  gymCode: z.string().trim(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.'),
  email: z.string().trim().email('Enter a valid email.'),
  phone,
});

export const weightSchema = z.object({
  recordedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD.'),
  weightKg: z.coerce.number().positive('Enter a weight above 0.').max(500, 'Enter a realistic weight.'),
});

export const calorieSchema = z.object({
  recordedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD.'),
  food: z.string().trim().min(1, 'Describe the food.'),
  calories: z.coerce.number().int('Use a whole number.').positive('Enter calories above 0.').max(20000),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotValues = z.infer<typeof forgotSchema>;
export type ResetValues = z.infer<typeof resetSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type WeightValues = z.infer<typeof weightSchema>;
export type CalorieValues = z.infer<typeof calorieSchema>;

export const signInResolver = zodResolver(signInSchema);
export const forgotResolver = zodResolver(forgotSchema);
export const resetResolver = zodResolver(resetSchema);
export const profileResolver = zodResolver(profileSchema);
export const weightResolver = zodResolver(weightSchema);
export const calorieResolver = zodResolver(calorieSchema);
