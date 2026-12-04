import { z } from "zod";

// Shapes of the JSON columns. Drizzle types the columns with these, and the
// API validates against them before writing.

/** A text embedding (text-embedding-v4). */
export const EmbeddingSchema = z.array(z.number());
export type Embedding = z.infer<typeof EmbeddingSchema>;

/** A senior's own normal pattern, used for "how far from normal" (S2). */
export const BaselineSchema = z.object({
  /** Mean hour of day (0-23, fractional) of the daily "I'm OK" check-in. */
  usualCheckinHour: z.number().min(0).max(24),
  checkinHourStdDev: z.number().min(0),
  checkinsPerWeek: z.number().min(0),
  /** Average minutes to answer a check-in call; null if never called. */
  avgResponseMinutes: z.number().min(0).nullable(),
  updatedAt: z.string().datetime(),
});
export type Baseline = z.infer<typeof BaselineSchema>;

/** One line of "Why this rating?", pointing at the signals behind it. */
export const CaseReasonSchema = z.object({
  text: z.string().min(1),
  signalIds: z.array(z.string()),
  /** How far this is from the senior's baseline, in plain words. */
  deviation: z.string().optional(),
});
export type CaseReason = z.infer<typeof CaseReasonSchema>;

/** First two digits of a Singapore postal code, e.g. "56". */
export const PostalSectorSchema = z.string().regex(/^\d{2}$/);
export const PostalCodeSchema = z.string().regex(/^\d{6}$/);

/** Before/after snapshots in the audit log. */
export const AuditSnapshotSchema = z.record(z.string(), z.unknown());
export type AuditSnapshot = z.infer<typeof AuditSnapshotSchema>;
