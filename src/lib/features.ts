/**
 * Gothon Agency — Feature Flag & Capability Controls
 * 
 * IMPORTANT:
 * These controls are strictly governed at the code level.
 * They CANNOT be enabled or disabled via the website UI or admin panel.
 * 
 * To restore any feature, the developer simply changes the respective boolean flag to `true`.
 */

/**
 * Public Inquiry Submissions (Contact Page & Estimator Inquiries)
 * 
 * When `false`:
 * - Inquiry submission is disabled.
 * - When users submit the form, an informative "This feature is currently in development" message is shown.
 * - Direct contact channels (phone, email) are highlighted.
 * 
 * When `true`:
 * - Full live inquiry submissions to database & SMTP email delivery are enabled.
 */
export const ENABLE_INQUIRY_SUBMISSION = false;

/**
 * Admin Portal SMTP & Email Gateway Settings Tab
 * 
 * When `false`:
 * - The SMTP settings tab is completely hidden and disabled from the Admin Portal.
 * - All SMTP dispatching and configuration logic is safely preserved in the codebase.
 * 
 * When `true`:
 * - The SMTP settings tab is visible and fully editable in the Admin Portal.
 */
export const ENABLE_ADMIN_SMTP_TAB = false;
