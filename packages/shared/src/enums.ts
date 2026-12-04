import { z } from "zod";

// Every enum is a const tuple (used by Drizzle's mysqlEnum and by zod), so the
// database, the API and the web app share one list.

export const ROLES = [
  "senior",
  "neighbour",
  "volunteer",
  "family",
  "coordinator",
  "partner",
  "admin",
] as const;
export const RoleSchema = z.enum(ROLES);
export type Role = z.infer<typeof RoleSchema>;

/** en, Mandarin, Malay, Tamil, plus spoken Hokkien (nan) and Cantonese (yue). */
export const LANGUAGES = ["en", "zh", "ms", "ta", "nan", "yue"] as const;
export const LanguageSchema = z.enum(LANGUAGES);
export type Language = z.infer<typeof LanguageSchema>;

export const TEXT_SIZES = ["large", "xl", "huge"] as const;
export const TextSizeSchema = z.enum(TEXT_SIZES);
export type TextSize = z.infer<typeof TextSizeSchema>;

export const SIGNAL_SOURCES = [
  "web_form",
  "voice_note",
  "missed_checkin",
  "family_call",
  "volunteer_note",
  "utility_event",
  "help_button",
] as const;
export const SignalSourceSchema = z.enum(SIGNAL_SOURCES);
export type SignalSource = z.infer<typeof SignalSourceSchema>;

export const MODERATION_STATUSES = ["pending", "approved", "flagged", "rejected"] as const;
export const ModerationStatusSchema = z.enum(MODERATION_STATUSES);
export type ModerationStatus = z.infer<typeof ModerationStatusSchema>;

/** auto: >= 90% match, linked automatically. needs_review: 60-90%, a human confirms. */
export const MATCH_STATUSES = ["auto", "needs_review", "confirmed", "new_person"] as const;
export const MatchStatusSchema = z.enum(MATCH_STATUSES);
export type MatchStatus = z.infer<typeof MatchStatusSchema>;

/** Ordered from least to most urgent; use urgencyRank() to compare. */
export const URGENCIES = ["WATCH", "CALL", "VISIT_TODAY", "EMERGENCY"] as const;
export const UrgencySchema = z.enum(URGENCIES);
export type Urgency = z.infer<typeof UrgencySchema>;

export function urgencyRank(u: Urgency): number {
  return URGENCIES.indexOf(u);
}

/** Plain-word labels for the UI (always shown next to the colour and icon). */
export const URGENCY_LABELS: Record<Urgency, string> = {
  WATCH: "Watch",
  CALL: "Call",
  VISIT_TODAY: "Visit today",
  EMERGENCY: "Emergency",
};

export const PATHWAYS = ["CALL", "HOME_VISIT", "EMERGENCY"] as const;
export const PathwaySchema = z.enum(PATHWAYS);
export type Pathway = z.infer<typeof PathwaySchema>;

export const CASE_STATUSES = [
  "NEW",
  "AWAITING_APPROVAL",
  "APPROVED",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED_FALSE_ALARM",
] as const;
export const CaseStatusSchema = z.enum(CASE_STATUSES);
export type CaseStatus = z.infer<typeof CaseStatusSchema>;

export const ORG_TYPES = [
  "aac",
  "town_council",
  "utilities",
  "cleaning",
  "family_service_centre",
  "social_service",
] as const;
export const OrgTypeSchema = z.enum(ORG_TYPES);
export type OrgType = z.infer<typeof OrgTypeSchema>;

/**
 * Known capabilities. The database stores capabilities as plain strings so
 * new ones can be added without a migration; this list is what the app uses.
 */
export const CAPABILITIES = [
  "home_visit",
  "befriending_call",
  "health_check",
  "utilities_restore",
  "deep_clean",
  "home_repair",
  "social_work",
  "financial_aid",
] as const;
export const CapabilitySchema = z.enum(CAPABILITIES);
export type Capability = z.infer<typeof CapabilitySchema>;

export const TASK_STATUSES = ["DRAFT", "SENT", "ACKNOWLEDGED", "IN_PROGRESS", "RESOLVED"] as const;
export const TaskStatusSchema = z.enum(TASK_STATUSES);
export type TaskStatus = z.infer<typeof TaskStatusSchema>;

export const DISPATCH_STATUSES = ["ASKED", "ACCEPTED", "DECLINED", "ARRIVED", "EXPIRED"] as const;
export const DispatchStatusSchema = z.enum(DISPATCH_STATUSES);
export type DispatchStatus = z.infer<typeof DispatchStatusSchema>;

export const AUDIT_ACTORS = ["ai", "human", "system"] as const;
export const AuditActorSchema = z.enum(AUDIT_ACTORS);
export type AuditActor = z.infer<typeof AuditActorSchema>;
