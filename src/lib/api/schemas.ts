import { z } from 'zod';

export const launchSchema = z.object({
  id: z.string(),
  name: z.string(),
  date_utc: z.string(),
  rocket: z.string(),
  launchpad: z.string().nullable(),
  details: z.string().nullable(),
  success: z.boolean().nullable(),
  upcoming: z.boolean(),
  payloads: z.array(z.string()).default([]),
  links: z
    .object({
      patch: z
        .object({
          small: z.string().url().nullable().optional(),
        })
        .nullable()
        .optional(),
      article: z.string().url().nullable().optional(),
      webcast: z.string().url().nullable().optional(),
      wikipedia: z.string().url().nullable().optional(),
      flickr: z
        .object({
          original: z.array(z.string().url()).optional(),
        })
        .nullable()
        .optional(),
    })
    .nullable()
    .optional(),
});

export const launchesSchema = z.array(launchSchema);

export const launchpadSchema = z.object({
  id: z.string(),
  name: z.string(),
  full_name: z.string(),
  locality: z.string(),
  region: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  launch_attempts: z.number(),
  launch_successes: z.number(),
  details: z.string().default('No details available.'),
  status: z.string(),
});

export const launchpadsSchema = z.array(launchpadSchema);

export const rocketSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  company: z.string(),
});

export const rocketsSchema = z.array(rocketSchema);

export type LaunchResponse = z.infer<typeof launchSchema>;
export type LaunchpadResponse = z.infer<typeof launchpadSchema>;
export type RocketResponse = z.infer<typeof rocketSchema>;
