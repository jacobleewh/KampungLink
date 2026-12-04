import { z } from "zod";
import {
  AuditActorSchema,
  CaseStatusSchema,
  DispatchStatusSchema,
  LanguageSchema,
  MatchStatusSchema,
  ModerationStatusSchema,
  OrgTypeSchema,
  PathwaySchema,
  RoleSchema,
  SignalSourceSchema,
  TaskStatusSchema,
  TextSizeSchema,
  UrgencySchema,
} from "./enums";
import {
  AuditSnapshotSchema,
  BaselineSchema,
  CaseReasonSchema,
  EmbeddingSchema,
  PostalCodeSchema,
  PostalSectorSchema,
} from "./json";

// One schema per table row, as the API reads it from the database.
// api/src/db/schema.types.test-d.ts fails the build if these drift from the
// Drizzle tables.

const date = z.date();

export const SeniorSchema = z.object({
  id: z.string(),
  name: z.string(),
  nameVariants: z.array(z.string()),
  phone: z.string().nullable(),
  block: z.string(),
  unit: z.string(),
  postalCode: PostalCodeSchema,
  postalSector: PostalSectorSchema,
  language: LanguageSchema,
  textSize: TextSizeSchema,
  consentGivenAt: date.nullable(),
  monitoringPaused: z.boolean(),
  normalCheckinHour: z.number().int().min(0).max(23).nullable(),
  baseline: BaselineSchema.nullable(),
  embedding: EmbeddingSchema.nullable(),
  createdAt: date,
});
export type Senior = z.infer<typeof SeniorSchema>;

export const TrustedContactSchema = z.object({
  id: z.string(),
  seniorId: z.string(),
  name: z.string(),
  relation: z.string(),
  phone: z.string().nullable(),
  email: z.string().email().nullable(),
  language: LanguageSchema,
  escalationOrder: z.number().int(),
});
export type TrustedContact = z.infer<typeof TrustedContactSchema>;

export const UserSchema = z.object({
  id: z.string(),
  role: RoleSchema,
  name: z.string(),
  phone: z.string().nullable(),
  email: z.string().email().nullable(),
  language: LanguageSchema,
  textSize: TextSizeSchema,
  seniorId: z.string().nullable(),
  aacId: z.string().nullable(),
  orgId: z.string().nullable(),
  age: z.number().int().nullable(),
  guardianConsent: z.boolean(),
  vetted: z.boolean(),
  approvedBy: z.string().nullable(),
  lat: z.number().nullable(),
  lng: z.number().nullable(),
});
export type User = z.infer<typeof UserSchema>;

export const SignalSchema = z.object({
  id: z.string(),
  source: SignalSourceSchema,
  reporterId: z.string().nullable(),
  rawText: z.string().nullable(),
  audioUrl: z.string().nullable(),
  transcript: z.string().nullable(),
  detectedLanguage: z.string().nullable(),
  translationEn: z.string().nullable(),
  tags: z.array(z.string()),
  possibleEmergency: z.boolean(),
  moderationStatus: ModerationStatusSchema,
  embedding: EmbeddingSchema.nullable(),
  matchedSeniorId: z.string().nullable(),
  matchConfidence: z.number().int().min(0).max(100).nullable(),
  matchStatus: MatchStatusSchema.nullable(),
  createdAt: date,
});
export type Signal = z.infer<typeof SignalSchema>;

export const CaseSchema = z.object({
  id: z.string(),
  seniorId: z.string(),
  urgency: UrgencySchema,
  confidence: z.number().int().min(0).max(100),
  reasons: z.array(CaseReasonSchema),
  pathway: PathwaySchema.nullable(),
  status: CaseStatusSchema,
  approvedBy: z.string().nullable(),
  approvedAt: date.nullable(),
  createdAt: date,
  updatedAt: date,
});
export type Case = z.infer<typeof CaseSchema>;

export const CaseSignalSchema = z.object({
  caseId: z.string(),
  signalId: z.string(),
});
export type CaseSignal = z.infer<typeof CaseSignalSchema>;

export const OrganisationSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: OrgTypeSchema,
  email: z.string().email().nullable(),
  backupOrgId: z.string().nullable(),
  servicePostalSectors: z.array(PostalSectorSchema),
  capabilities: z.array(z.string()),
  synthetic: z.boolean(),
});
export type Organisation = z.infer<typeof OrganisationSchema>;

export const EligibilityRuleSchema = z.object({
  id: z.string(),
  capability: z.string(),
  pathway: PathwaySchema,
  minUrgency: UrgencySchema,
  notes: z.string().nullable(),
});
export type EligibilityRule = z.infer<typeof EligibilityRuleSchema>;

export const TaskSchema = z.object({
  id: z.string(),
  caseId: z.string(),
  orgId: z.string(),
  capability: z.string(),
  title: z.string(),
  details: z.string().nullable(),
  status: TaskStatusSchema,
  ackToken: z.string(),
  sentAt: date.nullable(),
  acknowledgedAt: date.nullable(),
  resolvedAt: date.nullable(),
  escalationLevel: z.number().int().min(0),
  nextChaseAt: date.nullable(),
});
export type Task = z.infer<typeof TaskSchema>;

export const VolunteerDispatchSchema = z.object({
  id: z.string(),
  caseId: z.string(),
  volunteerId: z.string(),
  status: DispatchStatusSchema,
  message: z.string(),
  deadline: date,
  createdAt: date,
});
export type VolunteerDispatch = z.infer<typeof VolunteerDispatchSchema>;

export const AuditLogSchema = z.object({
  id: z.number().int(),
  actor: AuditActorSchema,
  actorId: z.string().nullable(),
  action: z.string(),
  entity: z.string(),
  entityId: z.string(),
  before: AuditSnapshotSchema.nullable(),
  after: AuditSnapshotSchema.nullable(),
  model: z.string().nullable(),
  confidence: z.number().int().min(0).max(100).nullable(),
  createdAt: date,
});
export type AuditLog = z.infer<typeof AuditLogSchema>;
