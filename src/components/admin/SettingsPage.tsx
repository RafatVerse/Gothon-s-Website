import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Copy,
  Check,
  Server,
  ShieldCheck,
  HelpCircle,
  Phone,
  Globe,
  Sliders,
  ExternalLink,
  Sparkles,
  Lock,
  Clock,
  MessageSquare,
  Building,
} from 'lucide-react';

interface SettingsPageProps {
  onBack: () => void;
}

type TabType = 'smtp' | 'contact' | 'faq' | 'general';

interface SmtpConfigState {
  smtpUser: string;
  smtpPass: string;
  adminReceiver: string;
  hasPassword: boolean;
  service?: string;
  host?: string;
  port?: number;
  updatedAt?: string;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<TabType>('smtp');

  // SMTP Form State
  const [smtpConfig, setSmtpConfig] = useState<SmtpConfigState>({
    smtpUser: 'uo6214000@gmail.com',
    smtpPass: '',
    adminReceiver: 'rafatverse@gmail.com',
    hasPassword: true,
    service: 'Gmail SMTP',
    host: 'smtp.gmail.com',
    port: 465,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [testReceiver, setTestReceiver] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    details?: any;
    timestamp?: string;
  } | null>(null);

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch current SMTP configuration
  const fetchConfig = async () => {
    setLoadingConfig(true);
    try {
      const res = await fetch('/api/smtp-config');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSmtpConfig({
            smtpUser: data.smtpUser || 'uo6214000@gmail.com',
            smtpPass: data.rawPassword || '',
            adminReceiver: data.adminReceiver || 'rafatverse@gmail.com',
            hasPassword: data.hasPassword,
            service: data.service,
            host: data.host,
            port: data.port,
            updatedAt: data.updatedAt,
          });
          setTestReceiver(data.adminReceiver || 'rafatverse@gmail.com');
        }
      }
    } catch (err) {
      console.warn('Could not load SMTP config from server:', err);
    } finally {
      setLoadingConfig(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Save SMTP Settings
  const handleSaveSmtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSmtp(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/smtp-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          smtpUser: smtpConfig.smtpUser,
          smtpPass: smtpConfig.smtpPass,
          adminReceiver: smtpConfig.adminReceiver,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', 'SMTP settings and credentials saved successfully.');
        await fetchConfig();
      } else {
        showToast('error', data.error || 'Failed to save SMTP configuration.');
      }
    } catch (err: any) {
      showToast('error', err?.message || 'Network error while saving settings.');
    } finally {
      setSavingSmtp(false);
    }
  };

  // Test SMTP connection and email delivery
  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setTestResult(null);

    const targetEmail = testReceiver.trim() || smtpConfig.adminReceiver.trim();

    try {
      const res = await fetch('/api/smtp-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testReceiver: targetEmail }),
      });

      const data = await res.json();
      const nowTime = new Date().toLocaleTimeString();

      if (res.ok && data.success) {
        setTestResult({
          success: true,
          message: data.message || `Test email successfully delivered to ${targetEmail}`,
          details: data,
          timestamp: nowTime,
        });
        showToast('success', `Test email sent to ${targetEmail}!`);
      } else {
        setTestResult({
          success: false,
          message: data.error || 'SMTP Authentication failed. Please check credentials.',
          details: data,
          timestamp: nowTime,
        });
        showToast('error', 'Test email failed. Inspect error message below.');
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err?.message || 'Network failure communicating with test endpoint.',
        timestamp: new Date().toLocaleTimeString(),
      });
      showToast('error', 'Communication failure during SMTP test.');
    } finally {
      setTestingSmtp(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080b] text-[#f4f4f7] font-sans antialiased flex flex-col selection:bg-[#7c5cfc]/30 selection:text-white pb-20">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border text-sm font-medium transition-all ${
            toast.type === 'success'
              ? 'bg-[#0f1f14] border-emerald-500/30 text-emerald-200'
              : toast.type === 'error'
              ? 'bg-[#260f12] border-rose-500/30 text-rose-200'
              : 'bg-[#151426] border-[#7c5cfc]/30 text-[#c4b5fd]'
          }`}
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          )}
          {toast.type === 'info' && (
            <Sparkles className="w-4 h-4 text-[#7c5cfc] flex-shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0a0b10]/90 backdrop-blur-xl border-b border-white/[0.06] px-6 sm:px-10 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#9b9cae] hover:text-white transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <div className="h-4 w-[1px] bg-white/[0.08] hidden sm:block" />

          <div className="flex items-center gap-2 text-xs text-[#9b9cae]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold text-white">System Settings</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs text-[#71717a] hidden md:inline">
            Gothon Studio Infrastructure
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 sm:px-10 py-8">
        {/* Title Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7c5cfc] mb-2 px-2.5 py-1 rounded-full bg-[#7c5cfc]/10 border border-[#7c5cfc]/20">
            <Sliders className="w-3.5 h-3.5" />
            <span>Studio Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Settings & Configurations
          </h1>
          <p className="text-sm text-[#9b9cae] mt-1.5 max-w-2xl leading-relaxed">
            Manage your outgoing email delivery pipelines, contact routing, interactive knowledge base, and agency site parameters.
          </p>
        </div>

        {/* Tab Navigation System */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/[0.08] mb-8 no-scrollbar">
          {/* Tab 1: SMTP / Email Gateway (Active) */}
          <button
            type="button"
            onClick={() => setActiveTab('smtp')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'smtp'
                ? 'bg-[#7c5cfc] text-white shadow-[0_4px_20px_-4px_rgba(124,92,252,0.4)]'
                : 'bg-white/[0.03] text-[#9b9cae] hover:bg-white/[0.06] hover:text-white border border-white/[0.04]'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Email & SMTP Gateway</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </button>

          {/* Tab 2: Contact Information (In Development) */}
          <button
            type="button"
            onClick={() => setActiveTab('contact')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'contact'
                ? 'bg-[#7c5cfc] text-white shadow-[0_4px_20px_-4px_rgba(124,92,252,0.4)]'
                : 'bg-white/[0.03] text-[#9b9cae] hover:bg-white/[0.06] hover:text-white border border-white/[0.04]'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>Contact Details</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              In Development
            </span>
          </button>

          {/* Tab 3: FAQ Management (In Development) */}
          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'faq'
                ? 'bg-[#7c5cfc] text-white shadow-[0_4px_20px_-4px_rgba(124,92,252,0.4)]'
                : 'bg-white/[0.03] text-[#9b9cae] hover:bg-white/[0.06] hover:text-white border border-white/[0.04]'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>FAQ Management</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              In Development
            </span>
          </button>

          {/* Tab 4: General & Branding (In Development) */}
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'general'
                ? 'bg-[#7c5cfc] text-white shadow-[0_4px_20px_-4px_rgba(124,92,252,0.4)]'
                : 'bg-white/[0.03] text-[#9b9cae] hover:bg-white/[0.06] hover:text-white border border-white/[0.04]'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>General & Branding</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              In Development
            </span>
          </button>
        </div>

        {/* =========================================================================
            TAB 1: SMTP & EMAIL GATEWAY (Active & Fully Functional)
            ========================================================================= */}
        {activeTab === 'smtp' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Quick Status Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
                <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
                  <span className="font-medium">Gateway Protocol</span>
                  <Server className="w-4 h-4 text-[#7c5cfc]" />
                </div>
                <div className="text-base font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Google Gmail SMTP</span>
                </div>
                <p className="text-xs text-[#9b9cae] mt-1 font-mono">
                  smtp.gmail.com:465 (SSL)
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
                <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
                  <span className="font-medium">Active Dispatcher</span>
                  <Mail className="w-4 h-4 text-[#7c5cfc]" />
                </div>
                <div className="text-sm font-semibold text-white truncate" title={smtpConfig.smtpUser}>
                  {smtpConfig.smtpUser}
                </div>
                <p className="text-xs text-[#9b9cae] mt-1">
                  Sends client confirmations & alerts
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
                <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
                  <span className="font-medium">Admin Lead Recipient</span>
                  <ShieldCheck className="w-4 h-4 text-[#7c5cfc]" />
                </div>
                <div className="text-sm font-semibold text-white truncate" title={smtpConfig.adminReceiver}>
                  {smtpConfig.adminReceiver}
                </div>
                <p className="text-xs text-[#9b9cae] mt-1">
                  Receives instant notification upon transmission
                </p>
              </div>
            </div>

            {/* Google App Password Informational Helper */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-[#141226] to-[#0c0d12] border border-[#7c5cfc]/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#a78bfa]">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Google Gmail App Password Guide</span>
                </div>
                <p className="text-xs text-[#9496a4] max-w-2xl leading-relaxed">
                  Gmail requires a <strong>16-character App Password</strong> rather than your standard account password. To generate one: Go to your{' '}
                  <a
                    href="https://myaccount.google.com/apppasswords"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#9d84ff] underline inline-flex items-center gap-0.5 hover:text-white"
                  >
                    Google Account Security <ExternalLink className="w-3 h-3 ml-0.5" />
                  </a>{' '}
                  &rarr; 2-Step Verification &rarr; <strong>App passwords</strong>.
                </p>
              </div>
              <a
                href="https://myaccount.google.com/apppasswords"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-medium text-white transition-all whitespace-nowrap cursor-pointer"
              >
                Open Google Security
              </a>
            </div>

            {/* Main SMTP Configuration Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Form Editor (7 cols) */}
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#0c0d12] border border-white/[0.08]">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/[0.06]">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Credentials & Server Parameters
                    </h2>
                    <p className="text-xs text-[#9496a4] mt-0.5">
                      Updated values apply immediately to live website transmissions.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchConfig}
                    disabled={loadingConfig}
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#9b9cae] hover:text-white transition-all cursor-pointer"
                    title="Reload from server"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingConfig ? 'animate-spin text-[#7c5cfc]' : ''}`} />
                  </button>
                </div>

                <form onSubmit={handleSaveSmtp} className="space-y-5">
                  {/* Field 1: Sender Gmail */}
                  <div>
                    <label
                      htmlFor="settings-smtp-user"
                      className="block text-xs font-medium text-[#c4c6d0] mb-2"
                    >
                      Sender Gmail Account (SMTP User)
                    </label>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        id="settings-smtp-user"
                        type="email"
                        required
                        value={smtpConfig.smtpUser}
                        onChange={(e) =>
                          setSmtpConfig({ ...smtpConfig, smtpUser: e.target.value })
                        }
                        placeholder="e.g. uo6214000@gmail.com"
                        className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#7c5cfc] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-colors"
                      />
                    </div>
                    <span className="text-[11px] text-[#71717a] mt-1 block">
                      The Gmail address through which all contact form emails are dispatched.
                    </span>
                  </div>

                  {/* Field 2: App Password */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="settings-smtp-pass"
                        className="text-xs font-medium text-[#c4c6d0]"
                      >
                        Google App Password (16 Characters)
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-[11px] text-[#9d84ff] hover:text-white transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        {showPassword ? (
                          <>
                            <EyeOff className="w-3 h-3" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" /> Show
                          </>
                        )}
                      </button>
                    </div>

                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        id="settings-smtp-pass"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={smtpConfig.smtpPass}
                        onChange={(e) =>
                          setSmtpConfig({ ...smtpConfig, smtpPass: e.target.value })
                        }
                        placeholder="16-character Google App Password"
                        className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#7c5cfc] rounded-xl pl-10 pr-10 py-3 text-sm font-mono tracking-wider text-white placeholder-white/20 outline-none transition-colors"
                      />
                      {smtpConfig.smtpPass && (
                        <button
                          type="button"
                          onClick={() => handleCopy(smtpConfig.smtpPass, 'pass')}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#71717a] hover:text-white transition-colors cursor-pointer"
                          title="Copy Password"
                        >
                          {copiedKey === 'pass' ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                    <span className="text-[11px] text-[#71717a] mt-1 block">
                      Spaces are automatically trimmed upon saving.
                    </span>
                  </div>

                  {/* Field 3: Admin Receiver */}
                  <div>
                    <label
                      htmlFor="settings-admin-receiver"
                      className="block text-xs font-medium text-[#c4c6d0] mb-2"
                    >
                      Admin Alert Recipient Email
                    </label>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#71717a]">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <input
                        id="settings-admin-receiver"
                        type="email"
                        required
                        value={smtpConfig.adminReceiver}
                        onChange={(e) => {
                          setSmtpConfig({ ...smtpConfig, adminReceiver: e.target.value });
                          if (!testReceiver) setTestReceiver(e.target.value);
                        }}
                        placeholder="e.g. rafatverse@gmail.com"
                        className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#7c5cfc] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-colors"
                      />
                    </div>
                    <span className="text-[11px] text-[#71717a] mt-1 block">
                      New client submissions from the website contact page are routed to this inbox.
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={savingSmtp}
                      className="px-6 py-3 rounded-xl bg-[#7c5cfc] hover:bg-[#6e4ce0] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_20px_-4px_rgba(124,92,252,0.5)] disabled:opacity-60"
                    >
                      {savingSmtp ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Save SMTP Configuration</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Right Column: Live Testing Terminal (5 cols) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0d12] border border-white/[0.08]">
                  <div className="flex items-center gap-2 mb-2">
                    <Send className="w-4 h-4 text-[#7c5cfc]" />
                    <h3 className="text-base font-bold text-white">
                      Live Delivery Test
                    </h3>
                  </div>
                  <p className="text-xs text-[#9496a4] leading-relaxed mb-5">
                    Send a test payload to verify that your credentials, Google 2FA, and mail headers connect properly.
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label
                        htmlFor="test-email-input"
                        className="block text-xs font-medium text-[#a1a1aa] mb-1.5"
                      >
                        Send Test Email To:
                      </label>
                      <input
                        id="test-email-input"
                        type="email"
                        value={testReceiver}
                        onChange={(e) => setTestReceiver(e.target.value)}
                        placeholder="Recipient email address"
                        className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#7c5cfc] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/20 outline-none transition-colors font-mono"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleTestSmtp}
                      disabled={testingSmtp}
                      className="w-full py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] active:scale-[0.98] border border-white/[0.1] text-xs font-semibold text-white transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {testingSmtp ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#7c5cfc]" />
                          <span>Transmitting Verification Packet...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 text-[#7c5cfc]" />
                          <span>Dispatch Test Email</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Test Result Display */}
                  {testResult && (
                    <div
                      className={`mt-5 p-4 rounded-2xl border text-xs transition-all ${
                        testResult.success
                          ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                          : 'bg-rose-500/10 border-rose-500/25 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold mb-1">
                        {testResult.success ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            <span>Connection Verified</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 text-rose-400" />
                            <span>Delivery Failed</span>
                          </>
                        )}
                        <span className="text-[10px] text-[#71717a] ml-auto">
                          {testResult.timestamp}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-[#d4d4d8] mt-1">
                        {testResult.message}
                      </p>
                    </div>
                  )}
                </div>

                {/* Secure Storage Note */}
                <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.05] text-xs text-[#71717a] space-y-2">
                  <div className="flex items-center gap-2 text-[#9b9cae] font-medium">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Production Ready Dispatch System</span>
                  </div>
                  <p className="leading-relaxed">
                    Credentials are saved persistently on the server and initialized on demand. Client contact submissions trigger instant dual notification to both you and the sender.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: CONTACT INFORMATION (In Development)
            ========================================================================= */}
        {activeTab === 'contact' && (
          <div className="p-8 sm:p-12 rounded-3xl bg-[#0c0d12] border border-white/[0.08] text-center space-y-6 animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
              <Phone className="w-8 h-8" />
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300">
                <Clock className="w-3.5 h-3.5" />
                <span>Under Active Development</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                Contact Details Management
              </h2>
              <p className="text-xs sm:text-sm text-[#9b9cae] leading-relaxed">
                Soon you will be able to manage your agency headquarters address, direct telephone lines, official WhatsApp routing, and business hours directly from this panel without editing code.
              </p>
            </div>

            {/* Upcoming Features Preview */}
            <div className="max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 text-left">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <Building className="w-4 h-4 text-[#7c5cfc] mb-1.5" />
                <h4 className="text-xs font-semibold text-white">Studio Address</h4>
                <p className="text-[11px] text-[#71717a] mt-0.5">
                  Update primary location & Google Maps pin
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <MessageSquare className="w-4 h-4 text-[#7c5cfc] mb-1.5" />
                <h4 className="text-xs font-semibold text-white">WhatsApp Line</h4>
                <p className="text-[11px] text-[#71717a] mt-0.5">
                  Direct client messaging link & fallback phone
                </p>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: FAQ MANAGEMENT (In Development)
            ========================================================================= */}
        {activeTab === 'faq' && (
          <div className="p-8 sm:p-12 rounded-3xl bg-[#0c0d12] border border-white/[0.08] text-center space-y-6 animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
              <HelpCircle className="w-8 h-8" />
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300">
                <Clock className="w-3.5 h-3.5" />
                <span>Under Active Development</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                FAQ Management Engine
              </h2>
              <p className="text-xs sm:text-sm text-[#9b9cae] leading-relaxed">
                A visual accordion editor where you can add new questions, edit answers, categorize inquiries, and reorder items for the public website.
              </p>
            </div>

            {/* Upcoming Features Preview */}
            <div className="max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 text-left">
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <Sliders className="w-4 h-4 text-[#7c5cfc] mb-1.5" />
                <h4 className="text-xs font-semibold text-white">Drag & Drop Order</h4>
                <p className="text-[11px] text-[#71717a] mt-0.5">
                  Arrange questions in priority order
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <Sparkles className="w-4 h-4 text-[#7c5cfc] mb-1.5" />
                <h4 className="text-xs font-semibold text-white">Categorized Questions</h4>
                <p className="text-[11px] text-[#71717a] mt-0.5">
                  Filter by Strategy, Development, Pricing
                </p>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 4: GENERAL & BRANDING (In Development)
            ========================================================================= */}
        {activeTab === 'general' && (
          <div className="p-8 sm:p-12 rounded-3xl bg-[#0c0d12] border border-white/[0.08] text-center space-y-6 animate-fadeIn">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
              <Globe className="w-8 h-8" />
            </div>

            <div className="max-w-md mx-auto space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-xs font-semibold text-amber-300">
                <Clock className="w-3.5 h-3.5" />
                <span>Under Active Development</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white">
                General Agency Parameters
              </h2>
              <p className="text-xs sm:text-sm text-[#9b9cae] leading-relaxed">
                Social handles (LinkedIn, X/Twitter, Instagram), SEO OpenGraph metadata, and studio copyright text settings will be configurable here.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
