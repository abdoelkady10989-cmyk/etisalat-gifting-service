import {
  EtisalatCredentials,
  GiftDataParams,
  GiftDataResult,
  EtisalatErrorBody,
  CredentialTestResult,
} from "../types";
import {
  getAccessToken,
  invalidateToken,
  getTokenTTL,
} from "../lib/tokenManager";
import { isValidProductCode, getAvailableProducts } from "../lib/products";
import { resolveErrorMessages, ALL_PRODUCT_CODES } from "../lib/errors";
import { generateCorrelator, isValidMsisdn } from "../utils/helpers";

const GIFT_URL =
  "https://apis.etisalat.ae:9443/data-gifting/v1/senddata";

// ─── sendGift ──────────────────────────────────────────────────────────────────

export async function sendGift(
  credentials: EtisalatCredentials,
  params: GiftDataParams
): Promise<GiftDataResult> {
  const correlationId = generateCorrelator();
  const timestamp = new Date().toISOString();

  if (!params.msisdn || !isValidMsisdn(params.msisdn)) {
    return makeError(400, "INVALID_MSISDN", correlationId, timestamp);
  }

  if (!params.productCode || !isValidProductCode(params.productCode)) {
    return {
      success: false,
      status: 400,
      code: "INVALID_PRODUCT_CODE",
      messageAr: `كود الباقة غير صحيح. الباقات المتاحة: ${getAvailableProducts()
        .map((p) => p.code)
        .join(", ")}`,
      messageEn: `Invalid productCode. Available codes: ${ALL_PRODUCT_CODES}`,
      correlationId,
      timestamp,
    };
  }

  return execute(credentials, params, correlationId, timestamp, false);
}

// ─── Internal executor with retry ─────────────────────────────────────────────

async function execute(
  credentials: EtisalatCredentials,
  params: GiftDataParams,
  correlationId: string,
  timestamp: string,
  isRetry: boolean
): Promise<GiftDataResult> {
  // 1. Get token
  let token: string;
  try {
    token = await getAccessToken(credentials);
  } catch (err: unknown) {
    const e = err as { httpStatus?: number; code?: string; message?: string };
    const { ar, en } = resolveErrorMessages(
      e.httpStatus ?? 401,
      e.code ?? "TOKEN_ERROR",
      e.message
    );
    return {
      success: false,
      status: e.httpStatus ?? 401,
      code: e.code ?? "TOKEN_ERROR",
      messageAr: ar,
      messageEn: en,
      correlationId,
      timestamp,
    };
  }

  // 2. Call Etisalat API
  let response: Response;
  try {
    response = await fetch(GIFT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "x-correlator": correlationId,
        "x-requestedsystem": credentials.requestedSystem,
      },
      body: JSON.stringify({
        msisdn: params.msisdn,
        productCode: params.productCode,
      }),
    });
  } catch {
    return makeError(0, "NETWORK_ERROR", correlationId, timestamp);
  }

  // 3. Success
  if (response.status === 200) {
    let raw: unknown;
    try {
      raw = await response.json();
    } catch {
      /* empty */
    }
    return {
      success: true,
      status: 200,
      code: "SUCCESS",
      messageAr: "تم إهداء الباقة بنجاح ✅",
      messageEn: "Data gift sent successfully ✅",
      correlationId,
      timestamp,
      raw,
    };
  }

  // 4. 401 → invalidate + retry once
  if (response.status === 401 && !isRetry) {
    invalidateToken(credentials.clientId);
    return execute(credentials, params, correlationId, timestamp, true);
  }

  // 5. All other errors
  let errorBody: EtisalatErrorBody = {};
  try {
    errorBody = await response.json();
  } catch {
    /* empty */
  }

  const code =
    errorBody.code ??
    errorBody.fault?.detail?.errorcode ??
    `HTTP_${response.status}`;

  const rawMessage = errorBody.message ?? errorBody.fault?.faultstring;
  const { ar, en } = resolveErrorMessages(response.status, code, rawMessage);

  return {
    success: false,
    status: response.status,
    code,
    messageAr: ar,
    messageEn: en,
    correlationId,
    timestamp,
    raw: errorBody,
  };
}

// ─── validateCredentials ───────────────────────────────────────────────────────

export async function validateCredentials(
  credentials: EtisalatCredentials
): Promise<CredentialTestResult> {
  try {
    await getAccessToken(credentials);
    const ttl = getTokenTTL(credentials.clientId);
    return {
      valid: true,
      messageAr: `بيانات الاعتماد صحيحة ✅ – التوكن صالح لمدة ${ttl} ثانية`,
      messageEn: `Credentials valid ✅ – token expires in ${ttl}s`,
      tokenTTL: ttl,
    };
  } catch (err: unknown) {
    const e = err as { httpStatus?: number; code?: string; message?: string };
    const { ar, en } = resolveErrorMessages(
      e.httpStatus ?? 401,
      e.code,
      e.message
    );
    return { valid: false, messageAr: ar, messageEn: en };
  }
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function makeError(
  status: number,
  code: string,
  correlationId: string,
  timestamp: string,
  rawMessage?: string
): GiftDataResult {
  const { ar, en } = resolveErrorMessages(status, code, rawMessage);
  return {
    success: false,
    status,
    code,
    messageAr: ar,
    messageEn: en,
    correlationId,
    timestamp,
  };
}
