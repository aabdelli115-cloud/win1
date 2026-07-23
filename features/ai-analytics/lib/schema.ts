import { z } from "zod";

export const analyticsQuerySchema = z
  .object({
    from: z.coerce.date(),
    to: z.coerce.date(),
  })
  .refine((value) => value.from <= value.to, {
    message: "from must be before to",
  });

export type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>;
