import type { NextApiRequest, NextApiResponse } from "next";
import { validateCredentials } from "../../src/services/giftingService";
import type { EtisalatCredentials, CredentialTestResult } from "../../src/types";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<CredentialTestResult | { error: string }>
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed – use POST" });
  }

  const { clientId, clientSecret, requestedSystem } = req.body ?? {};

  // Always fall back to env vars – allows empty-body call from test-connection page
  const credentials: EtisalatCredentials = {
    clientId:        clientId        ?? process.env.ETISALAT_CLIENT_ID        ?? "",
    clientSecret:    clientSecret    ?? process.env.ETISALAT_CLIENT_SECRET    ?? "",
    requestedSystem: requestedSystem ?? process.env.ETISALAT_REQUESTED_SYSTEM ?? "PremierSmart",
  };

  if (!credentials.clientId || !credentials.clientSecret) {
    return res.status(400).json({
      error:
        "بيانات الاعتماد غير موجودة. أضف ETISALAT_CLIENT_ID و ETISALAT_CLIENT_SECRET إلى ملف .env.local",
    });
  }

  const result = await validateCredentials(credentials);
  return res.status(result.valid ? 200 : 401).json(result);
}
