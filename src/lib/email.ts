import { SITE_CONFIG, type Locale } from '@/config/site';

export interface EmailEnv {
  resendApiKey: string;
  contactToEmail: string;
  resendFromEmail: string;
  turnstileSecretKey: string;
}

type RawEnvRecord = Record<string, unknown>;

const PRODUCTION_ALLOWED_ORIGINS = new Set([
  'https://akustikaob.com',
  'https://www.akustikaob.com',
]);

function readString(source: RawEnvRecord | undefined, key: string): string {
  if (!source) return '';
  const val = source[key];
  return typeof val === 'string' ? val.trim() : '';
}

function firstNonEmpty(sources: Array<RawEnvRecord | undefined>, keys: string[]): string {
  for (const key of keys) {
    for (const src of sources) {
      const val = readString(src, key);
      if (val) return val;
    }
  }
  return '';
}

function isLocalHostname(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname === '[::1]';
}

function parseOrigin(value: string | null): string {
  if (!value) return '';
  try {
    return new URL(value).origin;
  } catch {
    return '';
  }
}

/**
 * Enforces strict Origin validation in production (only https://akustikaob.com allowed).
 * Localhost origins are accepted only when the request itself targets localhost in dev/preview.
 */
export function verifyRequestOrigin(request: Request, locale: Locale = 'sr'): Response | null {
  let reqHost = '';
  try {
    reqHost = new URL(request.url).hostname.toLowerCase();
  } catch {
    return jsonResponse(
      {
        ok: false,
        error: locale === 'sr' ? 'Neispravan zahtev.' : 'Invalid request.',
      },
      400,
    );
  }

  const isLocalRequest = isLocalHostname(reqHost);
  const fetchSite = (request.headers.get('sec-fetch-site') || '').toLowerCase();
  if (fetchSite === 'cross-site') {
    return jsonResponse(
      {
        ok: false,
        error:
          locale === 'sr'
            ? 'Zahtev sa eksternog domena nije dozvoljen.'
            : 'Cross-site requests are not allowed.',
      },
      403,
    );
  }

  const rawOrigin = request.headers.get('origin');
  const rawReferer = request.headers.get('referer');
  const candidateOrigin = parseOrigin(rawOrigin) || parseOrigin(rawReferer);

  if (isLocalRequest) {
    // Allow local dev/preview clients (same localhost host or automated local tests without Origin)
    if (!candidateOrigin) return null;
    try {
      const parsed = new URL(candidateOrigin);
      if (isLocalHostname(parsed.hostname.toLowerCase()) || PRODUCTION_ALLOWED_ORIGINS.has(parsed.origin)) {
        return null;
      }
    } catch {
      // fall through to 403
    }
    return jsonResponse(
      {
        ok: false,
        error: locale === 'sr' ? 'Nedozvoljen izvor zahteva.' : 'Origin not allowed.',
      },
      403,
    );
  }

  // Production: require explicit Origin (or Referer) strictly matching https://akustikaob.com
  if (!candidateOrigin || !PRODUCTION_ALLOWED_ORIGINS.has(candidateOrigin)) {
    return jsonResponse(
      {
        ok: false,
        error:
          locale === 'sr'
            ? 'Slanje je dozvoljeno samo preko zvanične stranice akustikaob.com.'
            : 'Submissions are only accepted from https://akustikaob.com.',
      },
      403,
    );
  }

  return null;
}

/**
 * Rejects oversized requests early using Content-Length before buffering body in memory.
 */
export function verifyContentLength(
  request: Request,
  maxBytes: number,
  locale: Locale = 'sr',
): Response | null {
  const raw = request.headers.get('content-length');
  if (!raw) return null;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return jsonResponse(
      {
        ok: false,
        error: locale === 'sr' ? 'Neispravna veličina zahteva.' : 'Invalid content length.',
      },
      400,
    );
  }
  if (parsed > maxBytes) {
    return jsonResponse(
      {
        ok: false,
        error:
          locale === 'sr'
            ? 'Zahtev prelazi maksimalnu dozvoljenu veličinu.'
            : 'Request payload exceeds the maximum allowed size.',
      },
      413,
    );
  }
  return null;
}

/**
 * Strips CR/LF and ASCII control characters to prevent email header or filename injection.
 */
export function sanitizeHeaderLine(input: string, maxLen = 200): string {
  return input
    .replace(/[\x00-\x1F\x7F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Sanitizes uploaded attachment filenames (strips path traversal and control characters).
 */
export function sanitizeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() || 'attachment';
  const cleaned = base.replace(/[\x00-\x1F\x7F<>:"|?*]+/g, '_').trim();
  return (cleaned || 'attachment').slice(0, 140);
}

/**
 * Resolves Cloudflare Workers runtime env (import('cloudflare:workers') in Astro v6+,
 * try-guarded locals.runtime.env for older adapters) with fallback to process.env and import.meta.env.
 */
export async function resolveEmailEnv(locals: unknown): Promise<EmailEnv> {
  let cfWorkersEnv: RawEnvRecord | undefined;
  try {
    const cf = await import('cloudflare:workers');
    cfWorkersEnv = (cf as unknown as { env?: RawEnvRecord }).env;
  } catch {
    // Outside Cloudflare Workers runtime
  }

  let localsEnv: RawEnvRecord | undefined;
  try {
    localsEnv = (locals as { runtime?: { env?: RawEnvRecord } } | undefined)?.runtime?.env;
  } catch {
    // Astro v6+ / @astrojs/cloudflare throws on locals.runtime.env getter
  }

  const processEnv =
    typeof process !== 'undefined' && process?.env
      ? (process.env as unknown as RawEnvRecord)
      : undefined;

  const metaEnv = import.meta.env as unknown as RawEnvRecord;
  const sources = [cfWorkersEnv, localsEnv, processEnv, metaEnv];

  return {
    resendApiKey: firstNonEmpty(sources, ['RESEND_API_KEY']),
    contactToEmail:
      firstNonEmpty(sources, ['CONTACT_TO_EMAIL', 'RFQ_TO_EMAIL']) || SITE_CONFIG.contact.email,
    resendFromEmail:
      firstNonEmpty(sources, ['RESEND_FROM_EMAIL', 'RFQ_FROM_EMAIL']) ||
      'Akustika OB <upit@akustikaob.com>',
    turnstileSecretKey: firstNonEmpty(sources, ['TURNSTILE_SECRET_KEY']),
  };
}

/**
 * Pure Web API Base64 encoder using Uint8Array chunks (zero Node fs/Buffer usage).
 */
export function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidEmail(value: string): boolean {
  const clean = value.trim();
  if (clean.length > 254 || /[\r\n]/.test(clean)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
}

export function extractEmailAddress(value: string): string | undefined {
  const match = value.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (!match) return undefined;
  const candidate = sanitizeHeaderLine(match[0], 254);
  return isValidEmail(candidate) ? candidate : undefined;
}

export function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function notConfiguredResponse(locale: Locale): Response {
  return jsonResponse(
    {
      ok: false,
      code: 'EMAIL_NOT_CONFIGURED',
      error:
        locale === 'sr'
          ? 'Slanje mejlova trenutno nije podešeno na serveru. Pošaljite poruku direktno na akustikaob@mts.rs ili pozovite 065 55 38 498.'
          : 'Email delivery is not configured on the server yet. Please write directly to akustikaob@mts.rs or call +381 65 55 38 498.',
    },
    503,
  );
}

export function dispatchFailedResponse(locale: Locale): Response {
  return jsonResponse(
    {
      ok: false,
      code: 'EMAIL_DISPATCH_FAILED',
      error:
        locale === 'sr'
          ? 'Slanje mejla trenutno nije uspelo. Pišite direktno na akustikaob@mts.rs ili pozovite 065 55 38 498.'
          : 'Email delivery failed right now. Please write directly to akustikaob@mts.rs or call +381 65 55 38 498.',
    },
    502,
  );
}

export async function verifyTurnstileToken(
  secretKey: string,
  token: string,
  locale: Locale,
): Promise<Response | null> {
  if (!secretKey) return null;

  if (!token) {
    return jsonResponse(
      {
        ok: false,
        error:
          locale === 'sr'
            ? 'Potvrdite bezbednosnu proveru pre slanja.'
            : 'Please complete the security check before submitting.',
      },
      400,
    );
  }

  try {
    const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    });
    const verifyData = (await verifyRes.json()) as { success?: boolean };
    if (!verifyData.success) {
      return jsonResponse(
        {
          ok: false,
          error:
            locale === 'sr'
              ? 'Bezbednosna provera nije uspela. Pokušajte ponovo.'
              : 'Security verification failed. Please try again.',
        },
        403,
      );
    }
    return null;
  } catch (err) {
    console.error('[turnstile] Verification request failed:', err);
    return jsonResponse(
      {
        ok: false,
        error:
          locale === 'sr'
            ? 'Bezbednosna provera trenutno nije dostupna. Pozovite 065 55 38 498 ili pišite na akustikaob@mts.rs.'
            : 'Security check is unavailable right now. Please call +381 65 55 38 498 or email akustikaob@mts.rs.',
      },
      502,
    );
  }
}

export interface ResendAttachment {
  filename: string;
  content: string;
}

export interface ResendEmailPayload {
  apiKey: string;
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
  attachments?: ResendAttachment[];
}

export async function sendResendEmail(
  payload: ResendEmailPayload,
): Promise<{ ok: true; id: string } | { ok: false; status: number; errorText: string }> {
  const body: Record<string, unknown> = {
    from: payload.from,
    to: payload.to,
    subject: sanitizeHeaderLine(payload.subject, 240),
    html: payload.html,
  };

  if (payload.replyTo && isValidEmail(payload.replyTo)) {
    body.reply_to = sanitizeHeaderLine(payload.replyTo, 254);
  }

  if (payload.attachments && payload.attachments.length > 0) {
    body.attachments = payload.attachments.map((att) => ({
      filename: sanitizeFilename(att.filename),
      content: att.content,
    }));
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${payload.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    return { ok: false, status: res.status, errorText };
  }

  const data = (await res.json()) as { id?: string };
  return { ok: true, id: data.id || '' };
}
