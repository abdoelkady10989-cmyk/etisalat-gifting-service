// ═══════════════════════════════════════════════════════════════════════════════
// ERROR MESSAGES – Arabic & English
// Covers every status code + error code returned by Etisalat Data Gifting API
// ═══════════════════════════════════════════════════════════════════════════════

interface ErrorMessage {
  ar: string;
  en: string;
}

type ErrorMap = Record<string, ErrorMessage>;

// ─── Code-level messages ───────────────────────────────────────────────────────

const CODE_MESSAGES: ErrorMap = {
  // 400 – Bad Request
  INVALID_ARGUMENT: {
    ar: "بيانات غير صحيحة – تحقق من رقم الجوال وكود الباقة",
    en: "Invalid argument – check msisdn and productCode",
  },
  INVALID_MSISDN: {
    ar: "رقم الجوال غير صحيح – الصيغة المطلوبة: 05xxxxxxxx",
    en: "Invalid msisdn format – expected: 05xxxxxxxx",
  },
  INVALID_PRODUCT_CODE: {
    ar: "كود الباقة غير صالح أو مفقود",
    en: "Invalid or missing productCode",
  },
  MISSING_CORRELATOR: {
    ar: "الحقل x-correlator مفقود من الهيدر",
    en: "Missing x-correlator header field",
  },
  MISSING_REQUESTED_SYSTEM: {
    ar: "الحقل x-requestedsystem مفقود من الهيدر",
    en: "Missing x-requestedsystem header field",
  },

  // 401 – Unauthorized
  "oauth.v2.InvalidAccessToken": {
    ar: "التوكن منتهي الصلاحية أو غير صالح",
    en: "Access token is invalid or expired",
  },
  "keymanagement.service.invalid_access_token": {
    ar: "التوكن غير معروف لدى خادم اتصالات",
    en: "Access token not recognized by server",
  },
  "oauth.v2.InvalidApiKey": {
    ar: "Client ID أو Client Secret غير صحيح",
    en: "Invalid API key – check clientId and clientSecret",
  },
  TOKEN_ERROR: {
    ar: "فشل الحصول على التوكن – تحقق من بيانات الاعتماد",
    en: "Failed to acquire token – check credentials",
  },

  // 422 – Unprocessable Entity
  "Unprocessable Entity": {
    ar: "الرقم المُدخل غير مرتبط بحساب اتصالات صالح",
    en: "MSISDN is not a valid Etisalat account",
  },

  // 500
  INTERNAL: {
    ar: "خطأ داخلي في خادم اتصالات – حاول مرة أخرى",
    en: "Internal server error – please retry",
  },

  // 503
  UNAVAILABLE: {
    ar: "خدمة اتصالات غير متاحة مؤقتاً – حاول لاحقاً",
    en: "Service temporarily unavailable – try again later",
  },

  // 504
  TIMEOUT: {
    ar: "انتهت مهلة الاتصال بخادم اتصالات – حاول لاحقاً",
    en: "Gateway timeout – the request took too long",
  },

  // Network / local
  NETWORK_ERROR: {
    ar: "تعذر الاتصال بخادم اتصالات – تحقق من الشبكة",
    en: "Cannot reach Etisalat server – check network",
  },
  UNKNOWN: {
    ar: "خطأ غير متوقع",
    en: "Unexpected error",
  },
};

// ─── HTTP status fallback messages ─────────────────────────────────────────────

const STATUS_FALLBACK: ErrorMap = {
  400: {
    ar: "طلب غير صالح – تحقق من البيانات المُرسَلة",
    en: "Bad request – check input data",
  },
  401: {
    ar: "غير مصرح – تحقق من التوكن أو بيانات الاعتماد",
    en: "Unauthorized – check token or credentials",
  },
  422: {
    ar: "بيانات غير قابلة للمعالجة – الرقم غير مرتبط بحساب اتصالات",
    en: "Unprocessable entity – msisdn not linked to Etisalat account",
  },
  500: {
    ar: "خطأ داخلي في خادم اتصالات",
    en: "Etisalat internal server error",
  },
  503: {
    ar: "الخدمة غير متاحة مؤقتاً",
    en: "Service unavailable",
  },
  504: {
    ar: "انتهت مهلة الاتصال",
    en: "Gateway timeout",
  },
};

// ─── Resolver ──────────────────────────────────────────────────────────────────

/**
 * Returns { ar, en } error messages based on code + httpStatus.
 * Falls back gracefully at every level.
 */
export function resolveErrorMessages(
  httpStatus: number,
  code?: string,
  rawMessage?: string
): { ar: string; en: string } {
  // 1. Try exact code match
  if (code && CODE_MESSAGES[code]) {
    return CODE_MESSAGES[code];
  }

  // 2. Try HTTP status fallback
  if (STATUS_FALLBACK[httpStatus]) {
    return STATUS_FALLBACK[httpStatus];
  }

  // 3. Raw message from Etisalat
  if (rawMessage) {
    return { ar: rawMessage, en: rawMessage };
  }

  // 4. Ultimate fallback
  return CODE_MESSAGES["UNKNOWN"];
}

/** Export the full product code list for error messages */
export const ALL_PRODUCT_CODES = [
  "RPDATAGIFTING1GBWEEK",
  "RPDATAGIFTING2GBWEEK",
  "RPDATAGIFTING1GBMONTH",
  "RPDATAGIFTING3GBMONTH",
  "RPDATAGIFTING5GBMONTH",
  "RPDATAGIFTING10GBMONTH",
].join(", ");
