import type { APIRoute } from 'astro';
import {
  dispatchFailedResponse,
  escapeHtml,
  extractEmailAddress,
  jsonResponse,
  notConfiguredResponse,
  resolveEmailEnv,
  sanitizeHeaderLine,
  sendResendEmail,
  verifyContentLength,
  verifyRequestOrigin,
  verifyTurnstileToken,
} from '@/lib/email';

export const prerender = false;

const MAX_CONTACT_BYTES = 32 * 1024; // 32 KB strict cap for quick contact form

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const originErr = verifyRequestOrigin(request, 'sr');
    if (originErr) return originErr;

    const lengthErr = verifyContentLength(request, MAX_CONTACT_BYTES, 'sr');
    if (lengthErr) return lengthErr;

    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    let locale: 'sr' | 'en' = 'sr';
    let nameCompany = '';
    let contactBack = '';
    let message = '';
    let honeypot = '';
    let turnstileToken = '';

    if (contentType.includes('application/json')) {
      const body = (await request.json()) as Record<string, unknown>;
      locale = body.locale === 'en' ? 'en' : 'sr';
      nameCompany = String(body.nameCompany || '').trim().slice(0, 200);
      contactBack = String(body.contactBack || '').trim().slice(0, 200);
      message = String(body.message || '').trim().slice(0, 4000);
      honeypot = String(body.website || '').trim();
      turnstileToken = String(body['cf-turnstile-response'] || '').trim();
    } else if (
      contentType.includes('multipart/form-data') ||
      contentType.includes('application/x-www-form-urlencoded')
    ) {
      const formData = await request.formData();
      locale = String(formData.get('locale') || 'sr') === 'en' ? 'en' : 'sr';
      nameCompany = String(formData.get('nameCompany') || '').trim().slice(0, 200);
      contactBack = String(formData.get('contactBack') || '').trim().slice(0, 200);
      message = String(formData.get('message') || '').trim().slice(0, 4000);
      honeypot = String(formData.get('website') || '').trim();
      turnstileToken = String(formData.get('cf-turnstile-response') || '').trim();
    } else {
      return jsonResponse({ ok: false, error: 'Unsupported Content-Type.' }, 415);
    }

    // Honeypot anti-spam trap (silent accept without dispatching mail)
    if (honeypot) {
      return jsonResponse({ ok: true, referenceId: 'AK-FILTERED' }, 200);
    }

    if (!nameCompany || !contactBack || !message) {
      return jsonResponse(
        {
          ok: false,
          error:
            locale === 'sr'
              ? 'Upišite ime ili firmu, telefon ili mejl za odgovor i kratku poruku.'
              : 'Please enter your name or company, a phone or email to reply to, and your message.',
        },
        400,
      );
    }

    const env = await resolveEmailEnv(locals);

    const turnstileError = await verifyTurnstileToken(env.turnstileSecretKey, turnstileToken, locale);
    if (turnstileError) return turnstileError;

    if (!env.resendApiKey) {
      console.error('[api/contact] Missing RESEND_API_KEY in runtime environment.');
      return notConfiguredResponse(locale);
    }

    const referenceId = `AK-MSG-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    const replyTo = extractEmailAddress(contactBack);
    const subject = sanitizeHeaderLine(`[Kontakt - akustikaob.com] ${nameCompany}`, 240);

    const html = `
      <div style="font-family:system-ui,-apple-system,sans-serif;color:#111113;line-height:1.5;max-width:680px;">
        <h2 style="margin:0 0 12px;color:#1B2475;">Nova poruka sa stranice Kontakt (${escapeHtml(referenceId)})</h2>
        <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;border-color:#C2C2CC;width:100%;font-size:14px;">
          <tr><td style="background:#F4F4F5;width:190px;"><strong>Ime ili firma</strong></td><td>${escapeHtml(nameCompany)}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Kontakt za odgovor</strong></td><td>${escapeHtml(contactBack)}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Poruka</strong></td><td style="white-space:pre-wrap;">${escapeHtml(message)}</td></tr>
        </table>
      </div>
    `;

    const result = await sendResendEmail({
      apiKey: env.resendApiKey,
      from: env.resendFromEmail,
      to: [env.contactToEmail],
      replyTo,
      subject,
      html,
    });

    if (!result.ok) {
      console.error('[api/contact] Resend API error:', result.status, result.errorText);
      return dispatchFailedResponse(locale);
    }

    return jsonResponse(
      {
        ok: true,
        mode: 'live',
        referenceId,
      },
      200,
    );
  } catch (err) {
    console.error('[api/contact] Unexpected error:', err);
    return jsonResponse(
      {
        ok: false,
        error: 'Slanje poruke nije uspelo. Pišite direktno na akustikaob@mts.rs ili pozovite 065 55 38 498.',
      },
      500,
    );
  }
};
