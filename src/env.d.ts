/// <reference types="astro/client" />

declare module 'cloudflare:workers' {
  export const env: {
    RESEND_API_KEY?: string;
    RFQ_FROM_EMAIL?: string;
    RFQ_TO_EMAIL?: string;
    TURNSTILE_SECRET_KEY?: string;
    PUBLIC_TURNSTILE_SITE_KEY?: string;
    [key: string]: unknown;
  };
}
