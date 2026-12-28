const encoder = new TextEncoder();

export const DEMO_SESSION_COOKIE = "cloudwise-demo-session";
export const DEMO_SESSION_TTL_SECONDS = 60 * 60 * 12;

function encodeBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function sessionKey() {
  const secret = process.env.DEMO_SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function safeCredentialMatch(candidate: string, expected: string) {
  const [candidateHash, expectedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(candidate)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  const left = new Uint8Array(candidateHash);
  const right = new Uint8Array(expectedHash);
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) mismatch |= left[index] ^ right[index];
  return mismatch === 0;
}

export async function createDemoSessionToken() {
  const key = await sessionKey();
  const username = process.env.DEMO_LOGIN_USERNAME;
  if (!key || !username) throw new Error("Demo login is not configured.");

  const payload = encodeBase64Url(encoder.encode(JSON.stringify({ sub: username, exp: Math.floor(Date.now() / 1000) + DEMO_SESSION_TTL_SECONDS })));
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return `${payload}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export async function isValidDemoSession(token?: string) {
  if (!token) return false;
  const key = await sessionKey();
  const configuredUsername = process.env.DEMO_LOGIN_USERNAME;
  if (!key || !configuredUsername) return false;

  try {
    const [payload, signature, extra] = token.split(".");
    if (!payload || !signature || extra !== undefined) return false;
    const validSignature = await crypto.subtle.verify("HMAC", key, decodeBase64Url(signature), encoder.encode(payload));
    if (!validSignature) return false;
    const session = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload))) as { sub?: unknown; exp?: unknown };
    return session.sub === configuredUsername && typeof session.exp === "number" && session.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}
