"use server";

import { validateEnquiry } from "@/lib/support";
import type { EnquiryErrors } from "@/lib/support";

export type EnquiryResult = { ok: true } | { ok: false; errors: EnquiryErrors };

/** Demonstrates server-side validation only. No message or personal data is persisted or sent. */
export async function submitDemoEnquiry(input: unknown): Promise<EnquiryResult> {
  const { errors } = validateEnquiry(input);
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true };
}
