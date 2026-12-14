import { useState } from 'react';
import { CheckCircle2, Loader2, Mail, MessageSquare, Send } from 'lucide-react';
import { COMPANY_INFO, CONTACT_SERVICE_OPTIONS } from '../data/corporate';

type Status = 'idle' | 'loading' | 'success' | 'error';

const inputClass =
  'w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl px-4 py-3 text-[var(--text-primary)] text-sm placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors';

interface ContactFormCardProps {
  compact?: boolean;
}

export const ContactFormCard = ({ compact = false }: ContactFormCardProps) => {
  const [status, setStatus] = useState<Status>('idle');
  const [feedback, setFeedback] = useState('');
  const [formStartedAt] = useState(() => Date.now());
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    service: CONTACT_SERVICE_OPTIONS[0] as string,
    message: '',
    website: '', // Honeypot field
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setFeedback('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, formStartedAt }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        success?: string;
        error?: string;
      };

      if (response.ok) {
        setStatus('success');
        setFeedback(
          data.success || 'Your inquiry has been received. Our team will respond shortly.'
        );
        setFormData({
          name: '',
          email: '',
          company: '',
          service: CONTACT_SERVICE_OPTIONS[0],
          message: '',
          website: '',
        });
      } else {
        setStatus('error');
        setFeedback(data.error || 'Unable to submit your inquiry right now. Please try again.');
      }
    } catch {
      setStatus('error');
      setFeedback(
        `Network error while sending your inquiry. Please email ${COMPANY_INFO.email} directly.`
      );
    }
  };

  return (
    <div className="surface-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* Left Corporate Info Panel */}
      <div className="lg:col-span-4 p-7 sm:p-9 bg-[#121316] border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] text-white flex flex-col justify-between gap-8">
        <div>
          <span className="inline-block font-mono text-[11px] uppercase tracking-[0.18em] text-blue-300 mb-3">
            Direct Consultation
          </span>
          <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight mb-4">
            Start a Technical Conversation
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Share your architecture goals, product roadmap, or automation requirements. Our
            engineering team reviews every inquiry directly.
          </p>
        </div>

        <div className="space-y-4">
          <a
            href={`mailto:${COMPANY_INFO.email}`}
            className="flex items-center gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/15 transition-colors">
              <Mail className="w-4.5 h-4.5 text-blue-200" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-blue-200/80 block">
                Email
              </span>
              <span className="text-sm font-semibold text-white">{COMPANY_INFO.email}</span>
            </div>
          </a>

          <a
            href={COMPANY_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0 group-hover:bg-white/15 transition-colors">
              <MessageSquare className="w-4.5 h-4.5 text-blue-200" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.16em] text-blue-200/80 block">
                WhatsApp / Phone
              </span>
              <span className="text-sm font-semibold text-white">{COMPANY_INFO.phoneDisplay}</span>
            </div>
          </a>

          <div className="pt-4 border-t border-white/10 text-xs text-slate-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{COMPANY_INFO.legalName} • {COMPANY_INFO.country}</span>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className={`lg:col-span-8 ${compact ? 'p-6 sm:p-8' : 'p-6 sm:p-10'}`}>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5" noValidate>
          {/* Honeypot (hidden from humans) */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="nl-website">Website</label>
            <input
              id="nl-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={formData.website}
              onChange={(e) => setFormData({ ...formData, website: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-name" className="text-xs font-semibold text-[var(--text-secondary)]">
              Full Name *
            </label>
            <input
              id="contact-name"
              type="text"
              required
              maxLength={100}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={inputClass}
              placeholder="Your full name"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-email" className="text-xs font-semibold text-[var(--text-secondary)]">
              Work Email *
            </label>
            <input
              id="contact-email"
              type="email"
              required
              maxLength={254}
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={inputClass}
              placeholder="name@company.com"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-company" className="text-xs font-semibold text-[var(--text-secondary)]">
              Company / Organization
            </label>
            <input
              id="contact-company"
              type="text"
              maxLength={120}
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              className={inputClass}
              placeholder="Optional"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contact-service" className="text-xs font-semibold text-[var(--text-secondary)]">
              Area of Interest
            </label>
            <select
              id="contact-service"
              value={formData.service}
              onChange={(e) => setFormData({ ...formData, service: e.target.value })}
              className={`${inputClass} cursor-pointer`}
            >
              {CONTACT_SERVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="contact-message" className="text-xs font-semibold text-[var(--text-secondary)]">
              Project Overview *
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              maxLength={3000}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className={`${inputClass} resize-y`}
              placeholder="Briefly describe your objectives, timeline, or technical requirements..."
            />
          </div>

          <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <p className="text-xs text-[var(--text-muted)]">
              Protected inquiry channel. Information is handled under our Privacy Policy.
            </p>
            <button
              type="submit"
              disabled={status === 'loading'}
              className="btn-primary px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
            >
              {status === 'loading' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Sending...
                </>
              ) : (
                <>
                  Submit Inquiry <Send className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {status === 'success' && (
            <p
              role="status"
              className="sm:col-span-2 text-emerald-500 text-sm font-medium bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-4 py-3"
            >
              {feedback}
            </p>
          )}

          {status === 'error' && (
            <p
              role="alert"
              className="sm:col-span-2 text-red-400 text-sm font-medium bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3"
            >
              {feedback}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};
