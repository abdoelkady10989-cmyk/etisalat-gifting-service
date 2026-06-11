import {
  EtisalatCredentials,
  CachedToken,
  TokenResponse,
  EtisalatError,
} from "../types";

const TOKEN_URL =
  "https://apis.etisalat.ae:9443/etisalat/confidential/oauth2/token";

export { TOKEN_URL };

const REFRESH_BUFFER_MS = 60_000;

const tokenCache = new Map<string, CachedToken>();

async function fetchToken(
  credentials: EtisalatCredentials
): Promise<CachedToken> {
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    scope: "apioauth",
    client_id: credentials.clientId,
    client_secret: credentials.clientSecret,
  });

  let response: Response;
  try {
    response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });
  } catch (networkErr: unknown) {
    throw new EtisalatError(0, {
      code: "NETWORK_ERROR",
      message: `Cannot reach token endpoint: ${(networkErr as Error).message}`,
    });
  }

  if (!response.ok) {
    let errorBody = {};
    try {
      errorBody = await response.json();
    } catch {
      /* empty */
    }
    throw new EtisalatError(response.status, errorBody);
  }

  const data: TokenResponse = await response.json();

  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1_000 - REFRESH_BUFFER_MS,
  };
}

export async function getAccessToken(
  credentials: EtisalatCredentials
): Promise<string> {
  const key = credentials.clientId;
  const cached = tokenCache.get(key);

  if (cached && Date.now() < cached.expiresAt) {
    return cached.accessToken;
  }

  const fresh = await fetchToken(credentials);
  tokenCache.set(key, fresh);
  return fresh.accessToken;
}

export function invalidateToken(clientId: string): void {
  tokenCache.delete(clientId);
}

export function getTokenTTL(clientId: string): number {
  const cached = tokenCache.get(clientId);
  if (!cached) return 0;
  const ttlMs = cached.expiresAt - Date.now();
  return ttlMs > 0 ? Math.floor(ttlMs / 1_000) : 0;
}

export function hasValidToken(clientId: string): boolean {
  return getTokenTTL(clientId) > 0;
}
