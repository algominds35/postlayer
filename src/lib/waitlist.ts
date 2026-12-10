import { z } from "zod";

export const waitlistBodySchema = z.object({
  email: z.string().trim().email().max(320),
  company: z.string().trim().max(200).optional(),
  useCase: z.string().trim().max(500).optional(),
  source: z.string().trim().max(80).optional(),
});

export type WaitlistBody = z.infer<typeof waitlistBodySchema>;

export function normalizeWaitlistEmail(email: string) {
  return email.trim().toLowerCase();
}
