import type { InferSelectModel } from "drizzle-orm";
import { expectTypeOf, test } from "vitest";
import type * as S from "@kampunglink/shared";
import type * as T from "./schema.js";

// Fails `pnpm test` if a Drizzle table and its shared zod schema disagree on
// any column name, type or nullability.

test("shared zod schemas match the Drizzle tables", () => {
  expectTypeOf<InferSelectModel<typeof T.seniors>>().toEqualTypeOf<S.Senior>();
  expectTypeOf<InferSelectModel<typeof T.trustedContacts>>().toEqualTypeOf<S.TrustedContact>();
  expectTypeOf<InferSelectModel<typeof T.users>>().toEqualTypeOf<S.User>();
  expectTypeOf<InferSelectModel<typeof T.signals>>().toEqualTypeOf<S.Signal>();
  expectTypeOf<InferSelectModel<typeof T.cases>>().toEqualTypeOf<S.Case>();
  expectTypeOf<InferSelectModel<typeof T.caseSignals>>().toEqualTypeOf<S.CaseSignal>();
  expectTypeOf<InferSelectModel<typeof T.organisations>>().toEqualTypeOf<S.Organisation>();
  expectTypeOf<InferSelectModel<typeof T.eligibilityRules>>().toEqualTypeOf<S.EligibilityRule>();
  expectTypeOf<InferSelectModel<typeof T.tasks>>().toEqualTypeOf<S.Task>();
  expectTypeOf<
    InferSelectModel<typeof T.volunteerDispatches>
  >().toEqualTypeOf<S.VolunteerDispatch>();
  expectTypeOf<InferSelectModel<typeof T.auditLog>>().toEqualTypeOf<S.AuditLog>();
});
