import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  Calendar,
  Clock,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Shield,
  Loader2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { GOTHON_SERVICES } from '../types/contact';
import { submitInquiry } from '../lib/supabase';
import { Footer } from '../components/Footer';
import { Navigation } from '../components/Navigation';

interface ContactPageProps {
  onNavigateHome: () => void;
  onOpenAdmin?: () => void;
}

// Configurable Booking Provider URL (e.g., Cal.com, Calendly, or custom booking URL)
// Easily configured via import.meta.env.VITE_BOOKING_URL or studio config
const CONFIGURED_BOOKING_URL = import.meta.env.VITE_BOOKING_URL || '';

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigateHome, onOpenAdmin }) => {
  // Booking modal / drawer state (when no external URL is set, provides clean interactive scheduling preview)
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  // Inquiry Form State
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    company: '',
    service: 'Web Design & Development',
    message: '',
  });

  const [serviceDropdownOpen, setServiceDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Form Submission Lifecycle
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Animation Refs
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const heroBadgeRef = useRef<HTMLDivElement>(null);
  const heroHeadingLineRef = useRef<HTMLHeadingElement>(null);
  const heroTextRef = useRef<HTMLParagraphElement>(null);
  const heroVisualRef = useRef<HTMLDivElement>(null);
  const contactActionsRef = useRef<HTMLDivElement>(null);

  // Set Document Title and Meta for Contact Page
  useEffect(() => {
    const originalTitle = document.title;
    document.title = 'Contact Gothon — Let’s Build Something That Matters';
    window.scrollTo({ top: 0, behavior: 'instant' });

    return () => {
      document.title = originalTitle;
    };
  }, []);

  // Close custom select on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServiceDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Page Entrance Orchestrated Motion
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // 1. Badge subtle entrance
      if (heroBadgeRef.current) {
        tl.fromTo(
          heroBadgeRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6 }
        );
      }

      // 2. Heading masked reveal
      if (heroHeadingLineRef.current) {
        tl.fromTo(
          heroHeadingLineRef.current,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85 },
          '-=0.4'
        );
      }

      // 3. Supporting text follow
      if (heroTextRef.current) {
        tl.fromTo(
          heroTextRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.7 },
          '-=0.55'
        );
      }

      // 4. Hero abstract visual unfold
      if (heroVisualRef.current) {
        gsap.fromTo(
          heroVisualRef.current,
          { opacity: 0, scale: 0.94, rotate: -2 },
          { opacity: 1, scale: 1, rotate: 0, duration: 1.2, ease: 'power2.out' }
        );
      }

      // 5. Booking & Form coordinated actions
      if (contactActionsRef.current) {
        tl.fromTo(
          contactActionsRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.45'
        );
      }
    }, pageContainerRef);

    return () => ctx.revert();
  }, []);

  // Form Validation
  const validateForm = () => {
    const errs: Record<string, string> = {};
    if (!formValues.name.trim()) {
      errs.name = 'Please enter your name';
    }
    if (!formValues.email.trim()) {
      errs.email = 'Please enter your email address';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }
    if (!formValues.message.trim()) {
      errs.message = 'Please provide a brief description of what you are building';
    } else if (formValues.message.trim().length < 10) {
      errs.message = 'Message must be at least 10 characters';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Form Submission Handler (Clean architecture with Supabase insert & cached fallback)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const res = await submitInquiry({
        name: formValues.name.trim(),
        email: formValues.email.trim(),
        company: formValues.company.trim() || undefined,
        service: formValues.service,
        message: formValues.message.trim(),
      });

      if (res.success) {
        setIsSuccess(true);
      } else {
        setErrorMessage(res.error || 'Failed to submit inquiry. Please try again.');
      }
    } catch {
      setErrorMessage('A network error occurred. Please try again or email us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBookMeetingClick = () => {
    if (CONFIGURED_BOOKING_URL) {
      window.open(CONFIGURED_BOOKING_URL, '_blank', 'noopener,noreferrer');
    } else {
      // Open scheduling interface sheet/modal
      setIsBookingModalOpen(true);
    }
  };

  return (
    <div
      ref={pageContainerRef}
      className="relative min-h-screen w-full bg-[#08080a] text-[#f5f5f7] overflow-x-hidden font-body selection:bg-[#7c5cfc]/30 selection:text-white"
    >
      {/* Universal Quiet Navigation */}
      <Navigation
        onContactClick={() => window.scrollTo({ top: 400, behavior: 'smooth' })}
        onNavigateHome={onNavigateHome}
      />

      <main id="main-content" className="relative w-full pt-32 sm:pt-36 md:pt-40 pb-20 sm:pb-28">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
          
          {/* =========================================================================
              1. PAGE HERO: Compact Editorial Hero
              ========================================================================= */}
          <div className="relative pb-16 sm:pb-20 border-b border-white/[0.06]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Hero Copy */}
              <div className="lg:col-span-8">
                {/* Back to Home Breadcrumb & Practice Tag */}
                <div
                  ref={heroBadgeRef}
                  className="flex items-center gap-3 text-xs sm:text-sm font-medium text-[#7c5cfc] mb-5 sm:mb-6"
                >
                  <button
                    type="button"
                    onClick={onNavigateHome}
                    className="text-[#9496a4] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <span>← Gothon Studio</span>
                  </button>
                  <span className="text-white/20">/</span>
                  <span className="text-[#7c5cfc] font-semibold">Start a Conversation</span>
                </div>

                {/* Hero Title masked reveal */}
                <div className="overflow-hidden pb-2 mb-4 sm:mb-5">
                  <h1
                    ref={heroHeadingLineRef}
                    className="font-display text-3xl sm:text-5xl md:text-6xl lg:text-[4.2rem] font-bold tracking-tight text-[#f5f5f7] leading-[1.06] will-change-transform"
                  >
                    Let’s Build Something That Matters.
                  </h1>
                </div>

                {/* Supporting Text */}
                <p
                  ref={heroTextRef}
                  className="text-base sm:text-lg md:text-xl text-[#9496a4] max-w-2xl font-normal leading-relaxed"
                >
                  Tell us what you’re building, where you want to go, and how we can help. Choose to schedule a conversation directly or send an inquiry.
                </p>
              </div>

              {/* Refined Geometric Visual Accent (Restrained purple system) */}
              <div className="lg:col-span-4 flex items-center justify-center lg:justify-end">
                <div
                  ref={heroVisualRef}
                  className="relative w-48 sm:w-56 md:w-64 aspect-square flex items-center justify-center pointer-events-none select-none"
                  aria-hidden="true"
                >
                  {/* Subtle purple radial glow */}
                  <div
                    className="absolute inset-0 rounded-full opacity-50"
                    style={{
                      background:
                        'radial-gradient(circle at 45% 45%, rgba(124, 92, 252, 0.25) 0%, rgba(124, 92, 252, 0.04) 55%, transparent 75%)',
                    }}
                  />

                  {/* Concentric Architectural Rings */}
                  <svg
                    viewBox="0 0 240 240"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full text-white"
                  >
                    <circle cx="120" cy="120" r="110" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" strokeDasharray="3 6" />
                    <circle cx="120" cy="120" r="75" stroke="currentColor" strokeOpacity="0.09" strokeWidth="1" />
                    <circle cx="120" cy="120" r="45" stroke="#7c5cfc" strokeOpacity="0.35" strokeWidth="1.2" />

                    {/* Coordinate crosshair & focal dot */}
                    <line x1="120" y1="110" x2="120" y2="130" stroke="#7c5cfc" strokeOpacity="0.6" strokeWidth="1" />
                    <line x1="110" y1="120" x2="130" y2="120" stroke="#7c5cfc" strokeOpacity="0.6" strokeWidth="1" />
                    <circle cx="120" cy="120" r="2.5" fill="#7c5cfc" />

                    {/* Dynamic orbit arc */}
                    <path
                      d="M 40 180 C 70 150, 110 80, 180 60 C 210 50, 220 70, 230 90"
                      stroke="url(#contactHeroGrad)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />

                    <defs>
                      <linearGradient id="contactHeroGrad" x1="40" y1="180" x2="230" y2="60" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#7c5cfc" stopOpacity="0.8" />
                        <stop offset="1" stopColor="#7c5cfc" stopOpacity="0.1" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* =========================================================================
              2. CONTACT ACTIONS: TWO CLEAR PATHS (Book a Meeting VS Send an Inquiry)
              ========================================================================= */}
          <div ref={contactActionsRef} className="pt-14 sm:pt-16 md:pt-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              
              {/* =====================================================================
                  PATH 1: BOOK A MEETING (Primary Conversion Path - 5 cols on lg)
                  ===================================================================== */}
              <div className="lg:col-span-5 flex flex-col justify-between p-8 sm:p-10 rounded-2xl bg-[#0c0d12] border border-white/[0.08] relative overflow-hidden group">
                {/* Ambient corner light */}
                <div
                  className="absolute -top-24 -right-24 w-48 h-48 rounded-full pointer-events-none opacity-40 group-hover:opacity-70 transition-opacity duration-500"
                  style={{
                    background: 'radial-gradient(circle, rgba(124, 92, 252, 0.3) 0%, transparent 70%)',
                  }}
                  aria-hidden="true"
                />

                <div className="relative z-10">
                  {/* Primary Eyebrow */}
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#7c5cfc]/10 border border-[#7c5cfc]/30 text-xs sm:text-sm font-medium text-[#9d84ff] mb-6">
                    <Sparkles className="w-3.5 h-3.5 text-[#7c5cfc]" />
                    <span>Direct Access</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f5f5f7] mb-3">
                    Book a Meeting
                  </h2>

                  <p className="text-sm sm:text-base text-[#9496a4] leading-relaxed mb-8">
                    Have a project in mind? Choose a time that works for you and let’s talk directly with our leadership and strategy team.
                  </p>

                  {/* Highlights list for booking expectations */}
                  <div className="space-y-3.5 mb-10 pt-4 border-t border-white/[0.06]">
                    <div className="flex items-center gap-3 text-xs sm:text-sm text-[#a1a1aa]">
                      <Clock className="w-4 h-4 text-[#7c5cfc] flex-shrink-0" />
                      <span>30-minute introductory discovery session</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs sm:text-sm text-[#a1a1aa]">
                      <Calendar className="w-4 h-4 text-[#7c5cfc] flex-shrink-0" />
                      <span>Direct calendar sync across all time zones</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs sm:text-sm text-[#a1a1aa]">
                      <Shield className="w-4 h-4 text-[#7c5cfc] flex-shrink-0" />
                      <span>No pitch decks or pressure — pure strategic alignment</span>
                    </div>
                  </div>
                </div>

                {/* Primary Action Button */}
                <div className="relative z-10 pt-2">
                  <button
                    id="contact-book-meeting-primary-btn"
                    type="button"
                    onClick={handleBookMeetingClick}
                    className="w-full group/btn inline-flex items-center justify-center gap-3 px-7 py-4 rounded-xl bg-[#7c5cfc] text-white font-medium text-sm sm:text-base tracking-wide transition-all duration-300 hover:bg-[#6e4ce0] active:scale-[0.98] shadow-[0_8px_30px_-8px_rgba(124,92,252,0.5)] hover:shadow-[0_12px_40px_-6px_rgba(124,92,252,0.7)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer select-none"
                    aria-label="Book a Meeting with Gothon"
                  >
                    <span>Book a Meeting</span>
                    <ArrowRight className="w-4 h-4 text-white group-hover/btn:translate-x-1 transition-transform duration-300" />
                  </button>

                  <p className="mt-3 text-center text-xs text-[#71717a]">
                    Video link provided automatically upon confirmation.
                  </p>
                </div>
              </div>

              {/* =====================================================================
                  PATH 2: SEND AN INQUIRY (Focused, Minimal Form - 7 cols on lg)
                  ===================================================================== */}
              <div className="lg:col-span-7 p-8 sm:p-10 rounded-2xl bg-[#0c0d12] border border-white/[0.08]">
                <div className="mb-6 sm:mb-8">
                  <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#9d84ff] mb-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7c5cfc]" />
                    <span>Written Inquiry</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f5f5f7]">
                    Send an Inquiry
                  </h2>
                  <p className="text-sm sm:text-base text-[#9496a4] mt-1.5 leading-relaxed">
                    Share your requirements, and we will get back to you with our insights within 24 hours.
                  </p>
                </div>

                {isSuccess ? (
                  /* Refined Success State */
                  <div className="py-12 px-6 text-center rounded-xl bg-white/[0.02] border border-white/[0.08]">
                    <div className="w-12 h-12 rounded-full bg-[#7c5cfc]/20 border border-[#7c5cfc]/40 flex items-center justify-center mx-auto mb-4 text-[#7c5cfc]">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#f5f5f7] mb-2">
                      Inquiry Received
                    </h3>
                    <p className="text-sm sm:text-base text-[#9496a4] max-w-md mx-auto leading-relaxed mb-6">
                      Thanks — your inquiry is now with the Gothon team. We will review your project details and reach out shortly.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSuccess(false);
                        setFormValues({
                          name: '',
                          email: '',
                          company: '',
                          service: 'Web Design & Development',
                          message: '',
                        });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs sm:text-sm font-medium text-white transition-colors cursor-pointer"
                    >
                      <span>Send Another Message</span>
                    </button>
                  </div>
                ) : (
                  /* Inquiry Form */
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    {/* Error Banner if submission fails */}
                    {errorMessage && (
                      <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    {/* Name & Email (Two columns on tablet/desktop) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {/* Name Field */}
                      <div>
                        <label htmlFor="inquiry-name" className="block text-sm font-medium text-[#e4e4e7] mb-2">
                          Your Name <span className="text-[#7c5cfc]">*</span>
                        </label>
                        <input
                          id="inquiry-name"
                          type="text"
                          required
                          value={formValues.name}
                          onChange={(e) => {
                            setFormValues({ ...formValues, name: e.target.value });
                            if (errors.name) setErrors({ ...errors, name: '' });
                          }}
                          placeholder="e.g. Alex Morgan"
                          className={`w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm sm:text-base text-[#f5f5f7] placeholder-[#71717a] transition-all duration-200 focus:outline-none focus:border-[#7c5cfc] focus:ring-1 focus:ring-[#7c5cfc] ${
                            errors.name ? 'border-rose-500/60' : 'border-white/[0.08] hover:border-white/20'
                          }`}
                        />
                        {errors.name && <p className="mt-1.5 text-xs text-rose-400">{errors.name}</p>}
                      </div>

                      {/* Email Field */}
                      <div>
                        <label htmlFor="inquiry-email" className="block text-sm font-medium text-[#e4e4e7] mb-2">
                          Email Address <span className="text-[#7c5cfc]">*</span>
                        </label>
                        <input
                          id="inquiry-email"
                          type="email"
                          required
                          value={formValues.email}
                          onChange={(e) => {
                            setFormValues({ ...formValues, email: e.target.value });
                            if (errors.email) setErrors({ ...errors, email: '' });
                          }}
                          placeholder="alex@company.com"
                          className={`w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm sm:text-base text-[#f5f5f7] placeholder-[#71717a] transition-all duration-200 focus:outline-none focus:border-[#7c5cfc] focus:ring-1 focus:ring-[#7c5cfc] ${
                            errors.email ? 'border-rose-500/60' : 'border-white/[0.08] hover:border-white/20'
                          }`}
                        />
                        {errors.email && <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>}
                      </div>
                    </div>

                    {/* Company / Business */}
                    <div>
                      <label htmlFor="inquiry-company" className="block text-sm font-medium text-[#e4e4e7] mb-2">
                        Company / Business <span className="text-[#71717a] text-xs font-normal">(Optional)</span>
                      </label>
                      <input
                        id="inquiry-company"
                        type="text"
                        value={formValues.company}
                        onChange={(e) => setFormValues({ ...formValues, company: e.target.value })}
                        placeholder="Studio, brand, or venture name"
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] hover:border-white/20 text-sm sm:text-base text-[#f5f5f7] placeholder-[#71717a] transition-all duration-200 focus:outline-none focus:border-[#7c5cfc] focus:ring-1 focus:ring-[#7c5cfc]"
                      />
                    </div>

                    {/* Custom Service Selector */}
                    <div ref={dropdownRef} className="relative">
                      <label htmlFor="inquiry-service-dropdown-btn" className="block text-sm font-medium text-[#e4e4e7] mb-2">
                        What Do You Need Help With?
                      </label>

                      <button
                        id="inquiry-service-dropdown-btn"
                        type="button"
                        onClick={() => setServiceDropdownOpen(!serviceDropdownOpen)}
                        className="w-full px-4 py-3 rounded-xl bg-white/[0.03] border border-white/[0.08] hover:border-white/20 text-sm sm:text-base text-[#f5f5f7] flex items-center justify-between transition-all duration-200 focus:outline-none focus:border-[#7c5cfc] cursor-pointer text-left"
                        aria-haspopup="listbox"
                        aria-expanded={serviceDropdownOpen}
                      >
                        <span className="font-normal text-white">{formValues.service}</span>
                        <ChevronDown className={`w-4 h-4 text-[#9496a4] transition-transform duration-200 ${serviceDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {serviceDropdownOpen && (
                        <div
                          id="inquiry-services-menu"
                          role="listbox"
                          className="absolute z-30 left-0 right-0 mt-2 py-2 rounded-xl bg-[#12131a] border border-white/[0.12] shadow-2xl max-h-64 overflow-y-auto backdrop-blur-md"
                        >
                          {GOTHON_SERVICES.map((srv) => (
                            <button
                              key={srv}
                              type="button"
                              role="option"
                              aria-selected={formValues.service === srv}
                              onClick={() => {
                                setFormValues({ ...formValues, service: srv });
                                setServiceDropdownOpen(false);
                              }}
                              className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors cursor-pointer ${
                                formValues.service === srv
                                  ? 'bg-[#7c5cfc]/15 text-white font-medium'
                                  : 'text-[#a1a1aa] hover:bg-white/[0.04] hover:text-white'
                              }`}
                            >
                              <span>{srv}</span>
                              {formValues.service === srv && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#7c5cfc]" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Message Field */}
                    <div>
                      <label htmlFor="inquiry-message" className="block text-sm font-medium text-[#e4e4e7] mb-2">
                        Message <span className="text-[#7c5cfc]">*</span>
                      </label>
                      <textarea
                        id="inquiry-message"
                        required
                        rows={4}
                        value={formValues.message}
                        onChange={(e) => {
                          setFormValues({ ...formValues, message: e.target.value });
                          if (errors.message) setErrors({ ...errors, message: '' });
                        }}
                        placeholder="Tell us about your project, timeline, or current challenge..."
                        className={`w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm sm:text-base text-[#f5f5f7] placeholder-[#71717a] transition-all duration-200 focus:outline-none focus:border-[#7c5cfc] focus:ring-1 focus:ring-[#7c5cfc] resize-y min-h-[110px] ${
                          errors.message ? 'border-rose-500/60' : 'border-white/[0.08] hover:border-white/20'
                        }`}
                      />
                      {errors.message && <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>}
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <button
                        id="inquiry-submit-btn"
                        type="submit"
                        disabled={isSubmitting}
                        className="group inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#7c5cfc] hover:bg-[#6e4ce0] text-white font-medium text-sm sm:text-base transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-[0_6px_25px_-6px_rgba(124,92,252,0.5)]"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                            <span>Submitting Inquiry...</span>
                          </>
                        ) : (
                          <>
                            <span>Send Inquiry</span>
                            <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform duration-300" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* =========================================================================
          SCHEDULING PROVIDER MODAL / DRAWER (Modular Architecture)
          Ready to hook into Cal.com / Calendly embed without altering layout
          ========================================================================= */}
      {isBookingModalOpen && (
        <div
          id="booking-modal-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md transition-opacity duration-300"
          onClick={() => setIsBookingModalOpen(false)}
        >
          <div
            id="booking-modal-card"
            className="relative w-full max-w-xl bg-[#0e0f15] border border-white/[0.1] rounded-2xl p-6 sm:p-8 md:p-10 shadow-2xl text-[#f5f5f7] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-6 border-b border-white/[0.07]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#7c5cfc]/20 border border-[#7c5cfc]/40 flex items-center justify-center text-[#7c5cfc]">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">Schedule Strategic Discovery</h3>
                  <p className="text-xs text-[#9496a4]">30 mins • Google Meet / Zoom</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBookingModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] flex items-center justify-center text-[#9496a4] hover:text-white transition-colors cursor-pointer"
                aria-label="Close scheduler"
              >
                ✕
              </button>
            </div>

            {/* Provider Integration Surface */}
            <div className="py-8">
              <div className="p-6 rounded-xl bg-white/[0.02] border border-dashed border-white/[0.12] text-center space-y-3">
                <div className="w-2 h-2 rounded-full bg-[#7c5cfc] animate-ping mx-auto" />
                <h4 className="text-base font-semibold text-white">Scheduling Provider Ready</h4>
                <p className="text-xs sm:text-sm text-[#9496a4] max-w-md mx-auto leading-relaxed">
                  Connect your Cal.com, Calendly, or Google Calendar account. The provider embeds right here to handle real-time timezones and calendar availability seamlessly.
                </p>
                <div className="pt-2">
                  <a
                    href="mailto:contact@gothon.agency?subject=Booking%20Meeting%20with%20Gothon"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7c5cfc] text-xs font-medium text-white hover:bg-[#6e4ce0] transition-colors"
                  >
                    <span>Request Meeting via Email</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#71717a]">
              <span>Gothon Strategy Leadership</span>
              <button
                type="button"
                onClick={() => setIsBookingModalOpen(false)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Close window
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Universal Footer */}
      <Footer
        onNavigateHome={onNavigateHome}
        onNavigateContact={() => window.scrollTo({ top: 400, behavior: 'smooth' })}
      />

      {/* Admin Quick Access */}
      {onOpenAdmin && (
        <div className="fixed bottom-4 left-4 z-50">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0d0e14]/90 hover:bg-[#141620] border border-white/[0.1] hover:border-[#7c5cfc]/60 text-xs font-medium text-[#9b9cae] hover:text-white shadow-xl transition-all cursor-pointer backdrop-blur-md"
            title="Gothon Studio Admin"
          >
            <Shield className="w-3.5 h-3.5 text-[#7c5cfc]" />
            <span>Studio Admin</span>
          </button>
        </div>
      )}
    </div>
  );
};
