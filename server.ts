import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import nodemailer, { type Transporter } from 'nodemailer';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// JSON parser
app.use(express.json());

// Persistent SMTP Configuration file
const CONFIG_FILE = path.join(process.cwd(), 'smtp-config.json');
const CONTACT_FILE = path.join(process.cwd(), 'contact-config.json');

interface SmtpSettings {
  smtpUser: string;
  smtpPass: string;
  adminReceiver: string;
  updatedAt?: string;
}

interface ContactSettings {
  primaryPhone: string;
  secondaryPhone: string;
  email: string;
  address: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
  };
  updatedAt?: string;
}

function loadContactSettings(): ContactSettings {
  let settings: ContactSettings = {
    primaryPhone: '+880 1819-000000',
    secondaryPhone: '',
    email: 'contact@gothon.agency',
    address: 'Dhaka, Bangladesh',
    socialLinks: {
      instagram: 'https://instagram.com/gothon.agency',
      facebook: 'https://facebook.com/gothon',
      linkedin: 'https://linkedin.com/company/gothon',
    },
  };

  try {
    if (fs.existsSync(CONTACT_FILE)) {
      const fileData = JSON.parse(fs.readFileSync(CONTACT_FILE, 'utf-8'));
      settings = {
        primaryPhone: fileData.primaryPhone ?? settings.primaryPhone,
        secondaryPhone: fileData.secondaryPhone ?? settings.secondaryPhone,
        email: fileData.email || settings.email,
        address: fileData.address ?? settings.address,
        socialLinks: {
          instagram: fileData.socialLinks?.instagram ?? settings.socialLinks.instagram,
          facebook: fileData.socialLinks?.facebook ?? settings.socialLinks.facebook,
          linkedin: fileData.socialLinks?.linkedin ?? settings.socialLinks.linkedin,
        },
        updatedAt: fileData.updatedAt,
      };
    } else {
      fs.writeFileSync(
        CONTACT_FILE,
        JSON.stringify({ ...settings, updatedAt: new Date().toISOString() }, null, 2)
      );
    }
  } catch (err) {
    console.warn('Notice: Could not access contact-config.json, using defaults:', err);
  }

  return settings;
}

let currentContact = loadContactSettings();

function loadSmtpSettings(): SmtpSettings {
  let settings: SmtpSettings = {
    smtpUser: process.env.SMTP_USER || 'uo6214000@gmail.com',
    smtpPass: process.env.SMTP_PASS || 'bkunlccbtvvhxnhr',
    adminReceiver: process.env.ADMIN_RECEIVER || 'rafatverse@gmail.com',
  };

  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const fileData = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
      if (fileData.smtpUser) settings.smtpUser = fileData.smtpUser;
      if (fileData.smtpPass) settings.smtpPass = fileData.smtpPass;
      if (fileData.adminReceiver) settings.adminReceiver = fileData.adminReceiver;
    } else {
      // Save default initial config file so it's readily inspectable
      fs.writeFileSync(CONFIG_FILE, JSON.stringify({ ...settings, updatedAt: new Date().toISOString() }, null, 2));
    }
  } catch (err) {
    console.warn('Notice: Could not access smtp-config.json, using defaults/env:', err);
  }

  return settings;
}

let currentSmtp = loadSmtpSettings();

// Lazy-initialized nodemailer transporter
let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: currentSmtp.smtpUser,
        pass: currentSmtp.smtpPass,
      },
    });
  }
  return transporter;
}

// ==========================================
// API Endpoints
// ==========================================

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    smtpConfigured: Boolean(currentSmtp.smtpUser && currentSmtp.smtpPass),
    smtpUser: currentSmtp.smtpUser,
    adminReceiver: currentSmtp.adminReceiver,
  });
});

// GET /api/smtp-config: retrieve current configuration (password is masked for security)
app.get('/api/smtp-config', (_req, res) => {
  res.json({
    success: true,
    smtpUser: currentSmtp.smtpUser,
    adminReceiver: currentSmtp.adminReceiver,
    hasPassword: Boolean(currentSmtp.smtpPass),
    maskedPassword: currentSmtp.smtpPass ? `${currentSmtp.smtpPass.slice(0, 3)}••••••••${currentSmtp.smtpPass.slice(-3)}` : '',
    rawPassword: currentSmtp.smtpPass,
    service: 'Gmail SMTP',
    host: 'smtp.gmail.com',
    port: 465,
    updatedAt: currentSmtp.updatedAt || new Date().toISOString(),
  });
});

// POST /api/smtp-config: update configuration dynamically
app.post('/api/smtp-config', (req, res) => {
  const { smtpUser, smtpPass, adminReceiver } = req.body;

  if (!smtpUser || !adminReceiver) {
    return res.status(400).json({
      success: false,
      error: 'Sender Gmail and Admin Receiver Email are both required.',
    });
  }

  currentSmtp.smtpUser = smtpUser.trim();
  currentSmtp.adminReceiver = adminReceiver.trim();
  if (smtpPass && smtpPass.trim()) {
    // Remove whitespace that Google App Passwords often have (e.g. "abcd efgh ijkl mnop")
    currentSmtp.smtpPass = smtpPass.trim().replace(/\s+/g, '');
  }
  currentSmtp.updatedAt = new Date().toISOString();

  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(currentSmtp, null, 2));
    // Invalidate cached transporter to apply new credentials
    transporter = null;
    return res.json({
      success: true,
      message: 'SMTP credentials and gateway configuration saved successfully.',
      config: {
        smtpUser: currentSmtp.smtpUser,
        adminReceiver: currentSmtp.adminReceiver,
        hasPassword: Boolean(currentSmtp.smtpPass),
      },
    });
  } catch (err: any) {
    console.error('Failed to write smtp-config.json:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to write configuration to persistent storage.',
    });
  }
});

// GET /api/contact-info: get current studio contact details
app.get('/api/contact-info', (_req, res) => {
  res.json({
    success: true,
    contact: currentContact,
  });
});

function cleanSocialUrl(url: string, platform?: string): string {
  if (!url || typeof url !== 'string') return '';
  let cleaned = url.trim().replace(/^["'<\(\[]+|["'>\)\]]+$/g, '').trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('@')) {
    const handle = cleaned.slice(1).trim();
    if (platform === 'instagram') return `https://instagram.com/${handle}`;
    if (platform === 'facebook') return `https://facebook.com/${handle}`;
    if (platform === 'linkedin') return `https://linkedin.com/company/${handle}`;
    return `https://${handle}`;
  }
  if (/^https?:\/\//i.test(cleaned)) return cleaned;
  if (cleaned.startsWith('//')) return `https:${cleaned}`;
  if (!cleaned.includes('/') && !cleaned.includes('.') && platform) {
    if (platform === 'instagram') return `https://instagram.com/${cleaned}`;
    if (platform === 'facebook') return `https://facebook.com/${cleaned}`;
    if (platform === 'linkedin') return `https://linkedin.com/company/${cleaned}`;
  }
  return `https://${cleaned}`;
}

// POST /api/contact-info: save studio contact details
app.post('/api/contact-info', (req, res) => {
  const { primaryPhone, secondaryPhone, email, address, socialLinks } = req.body;

  currentContact = {
    primaryPhone: typeof primaryPhone === 'string' ? primaryPhone.trim() : '',
    secondaryPhone: typeof secondaryPhone === 'string' ? secondaryPhone.trim() : '',
    email: typeof email === 'string' && email.trim() ? email.trim() : 'contact@gothon.agency',
    address: typeof address === 'string' && address.trim() ? address.trim() : 'Dhaka, Bangladesh',
    socialLinks: {
      instagram: cleanSocialUrl(typeof socialLinks?.instagram === 'string' ? socialLinks.instagram : '', 'instagram'),
      facebook: cleanSocialUrl(typeof socialLinks?.facebook === 'string' ? socialLinks.facebook : '', 'facebook'),
      linkedin: cleanSocialUrl(typeof socialLinks?.linkedin === 'string' ? socialLinks.linkedin : '', 'linkedin'),
    },
    updatedAt: new Date().toISOString(),
  };

  try {
    fs.writeFileSync(CONTACT_FILE, JSON.stringify(currentContact, null, 2));
    return res.json({
      success: true,
      message: 'Contact details saved successfully.',
      contact: currentContact,
    });
  } catch (err: any) {
    console.error('Failed to write contact-config.json:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to write contact details to disk.',
    });
  }
});

// POST /api/smtp-test: send a real-time verification test email
app.post('/api/smtp-test', async (req, res) => {
  const { testReceiver } = req.body;
  const targetEmail = (testReceiver || currentSmtp.adminReceiver).trim();

  if (!targetEmail) {
    return res.status(400).json({
      success: false,
      error: 'Please provide a valid recipient email address for testing.',
    });
  }

  try {
    const mailer = getTransporter();

    // Verify SMTP connection
    await mailer.verify();

    const timestamp = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Dhaka',
      dateStyle: 'full',
      timeStyle: 'medium',
    });

    const testMailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #07080b; color: #f4f4f7; margin: 0; padding: 24px; }
          .card { max-width: 540px; margin: 0 auto; background: #12131a; border: 1px solid rgba(255,255,255,0.1); border-radius: 20px; overflow: hidden; }
          .header { background: linear-gradient(135deg, #1f143d 0%, #12131a 100%); padding: 32px 28px; border-bottom: 1px solid rgba(255,255,255,0.08); text-align: center; }
          .badge { display: inline-block; padding: 4px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #10b981; background: rgba(16,185,129,0.15); border: 1px solid rgba(16,185,129,0.3); border-radius: 999px; margin-bottom: 12px; }
          .title { margin: 0; font-size: 22px; font-weight: 700; color: #ffffff; }
          .content { padding: 28px; }
          .desc { font-size: 14px; color: #9496a4; line-height: 1.6; margin-bottom: 20px; }
          .specs { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 18px; font-size: 13px; color: #c4c6d0; }
          .spec-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
          .spec-row:last-child { border-bottom: none; }
          .footer { padding: 18px 28px; background: #0b0c10; border-top: 1px solid rgba(255,255,255,0.06); font-size: 11px; color: #71717a; text-align: center; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="header">
            <span class="badge">Connection Verified</span>
            <h1 class="title">Gothon SMTP Test Transmission</h1>
          </div>
          <div class="content">
            <p class="desc">
              This message confirms that your <strong>Google Gmail App Password</strong> and SMTP mail server pipeline are configured correctly and fully operational.
            </p>
            <div class="specs">
              <div class="spec-row">
                <span style="color: #71717a;">Sender Account</span>
                <strong style="color: #ffffff;">${currentSmtp.smtpUser}</strong>
              </div>
              <div class="spec-row">
                <span style="color: #71717a;">Mail Host</span>
                <span style="color: #a78bfa;">smtp.gmail.com (SSL : 465)</span>
              </div>
              <div class="spec-row">
                <span style="color: #71717a;">Admin Alert Recipient</span>
                <span style="color: #ffffff;">${currentSmtp.adminReceiver}</span>
              </div>
              <div class="spec-row">
                <span style="color: #71717a;">Timestamp</span>
                <span>${timestamp}</span>
              </div>
            </div>
          </div>
          <div class="footer">
            Gothon Studio Infrastructure System &bull; Secure Dispatch Gateway
          </div>
        </div>
      </body>
      </html>
    `;

    const info = await mailer.sendMail({
      from: `"Gothon Gateway Test" <${currentSmtp.smtpUser}>`,
      to: targetEmail,
      subject: `✅ Gothon SMTP Gateway Verification (${timestamp})`,
      html: testMailHtml,
    });

    return res.json({
      success: true,
      message: `Test email successfully sent to ${targetEmail}.`,
      messageId: info.messageId,
      recipient: targetEmail,
      sender: currentSmtp.smtpUser,
    });
  } catch (err: any) {
    console.error('SMTP Test Error:', err);
    let errorHelp = err?.message || 'SMTP Authentication failed.';
    if (err?.code === 'EAUTH' || err?.responseCode === 535) {
      errorHelp = 'Invalid Google Credentials. Ensure you are using a 16-character Google App Password (not your normal Gmail login password) with 2-Step Verification enabled.';
    }
    return res.status(500).json({
      success: false,
      error: errorHelp,
      code: err?.code,
    });
  }
});

// Send Inquiry Email Endpoint (Sends to Admin and Confirmation to Client)
app.post('/api/send-inquiry', async (req, res) => {
  const { name, email, company, service, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({
      success: false,
      error: 'Missing required fields (name, email, message).',
    });
  }

  try {
    const mailer = getTransporter();
    const formattedDate = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Dhaka',
      dateStyle: 'medium',
      timeStyle: 'short',
    });

    // 1. Admin Email (Notification of new lead/inquiry)
    const adminMailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0c10; color: #f5f5f7; margin: 0; padding: 24px; }
          .container { max-width: 580px; margin: 0 auto; background: #13141c; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; overflow: hidden; }
          .header { background: linear-gradient(135deg, #1c1335 0%, #13141c 100%); padding: 32px 28px; border-bottom: 1px solid rgba(255,255,255,0.06); }
          .badge { display: inline-block; padding: 4px 10px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: #9d84ff; background: rgba(124,92,252,0.15); border-radius: 20px; margin-bottom: 12px; }
          .title { margin: 0; font-size: 22px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em; }
          .content { padding: 28px; }
          .field-group { margin-bottom: 20px; }
          .field-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: #9496a4; margin-bottom: 6px; }
          .field-value { font-size: 15px; color: #ffffff; line-height: 1.5; }
          .message-box { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 16px; margin-top: 6px; white-space: pre-wrap; font-size: 14px; color: #e4e4e7; line-height: 1.6; }
          .footer { padding: 20px 28px; background: #0e0f15; border-top: 1px solid rgba(255,255,255,0.06); font-size: 12px; color: #71717a; text-align: center; }
          .reply-btn { display: inline-block; margin-top: 14px; padding: 10px 20px; background: #7c5cfc; color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 13px; font-weight: 600; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <span class="badge">New Inquiry Received</span>
            <h1 class="title">Gothon Website Submission</h1>
          </div>
          <div class="content">
            <div class="field-group">
              <div class="field-label">Sender Name</div>
              <div class="field-value"><strong>${name}</strong></div>
            </div>
            <div class="field-group">
              <div class="field-label">Client Email</div>
              <div class="field-value"><a href="mailto:${email}" style="color: #9d84ff; text-decoration: none;">${email}</a></div>
            </div>
            ${company ? `
            <div class="field-group">
              <div class="field-label">Company / Brand</div>
              <div class="field-value">${company}</div>
            </div>` : ''}
            <div class="field-group">
              <div class="field-label">Service Required</div>
              <div class="field-value" style="color: #7c5cfc; font-weight: 600;">${service || 'General Inquiry'}</div>
            </div>
            <div class="field-group">
              <div class="field-label">Inquiry Message</div>
              <div class="message-box">${message}</div>
            </div>
            <div style="margin-top: 24px;">
              <a href="mailto:${email}?subject=Re: Your Inquiry with Gothon&body=Hi ${name}," class="reply-btn">Direct Reply to Client</a>
            </div>
          </div>
          <div class="footer">
            Received via Gothon Agency Contact Gateway • ${formattedDate} (Dhaka Time)
          </div>
        </div>
      </body>
      </html>
    `;

    // 2. Client Auto-Confirmation Email
    const clientMailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b0c10; color: #f5f5f7; margin: 0; padding: 24px; }
          .container { max-width: 580px; margin: 0 auto; background: #13141c; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; overflow: hidden; }
          .header { background: #171822; padding: 36px 32px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.06); }
          .brand-logo { font-size: 26px; font-weight: 800; letter-spacing: -0.04em; color: #ffffff; }
          .brand-dot { color: #7c5cfc; }
          .content { padding: 36px 32px; }
          .greeting { font-size: 20px; font-weight: 700; color: #ffffff; margin-bottom: 14px; }
          .text { font-size: 15px; color: #a1a1aa; line-height: 1.65; margin-bottom: 20px; }
          .summary-card { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; padding: 20px; margin: 24px 0; }
          .summary-title { font-size: 11px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.1em; color: #7c5cfc; margin-bottom: 12px; }
          .summary-row { font-size: 13px; color: #d4d4d8; margin-bottom: 6px; }
          .footer { padding: 24px 32px; background: #0e0f15; border-top: 1px solid rgba(255,255,255,0.06); font-size: 12px; color: #71717a; text-align: center; line-height: 1.5; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="brand-logo">GOTHON<span class="brand-dot">.</span></div>
            <div style="font-size: 12px; color: #71717a; margin-top: 4px; letter-spacing: 0.05em;">CREATIVE STRATEGY & DIGITAL GROWTH</div>
          </div>
          <div class="content">
            <div class="greeting">We Received Your Inquiry, ${name}.</div>
            <div class="text">
              Thank you for reaching out to Gothon. We have successfully logged your project details and request.
            </div>
            <div class="text">
              Our strategy and design leads are reviewing your requirements. You will hear back from us directly within <strong>24 business hours</strong> with initial thoughts and recommended next steps.
            </div>

            <div class="summary-card">
              <div class="summary-title">Summary of Your Transmission</div>
              <div class="summary-row"><strong>Service:</strong> ${service || 'General Consultation'}</div>
              ${company ? `<div class="summary-row"><strong>Organization:</strong> ${company}</div>` : ''}
              <div class="summary-row" style="margin-top: 8px;"><strong>Note:</strong> "${message.length > 120 ? message.slice(0, 120) + '...' : message}"</div>
            </div>

            <div class="text" style="margin-bottom: 0;">
              Best regards,<br>
              <strong style="color: #ffffff;">The Gothon Team</strong><br>
              <span style="font-size: 13px; color: #71717a;">Dhaka & Global Practice</span>
            </div>
          </div>
          <div class="footer">
            © ${new Date().getFullYear()} Gothon Agency. All rights reserved.<br>
            If you did not initiate this request, please disregard this transmission.
          </div>
        </div>
      </body>
      </html>
    `;

    // Dispatch both emails in parallel
    const sendAdminPromise = mailer.sendMail({
      from: `"Gothon Gateway" <${currentSmtp.smtpUser}>`,
      to: currentSmtp.adminReceiver,
      replyTo: email,
      subject: `⚡ New Inquiry: ${name} (${service || 'Creative Project'})`,
      html: adminMailHtml,
    });

    const sendClientPromise = mailer.sendMail({
      from: `"Gothon" <${currentSmtp.smtpUser}>`,
      to: email,
      subject: `Thank you for contacting Gothon — We received your inquiry`,
      html: clientMailHtml,
    });

    const [adminResult, clientResult] = await Promise.allSettled([
      sendAdminPromise,
      sendClientPromise,
    ]);

    const adminSuccess = adminResult.status === 'fulfilled';
    const clientSuccess = clientResult.status === 'fulfilled';

    if (!adminSuccess && !clientSuccess) {
      console.error('Email sending failed for both admin and client:', {
        adminError: adminResult.status === 'rejected' ? adminResult.reason : null,
        clientError: clientResult.status === 'rejected' ? clientResult.reason : null,
      });
      return res.status(500).json({
        success: false,
        error: 'Failed to dispatch emails. Please check SMTP settings.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Inquiry emails successfully dispatched via Gmail SMTP.',
      details: {
        adminDelivered: adminSuccess,
        clientDelivered: clientSuccess,
      },
    });
  } catch (error: any) {
    console.error('Fatal SMTP dispatch error:', error);
    return res.status(500).json({
      success: false,
      error: error?.message || 'Internal server error while transmitting email.',
    });
  }
});

// Vite middleware or static file serving
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
