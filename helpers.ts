/**
 * Generates a unique correlation ID for request tracking.
 * Max 50 chars – required by Etisalat API.
 */
export function generateCorrelator(): string {
  const ts = Date.now().toString();
  const rand = Math.random().toString(16).slice(2, 10);
  return `${ts}-${rand}`.slice(0, 50);
}

/**
 * Validates UAE mobile number: 05xxxxxxxx (10 digits, starts with 05)
 */
export function isValidMsisdn(msisdn: string): boolean {
  return /^05\d{8}$/.test((msisdn ?? "").trim());
}

/**
 * Masks a secret for safe logging.
 * "abcdefgh1234" → "abc*****234"
 */
export function maskSecret(value: string): string {
  if (!value || value.length < 8) return "****";
  return `${value.slice(0, 3)}${"*".repeat(value.length - 6)}${value.slice(-3)}`;
}

/**
 * Sleep helper for retry logic.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
