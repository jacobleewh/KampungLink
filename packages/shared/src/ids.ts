// Every record gets a readable, prefixed ID. Seniors carry SYN- so anyone
// looking at the data can see no real person is in the system.

export const ID_PREFIXES = {
  senior: "SYN-S",
  contact: "TC",
  user: "USR",
  signal: "SIG",
  case: "CASE",
  org: "ORG",
  rule: "RULE",
  task: "TASK",
  dispatch: "DSP",
} as const;

export type IdKind = keyof typeof ID_PREFIXES;

// No 0/O or 1/I, so IDs read aloud or typed by hand are unambiguous.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/** Random ID such as "SIG-7KQ2M9XA". Works in Node and in the browser. */
export function newId(kind: IdKind, length = 8): string {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `${ID_PREFIXES[kind]}-${out}`;
}

/** Sequential senior ID for seed data: seniorId(7) -> "SYN-S-0007". */
export function seniorId(n: number): string {
  return `${ID_PREFIXES.senior}-${String(n).padStart(4, "0")}`;
}

export const SENIOR_ID_PATTERN = /^SYN-S-[0-9A-Z]{4,}$/;
