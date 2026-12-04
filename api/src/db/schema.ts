import { sql } from "drizzle-orm";
import {
  boolean,
  double,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  serial,
  text,
  timestamp,
  tinyint,
  varchar,
  char,
  type AnyMySqlColumn,
} from "drizzle-orm/mysql-core";
import {
  AUDIT_ACTORS,
  CASE_STATUSES,
  DISPATCH_STATUSES,
  LANGUAGES,
  MATCH_STATUSES,
  MODERATION_STATUSES,
  ORG_TYPES,
  PATHWAYS,
  ROLES,
  SIGNAL_SOURCES,
  TASK_STATUSES,
  TEXT_SIZES,
  URGENCIES,
  type AuditSnapshot,
  type Baseline,
  type CaseReason,
  type Embedding,
} from "@kampunglink/shared";

// ---------- helpers ----------

/** Prefixed string IDs, e.g. "SYN-S-0001", "SIG-7KQ2M9XA". */
const id = (name = "id") => varchar(name, { length: 32 });

/** Millisecond timestamps, so signals that arrive in the same second still sort. */
const ts = (name: string) => timestamp(name, { mode: "date", fsp: 3 });
const createdAt = () =>
  ts("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP(3)`);

const language = () => mysqlEnum("language", LANGUAGES).notNull().default("en");
const textSize = () => mysqlEnum("text_size", TEXT_SIZES).notNull().default("xl");

// ---------- seniors ----------

export const seniors = mysqlTable(
  "seniors",
  {
    id: id().primaryKey(), // SYN-S-xxxx
    name: varchar("name", { length: 120 }).notNull(),
    nameVariants: json("name_variants").$type<string[]>().notNull(),
    phone: varchar("phone", { length: 20 }),
    block: varchar("block", { length: 10 }).notNull(),
    unit: varchar("unit", { length: 12 }).notNull(),
    postalCode: char("postal_code", { length: 6 }).notNull(),
    // Always the first 2 digits of postal_code, kept in step by MySQL.
    postalSector: char("postal_sector", { length: 2 })
      .generatedAlwaysAs(sql`left(\`postal_code\`, 2)`, { mode: "stored" })
      .notNull(),
    language: language(),
    textSize: textSize(),
    consentGivenAt: ts("consent_given_at"),
    monitoringPaused: boolean("monitoring_paused").notNull().default(false),
    normalCheckinHour: tinyint("normal_checkin_hour"),
    baseline: json("baseline").$type<Baseline>(),
    embedding: json("embedding").$type<Embedding>(),
    createdAt: createdAt(),
  },
  (t) => [
    // Person matching always filters to one postal sector first.
    index("seniors_postal_sector_idx").on(t.postalSector),
    index("seniors_block_unit_idx").on(t.block, t.unit),
    index("seniors_phone_idx").on(t.phone),
  ],
);

export const trustedContacts = mysqlTable(
  "trusted_contacts",
  {
    id: id().primaryKey(),
    seniorId: id("senior_id")
      .notNull()
      .references(() => seniors.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 120 }).notNull(),
    relation: varchar("relation", { length: 40 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    email: varchar("email", { length: 255 }),
    language: language(),
    // 1 = contacted first when a case escalates to family.
    escalationOrder: int("escalation_order").notNull().default(1),
  },
  (t) => [index("trusted_contacts_senior_idx").on(t.seniorId, t.escalationOrder)],
);

// ---------- organisations and users ----------

export const organisations = mysqlTable(
  "organisations",
  {
    id: id().primaryKey(),
    name: varchar("name", { length: 200 }).notNull(),
    type: mysqlEnum("type", ORG_TYPES).notNull(),
    email: varchar("email", { length: 255 }),
    backupOrgId: id("backup_org_id").references((): AnyMySqlColumn => organisations.id, {
      onDelete: "set null",
    }),
    servicePostalSectors: json("service_postal_sectors").$type<string[]>().notNull(),
    capabilities: json("capabilities").$type<string[]>().notNull(),
    // Real directory data from data.gov.sg sets this to false explicitly.
    synthetic: boolean("synthetic").notNull().default(true),
  },
  (t) => [index("organisations_type_idx").on(t.type)],
);

export const users = mysqlTable(
  "users",
  {
    id: id().primaryKey(),
    role: mysqlEnum("role", ROLES).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    phone: varchar("phone", { length: 20 }).unique(),
    email: varchar("email", { length: 255 }).unique(),
    language: language(),
    textSize: textSize(),
    // For role=senior: the senior profile this login belongs to.
    seniorId: id("senior_id").references(() => seniors.id, { onDelete: "set null" }),
    aacId: id("aac_id").references(() => organisations.id, { onDelete: "set null" }),
    orgId: id("org_id").references(() => organisations.id, { onDelete: "set null" }),
    age: int("age"),
    guardianConsent: boolean("guardian_consent").notNull().default(false),
    vetted: boolean("vetted").notNull().default(false),
    approvedBy: id("approved_by").references((): AnyMySqlColumn => users.id, {
      onDelete: "set null",
    }),
    lat: double("lat"),
    lng: double("lng"),
  },
  (t) => [index("users_role_idx").on(t.role), index("users_aac_idx").on(t.aacId)],
);

// ---------- signals and cases ----------

export const signals = mysqlTable(
  "signals",
  {
    id: id().primaryKey(),
    source: mysqlEnum("source", SIGNAL_SOURCES).notNull(),
    // Null for neighbours who report without an account.
    reporterId: id("reporter_id").references(() => users.id, { onDelete: "set null" }),
    rawText: text("raw_text"),
    audioUrl: varchar("audio_url", { length: 1024 }),
    transcript: text("transcript"),
    // As reported by ASR, so not limited to LANGUAGES.
    detectedLanguage: varchar("detected_language", { length: 16 }),
    translationEn: text("translation_en"),
    tags: json("tags").$type<string[]>().notNull(),
    possibleEmergency: boolean("possible_emergency").notNull().default(false),
    moderationStatus: mysqlEnum("moderation_status", MODERATION_STATUSES)
      .notNull()
      .default("pending"),
    embedding: json("embedding").$type<Embedding>(),
    matchedSeniorId: id("matched_senior_id").references(() => seniors.id, { onDelete: "set null" }),
    matchConfidence: int("match_confidence"), // 0-100
    matchStatus: mysqlEnum("match_status", MATCH_STATUSES), // null until matching has run
    createdAt: createdAt(),
  },
  (t) => [
    index("signals_senior_idx").on(t.matchedSeniorId, t.createdAt),
    index("signals_match_status_idx").on(t.matchStatus),
    index("signals_created_idx").on(t.createdAt),
  ],
);

export const cases = mysqlTable(
  "cases",
  {
    id: id().primaryKey(),
    seniorId: id("senior_id")
      .notNull()
      .references(() => seniors.id, { onDelete: "cascade" }),
    urgency: mysqlEnum("urgency", URGENCIES).notNull(),
    confidence: int("confidence").notNull(), // 0-100
    reasons: json("reasons").$type<CaseReason[]>().notNull(),
    pathway: mysqlEnum("pathway", PATHWAYS),
    status: mysqlEnum("status", CASE_STATUSES).notNull().default("NEW"),
    approvedBy: id("approved_by").references(() => users.id, { onDelete: "set null" }),
    approvedAt: ts("approved_at"),
    createdAt: createdAt(),
    updatedAt: ts("updated_at")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`)
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // The coordinator queue: open cases by urgency.
    index("cases_status_urgency_idx").on(t.status, t.urgency),
    index("cases_senior_idx").on(t.seniorId),
  ],
);

export const caseSignals = mysqlTable(
  "case_signals",
  {
    caseId: id("case_id")
      .notNull()
      .references(() => cases.id, { onDelete: "cascade" }),
    signalId: id("signal_id")
      .notNull()
      .references(() => signals.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.caseId, t.signalId] }),
    index("case_signals_signal_idx").on(t.signalId),
  ],
);

// ---------- routing ----------

export const eligibilityRules = mysqlTable(
  "eligibility_rules",
  {
    id: id().primaryKey(),
    capability: varchar("capability", { length: 40 }).notNull(),
    pathway: mysqlEnum("pathway", PATHWAYS).notNull(),
    // The case must be at least this urgent for the rule to apply.
    minUrgency: mysqlEnum("min_urgency", URGENCIES).notNull(),
    notes: text("notes"),
  },
  (t) => [index("eligibility_rules_capability_idx").on(t.capability)],
);

export const tasks = mysqlTable(
  "tasks",
  {
    id: id().primaryKey(),
    caseId: id("case_id")
      .notNull()
      .references(() => cases.id, { onDelete: "cascade" }),
    orgId: id("org_id")
      .notNull()
      .references(() => organisations.id),
    capability: varchar("capability", { length: 40 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    details: text("details"),
    status: mysqlEnum("status", TASK_STATUSES).notNull().default("DRAFT"),
    // Secret in the partner's referral link; lets them acknowledge without logging in.
    ackToken: varchar("ack_token", { length: 64 }).notNull().unique(),
    sentAt: ts("sent_at"),
    acknowledgedAt: ts("acknowledged_at"),
    resolvedAt: ts("resolved_at"),
    // 0 partner, 1 backup partner, 2 AAC supervisor, 3 family.
    escalationLevel: int("escalation_level").notNull().default(0),
    nextChaseAt: ts("next_chase_at"),
  },
  (t) => [
    index("tasks_case_idx").on(t.caseId),
    index("tasks_org_idx").on(t.orgId, t.status),
    // The chaser timer: "which tasks are due a chase now?"
    index("tasks_chase_idx").on(t.status, t.nextChaseAt),
  ],
);

export const volunteerDispatches = mysqlTable(
  "volunteer_dispatches",
  {
    id: id().primaryKey(),
    caseId: id("case_id")
      .notNull()
      .references(() => cases.id, { onDelete: "cascade" }),
    volunteerId: id("volunteer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: mysqlEnum("status", DISPATCH_STATUSES).notNull().default("ASKED"),
    message: text("message").notNull(),
    deadline: ts("deadline").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("volunteer_dispatches_case_idx").on(t.caseId),
    index("volunteer_dispatches_volunteer_idx").on(t.volunteerId, t.status),
  ],
);

// ---------- audit ----------

export const auditLog = mysqlTable(
  "audit_log",
  {
    id: serial("id").primaryKey(),
    actor: mysqlEnum("actor", AUDIT_ACTORS).notNull(),
    actorId: varchar("actor_id", { length: 64 }),
    action: varchar("action", { length: 64 }).notNull(),
    entity: varchar("entity", { length: 32 }).notNull(),
    entityId: varchar("entity_id", { length: 32 }).notNull(),
    before: json("before").$type<AuditSnapshot>(),
    after: json("after").$type<AuditSnapshot>(),
    model: varchar("model", { length: 64 }),
    confidence: int("confidence"),
    createdAt: createdAt(),
  },
  (t) => [
    index("audit_log_entity_idx").on(t.entity, t.entityId),
    index("audit_log_created_idx").on(t.createdAt),
  ],
);
