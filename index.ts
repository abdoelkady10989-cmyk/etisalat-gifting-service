// ═══════════════════════════════════════════════════════════════════════════════
// ETISALAT DATA GIFTING SERVICE – TYPES
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Credentials ───────────────────────────────────────────────────────────────

/**
 * بيانات اعتماد تطبيقك المسجّل في بوابة e& Developer.
 *
 * clientId         → "مفتاح الاستهلاك"  (Consumer Key / Client ID)
 * clientSecret     → "سر الاستهلاك"     (Consumer Secret / Client Secret)
 * requestedSystem  → الاسم الذي سجّلته كـ "اسم التطبيق" في البوابة
 */
export interface EtisalatCredentials {
  clientId: string;
  clientSecret: string;
  requestedSystem: string;
}

// ─── Token ─────────────────────────────────────────────────────────────────────

export interface TokenResponse {
  access_token: string;
  token_type: string;   // "Bearer"
  expires_in: number;   // seconds
  consented_on: string;
  created_At: string;
  expired_At: string;
}

export interface CachedToken {
  accessToken: string;
  expiresAt: number; // Unix ms timestamp
}

// ─── Products ──────────────────────────────────────────────────────────────────

export type ProductCode =
  | "RPDATAGIFTING1GBWEEK"
  | "RPDATAGIFTING2GBWEEK"
  | "RPDATAGIFTING1GBMONTH"
  | "RPDATAGIFTING3GBMONTH"
  | "RPDATAGIFTING5GBMONTH"
  | "RPDATAGIFTING10GBMONTH";

export interface ProductInfo {
  code: ProductCode;
  labelAr: string;
  labelEn: string;
  gb: number;
  validityAr: string;
  validityEn: string;
  durationDays: number;
}

// ─── Gifting ───────────────────────────────────────────────────────────────────

export interface GiftDataParams {
  /** رقم جوال المستلم – الصيغة: 05xxxxxxxx */
  msisdn: string;
  productCode: ProductCode;
}

export interface GiftDataResult {
  success: boolean;
  status: number;
  code: string;
  messageAr: string;
  messageEn: string;
  correlationId: string;
  timestamp: string;
  /** البيانات الخام من اتصالات (للتسجيل) */
  raw?: unknown;
}

// ─── Error shapes returned by Etisalat ────────────────────────────────────────

export interface EtisalatStandardError {
  status: number;
  code: string;
  message: string;
}

export interface EtisalatFaultError {
  fault: {
    faultstring: string;
    detail: { errorcode: string };
  };
}

export type EtisalatErrorBody = Partial<EtisalatStandardError> &
  Partial<EtisalatFaultError>;

// ─── Custom error class ────────────────────────────────────────────────────────

export class EtisalatError extends Error {
  public readonly httpStatus: number;
  public readonly code: string;
  public readonly raw: EtisalatErrorBody;

  constructor(httpStatus: number, body: EtisalatErrorBody) {
    const msg =
      body.message ??
      body.fault?.faultstring ??
      `Etisalat API error – HTTP ${httpStatus}`;
    super(msg);
    this.name = "EtisalatError";
    this.httpStatus = httpStatus;
    this.code =
      body.code ?? body.fault?.detail?.errorcode ?? `HTTP_${httpStatus}`;
    this.raw = body;
  }
}

// ─── Validation ────────────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  messageAr: string;
  messageEn: string;
}

export interface CredentialTestResult extends ValidationResult {
  tokenTTL?: number; // seconds remaining if valid
}
