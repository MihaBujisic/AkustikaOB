import * as React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  FileUp,
  Info,
  Loader2,
  ShieldCheck,
  Trash2,
  AlertTriangle,
  PackageCheck,
  X,
} from 'lucide-react';
import { SITE_CONFIG, type Locale } from '@/config/site';
import { UI_TEXT } from '@/i18n/translations';
import { cn } from '@/lib/utils';
import CadPreviewer, {
  createSampleDxfFile,
  createSampleStlFile,
  getCadKind,
} from './CadPreviewer';

interface RfqConfiguratorProps {
  locale: Locale;
  turnstileSiteKey?: string;
}

const MAX_TOTAL_BYTES = 20 * 1024 * 1024; // 20 MB

const MATERIAL_OPTIONS_SR = [
  'Č.0147 / DC03: hladno valjani lim (SRPS EN 10130)',
  'Č.0148 / DC04: lim za duboko izvlačenje (0,6–0,8 mm)',
  'Č.4580 / AISI 304: prohromski / nerđajući lim (EN 10088)',
  'Aluminijumski lim EN AW (2,0 mm / 3,0 mm)',
  'DIN 17223 / EN 10270-1: patentirana opružna žica (Ø 0,2–12 mm)',
  'DIN 17224 / EN 10270-3: nerđajuća Cr-Ni opružna žica',
  'DIN 17225 / EN 10270-2: legirani opružni čelik',
];

const MATERIAL_OPTIONS_EN = [
  'Č.0147 / DC03: cold-rolled steel sheet (EN 10130)',
  'Č.0148 / DC04: deep-drawing steel sheet (0.6–0.8 mm)',
  'Č.4580 / AISI 304: stainless steel sheet (EN 10088)',
  'Aluminum sheet EN AW (2.0 mm / 3.0 mm)',
  'DIN 17223 / EN 10270-1: patented spring wire (Ø 0.2–12 mm)',
  'DIN 17224 / EN 10270-3: stainless Cr-Ni spring wire',
  'DIN 17225 / EN 10270-2: alloy spring steel',
];

const ACCEPTED_EXTENSIONS = '.dxf,.dwg,.step,.stp,.stl,.pdf,.jpg,.jpeg,.png,.webp,.zip';

export default function RfqConfigurator({ locale, turnstileSiteKey = '' }: RfqConfiguratorProps) {
  const t = UI_TEXT[locale].rfq;
  const materials = locale === 'sr' ? MATERIAL_OPTIONS_SR : MATERIAL_OPTIONS_EN;

  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const stepHeadingRef = React.useRef<HTMLHeadingElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Step 1 fields
  const [prefilledProduct, setPrefilledProduct] = React.useState<string>('');
  const [requestType, setRequestType] = React.useState<string>(t.requestTypes[0].id);
  const [material, setMaterial] = React.useState<string>(materials[0]);
  const [thickness, setThickness] = React.useState<string>(locale === 'sr' ? '1,2 mm' : '1.2 mm');
  const [quantity, setQuantity] = React.useState<string>('');
  const [ralCode, setRalCode] = React.useState<string>('RAL 7035');
  const [finishId, setFinishId] = React.useState<string>('fina-struktura');
  const [notes, setNotes] = React.useState<string>('');

  // Step 2 files & active CAD preview
  const [files, setFiles] = React.useState<File[]>([]);
  const [previewFileIndex, setPreviewFileIndex] = React.useState<number | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [fileError, setFileError] = React.useState('');

  // Step 3 contact fields
  const [company, setCompany] = React.useState('');
  const [contactName, setContactName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [honeypot, setHoneypot] = React.useState('');

  // Validation & submission state
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [liveAnnouncement, setLiveAnnouncement] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState('');
  const [submittedResult, setSubmittedResult] = React.useState<{
    referenceId: string;
    mode: 'live' | 'demo';
    message: string;
  } | null>(null);

  // Pre-fill from URL params (?proizvod=, ?item=, ?ral=, ?finish=, ?type=, ?material=) or sessionStorage
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qType = params.get('type');
    const qMaterial = params.get('material');
    const qProduct = params.get('proizvod') || params.get('item');
    const qRal = params.get('ral');
    const qFinish = params.get('finish');

    if (qType && t.requestTypes.some((rt) => rt.id === qType)) {
      setRequestType(qType);
    }
    if (qMaterial) {
      const needle = qMaterial.toLowerCase();
      const matched = materials.find(
        (m) =>
          m.toLowerCase().includes(needle) ||
          m.toLowerCase().includes(needle.slice(0, 6)),
      );
      if (matched) setMaterial(matched);
    }
    if (qProduct) {
      setPrefilledProduct(qProduct);
      setNotes((prev) =>
        prev
          ? prev
          : `${locale === 'sr' ? 'Proizvod iz kataloga:' : 'Catalog product:'} ${qProduct}`,
      );
    }
    if (qRal) setRalCode(qRal);
    if (qFinish && SITE_CONFIG.powderFinishes.some((f) => f.id === qFinish)) {
      setFinishId(qFinish);
    }

    try {
      const saved = sessionStorage.getItem('akustika_selected_ral');
      if (saved) {
        const parsed = JSON.parse(saved) as { ralCode?: string; finishId?: string };
        if (parsed.ralCode && !qRal) setRalCode(parsed.ralCode);
        if (
          parsed.finishId &&
          !qFinish &&
          SITE_CONFIG.powderFinishes.some((f) => f.id === parsed.finishId)
        ) {
          setFinishId(parsed.finishId);
        }
      }
    } catch {
      // ignore storage access issues
    }
  }, [locale]);

  const moveStep = (next: 1 | 2 | 3) => {
    setStep(next);
    window.requestAnimationFrame(() => {
      stepHeadingRef.current?.focus();
    });
  };

  const validateStep1 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!thickness.trim()) errs.thickness = t.errors.thicknessRequired;
    if (!quantity.trim()) errs.quantity = t.errors.quantityRequired;
    setFieldErrors(errs);
    const firstMsg = Object.values(errs)[0];
    if (firstMsg) {
      setLiveAnnouncement(firstMsg);
      const firstId = Object.keys(errs)[0];
      document.getElementById(`rfq-${firstId}`)?.focus();
      return false;
    }
    return true;
  };

  const validateStep3 = (): boolean => {
    const errs: Record<string, string> = {};
    if (!contactName.trim()) errs.contactName = t.errors.nameRequired;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = t.errors.emailInvalid;
    if (phone.trim().length < 6) errs.phone = t.errors.phoneRequired;
    setFieldErrors(errs);
    const firstMsg = Object.values(errs)[0];
    if (firstMsg) {
      setLiveAnnouncement(firstMsg);
      const firstId = Object.keys(errs)[0];
      document.getElementById(`rfq-${firstId}`)?.focus();
      return false;
    }
    return true;
  };

  const appendFiles = (incoming: FileList | File[]) => {
    setFileError('');
    const arr = Array.from(incoming);
    if (!arr.length) return;

    setFiles((prev) => {
      const merged = [...prev, ...arr].slice(0, 8);
      const totalBytes = merged.reduce((acc, f) => acc + f.size, 0);
      if (totalBytes > MAX_TOTAL_BYTES) {
        setFileError(t.errors.fileTooLarge);
        setLiveAnnouncement(t.errors.fileTooLarge);
        return prev;
      }
      const firstPreviewable = merged.findIndex((f) => getCadKind(f.name) !== 'unsupported');
      if (previewFileIndex === null && firstPreviewable !== -1) {
        setPreviewFileIndex(firstPreviewable);
      }
      return merged;
    });
  };

  const handleLoadSample = (kind: 'dxf' | 'stl') => {
    setFileError('');
    const sample = kind === 'dxf' ? createSampleDxfFile() : createSampleStlFile();
    setFiles((prev) => {
      const filtered = prev.filter((f) => f.name !== sample.name);
      const next = [...filtered, sample];
      setPreviewFileIndex(next.length - 1);
      return next;
    });
  };

  const handleRemoveFile = (index: number) => {
    setFileError('');
    setFiles((prev) => {
      const next = prev.filter((_, idx) => idx !== index);
      if (previewFileIndex === index) {
        setPreviewFileIndex(next.length > 0 ? 0 : null);
      } else if (previewFileIndex !== null && previewFileIndex > index) {
        setPreviewFileIndex(previewFileIndex - 1);
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateStep3()) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('mode', 'rfq');
      formData.append('locale', locale);
      formData.append('prefilledProduct', prefilledProduct);
      formData.append('requestType', requestType);
      formData.append('material', material);
      formData.append('thickness', thickness.trim());
      formData.append('quantity', quantity.trim());
      formData.append('ralCode', ralCode);
      formData.append('finish', finishId);
      formData.append('notes', notes.trim());
      formData.append('company', company.trim());
      formData.append('contactName', contactName.trim());
      formData.append('email', email.trim());
      formData.append('phone', phone.trim());
      formData.append('website', honeypot);

      files.forEach((f) => formData.append('attachments', f, f.name));

      const turnstileInput = e.currentTarget.querySelector<HTMLInputElement>(
        'input[name="cf-turnstile-response"]',
      );
      if (turnstileInput?.value) {
        formData.append('cf-turnstile-response', turnstileInput.value);
      }

      const response = await fetch('/api/rfq', {
        method: 'POST',
        body: formData,
      });

      const data = (await response.json()) as {
        ok?: boolean;
        referenceId?: string;
        mode?: 'live' | 'demo';
        message?: string;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        throw new Error(data.error || t.errors.serverFailed);
      }

      setSubmittedResult({
        referenceId: data.referenceId || 'AK-RFQ',
        mode: 'live',
        message: data.message || '',
      });
      setLiveAnnouncement(`${t.successTitle}: ${data.referenceId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : t.errors.serverFailed;
      setSubmitError(message);
      setLiveAnnouncement(message);
    } finally {
      setSubmitting(false);
    }
  };

  const selectedFinishObj =
    SITE_CONFIG.powderFinishes.find((f) => f.id === finishId) ?? SITE_CONFIG.powderFinishes[0];
  const selectedRalObj = SITE_CONFIG.ralColors.find((r) => r.code === ralCode);
  const selectedTypeObj =
    t.requestTypes.find((rt) => rt.id === requestType) ?? t.requestTypes[0];
  const totalMb = (files.reduce((acc, f) => acc + f.size, 0) / (1024 * 1024)).toFixed(2);

  if (submittedResult) {
    return (
      <div className="bg-white border-[1.5px] border-[#B8B8C2] rounded-lg p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <div className="size-12 rounded-lg bg-[#DCFCE7] border border-[#86EFAC] flex items-center justify-center shrink-0">
            <CheckCircle2 className="size-6 text-[#166534]" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-[#111113]">{t.successTitle}</h3>
            <p className="mt-1 text-sm text-[#4A4A52]">
              {t.successReference}:{' '}
              <span className="tech-code font-bold text-[#1B2475] px-2 py-0.5 rounded bg-[#F4F4F5] border border-[#C8C8CE]">
                {submittedResult.referenceId}
              </span>
            </p>
          </div>
        </div>

        {submittedResult.mode === 'demo' && (
          <div className="p-4 bg-[#F4F4F5] border-[1.5px] border-[#C8C8CE] rounded-md text-sm text-[#4A4A52] space-y-1.5">
            <div className="font-semibold text-[#1B2475] flex items-center gap-2">
              <Info className="size-4 text-[#1B2475] shrink-0" aria-hidden="true" />
              <span>{t.demoModeBadge}</span>
            </div>
            <p className="leading-relaxed">{t.demoModeDetail}</p>
          </div>
        )}

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t-[1.5px] border-[#C2C2CC] text-sm">
          <div>
            <dt className="text-xs text-[#4A4A52]">{t.requestTypeLegend}</dt>
            <dd className="font-semibold text-[#111113] mt-0.5">{selectedTypeObj.label}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#4A4A52]">{t.materialLabel}</dt>
            <dd className="tech-code font-semibold text-[#111113] mt-0.5">
              {material} · {thickness}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#4A4A52]">{t.ralLabel}</dt>
            <dd className="tech-code font-semibold text-[#111113] mt-0.5">
              {ralCode} ({locale === 'sr' ? selectedFinishObj.labelSr : selectedFinishObj.labelEn})
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#4A4A52]">{t.attachedFiles}</dt>
            <dd className="tech-code font-semibold text-[#111113] mt-0.5">
              {files.length} ({totalMb} MB)
            </dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => {
            setSubmittedResult(null);
            setStep(1);
            setFiles([]);
            setPreviewFileIndex(null);
          }}
          className="min-h-[48px] px-6 py-3 rounded-md bg-[#1B2475] hover:bg-[#131A57] text-white font-display font-semibold text-sm transition-colors cursor-pointer"
        >
          {t.newInquiryButton}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border-[1.5px] border-[#B8B8C2] rounded-lg shadow-sm overflow-hidden">
      {/* Polite Live Region for Accessible Validation Announcements */}
      <div className="visually-hidden" aria-live="polite" role="status">
        {liveAnnouncement}
      </div>

      {/* Neutral Dark Graphite Stepper Header */}
      <nav
        aria-label={locale === 'sr' ? 'Koraci upita' : 'RFQ progress'}
        className="bg-[#18181B] border-b-2 border-[#1B2475] px-4 sm:px-8 py-4"
      >
        <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {t.steps.map((label, idx) => {
            const stepNum = (idx + 1) as 1 | 2 | 3;
            const isActive = step === stepNum;
            const isDone = step > stepNum;
            return (
              <li
                key={label}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'flex items-center justify-between px-4 py-2.5 rounded-md border text-sm font-display font-semibold transition-colors',
                  isActive
                    ? 'bg-[#1B2475] text-white border-[#1B2475] shadow-sm'
                    : isDone
                      ? 'bg-[#242429] text-[#F4F4F5] border-[#45454E]'
                      : 'bg-[#121215] text-[#A1A1AA] border-[#34343B]',
                )}
              >
                <span>{label}</span>
                {isDone && (
                  <CheckCircle2 className="size-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <form
        action="/api/rfq"
        method="POST"
        encType="multipart/form-data"
        noValidate
        onSubmit={handleSubmit}
        className="p-5 sm:p-8 lg:p-10"
      >
        {/* Accessible anti-spam honeypot */}
        <div aria-hidden="true" className="visually-hidden">
          <label htmlFor="rfq-website">Website</label>
          <input
            id="rfq-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        {/* STEP 1: Specification */}
        <div hidden={step !== 1} className="space-y-6">
          <h2
            ref={step === 1 ? stepHeadingRef : undefined}
            tabIndex={-1}
            className="font-display text-xl sm:text-2xl font-bold text-[#111113] focus:outline-none"
          >
            {t.step1Title}
          </h2>

          {prefilledProduct && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-md bg-[#F4F4F5] border-[1.5px] border-[#1B2475]">
              <div className="flex items-center gap-3 min-w-0">
                <PackageCheck className="size-5 text-[#1B2475] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-[#1B2475] block">
                    {t.prefilledProductBadge}
                  </span>
                  <span className="font-display text-sm font-bold text-[#111113] truncate block">
                    {prefilledProduct}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPrefilledProduct('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white border border-[#C8C8CE] text-xs font-semibold text-[#111113] hover:border-[#1B2475] hover:text-[#1B2475] cursor-pointer"
              >
                <X className="size-3.5" aria-hidden="true" />
                <span>{t.clearProductBtn}</span>
              </button>
            </div>
          )}

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-[#111113] mb-2">
              {t.requestTypeLegend}
            </legend>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {t.requestTypes.map((rt) => {
                const checked = requestType === rt.id;
                return (
                  <label
                    key={rt.id}
                    className={cn(
                      'flex items-start gap-3 p-4 rounded-md border-[1.5px] cursor-pointer transition-all',
                      checked
                        ? 'border-[#1B2475] bg-[#F4F4F5] shadow-xs'
                        : 'border-[#B8B8C2] bg-white hover:border-[#71717A]',
                    )}
                  >
                    <input
                      type="radio"
                      name="requestType"
                      value={rt.id}
                      checked={checked}
                      onChange={() => setRequestType(rt.id)}
                      className="mt-1 size-4 accent-[#1B2475] shrink-0"
                    />
                    <span>
                      <span className="block font-display text-sm font-bold text-[#111113]">
                        {rt.label}
                      </span>
                      <span className="block text-xs text-[#4A4A52] mt-0.5 leading-relaxed">
                        {rt.desc}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rfq-material" className="text-sm font-semibold text-[#111113]">
                {t.materialLabel}
              </label>
              <select
                id="rfq-material"
                name="material"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="ak-input"
              >
                {materials.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="rfq-thickness" className="text-sm font-semibold text-[#111113]">
                {t.thicknessLabel} <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <span id="rfq-thickness-hint" className="text-xs text-[#4A4A52]">
                {t.thicknessHint}
              </span>
              <input
                id="rfq-thickness"
                name="thickness"
                type="text"
                required
                value={thickness}
                onChange={(e) => {
                  setThickness(e.target.value);
                  if (fieldErrors.thickness) setFieldErrors((p) => ({ ...p, thickness: '' }));
                }}
                aria-invalid={fieldErrors.thickness ? 'true' : 'false'}
                aria-describedby={
                  fieldErrors.thickness
                    ? 'rfq-thickness-hint rfq-thickness-err'
                    : 'rfq-thickness-hint'
                }
                enterKeyHint="next"
                className="ak-input"
              />
              <div
                id="rfq-thickness-err"
                data-visible={fieldErrors.thickness ? 'true' : undefined}
                className="ak-field-error ak-field-error-light"
              >
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.thickness || t.errors.thicknessRequired}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="rfq-quantity" className="text-sm font-semibold text-[#111113]">
                {t.quantityLabel} <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <span id="rfq-quantity-hint" className="text-xs text-[#4A4A52]">
                {t.quantityHint}
              </span>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {t.quantityPresets.map((preset) => {
                  const active = quantity === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setQuantity(preset);
                        if (fieldErrors.quantity) setFieldErrors((p) => ({ ...p, quantity: '' }));
                      }}
                      className={cn(
                        'px-3 py-1.5 rounded-md border text-xs font-display font-semibold transition-colors cursor-pointer',
                        active
                          ? 'bg-[#1B2475] border-[#1B2475] text-white'
                          : 'bg-[#F4F4F5] border-[#C8C8CE] text-[#111113] hover:border-[#1B2475]',
                      )}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
              <input
                id="rfq-quantity"
                name="quantity"
                type="text"
                required
                placeholder={t.quantityPlaceholder}
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  if (fieldErrors.quantity) setFieldErrors((p) => ({ ...p, quantity: '' }));
                }}
                aria-invalid={fieldErrors.quantity ? 'true' : 'false'}
                aria-describedby={
                  fieldErrors.quantity
                    ? 'rfq-quantity-hint rfq-quantity-err'
                    : 'rfq-quantity-hint'
                }
                enterKeyHint="next"
                className="ak-input"
              />
              <div
                id="rfq-quantity-err"
                data-visible={fieldErrors.quantity ? 'true' : undefined}
                className="ak-field-error ak-field-error-light"
              >
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.quantity || t.errors.quantityRequired}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="rfq-ral" className="text-sm font-semibold text-[#111113] flex items-center gap-2">
                  <span>{t.ralLabel}</span>
                  {selectedRalObj && (
                    <span
                      className="size-3.5 rounded-sm border border-black/20 inline-block shrink-0"
                      style={{ backgroundColor: selectedRalObj.hex }}
                      aria-hidden="true"
                    />
                  )}
                </label>
                <select
                  id="rfq-ral"
                  name="ralCode"
                  value={ralCode}
                  onChange={(e) => setRalCode(e.target.value)}
                  className="ak-input tech-code text-sm"
                >
                  <option value={locale === 'sr' ? 'Bez plastificiranja' : 'No powder coating'}>
                    {locale === 'sr' ? 'Bez plastificiranja' : 'No powder coating'}
                  </option>
                  {SITE_CONFIG.ralColors.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.code} ({locale === 'sr' ? r.nameSr : r.nameEn})
                    </option>
                  ))}
                  <option value={locale === 'sr' ? 'Drugi RAL (u napomeni)' : 'Other RAL (in notes)'}>
                    {locale === 'sr' ? 'Drugi RAL (u napomeni)' : 'Other RAL (in notes)'}
                  </option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="rfq-finish" className="text-sm font-semibold text-[#111113]">
                  {t.finishLabel}
                </label>
                <select
                  id="rfq-finish"
                  name="finish"
                  value={finishId}
                  onChange={(e) => setFinishId(e.target.value)}
                  className="ak-input text-sm"
                >
                  {SITE_CONFIG.powderFinishes.map((f) => (
                    <option key={f.id} value={f.id}>
                      {locale === 'sr' ? f.labelSr : f.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="rfq-notes" className="text-sm font-semibold text-[#111113]">
              {t.notesLabel}
            </label>
            <span id="rfq-notes-hint" className="text-xs text-[#4A4A52]">
              {t.notesHint}
            </span>
            <textarea
              id="rfq-notes"
              name="notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              aria-describedby="rfq-notes-hint"
              className="ak-input resize-y"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-end pt-2 w-full">
            <button
              type="button"
              onClick={() => {
                if (validateStep1()) moveStep(2);
              }}
              className="min-h-[48px] w-full sm:w-auto justify-center px-7 py-3 rounded-md bg-[#1B2475] hover:bg-[#131A57] text-white font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              <span>{t.nextStep}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* STEP 2: CAD Upload + Local Browser Preview (up to 40 MB) */}
        <div hidden={step !== 2} className="space-y-6">
          <h2
            ref={step === 2 ? stepHeadingRef : undefined}
            tabIndex={-1}
            className="font-display text-xl sm:text-2xl font-bold text-[#111113] focus:outline-none"
          >
            {t.step2Title}
          </h2>

          <div className="flex items-start gap-3 p-4 bg-[#F0FDF4] border-[1.5px] border-[#86EFAC] rounded-md text-sm text-[#166534]">
            <ShieldCheck className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="font-semibold block">{t.privacyNoticeTitle}</strong>
              <p className="mt-0.5 leading-relaxed text-[#14532D]">{t.privacyNoticeBody}</p>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.length) appendFiles(e.dataTransfer.files);
            }}
            className={cn(
              'p-6 sm:p-10 border-2 border-dashed rounded-lg text-center transition-colors',
              isDragging
                ? 'border-[#1B2475] bg-[#ECECEF]'
                : 'border-[#C8C8CE] bg-[#F4F4F5]',
            )}
          >
            <FileUp className="size-9 mx-auto text-[#1B2475] mb-3" aria-hidden="true" />
            <p className="font-display text-base font-bold text-[#111113]">{t.dropzoneTitle}</p>
            <p className="text-xs text-[#4A4A52] mt-1 tech-code">{t.dropzoneFormats}</p>
            <p className="text-xs sm:text-sm text-[#111113] font-medium mt-2.5 max-w-xl mx-auto leading-relaxed">
              {t.sketchNote}
            </p>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPTED_EXTENSIONS}
              className="visually-hidden"
              id="rfq-file-upload"
              onChange={(e) => {
                if (e.target.files?.length) appendFiles(e.target.files);
                e.target.value = '';
              }}
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-5 py-2.5 rounded-md bg-[#1B2475] hover:bg-[#131A57] text-white text-sm font-display font-semibold transition-colors cursor-pointer"
              >
                {t.chooseFilesButton}
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('dxf')}
                className="min-h-[44px] px-3.5 py-2 rounded-md border-[1.5px] border-[#C8C8CE] bg-white hover:border-[#1B2475] text-[#111113] text-xs font-semibold transition-colors cursor-pointer"
              >
                {t.testSampleDxf}
              </button>
              <button
                type="button"
                onClick={() => handleLoadSample('stl')}
                className="min-h-[44px] px-3.5 py-2 rounded-md border-[1.5px] border-[#C8C8CE] bg-white hover:border-[#1B2475] text-[#111113] text-xs font-semibold transition-colors cursor-pointer"
              >
                {t.testSampleStl}
              </button>
            </div>
          </div>

          {fileError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-4 bg-[#FEF2F2] border-[1.5px] border-[#FECACA] rounded-md text-sm text-[#B91C1C]"
            >
              <AlertTriangle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          )}

          {files.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm font-semibold text-[#111113]">
                <span>
                  {t.attachedFiles} ({files.length})
                </span>
                <span className="tech-code text-xs text-[#4A4A52]">{totalMb} / 20.00 MB</span>
              </div>
              <ul className="divide-y divide-[#C2C2CC] border-[1.5px] border-[#B8B8C2] rounded-lg bg-white overflow-hidden">
                {files.map((file, idx) => {
                  const previewable = getCadKind(file.name) !== 'unsupported';
                  const isActivePreview = previewFileIndex === idx;
                  return (
                    <li
                      key={`${file.name}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="tech-code font-semibold text-[#111113] truncate">
                          {file.name}
                        </div>
                        <div className="tech-code text-xs text-[#4A4A52]">
                          {(file.size / 1024).toFixed(1)} KB
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {previewable && (
                          <button
                            type="button"
                            onClick={() => setPreviewFileIndex(idx)}
                            className={cn(
                              'min-h-[38px] px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 border-[1.5px] transition-colors cursor-pointer',
                              isActivePreview
                                ? 'bg-[#1B2475] text-white border-[#1B2475]'
                                : 'bg-white text-[#1B2475] border-[#1B2475] hover:bg-[#F4F4F5]',
                            )}
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            <span>{t.previewButton}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(idx)}
                          aria-label={`${t.removeFile}: ${file.name}`}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-md border-[1.5px] border-[#C8C8CE] text-[#4A4A52] hover:text-[#B91C1C] hover:border-[#B91C1C] transition-colors cursor-pointer"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {previewFileIndex !== null && files[previewFileIndex] && (
                <CadPreviewer file={files[previewFileIndex]} locale={locale} />
              )}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 w-full">
            <button
              type="button"
              onClick={() => moveStep(1)}
              className="min-h-[48px] w-full sm:w-auto justify-center px-5 py-3 rounded-md border-[1.5px] border-[#C8C8CE] bg-[#F4F4F5] hover:border-[#1B2475] text-[#111113] font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>{t.prevStep}</span>
            </button>

            <button
              type="button"
              onClick={() => moveStep(3)}
              className="min-h-[48px] w-full sm:w-auto justify-center px-7 py-3 rounded-md bg-[#1B2475] hover:bg-[#131A57] text-white font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              <span>{t.nextStep}</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* STEP 3: Buyer Contact & Submission */}
        <div hidden={step !== 3} className="space-y-6">
          <h2
            ref={step === 3 ? stepHeadingRef : undefined}
            tabIndex={-1}
            className="font-display text-xl sm:text-2xl font-bold text-[#111113] focus:outline-none"
          >
            {t.step3Title}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="rfq-company" className="text-sm font-semibold text-[#111113]">
                {t.companyLabel}
              </label>
              <input
                id="rfq-company"
                name="company"
                type="text"
                autoComplete="organization"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                enterKeyHint="next"
                className="ak-input"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="rfq-contactName" className="text-sm font-semibold text-[#111113]">
                {t.contactNameLabel} <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="rfq-contactName"
                name="contactName"
                type="text"
                required
                autoComplete="name"
                value={contactName}
                onChange={(e) => {
                  setContactName(e.target.value);
                  if (fieldErrors.contactName) setFieldErrors((p) => ({ ...p, contactName: '' }));
                }}
                aria-invalid={fieldErrors.contactName ? 'true' : 'false'}
                aria-describedby={fieldErrors.contactName ? 'rfq-name-err' : undefined}
                enterKeyHint="next"
                className="ak-input"
              />
              <div
                id="rfq-name-err"
                data-visible={fieldErrors.contactName ? 'true' : undefined}
                className="ak-field-error ak-field-error-light"
              >
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.contactName || t.errors.nameRequired}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="rfq-email" className="text-sm font-semibold text-[#111113]">
                {t.emailLabel} <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <span id="rfq-email-hint" className="text-xs text-[#4A4A52]">
                {t.emailHint}
              </span>
              <input
                id="rfq-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                }}
                aria-invalid={fieldErrors.email ? 'true' : 'false'}
                aria-describedby={
                  fieldErrors.email ? 'rfq-email-hint rfq-email-err' : 'rfq-email-hint'
                }
                enterKeyHint="next"
                className="ak-input"
              />
              <div
                id="rfq-email-err"
                data-visible={fieldErrors.email ? 'true' : undefined}
                className="ak-field-error ak-field-error-light"
              >
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.email || t.errors.emailInvalid}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="rfq-phone" className="text-sm font-semibold text-[#111113]">
                {t.phoneLabel} <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <span id="rfq-phone-hint" className="text-xs text-[#4A4A52]">
                {t.phoneHint}
              </span>
              <input
                id="rfq-phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                }}
                aria-invalid={fieldErrors.phone ? 'true' : 'false'}
                aria-describedby={
                  fieldErrors.phone ? 'rfq-phone-hint rfq-phone-err' : 'rfq-phone-hint'
                }
                enterKeyHint="done"
                className="ak-input"
              />
              <div
                id="rfq-phone-err"
                data-visible={fieldErrors.phone ? 'true' : undefined}
                className="ak-field-error ak-field-error-light"
              >
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.phone || t.errors.phoneRequired}</span>
              </div>
            </div>
          </div>

          {/* Neutral Dark Graphite Summary Rail */}
          <div className="p-5 bg-[#18181B] text-[#F4F4F5] border-[1.5px] border-[#454550] rounded-lg">
            <div className="tech-code text-xs uppercase tracking-wider text-[#E4E4E7] font-semibold mb-3">
              {t.summaryTitle}
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <dt className="text-[#A1A1AA]">{t.requestTypeLegend}</dt>
                <dd className="font-semibold text-white mt-0.5">{selectedTypeObj.label}</dd>
              </div>
              <div>
                <dt className="text-[#A1A1AA]">{t.materialLabel}</dt>
                <dd className="tech-code font-semibold text-white mt-0.5">
                  {material.split(':')[0].trim()} · {thickness}
                </dd>
              </div>
              <div>
                <dt className="text-[#A1A1AA]">{t.quantityLabel}</dt>
                <dd className="tech-code font-semibold text-white mt-0.5">
                  {quantity || '-'}
                </dd>
              </div>
              <div>
                <dt className="text-[#A1A1AA]">RAL &amp; CAD</dt>
                <dd className="tech-code font-semibold text-white mt-0.5">
                  {ralCode} · {files.length} {locale === 'sr' ? 'fajl(a)' : 'file(s)'}
                </dd>
              </div>
            </dl>
          </div>

          {turnstileSiteKey && (
            <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="light" />
          )}

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 p-4 bg-[#FEF2F2] border-[1.5px] border-[#FECACA] rounded-md text-sm text-[#B91C1C]"
            >
              <AlertTriangle className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2 w-full">
            <button
              type="button"
              onClick={() => moveStep(2)}
              className="min-h-[48px] w-full sm:w-auto justify-center px-5 py-3 rounded-md border-[1.5px] border-[#C8C8CE] bg-[#F4F4F5] hover:border-[#1B2475] text-[#111113] font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>{t.prevStep}</span>
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] w-full sm:w-auto justify-center px-8 py-3 rounded-md bg-[#1B2475] hover:bg-[#131A57] disabled:opacity-60 text-white font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>{t.submitting}</span>
                </>
              ) : (
                <>
                  <span>{t.submitButton}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
