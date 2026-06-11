// ═══════════════════════════════════════════════════════════════════════════════
// API ROUTE: POST /api/gift
//
// Sends a data gift to a recipient mobile number.
//
// Request body (JSON):
// {
//   msisdn:       string   – recipient number (05xxxxxxxx)
//   productCode:  string   – e.g. "RPDATAGIFTING5GBMONTH"
//
//   // Optional – override env variables for multi-account support:
//   clientId?:        string
//   clientSecret?:    string
//   requestedSystem?: string
// }
//
// Response (GiftDataResult):
// {
//   success:       boolean
//   status:        number
//   code:          string
//   messageAr:     string
//   messageEn:     string
//   correlationId: string
//   timestamp:     string
// }
// ═══════════════════════════════════════════════════════════════════════════════

import type { NextApiRequest, NextApiResponse } from "next";
import { sendGift } from "../../src/services/giftingService";
import type { EtisalatCredentials, GiftDataResult } from "../../src/types";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GiftDataResult | { error: string }>
) {
  // ── Method guard ──────────────────────────────────────────────────────────────
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed – use POST" });
  }

  const {
    msisdn,
    productCode,
    // Optional per-request credentials (multi-account)
    clientId,
    clientSecret,
    requestedSystem,
  } = req.body ?? {};

  // ── Required fields ───────────────────────────────────────────────────────────
  if (!msisdn || !productCode) {
    return res.status(400).json({
      error: "msisdn and productCode are required",
    });
  }

  // ── Build credentials: request body takes priority over env vars ──────────────
  const credentials: EtisalatCredentials = {
    clientId: clientId ?? process.env.ETISALAT_CLIENT_ID ?? "",
    clientSecret: clientSecret ?? process.env.ETISALAT_CLIENT_SECRET ?? "",
    requestedSystem:
      requestedSystem ??
      process.env.ETISALAT_REQUESTED_SYSTEM ??
      "PremierSmart",
  };

  if (!credentials.clientId || !credentials.clientSecret) {
    return res.status(500).json({
      error:
        "Etisalat credentials not configured. Set ETISALAT_CLIENT_ID and ETISALAT_CLIENT_SECRET in .env.local",
    });
  }

  // ── Execute gift ──────────────────────────────────────────────────────────────
  const result = await sendGift(credentials, { msisdn, productCode });

  // Mirror the Etisalat status code in the HTTP response
  return res.status(result.success ? 200 : result.status || 500).json(result);
}
