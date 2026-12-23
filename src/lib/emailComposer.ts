import { SITE_CONTACT } from '../config/siteContact';

export const RECIPIENT_EMAIL = SITE_CONTACT.email;

/**
 * Detect mobile devices (iOS / Android) so mailto: can launch native Gmail/Mail apps seamlessly.
 */
export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent);
}

/**
 * Build a Gmail web compose URL pre-filled with recipient, subject, and plain-text body.
 */
export function getGmailComposeUrl(subject: string, body: string): string {
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: RECIPIENT_EMAIL,
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

/**
 * Build a standard mailto: URL pre-filled with recipient, subject, and plain-text body.
 */
export function getMailtoUrl(subject: string, body: string): string {
  const encodedSubject = encodeURIComponent(subject);
  const encodedBody = encodeURIComponent(body);
  return `mailto:${RECIPIENT_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`;
}

export interface EmailComposeResult {
  gmailUrl: string;
  mailtoUrl: string;
  subject: string;
  body: string;
  mode: 'mobile-mailto' | 'desktop-gmail';
}

/**
 * Opens Gmail web compose in a new tab on desktop, or the default mail/Gmail app on mobile.
 * Always returns the URLs and plain-text content so the UI can show fallback actions.
 */
export function openEmailComposer(subject: string, body: string): EmailComposeResult {
  const gmailUrl = getGmailComposeUrl(subject, body);
  const mailtoUrl = getMailtoUrl(subject, body);
  const mobile = isMobileDevice();

  if (typeof window !== 'undefined') {
    if (mobile) {
      const link = document.createElement('a');
      link.href = mailtoUrl;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const link = document.createElement('a');
      link.href = gmailUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  return {
    gmailUrl,
    mailtoUrl,
    subject,
    body,
    mode: mobile ? 'mobile-mailto' : 'desktop-gmail',
  };
}

/**
 * Format full email text for clipboard copy fallback.
 */
export function formatEmailForClipboard(subject: string, body: string): string {
  return `To: ${RECIPIENT_EMAIL}\nSubject: ${subject}\n\n${body}`;
}
