import * as React from 'react';
import { ArrowRight, CheckCircle2, Loader2, AlertTriangle } from 'lucide-react';
import type { Locale } from '@/config/site';
import { UI_TEXT, getRoutes } from '@/i18n/translations';

interface QuickContactFormProps {
  locale: Locale;
}

export default function QuickContactForm({ locale }: QuickContactFormProps) {
  const t = UI_TEXT[locale].contact;
  const routes = getRoutes(locale);

  const [nameCompany, setNameCompany] = React.useState('');
  const [contactBack, setContactBack] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [honeypot, setHoneypot] = React.useState('');

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');
  const [sentRef, setSentRef] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!nameCompany.trim() || !contactBack.trim() || !message.trim()) {
      setError(
        locale === 'sr'
          ? 'Upišite ime, telefon ili mejl za odgovor i kratku poruku.'
          : 'Please enter your name, a phone or email to reach you, and your message.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('locale', locale);
      formData.append('nameCompany', nameCompany.trim());
      formData.append('contactBack', contactBack.trim());
      formData.append('message', message.trim());
      formData.append('website', honeypot);

      const res = await fetch('/api/contact', {
        method: 'POST',
        body: formData,
      });

      const data = (await res.json()) as { ok?: boolean; referenceId?: string; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Error');
      }

      setSentRef(data.referenceId || 'AK-MSG');
      setNameCompany('');
      setContactBack('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error && err.message !== 'Error'
          ? err.message
          : locale === 'sr'
            ? 'Slanje nije uspelo. Pozovite 065 55 38 498 ili pišite na akustikaob@mts.rs.'
            : 'Failed to send. Please call +381 65 55 38 498 or email akustikaob@mts.rs.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full h-full bg-white border-[1.5px] border-[#B8B8C2] text-[#111113] rounded-xl p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#111113]">{t.quickFormTitle}</h2>
        <p className="mt-2 text-sm text-[#4A4A52] leading-relaxed max-w-[60ch]">
          {t.quickFormLead}
        </p>

        <a
          href={routes.rfq}
          className="mt-2.5 inline-flex items-center text-xs sm:text-sm font-semibold text-[#1B2475] hover:text-[#131A57] underline underline-offset-4 transition-colors"
        >
          {t.quickFormAdvancedLink}
        </a>
      </div>

      {sentRef ? (
        <div className="p-5 rounded-lg bg-[#F0FDF4] border border-[#86EFAC] space-y-3">
          <div className="flex items-center gap-2.5 text-[#166534] font-display font-bold">
            <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
            <span>{t.quickSuccessTitle}</span>
          </div>
          <p className="text-sm text-[#14532D] leading-relaxed">{t.quickSuccessBody}</p>
          <div className="tech-code text-xs text-[#166534] font-semibold">ID: {sentRef}</div>
          <button
            type="button"
            onClick={() => setSentRef(null)}
            className="min-h-[40px] px-4 py-2 rounded-md border border-[#86EFAC] bg-white hover:bg-[#DCFCE7] text-xs font-display font-semibold text-[#166534] transition-colors cursor-pointer"
          >
            {locale === 'sr' ? 'Pošalji novu poruku' : 'Send another message'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex-1 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div aria-hidden="true" className="visually-hidden">
              <label htmlFor="quick-website">Website</label>
              <input
                id="quick-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="quick-name" className="text-sm font-semibold text-[#111113]">
                {t.nameCompanyLabel} <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="quick-name"
                type="text"
                required
                placeholder={t.nameCompanyPlaceholder}
                value={nameCompany}
                onChange={(e) => setNameCompany(e.target.value)}
                className="ak-input"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="quick-contact" className="text-sm font-semibold text-[#111113]">
                {t.contactBackLabel} <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="quick-contact"
                type="text"
                required
                placeholder={t.contactBackPlaceholder}
                value={contactBack}
                onChange={(e) => setContactBack(e.target.value)}
                className="ak-input"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="quick-message" className="text-sm font-semibold text-[#111113]">
                {t.messageLabel} <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <textarea
                id="quick-message"
                rows={6}
                required
                placeholder={t.messagePlaceholder}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="ak-input resize-y"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs sm:text-sm text-[#B91C1C]"
              >
                <AlertTriangle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="ak-btn-primary w-full justify-center disabled:opacity-60 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>{t.sendingQuick}</span>
              </>
            ) : (
              <>
                <span>{t.sendQuickBtn}</span>
                <ArrowRight className="ak-arrow size-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
