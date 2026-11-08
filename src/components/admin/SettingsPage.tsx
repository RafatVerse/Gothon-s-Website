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
  ShieldCheck,
  HelpCircle,
  Phone,
  Globe,
  Sliders,
  Sparkles,
  Lock,
  Clock,
  MessageSquare,
  Building,
  MapPin,
  Instagram,
  Facebook,
  Linkedin,
  RotateCcw,
  ArrowUpRight,
  FolderGit2,
} from 'lucide-react';
import { StudioContactInfo, DEFAULT_CONTACT_INFO } from '../../types/contact';
import {
  getStoredContactInfo,
  fetchContactInfo,
  saveContactInfo,
  normalizeSocialUrl,
  checkSiteSettingsTableStatus,
  SITE_SETTINGS_SQL,
} from '../../lib/contact';
import { ENABLE_ADMIN_SMTP_TAB } from '../../lib/features';
import { AdminProjectsTab } from './AdminProjectsTab';

interface SettingsPageProps {
  onBack: () => void;
}

type TabType = 'projects' | 'smtp' | 'contact' | 'faq' | 'general';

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
  const [activeTab, setActiveTab] = useState<TabType>(ENABLE_ADMIN_SMTP_TAB ? 'smtp' : 'contact');

  // Guard against direct state pointing to disabled SMTP tab
  useEffect(() => {
    if (!ENABLE_ADMIN_SMTP_TAB && activeTab === 'smtp') {
      setActiveTab('contact');
    }
  }, [activeTab]);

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

  // Contact Information Form State
  const [contactState, setContactState] = useState<StudioContactInfo>(getStoredContactInfo());
  const [savingContact, setSavingContact] = useState(false);
  const [loadingContact, setLoadingContact] = useState(true);

  // Supabase Table Status State
  const [dbStatus, setDbStatus] = useState<{
    connected: boolean;
    tableExists: boolean;
    checking: boolean;
    error?: string;
  }>({
    connected: false,
    tableExists: false,
    checking: true,
  });
  const [showSqlPreview, setShowSqlPreview] = useState(false);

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

  // Check Supabase Database Status for site_settings table
  const checkDbStatus = async () => {
    setDbStatus((prev) => ({ ...prev, checking: true }));
    try {
      const status = await checkSiteSettingsTableStatus();
      setDbStatus({
        connected: status.connected,
        tableExists: status.tableExists,
        checking: false,
        error: status.error,
      });
    } catch (err: any) {
      setDbStatus({
        connected: false,
        tableExists: false,
        checking: false,
        error: err?.message || 'Connection check failed',
      });
    }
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

  // Fetch current Contact Information
  const loadContactInfo = async () => {
    setLoadingContact(true);
    try {
      const info = await fetchContactInfo();
      setContactState(info);
    } catch (err) {
      console.warn('Could not load contact info:', err);
    } finally {
      setLoadingContact(false);
    }
  };

  useEffect(() => {
    fetchConfig();
    loadContactInfo();
    checkDbStatus();
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Save Contact Information
  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContact(true);
    try {
      // Normalize all social links so they are valid absolute URLs
      const normalizedState: StudioContactInfo = {
        ...contactState,
        socialLinks: {
          instagram: normalizeSocialUrl(contactState.socialLinks.instagram, 'instagram'),
          facebook: normalizeSocialUrl(contactState.socialLinks.facebook, 'facebook'),
          linkedin: normalizeSocialUrl(contactState.socialLinks.linkedin, 'linkedin'),
        },
      };
      setContactState(normalizedState);

      const res = await saveContactInfo(normalizedState);
      if (res.success) {
        if (res.savedToSiteSettings) {
          showToast('success', 'Studio contact information saved to Supabase site_settings and synchronized live!');
        } else {
          showToast('success', 'Saved to database! Note: Run the SQL migration in Supabase to activate official site_settings table.');
        }
        await checkDbStatus();
      } else {
        showToast('error', res.error || 'Failed to save contact information to database.');
      }
    } catch (err: any) {
      showToast('error', err?.message || 'Error saving contact information.');
    } finally {
      setSavingContact(false);
    }
  };

  // Reset Contact Information to Defaults
  const handleResetContact = () => {
    setContactState({ ...DEFAULT_CONTACT_INFO });
    showToast('info', 'Contact fields reset to default studio parameters.');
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
    <div className="min-h-screen bg-[#07080b] text-[#f4f4f7] font-sans antialiased flex flex-col selection:bg-[#8A0A9D]/30 selection:text-white pb-20">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border text-sm font-medium transition-all ${
            toast.type === 'success'
              ? 'bg-[#0f1f14] border-emerald-500/30 text-emerald-200'
              : toast.type === 'error'
              ? 'bg-[#260f12] border-rose-500/30 text-rose-200'
              : 'bg-[#151426] border-[#8A0A9D]/30 text-[#c4b5fd]'
          }`}
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          )}
          {toast.type === 'info' && (
            <Sparkles className="w-4 h-4 text-[#8A0A9D] flex-shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0a0b10]/95 backdrop-blur-xl border-b border-white/[0.06] px-4 sm:px-8 py-3.5 flex items-center justify-between relative">
        <div className="flex items-center z-10">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#9b9cae] hover:text-white transition-all cursor-pointer whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        </div>

        {/* Center Title */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 pointer-events-none max-w-[50%] sm:max-w-[65%]">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
          <span className="text-xs sm:text-sm font-semibold text-white tracking-tight truncate whitespace-nowrap">
            System Settings
          </span>
        </div>

        <div className="flex items-center gap-2 z-10">
          <span className="text-[11px] text-[#71717a] font-medium hidden sm:inline">
            Gothon Studio
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 sm:px-10 py-8">
        {/* Title Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A0A9D] mb-2 px-2.5 py-1 rounded-full bg-[#8A0A9D]/10 border border-[#8A0A9D]/20">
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
          {/* Tab: Projects Management */}
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'projects'
                ? 'bg-[#8A0A9D] text-white shadow-[0_4px_20px_-4px_rgba(138,10,157,0.4)]'
                : 'bg-white/[0.03] text-[#9b9cae] hover:bg-white/[0.06] hover:text-white border border-white/[0.04]'
            }`}
          >
            <FolderGit2 className="w-4 h-4" />
            <span>Projects</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </button>

          {/* Tab 1: SMTP / Email Gateway (Controlled by code-level ENABLE_ADMIN_SMTP_TAB flag) */}
          {ENABLE_ADMIN_SMTP_TAB && (
            <button
              type="button"
              onClick={() => setActiveTab('smtp')}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'smtp'
                  ? 'bg-[#8A0A9D] text-white shadow-[0_4px_20px_-4px_rgba(138,10,157,0.4)]'
                  : 'bg-white/[0.03] text-[#9b9cae] hover:bg-white/[0.06] hover:text-white border border-white/[0.04]'
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Email & SMTP Gateway</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </button>
          )}

          {/* Tab 2: Contact Information (Active) */}
          <button
            type="button"
            onClick={() => setActiveTab('contact')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'contact'
                ? 'bg-[#8A0A9D] text-white shadow-[0_4px_20px_-4px_rgba(138,10,157,0.4)]'
                : 'bg-white/[0.03] text-[#9b9cae] hover:bg-white/[0.06] hover:text-white border border-white/[0.04]'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>Contact Details</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </button>

          {/* Tab 3: FAQ Management (In Development) */}
          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'faq'
                ? 'bg-[#8A0A9D] text-white shadow-[0_4px_20px_-4px_rgba(138,10,157,0.4)]'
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
                ? 'bg-[#8A0A9D] text-white shadow-[0_4px_20px_-4px_rgba(138,10,157,0.4)]'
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
            TAB: PROJECTS (Works Portfolio Management)
            ========================================================================= */}
        {activeTab === 'projects' && (
          <AdminProjectsTab onShowToast={showToast} />
        )}

        {/* =========================================================================
            TAB 1: SMTP & EMAIL GATEWAY (Controlled by code-level ENABLE_ADMIN_SMTP_TAB flag)
            ========================================================================= */}
        {ENABLE_ADMIN_SMTP_TAB && activeTab === 'smtp' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Quick Status Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
                <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
                  <span className="font-medium">Active Dispatcher</span>
                  <Mail className="w-4 h-4 text-[#8A0A9D]" />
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
                  <ShieldCheck className="w-4 h-4 text-[#8A0A9D]" />
                </div>
                <div className="text-sm font-semibold text-white truncate" title={smtpConfig.adminReceiver}>
                  {smtpConfig.adminReceiver}
                </div>
                <p className="text-xs text-[#9b9cae] mt-1">
                  Receives instant notification upon transmission
                </p>
              </div>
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
                    <RefreshCw className={`w-4 h-4 ${loadingConfig ? 'animate-spin text-[#8A0A9D]' : ''}`} />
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
                        className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-colors"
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
                        className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl pl-10 pr-10 py-3 text-sm font-mono tracking-wider text-white placeholder-white/20 outline-none transition-colors"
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
                        className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/20 outline-none transition-colors"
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
                      className="px-6 py-3 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_4px_20px_-4px_rgba(138,10,157,0.5)] disabled:opacity-60"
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
                    <Send className="w-4 h-4 text-[#8A0A9D]" />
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
                        className="w-full bg-[#13141c] border border-white/[0.08] focus:border-[#8A0A9D] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-white/20 outline-none transition-colors font-mono"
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
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#8A0A9D]" />
                          <span>Transmitting Verification Packet...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 text-[#8A0A9D]" />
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
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: CONTACT INFORMATION (Active & Fully Functional)
            ========================================================================= */}
        {activeTab === 'contact' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Supabase Database Connection & Migration Status Card */}
            <div className="p-6 rounded-3xl bg-[#0c0d12] border border-white/[0.08] transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      dbStatus.checking
                        ? 'bg-white/[0.05] text-[#9b9cae]'
                        : dbStatus.tableExists
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                    }`}
                  >
                    {dbStatus.checking ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : dbStatus.tableExists ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <AlertCircle className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm sm:text-base font-semibold text-white">
                        {dbStatus.checking
                          ? 'Checking Supabase Connection...'
                          : dbStatus.tableExists
                          ? 'Supabase Database Connected (site_settings Active)'
                          : 'Supabase SQL Setup Needed (site_settings table)'}
                      </h3>
                      <span
                        className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full ${
                          dbStatus.tableExists
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {dbStatus.tableExists ? 'Cloud Synced' : 'Action Required'}
                      </span>
                    </div>
                    <p className="text-xs text-[#9496a4] mt-1 leading-relaxed max-w-2xl">
                      {dbStatus.tableExists
                        ? 'Your contact information and social links are directly saved to the official Supabase site_settings table and broadcast live across all devices.'
                        : 'To store contact details permanently in your own Supabase database across all devices, run this quick SQL snippet once in your Supabase SQL Editor.'}
                    </p>
                  </div>
                </div>

                {/* Status Action Buttons */}
                <div className="flex items-center flex-wrap gap-2.5 self-start md:self-auto">
                  <button
                    type="button"
                    onClick={() => {
                      handleCopy(SITE_SETTINGS_SQL, 'sql-migration');
                      showToast('success', 'SQL script copied to clipboard! Paste it into Supabase SQL Editor.');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#8A0A9D]/10 hover:bg-[#8A0A9D]/20 border border-[#8A0A9D]/30 text-xs font-semibold text-[#c4b5fd] hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedKey === 'sql-migration' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-300">Copied SQL!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy SQL for Supabase</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowSqlPreview(!showSqlPreview)}
                    className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-[#9b9cae] hover:text-white transition-all cursor-pointer"
                  >
                    {showSqlPreview ? 'Hide SQL' : 'View SQL'}
                  </button>

                  <button
                    type="button"
                    onClick={checkDbStatus}
                    disabled={dbStatus.checking}
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[#9b9cae] hover:text-white transition-all cursor-pointer disabled:opacity-50"
                    title="Test Supabase database connection"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${dbStatus.checking ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Collapsible SQL Script Preview */}
              {showSqlPreview && (
                <div className="mt-4 pt-4 border-t border-white/[0.06]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono text-[#71717a] uppercase tracking-wider">
                      Run this in: Supabase Dashboard &gt; SQL Editor &gt; New Query &gt; Run
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        handleCopy(SITE_SETTINGS_SQL, 'sql-migration-box');
                        showToast('success', 'SQL script copied to clipboard!');
                      }}
                      className="text-xs text-[#8A0A9D] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </button>
                  </div>
                  <pre className="p-4 rounded-xl bg-[#08090d] border border-white/[0.06] text-xs font-mono text-[#c4b5fd] overflow-x-auto max-h-60 selection:bg-[#8A0A9D]/30">
                    {SITE_SETTINGS_SQL}
                  </pre>
                </div>
              )}
            </div>

            {/* Quick Status Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Email */}
              <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
                <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
                  <span className="font-medium">Studio Email</span>
                  <Mail className="w-4 h-4 text-[#8A0A9D]" />
                </div>
                <div className="text-sm font-semibold text-white truncate" title={contactState.email}>
                  {contactState.email || 'None set'}
                </div>
                <p className="text-[11px] text-[#9b9cae] mt-1">
                  Footer & client inquiry links
                </p>
              </div>

              {/* Card 2: Phone 1 */}
              <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
                <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
                  <span className="font-medium">Phone 1 (Primary)</span>
                  <Phone className="w-4 h-4 text-[#8A0A9D]" />
                </div>
                <div className="text-sm font-semibold text-white truncate">
                  {contactState.primaryPhone?.trim() ? (
                    contactState.primaryPhone
                  ) : (
                    <span className="text-[#71717a] font-normal italic">Skipped (Hidden)</span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      contactState.primaryPhone?.trim() ? 'bg-emerald-400' : 'bg-zinc-600'
                    }`}
                  />
                  <span className="text-[11px] text-[#9b9cae]">
                    {contactState.primaryPhone?.trim() ? 'Visible on site' : 'Hidden from site'}
                  </span>
                </div>
              </div>

              {/* Card 3: Phone 2 */}
              <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
                <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
                  <span className="font-medium">Phone 2 (Alternate)</span>
                  <Phone className="w-4 h-4 text-[#8A0A9D]" />
                </div>
                <div className="text-sm font-semibold text-white truncate">
                  {contactState.secondaryPhone?.trim() ? (
                    contactState.secondaryPhone
                  ) : (
                    <span className="text-[#71717a] font-normal italic">Skipped (Hidden)</span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      contactState.secondaryPhone?.trim() ? 'bg-emerald-400' : 'bg-zinc-600'
                    }`}
                  />
                  <span className="text-[11px] text-[#9b9cae]">
                    {contactState.secondaryPhone?.trim() ? 'Visible on site' : 'Hidden from site'}
                  </span>
                </div>
              </div>

              {/* Card 4: Address */}
              <div className="p-5 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden">
                <div className="flex items-center justify-between text-xs text-[#71717a] mb-2">
                  <span className="font-medium">Headquarters</span>
                  <MapPin className="w-4 h-4 text-[#8A0A9D]" />
                </div>
                <div className="text-sm font-semibold text-white truncate" title={contactState.address}>
                  {contactState.address || 'None set'}
                </div>
                <p className="text-[11px] text-[#9b9cae] mt-1">
                  Footer physical location
                </p>
              </div>
            </div>

            {/* Main Contact Configuration Form */}
            <form onSubmit={handleSaveContact} className="space-y-8">
              {/* SECTION 1: Phone Numbers (2 inputs, optional) */}
              <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0d12] border border-white/[0.08] space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#8A0A9D] mb-1">
                    <Phone className="w-3.5 h-3.5" />
                    <span>Telephone Lines</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Contact Phone Numbers
                  </h3>
                  <p className="text-xs sm:text-sm text-[#9b9cae] mt-1">
                    Enter up to two telephone numbers. Both are completely optional: if you enter a number, it will be clickable in the website footer. If left blank or skipped, it will automatically not be shown on the client site.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  {/* Phone 1 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[#c4b5fd]">
                        Primary Phone Number
                      </label>
                      <span className="text-[11px] text-[#71717a]">
                        Optional — leave blank to hide
                      </span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717a]">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={contactState.primaryPhone}
                        onChange={(e) =>
                          setContactState({ ...contactState, primaryPhone: e.target.value })
                        }
                        placeholder="e.g. +880 1819-000000"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-sm text-white placeholder-[#52525b] outline-none transition-all"
                      />
                      {contactState.primaryPhone && (
                        <button
                          type="button"
                          onClick={() => setContactState({ ...contactState, primaryPhone: '' })}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-[#71717a] hover:text-white cursor-pointer"
                          title="Clear field"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#71717a]">
                      {contactState.primaryPhone?.trim() ? (
                        <span className="text-emerald-400 font-medium">
                          ✓ Will be displayed in footer contact column
                        </span>
                      ) : (
                        <span>Currently skipped: will not appear on public site</span>
                      )}
                    </p>
                  </div>

                  {/* Phone 2 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[#c4b5fd]">
                        Secondary / Alternate Phone
                      </label>
                      <span className="text-[11px] text-[#71717a]">
                        Optional — leave blank to hide
                      </span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717a]">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={contactState.secondaryPhone}
                        onChange={(e) =>
                          setContactState({ ...contactState, secondaryPhone: e.target.value })
                        }
                        placeholder="e.g. +880 1711-000000 (Optional)"
                        className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-sm text-white placeholder-[#52525b] outline-none transition-all"
                      />
                      {contactState.secondaryPhone && (
                        <button
                          type="button"
                          onClick={() => setContactState({ ...contactState, secondaryPhone: '' })}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-[#71717a] hover:text-white cursor-pointer"
                          title="Clear field"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#71717a]">
                      {contactState.secondaryPhone?.trim() ? (
                        <span className="text-emerald-400 font-medium">
                          ✓ Will be displayed in footer contact column
                        </span>
                      ) : (
                        <span>Currently skipped: will not appear on public site</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Email & Address */}
              <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0d12] border border-white/[0.08] space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#8A0A9D] mb-1">
                    <Building className="w-3.5 h-3.5" />
                    <span>Studio Identity</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Public Email & Headquarters Address
                  </h3>
                  <p className="text-xs sm:text-sm text-[#9b9cae] mt-1">
                    These details represent your studio's primary contact mail and geographical presence across the website footer.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
                  {/* Public Email */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[#c4b5fd]">
                      Public Contact Email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717a]">
                        <Mail className="w-4 h-4" />
                      </div>
                      <input
                        type="email"
                        required
                        value={contactState.email}
                        onChange={(e) =>
                          setContactState({ ...contactState, email: e.target.value })
                        }
                        placeholder="contact@gothon.agency"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-sm text-white placeholder-[#52525b] outline-none transition-all"
                      />
                    </div>
                    <p className="text-[11px] text-[#71717a]">
                      Used in footer mailto link and public correspondence.
                    </p>
                  </div>

                  {/* Physical Address */}
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-[#c4b5fd]">
                      Headquarters Physical Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#71717a]">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={contactState.address}
                        onChange={(e) =>
                          setContactState({ ...contactState, address: e.target.value })
                        }
                        placeholder="Dhaka, Bangladesh"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-sm text-white placeholder-[#52525b] outline-none transition-all"
                      />
                    </div>
                    <p className="text-[11px] text-[#71717a]">
                      Displayed with the map pin icon in the footer.
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION 3: Social Account Links */}
              <div className="p-6 sm:p-8 rounded-3xl bg-[#0c0d12] border border-white/[0.08] space-y-6">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#8A0A9D] mb-1">
                    <Globe className="w-3.5 h-3.5" />
                    <span>Social Presence</span>
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Official Social Accounts
                  </h3>
                  <p className="text-xs sm:text-sm text-[#9b9cae] mt-1">
                    Manage your Instagram, Facebook, and LinkedIn links. Any link left blank will automatically be omitted from the footer's "Connect" section.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
                  {/* Instagram */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[#c4b5fd] flex items-center gap-1.5">
                        <Instagram className="w-3.5 h-3.5 text-[#e1306c]" />
                        <span>Instagram</span>
                      </label>
                      {contactState.socialLinks.instagram?.trim() && (
                        <a
                          href={normalizeSocialUrl(contactState.socialLinks.instagram, 'instagram')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[#9d84ff] hover:text-white transition-colors"
                          title="Test open this link in new tab"
                        >
                          <span>Test link</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        value={contactState.socialLinks.instagram}
                        onChange={(e) =>
                          setContactState({
                            ...contactState,
                            socialLinks: {
                              ...contactState.socialLinks,
                              instagram: e.target.value,
                            },
                          })
                        }
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (val) {
                            setContactState((prev) => ({
                              ...prev,
                              socialLinks: {
                                ...prev.socialLinks,
                                instagram: normalizeSocialUrl(val, 'instagram'),
                              },
                            }));
                          }
                        }}
                        placeholder="e.g. instagram.com/gothon.agency"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-xs sm:text-sm text-white placeholder-[#52525b] outline-none transition-all"
                      />
                    </div>
                    <p className="text-[11px] text-[#71717a]">
                      {contactState.socialLinks.instagram?.trim() ? (
                        <span className="text-emerald-400 truncate block">
                          ✓ Resolves to:{' '}
                          <span className="font-mono">
                            {normalizeSocialUrl(contactState.socialLinks.instagram, 'instagram')}
                          </span>
                        </span>
                      ) : (
                        <span>Leave empty to omit from footer</span>
                      )}
                    </p>
                  </div>

                  {/* Facebook */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[#c4b5fd] flex items-center gap-1.5">
                        <Facebook className="w-3.5 h-3.5 text-[#1877f2]" />
                        <span>Facebook</span>
                      </label>
                      {contactState.socialLinks.facebook?.trim() && (
                        <a
                          href={normalizeSocialUrl(contactState.socialLinks.facebook, 'facebook')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[#9d84ff] hover:text-white transition-colors"
                          title="Test open this link in new tab"
                        >
                          <span>Test link</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        value={contactState.socialLinks.facebook}
                        onChange={(e) =>
                          setContactState({
                            ...contactState,
                            socialLinks: {
                              ...contactState.socialLinks,
                              facebook: e.target.value,
                            },
                          })
                        }
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (val) {
                            setContactState((prev) => ({
                              ...prev,
                              socialLinks: {
                                ...prev.socialLinks,
                                facebook: normalizeSocialUrl(val, 'facebook'),
                              },
                            }));
                          }
                        }}
                        placeholder="e.g. facebook.com/gothon"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-xs sm:text-sm text-white placeholder-[#52525b] outline-none transition-all"
                      />
                    </div>
                    <p className="text-[11px] text-[#71717a]">
                      {contactState.socialLinks.facebook?.trim() ? (
                        <span className="text-emerald-400 truncate block">
                          ✓ Resolves to:{' '}
                          <span className="font-mono">
                            {normalizeSocialUrl(contactState.socialLinks.facebook, 'facebook')}
                          </span>
                        </span>
                      ) : (
                        <span>Leave empty to omit from footer</span>
                      )}
                    </p>
                  </div>

                  {/* LinkedIn */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-[#c4b5fd] flex items-center gap-1.5">
                        <Linkedin className="w-3.5 h-3.5 text-[#0a66c2]" />
                        <span>LinkedIn</span>
                      </label>
                      {contactState.socialLinks.linkedin?.trim() && (
                        <a
                          href={normalizeSocialUrl(contactState.socialLinks.linkedin, 'linkedin')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[#9d84ff] hover:text-white transition-colors"
                          title="Test open this link in new tab"
                        >
                          <span>Test link</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        value={contactState.socialLinks.linkedin}
                        onChange={(e) =>
                          setContactState({
                            ...contactState,
                            socialLinks: {
                              ...contactState.socialLinks,
                              linkedin: e.target.value,
                            },
                          })
                        }
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (val) {
                            setContactState((prev) => ({
                              ...prev,
                              socialLinks: {
                                ...prev.socialLinks,
                                linkedin: normalizeSocialUrl(val, 'linkedin'),
                              },
                            }));
                          }
                        }}
                        placeholder="e.g. linkedin.com/company/gothon"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] focus:border-[#8A0A9D] focus:ring-1 focus:ring-[#8A0A9D] text-xs sm:text-sm text-white placeholder-[#52525b] outline-none transition-all"
                      />
                    </div>
                    <p className="text-[11px] text-[#71717a]">
                      {contactState.socialLinks.linkedin?.trim() ? (
                        <span className="text-emerald-400 truncate block">
                          ✓ Resolves to:{' '}
                          <span className="font-mono">
                            {normalizeSocialUrl(contactState.socialLinks.linkedin, 'linkedin')}
                          </span>
                        </span>
                      ) : (
                        <span>Leave empty to omit from footer</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* SECTION 4: Live Interactive Preview */}
              <div className="p-6 sm:p-8 rounded-3xl bg-[#08090d] border border-white/[0.06] space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#a1a1aa]">
                    <Sparkles className="w-3.5 h-3.5 text-[#8A0A9D]" />
                    <span>Live Public Footer Preview</span>
                  </div>
                  <span className="text-[11px] text-[#71717a] font-mono">
                    Real-time visual reflection
                  </span>
                </div>

                <div className="p-5 sm:p-6 rounded-2xl bg-[#0e0f15] border border-white/[0.08] max-w-lg">
                  <h4 className="text-xs uppercase tracking-[0.2em] font-mono text-[#71717a] font-semibold mb-4">
                    Contact
                  </h4>

                  <ul className="space-y-2.5 text-xs sm:text-sm text-[#a1a1aa]">
                    {/* Email */}
                    <li className="flex items-center gap-2.5">
                      <Mail className="w-3.5 h-3.5 text-[#8A0A9D] flex-shrink-0" />
                      <span className="text-white font-medium">{contactState.email || 'None'}</span>
                    </li>

                    {/* Phone 1 */}
                    {contactState.primaryPhone?.trim() ? (
                      <li className="flex items-center gap-2.5">
                        <Phone className="w-3.5 h-3.5 text-[#8A0A9D] flex-shrink-0" />
                        <span className="text-[#e4e4e7]">{contactState.primaryPhone}</span>
                      </li>
                    ) : (
                      <li className="flex items-center gap-2.5 text-[11px] text-[#52525b] italic">
                        <Phone className="w-3.5 h-3.5 text-[#52525b] opacity-40 flex-shrink-0" />
                        <span>Phone 1: Skipped (hidden from site)</span>
                      </li>
                    )}

                    {/* Phone 2 */}
                    {contactState.secondaryPhone?.trim() ? (
                      <li className="flex items-center gap-2.5">
                        <Phone className="w-3.5 h-3.5 text-[#8A0A9D] flex-shrink-0" />
                        <span className="text-[#e4e4e7]">{contactState.secondaryPhone}</span>
                      </li>
                    ) : (
                      <li className="flex items-center gap-2.5 text-[11px] text-[#52525b] italic">
                        <Phone className="w-3.5 h-3.5 text-[#52525b] opacity-40 flex-shrink-0" />
                        <span>Phone 2: Skipped (hidden from site)</span>
                      </li>
                    )}

                    {/* Address */}
                    {contactState.address?.trim() && (
                      <li className="flex items-center gap-2.5">
                        <MapPin className="w-3.5 h-3.5 text-[#8A0A9D] flex-shrink-0" />
                        <span>{contactState.address}</span>
                      </li>
                    )}
                  </ul>

                  {/* Connect Socials Preview */}
                  <div className="mt-5 pt-4 border-t border-white/[0.06]">
                    <h5 className="text-[10px] uppercase tracking-[0.2em] font-mono text-[#71717a] font-semibold mb-2.5">
                      Connect
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {contactState.socialLinks.instagram?.trim() && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] text-[#a1a1aa]">
                          Instagram
                          <ArrowUpRight className="w-2.5 h-2.5 text-[#71717a]" />
                        </span>
                      )}
                      {contactState.socialLinks.facebook?.trim() && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] text-[#a1a1aa]">
                          Facebook
                          <ArrowUpRight className="w-2.5 h-2.5 text-[#71717a]" />
                        </span>
                      )}
                      {contactState.socialLinks.linkedin?.trim() && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] text-[#a1a1aa]">
                          LinkedIn
                          <ArrowUpRight className="w-2.5 h-2.5 text-[#71717a]" />
                        </span>
                      )}
                      {!contactState.socialLinks.instagram?.trim() &&
                        !contactState.socialLinks.facebook?.trim() &&
                        !contactState.socialLinks.linkedin?.trim() && (
                          <span className="text-[11px] text-[#52525b] italic">
                            No social channels active
                          </span>
                        )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Action Controls */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={handleResetContact}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.08] text-xs font-medium text-[#9b9cae] hover:text-white transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Studio Defaults</span>
                </button>

                <button
                  type="submit"
                  disabled={savingContact}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#8A0A9D] hover:bg-[#4C0560] text-white text-xs sm:text-sm font-semibold shadow-[0_4px_20px_-4px_rgba(138,10,157,0.5)] transition-all cursor-pointer disabled:opacity-50"
                >
                  {savingContact ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save Contact Information</span>
                    </>
                  )}
                </button>
              </div>
            </form>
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
                <Sliders className="w-4 h-4 text-[#8A0A9D] mb-1.5" />
                <h4 className="text-xs font-semibold text-white">Drag & Drop Order</h4>
                <p className="text-[11px] text-[#71717a] mt-0.5">
                  Arrange questions in priority order
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                <Sparkles className="w-4 h-4 text-[#8A0A9D] mb-1.5" />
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
