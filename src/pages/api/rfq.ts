import type { APIRoute } from 'astro';
import {
  arrayBufferToBase64,
  dispatchFailedResponse,
  escapeHtml,
  isValidEmail,
  jsonResponse,
  notConfiguredResponse,
  resolveEmailEnv,
  sanitizeFilename,
  sanitizeHeaderLine,
  sendResendEmail,
  verifyContentLength,
  verifyRequestOrigin,
  verifyTurnstileToken,
} from '@/lib/email';

export const prerender = false;

const MAX_REQUEST_BYTES = 24 * 1024 * 1024; // 24 MB hard envelope cap before parsing FormData
const MAX_TOTAL_BYTES = 20 * 1024 * 1024; // 20 MB raw attachment limit
const MAX_FILE_COUNT = 8;
const ALLOWED_EXTENSIONS = new Set([
  '.dxf',
  '.dwg',
  '.step',
  '.stp',
  '.stl',
  '.pdf',
  '.zip',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
]);

function getExtension(filename: string): string {
  const dot = filename.lastIndexOf('.');
  return dot === -1 ? '' : filename.slice(dot).toLowerCase();
}

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const originErr = verifyRequestOrigin(request, 'sr');
    if (originErr) return originErr;

    const lengthErr = verifyContentLength(request, MAX_REQUEST_BYTES, 'sr');
    if (lengthErr) return lengthErr;

    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    if (
      !contentType.includes('multipart/form-data') &&
      !contentType.includes('application/x-www-form-urlencoded')
    ) {
      return jsonResponse({ ok: false, error: 'Unsupported Content-Type.' }, 415);
    }

    const formData = await request.formData();
    const locale = String(formData.get('locale') || 'sr') === 'en' ? 'en' : 'sr';

    // Honeypot anti-spam trap (silent accept without dispatching mail)
    const honeypot = String(formData.get('website') || '').trim();
    if (honeypot) {
      return jsonResponse({ ok: true, referenceId: 'AK-FILTERED' }, 200);
    }

    const prefilledProduct = String(formData.get('prefilledProduct') || '').trim().slice(0, 300);
    const requestType = String(formData.get('requestType') || '').trim().slice(0, 120);
    const material = String(formData.get('material') || '').trim().slice(0, 200);
    const thickness = String(formData.get('thickness') || '').trim().slice(0, 120);
    const quantity = String(formData.get('quantity') || '').trim().slice(0, 120);
    const ralCode = String(formData.get('ralCode') || '').trim().slice(0, 60);
    const finish = String(formData.get('finish') || '').trim().slice(0, 80);
    const notes = String(formData.get('notes') || '').trim().slice(0, 4000);
    const company = String(formData.get('company') || '').trim().slice(0, 200);
    const contactName = String(formData.get('contactName') || '').trim().slice(0, 200);
    const email = sanitizeHeaderLine(String(formData.get('email') || ''), 200);
    const phone = String(formData.get('phone') || '').trim().slice(0, 80);
    const turnstileToken = String(formData.get('cf-turnstile-response') || '').trim();

    if (!contactName || !isValidEmail(email) || phone.length < 6) {
      return jsonResponse(
        {
          ok: false,
          error:
            locale === 'sr'
              ? 'Proverite obavezna kontakt polja (ime, ispravan mejl i broj telefona).'
              : 'Please check the required contact fields (name, valid email, and phone number).',
        },
        400,
      );
    }

    const env = await resolveEmailEnv(locals);

    const turnstileError = await verifyTurnstileToken(env.turnstileSecretKey, turnstileToken, locale);
    if (turnstileError) return turnstileError;

    const allUploadedFiles = formData
      .getAll('attachments')
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (allUploadedFiles.length > MAX_FILE_COUNT) {
      return jsonResponse(
        {
          ok: false,
          error:
            locale === 'sr'
              ? `Maksimalan broj priloga po upitu je ${MAX_FILE_COUNT}.`
              : `Maximum ${MAX_FILE_COUNT} files per quote request.`,
        },
        400,
      );
    }

    for (const file of allUploadedFiles) {
      const safeName = sanitizeFilename(file.name);
      const ext = getExtension(safeName);
      if (!ALLOWED_EXTENSIONS.has(ext)) {
        return jsonResponse(
          {
            ok: false,
            error:
              locale === 'sr'
                ? 'Format priloženog fajla nije podržan. Dozvoljeni formati: .dxf, .dwg, .step, .stp, .stl, .pdf, .zip, .jpg, .png, .webp.'
                : 'Attached file format is not supported. Allowed: .dxf, .dwg, .step, .stp, .stl, .pdf, .zip, .jpg, .png, .webp.',
          },
          400,
        );
      }
    }

    const totalBytes = allUploadedFiles.reduce((acc, file) => acc + file.size, 0);
    if (totalBytes > MAX_TOTAL_BYTES) {
      return jsonResponse(
        {
          ok: false,
          error:
            locale === 'sr'
              ? 'Ukupna veličina priloga prelazi dozvoljenih 20 MB.'
              : 'Total attachment size exceeds the 20 MB limit.',
        },
        413,
      );
    }

    if (!env.resendApiKey) {
      console.error('[api/rfq] Missing RESEND_API_KEY in runtime environment.');
      return notConfiguredResponse(locale);
    }

    const attachments = await Promise.all(
      allUploadedFiles.map(async (file) => ({
        filename: sanitizeFilename(file.name),
        content: arrayBufferToBase64(await file.arrayBuffer()),
      })),
    );

    const referenceId = `AK-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`;
    const senderLabel = sanitizeHeaderLine(company ? `${contactName} (${company})` : contactName, 140);
    const qtyLabel = sanitizeHeaderLine(quantity || (locale === 'sr' ? 'po dogovoru' : 'on request'), 60);
    const subject = sanitizeHeaderLine(`[Upit - akustikaob.com] ${senderLabel} - ${qtyLabel}`, 240);

    const attachmentSummary = allUploadedFiles.length
      ? allUploadedFiles
          .map((f) => `${escapeHtml(sanitizeFilename(f.name))} (${(f.size / (1024 * 1024)).toFixed(2)} MB)`)
          .join(', ')
      : 'Bez priloga';

    const html = `
      <div style="font-family:system-ui,-apple-system,sans-serif;color:#111113;line-height:1.5;max-width:680px;">
        <h2 style="margin:0 0 12px;color:#1B2475;">Novi upit sa sajta akustikaob.com (${escapeHtml(referenceId)})</h2>
        <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;border-color:#C2C2CC;width:100%;font-size:14px;">
          ${prefilledProduct ? `<tr><td style="background:#F4F4F5;width:190px;"><strong>Proizvod iz kataloga</strong></td><td>${escapeHtml(prefilledProduct)}</td></tr>` : ''}
          <tr><td style="background:#F4F4F5;width:190px;"><strong>Tip zahteva</strong></td><td>${escapeHtml(requestType || '-')}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Materijal</strong></td><td>${escapeHtml(material || '-')}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Debljina / prečnik</strong></td><td>${escapeHtml(thickness || '-')}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Količina</strong></td><td>${escapeHtml(qtyLabel)}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>RAL / završnica</strong></td><td>${escapeHtml(ralCode || '-')} (${escapeHtml(finish || '-')})</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Firma</strong></td><td>${escapeHtml(company || '-')}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Kontakt osoba</strong></td><td>${escapeHtml(contactName)}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Mejl</strong></td><td><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Telefon</strong></td><td>${escapeHtml(phone)}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Prilozi</strong></td><td>${attachmentSummary}</td></tr>
          <tr><td style="background:#F4F4F5;"><strong>Napomene</strong></td><td style="white-space:pre-wrap;">${escapeHtml(notes || '-')}</td></tr>
        </table>
      </div>
    `;

    const result = await sendResendEmail({
      apiKey: env.resendApiKey,
      from: env.resendFromEmail,
      to: [env.contactToEmail],
      replyTo: email,
      subject,
      html,
      attachments,
    });

    if (!result.ok) {
      console.error('[api/rfq] Resend API error:', result.status, result.errorText);
      return dispatchFailedResponse(locale);
    }

    return jsonResponse(
      {
        ok: true,
        mode: 'live',
        referenceId,
        attachmentsCount: allUploadedFiles.length,
      },
      200,
    );
  } catch (err) {
    console.error('[api/rfq] Unexpected error:', err);
    return jsonResponse(
      {
        ok: false,
        error: 'Slanje upita nije uspelo. Pišite direktno na akustikaob@mts.rs ili pozovite 065 55 38 498.',
      },
      500,
    );
  }
};
