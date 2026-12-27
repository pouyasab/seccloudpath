import { constants, createHash, randomUUID, sign, X509Certificate } from "node:crypto";
import { readFile } from "node:fs/promises";

/**
 * Sends email through Microsoft Graph as one mailbox. The app signs in with a
 * certificate. Exchange decides which mailbox it may use, see deploy/LESMEG.md.
 */

type Config = {
  tenantId: string;
  clientId: string;
  mailbox: string;
  keyFile: string;
  certFile: string;
};

type Mail = { to: string; replyTo: string; subject: string; text: string };

let cachedToken: { value: string; expiresAt: number } | undefined;

/** Returns null when a value is missing. */
export function graphMailConfig(): Config | null {
  const {
    ENTRA_TENANT_ID: tenantId,
    ENTRA_CLIENT_ID: clientId,
    CONTACT_MAILBOX: mailbox,
    ENTRA_KEY_FILE: keyFile,
    ENTRA_CERT_FILE: certFile
  } = process.env;
  if (!tenantId || !clientId || !mailbox || !keyFile || !certFile) return null;
  return { tenantId, clientId, mailbox, keyFile, certFile };
}

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

async function clientAssertion(config: Config, audience: string) {
  const [key, cert] = await Promise.all([
    readFile(config.keyFile),
    readFile(config.certFile)
  ]);
  const now = Math.floor(Date.now() / 1000);
  const header = {
    alg: "PS256",
    typ: "JWT",
    "x5t#S256": createHash("sha256").update(new X509Certificate(cert).raw).digest("base64url")
  };
  const claims = {
    aud: audience,
    iss: config.clientId,
    sub: config.clientId,
    jti: randomUUID(),
    iat: now,
    nbf: now,
    exp: now + 300
  };
  const unsigned = `${encode(header)}.${encode(claims)}`;
  const signature = sign("sha256", Buffer.from(unsigned), {
    key,
    padding: constants.RSA_PKCS1_PSS_PADDING,
    saltLength: constants.RSA_PSS_SALTLEN_DIGEST
  });
  return `${unsigned}.${signature.toString("base64url")}`;
}

/** Error text holds the status and error code only: the full text can contain addresses. */
async function failure(step: string, res: Response) {
  const body = (await res.json().catch(() => null)) as {
    error?: string | { code?: string };
    error_codes?: number[];
  } | null;
  const code = typeof body?.error === "string" ? body.error : body?.error?.code;
  return new Error([step, res.status, code, body?.error_codes?.[0]].filter(Boolean).join(" "));
}

/** Signs in and replaces the cached token. A failed sign-in keeps the old one. */
async function signIn(config: Config, signal: AbortSignal) {
  const url = `https://login.microsoftonline.com/${config.tenantId}/oauth2/v2.0/token`;
  const res = await fetch(url, {
    method: "POST",
    body: new URLSearchParams({
      client_id: config.clientId,
      scope: "https://graph.microsoft.com/.default",
      grant_type: "client_credentials",
      client_assertion_type: "urn:ietf:params:oauth:client-assertion-type:jwt-bearer",
      client_assertion: await clientAssertion(config, url)
    }),
    cache: "no-store",
    signal
  });
  if (!res.ok) throw await failure("token", res);

  const token = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = {
    value: token.access_token,
    expiresAt: Date.now() + (token.expires_in - 300) * 1000
  };
  return cachedToken.value;
}

async function accessToken(config: Config, signal: AbortSignal) {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  return signIn(config, signal);
}

export async function sendGraphMail(config: Config, mail: Mail) {
  const signal = AbortSignal.timeout(15_000);
  const token = await accessToken(config, signal);
  const res = await fetch(
    `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(config.mailbox)}/sendMail`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: {
          subject: mail.subject,
          body: { contentType: "Text", content: mail.text },
          toRecipients: [{ emailAddress: { address: mail.to } }],
          replyTo: [{ emailAddress: { address: mail.replyTo } }]
        },
        // The message arrives in the same mailbox, so a sent copy would be a duplicate.
        saveToSentItems: false
      }),
      cache: "no-store",
      signal
    }
  );
  if (res.status === 401) cachedToken = undefined;
  if (!res.ok) throw await failure("sendMail", res);
}

const CERT_WARNING_DAYS = 30;

/** Throws when the app cannot sign in, or when the certificate must be renewed soon. */
export async function checkGraphMail() {
  const config = graphMailConfig();
  if (!config) throw new Error("not configured");

  const expires = Date.parse(new X509Certificate(await readFile(config.certFile)).validTo);
  const daysLeft = Math.floor((expires - Date.now()) / 86_400_000);
  if (!(daysLeft >= CERT_WARNING_DAYS)) throw new Error(`certificate expires in ${daysLeft} days`);

  await signIn(config, AbortSignal.timeout(10_000));
}
