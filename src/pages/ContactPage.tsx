import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Copy, Landmark, Mail, MessageSquare, Send } from 'lucide-react';
import { studioConfig } from '../config/studio';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal } from '../components/Reveal';

interface ContactFormState {
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  description: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  projectType?: string;
  description?: string;
}

const projectTypes = [
  'Web Design & Brand Experience',
  'Business Website & Catalogue',
  'Booking & Deposit Platform',
  'Full-Stack Web Application',
  'AI-Powered Web Product',
];

const budgetOptions = [
  'Prefer to scope together',
  'Brand Landing & Launch Site (From ₦100,000)',
  'Business Website & Catalogue (From ₦200,000)',
  'Booking & Deposit Platform (From ₦350,000)',
  'Full-Stack Web Application (From ₦600,000)',
  'AI-Powered Web Product (From ₦800,000)',
];

export function ContactPage() {
  const [form, setForm] = useState<ContactFormState>({
    name: '',
    email: '',
    company: '',
    projectType: projectTypes[0],
    budget: budgetOptions[0],
    description: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'submitted' | 'error'>(
    'idle'
  );
  const [enquiryRef, setEnquiryRef] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  useDocumentMeta({
    title: `Contact — ${studioConfig.name}`,
    description:
      'Start a web design, full-stack development, or booking platform project with BEE HIVE.',
  });

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = 'Please enter your name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.projectType) {
      next.projectType = 'Please select a project type.';
    }
    if (!form.description.trim() || form.description.trim().length < 20) {
      next.description = 'Please share at least a brief 20+ character summary of your project.';
    }
    return next;
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `Project Enquiry: ${form.projectType} — ${form.name.trim()}`
    );
    const bodyLines = [
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      form.company.trim() ? `Business / Company: ${form.company.trim()}` : null,
      `Project Type: ${form.projectType}`,
      `Estimated Scope / Budget: ${form.budget}`,
      '',
      'Project Description:',
      form.description.trim(),
    ]
      .filter(Boolean)
      .join('\n');

    return `mailto:${studioConfig.email}?subject=${subject}&body=${encodeURIComponent(bodyLines)}`;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setEnquiryRef('');

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const endpoint = studioConfig.contactFormEndpoint.trim() || '/api/contact';

    setSubmitState('submitting');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          company: form.company.trim() || undefined,
          projectType: form.projectType,
          budget: form.budget,
          description: form.description.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || `Submission failed with status ${response.status}`);
      }

      if (data.enquiryId) {
        setEnquiryRef(String(data.enquiryId));
      }
      setSubmitState('submitted');
      setForm({
        name: '',
        email: '',
        company: '',
        projectType: projectTypes[0],
        budget: budgetOptions[0],
        description: '',
      });
    } catch (err) {
      setSubmitState('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to reach the studio endpoint. You can send directly via email or WhatsApp.'
      );
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(studioConfig.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
      {/* Header */}
      <header className="space-y-6 pb-14 border-b border-[#242522]/12">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="font-index text-[11px] tracking-[0.14em] uppercase text-[#6A745C]"
        >
          Project Enquiry · {studioConfig.availability}
        </motion.p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 font-editorial text-5xl sm:text-6xl lg:text-7xl text-[#242522] leading-[1.03] editorial-balance"
          >
            Let’s build something{' '}
            <span className="italic text-[#6A745C] font-normal">substantial</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 text-sm sm:text-base text-[#66635B] leading-relaxed"
          >
            Tell {studioConfig.principalName} about your business, what you want to launch, and your
            ideal timeline.
          </motion.p>
        </div>
      </header>

      {/* Main Split: Form + Direct Channels */}
      <div className="pt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Direct Channels */}
        <aside className="lg:col-span-4 space-y-10">
          <Reveal>
            <div className="space-y-4 pb-8 border-b border-[#242522]/12">
              <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#6A745C]">
                Direct Channels
              </h2>

              <div className="space-y-4 pt-2">
                <div className="space-y-1">
                  <span className="text-xs text-[#66635B] block">Email</span>
                  <div className="flex items-center gap-3 flex-wrap">
                    <a
                      href={`mailto:${studioConfig.email}`}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#242522] hover:text-[#6A745C] transition-colors break-all"
                    >
                      <Mail className="w-4 h-4 shrink-0 text-[#6A745C]" aria-hidden="true" />
                      <span>{studioConfig.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 text-xs font-index text-[#66635B] hover:text-[#242522] border border-[#242522]/18 px-2.5 py-1 transition-colors cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="w-3 h-3 text-[#6A745C]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1 pt-2">
                  <span className="text-xs text-[#66635B] block">WhatsApp</span>
                  <a
                    href={studioConfig.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#242522] hover:text-[#6A745C] transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0 text-[#6A745C]" aria-hidden="true" />
                    <span>{studioConfig.whatsappDisplay}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="space-y-4 pb-8 border-b border-[#242522]/12">
              <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#6A745C]">
                Social & Code
              </h2>
              <ul className="space-y-2.5 text-sm">
                {studioConfig.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between w-full py-1 text-[#242522] hover:text-[#6A745C] transition-colors"
                    >
                      <span>{social.label}</span>
                      <span className="font-index text-xs text-[#66635B] flex items-center gap-1">
                        {social.handle}
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Direct Booking & Transfer Callout */}
          <Reveal delay={0.1}>
            <div className="border border-[#242522]/14 bg-[#EAE3D5]/75 p-6 space-y-3 text-xs text-[#66635B] leading-relaxed">
              <div className="flex items-center gap-2 text-[#6A745C] font-index uppercase tracking-[0.1em]">
                <Landmark className="w-4 h-4" aria-hidden="true" />
                <span>Ready to lock a build slot?</span>
              </div>
              <p>
                Skip back-and-forth by choosing a package on the Booking page and completing a
                manual deposit transfer to {studioConfig.bankTransfer.bankName} (
                <span className="font-index text-[#242522]">
                  {studioConfig.bankTransfer.accountNumber}
                </span>
                ).
              </p>
              <Link
                to="/book"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#242522] hover:text-[#6A745C] pt-1"
              >
                <span>Go to Booking Page</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </aside>

        {/* Right: Project Enquiry Form */}
        <section className="lg:col-span-8">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="border border-[#242522]/14 bg-[#EAE3D5]/55 p-6 sm:p-10 space-y-7"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Name */}
              <div className="space-y-2">
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium uppercase tracking-[0.08em] text-[#242522]"
                >
                  Name <span className="text-[#6A745C]">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, name: e.target.value }));
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.name)}
                  className="w-full px-4 py-3 text-sm bg-[#F3EFE6] border border-[#242522]/18 text-[#242522] placeholder:text-[#66635B]/70 focus:outline-none focus:border-[#242522]"
                />
                {errors.name && (
                  <p role="alert" className="text-xs text-[#9B2C2C]">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium uppercase tracking-[0.08em] text-[#242522]"
                >
                  Email Address <span className="text-[#6A745C]">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, email: e.target.value }));
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="you@company.com"
                  aria-invalid={Boolean(errors.email)}
                  className="w-full px-4 py-3 text-sm bg-[#F3EFE6] border border-[#242522]/18 text-[#242522] placeholder:text-[#66635B]/70 focus:outline-none focus:border-[#242522]"
                />
                {errors.email && (
                  <p role="alert" className="text-xs text-[#9B2C2C]">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {/* Company & Project Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label
                  htmlFor="contact-company"
                  className="block text-xs font-medium uppercase tracking-[0.08em] text-[#242522]"
                >
                  Business or Company <span className="text-[#66635B] font-normal">(Optional)</span>
                </label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
                  placeholder="Salon, restaurant, shop, or brand name"
                  className="w-full px-4 py-3 text-sm bg-[#F3EFE6] border border-[#242522]/18 text-[#242522] placeholder:text-[#66635B]/70 focus:outline-none focus:border-[#242522]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="contact-type"
                  className="block text-xs font-medium uppercase tracking-[0.08em] text-[#242522]"
                >
                  Project Type <span className="text-[#6A745C]">*</span>
                </label>
                <select
                  id="contact-type"
                  name="projectType"
                  value={form.projectType}
                  onChange={(e) => setForm((prev) => ({ ...prev, projectType: e.target.value }))}
                  className="w-full px-4 py-3 text-sm bg-[#F3EFE6] border border-[#242522]/18 text-[#242522] focus:outline-none focus:border-[#242522]"
                >
                  {projectTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Estimated Budget */}
            <div className="space-y-2">
              <label
                htmlFor="contact-budget"
                className="block text-xs font-medium uppercase tracking-[0.08em] text-[#242522]"
              >
                Estimated Package / Scope{' '}
                <span className="text-[#66635B] font-normal">(Optional)</span>
              </label>
              <select
                id="contact-budget"
                name="budget"
                value={form.budget}
                onChange={(e) => setForm((prev) => ({ ...prev, budget: e.target.value }))}
                className="w-full px-4 py-3 text-sm bg-[#F3EFE6] border border-[#242522]/18 text-[#242522] focus:outline-none focus:border-[#242522]"
              >
                {budgetOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {/* Project Description */}
            <div className="space-y-2">
              <label
                htmlFor="contact-description"
                className="block text-xs font-medium uppercase tracking-[0.08em] text-[#242522]"
              >
                Project Description <span className="text-[#6A745C]">*</span>
              </label>
              <textarea
                id="contact-description"
                name="description"
                rows={5}
                required
                value={form.description}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, description: e.target.value }));
                  if (errors.description)
                    setErrors((prev) => ({ ...prev, description: undefined }));
                }}
                placeholder="Describe what you are building, key features (e.g. booking calendar, 30% deposits, online menu, admin dashboard), and your target launch window..."
                aria-invalid={Boolean(errors.description)}
                className="w-full px-4 py-3 text-sm bg-[#F3EFE6] border border-[#242522]/18 text-[#242522] placeholder:text-[#66635B]/70 focus:outline-none focus:border-[#242522] resize-y"
              />
              {errors.description && (
                <p role="alert" className="text-xs text-[#9B2C2C]">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Submission Feedback */}
            {submitState === 'submitted' && (
              <div
                role="status"
                className="border border-[#6A745C]/45 bg-[#F3EFE6] p-5 text-sm text-[#242522] space-y-1.5"
              >
                <p className="font-index text-xs uppercase tracking-[0.1em] text-[#6A745C]">
                  Enquiry Saved {enquiryRef ? `· ${enquiryRef}` : ''}
                </p>
                <p>
                  Thank you. Your project enquiry has been logged for {studioConfig.principalName}{' '}
                  and will be followed up promptly.
                </p>
              </div>
            )}

            {submitState === 'error' && (
              <div
                role="alert"
                className="border border-[#9B2C2C]/35 bg-[#9B2C2C]/8 p-4 space-y-2 text-sm text-[#7F1D1D]"
              >
                <p>{errorMessage}</p>
                <a
                  href={buildMailtoHref()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.06em] underline underline-offset-4 text-[#242522]"
                >
                  <span>Send via Email Client Instead</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            )}

            {/* Submit Actions */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={submitState === 'submitting'}
                className="inline-flex items-center gap-2.5 px-7 py-4 text-xs font-semibold tracking-[0.08em] uppercase bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {submitState === 'submitting' ? 'Sending Enquiry...' : 'Send Project Enquiry'}
                </span>
              </button>

              <a
                href={studioConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#66635B] hover:text-[#242522] transition-colors"
              >
                <span>Or message on WhatsApp ({studioConfig.whatsappDisplay})</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
