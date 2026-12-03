import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Landmark, MessageSquare } from 'lucide-react';
import { pricingTiers } from '../data/services';
import { studioConfig } from '../config/studio';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal } from '../components/Reveal';

interface ConfirmedBooking {
  bookingId: string;
  name: string;
  email: string;
  whatsapp: string;
  packageName: string;
  packagePrice: number;
  depositAmount: number;
  kickoffDate: string;
  senderName: string;
  transferReference: string;
  status: string;
}

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const tierFromUrl = searchParams.get('tier');

  const initialTier =
    pricingTiers.find((t) => t.id === tierFromUrl)?.id ?? pricingTiers[2].id;

  const [selectedTierId, setSelectedTierId] = useState(initialTier);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [kickoffDate, setKickoffDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [senderName, setSenderName] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [notes, setNotes] = useState('');
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  useEffect(() => {
    if (tierFromUrl && pricingTiers.some((t) => t.id === tierFromUrl)) {
      setSelectedTierId(tierFromUrl);
    }
  }, [tierFromUrl]);

  useDocumentMeta({
    title: `Book a Build — ${studioConfig.name}`,
    description:
      'Lock a web design or digital product build slot with BEE HIVE via manual Moniepoint bank transfer.',
  });

  const activeTier = pricingTiers.find((t) => t.id === selectedTierId) ?? pricingTiers[0];

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(studioConfig.bankTransfer.accountNumber);
      setCopiedAcc(true);
      setTimeout(() => setCopiedAcc(false), 2200);
    } catch {
      setCopiedAcc(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !whatsapp.trim() || !kickoffDate) {
      setError('Please enter your name, email, WhatsApp number, and preferred kickoff date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          whatsapp,
          businessName,
          packageId: activeTier.id,
          packageName: activeTier.name,
          packagePrice: activeTier.priceNgn,
          depositAmount: activeTier.depositAmount,
          kickoffDate,
          senderName,
          transferReference,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not confirm booking.');
      }
      setConfirmed(data.booking as ConfirmedBooking);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit booking right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappReceiptUrl = confirmed
    ? `https://wa.me/${studioConfig.whatsappNumber}?text=${encodeURIComponent(
        `Hello ${studioConfig.principalName}, I just submitted booking ${confirmed.bookingId} for ${confirmed.packageName} (50% Deposit: ₦${confirmed.depositAmount.toLocaleString()}). Kickoff date: ${confirmed.kickoffDate}. Sender: ${confirmed.senderName || confirmed.name}. Ref: ${confirmed.transferReference || 'Sending transfer now'}.`
      )}`
    : studioConfig.whatsappUrl;

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
      <header className="space-y-6 pb-12 border-b border-[#F3E6D8]/12">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]"
        >
          Project Slot Booking · Manual Transfer
        </motion.p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="lg:col-span-8 font-editorial text-5xl sm:text-6xl lg:text-7xl text-[#F3E6D8] leading-[1.03] editorial-balance"
          >
            Reserve your build slot via{' '}
            <span className="italic text-[#C68642] font-normal">direct transfer</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-4 text-sm sm:text-base text-[#C9B19B] leading-relaxed"
          >
            Select a package, transfer the 50% kickoff deposit to our Moniepoint account, and log
            your booking reference below.
          </motion.p>
        </div>
      </header>

      {confirmed ? (
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 border border-[#F3E6D8]/18 bg-[#2A1C13] p-8 sm:p-12 max-w-3xl space-y-6"
        >
          <p className="font-index text-xs uppercase tracking-[0.14em] text-[#C68642]">
            Booking Logged · {confirmed.bookingId}
          </p>
          <h2 className="font-editorial text-4xl text-[#F3E6D8]">
            Thank you, {confirmed.name}. Your build request is recorded.
          </h2>
          <p className="text-sm text-[#C9B19B] leading-relaxed">
            Once your Moniepoint transfer of{' '}
            <span className="text-[#F3E6D8] font-semibold">
              ₦{confirmed.depositAmount.toLocaleString()}
            </span>{' '}
            to <span className="text-[#F3E6D8]">{studioConfig.bankTransfer.accountName}</span> is
            verified, {studioConfig.principalName} will confirm your kickoff schedule via WhatsApp
            and email.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-y border-[#F3E6D8]/12 py-5 text-xs">
            <div>
              <span className="text-[#C9B19B] block">Selected Package</span>
              <span className="text-[#F3E6D8] font-medium text-sm">{confirmed.packageName}</span>
            </div>
            <div>
              <span className="text-[#C9B19B] block">Target Kickoff Date</span>
              <span className="font-index text-[#F3E6D8] text-sm">{confirmed.kickoffDate}</span>
            </div>
            <div>
              <span className="text-[#C9B19B] block">50% Deposit Due</span>
              <span className="font-index text-[#C68642] font-semibold text-sm">
                ₦{confirmed.depositAmount.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[#C9B19B] block">Reference / Sender</span>
              <span className="font-index text-[#F3E6D8] text-sm">
                {confirmed.transferReference || confirmed.senderName || 'Pending transfer'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href={whatsappReceiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Send Transfer Receipt on WhatsApp</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => setConfirmed(null)}
              className="px-5 py-3.5 text-xs uppercase tracking-[0.08em] border border-[#F3E6D8]/25 text-[#F3E6D8] hover:bg-[#382519] transition-colors cursor-pointer"
            >
              Book another project
            </button>
          </div>
        </motion.section>
      ) : (
        <div className="pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Package Selection + Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <h2 className="font-index text-xs uppercase tracking-[0.14em] text-[#C9B19B]">
                01. Choose Build Package
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pricingTiers.map((tier) => {
                  const selected = tier.id === selectedTierId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedTierId(tier.id)}
                      className={`text-left p-5 border transition-colors cursor-pointer space-y-1.5 ${
                        selected
                          ? 'bg-[#C68642] border-[#C68642] text-[#1F140E]'
                          : 'bg-[#2A1C13]/85 border-[#F3E6D8]/14 text-[#F3E6D8] hover:border-[#C68642]'
                      }`}
                    >
                      <div
                        className={`flex items-center justify-between text-xs font-index ${
                          selected ? 'text-[#1F140E]/80' : 'text-[#C9B19B]'
                        }`}
                      >
                        <span>{tier.index}</span>
                        <span>{tier.timeline}</span>
                      </div>
                      <p className="font-editorial text-2xl">{tier.name}</p>
                      <p
                        className={`font-index text-sm font-medium ${
                          selected ? 'text-[#1F140E]' : 'text-[#C68642]'
                        }`}
                      >
                        {tier.priceDisplay}
                      </p>
                      <p className={`text-xs ${selected ? 'text-[#1F140E]/85' : 'text-[#C9B19B]'}`}>
                        {tier.depositDisplay}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-5 pt-4 border-t border-[#F3E6D8]/12">
              <h2 className="font-index text-xs uppercase tracking-[0.14em] text-[#C9B19B]">
                02. Client & Schedule Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="book-name" className="block text-xs uppercase tracking-[0.08em] text-[#F3E6D8]">
                    Full Name <span className="text-[#C68642]">*</span>
                  </label>
                  <input
                    id="book-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 text-sm bg-[#2A1C13]/75 border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#9E8168] focus:outline-none focus:border-[#C68642]"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="book-whatsapp" className="block text-xs uppercase tracking-[0.08em] text-[#F3E6D8]">
                    WhatsApp Number <span className="text-[#C68642]">*</span>
                  </label>
                  <input
                    id="book-whatsapp"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="e.g. 0803 123 4567"
                    className="w-full px-4 py-3 text-sm bg-[#2A1C13]/75 border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#9E8168] focus:outline-none focus:border-[#C68642]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="book-email" className="block text-xs uppercase tracking-[0.08em] text-[#F3E6D8]">
                    Email Address <span className="text-[#C68642]">*</span>
                  </label>
                  <input
                    id="book-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@business.com"
                    className="w-full px-4 py-3 text-sm bg-[#2A1C13]/75 border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#9E8168] focus:outline-none focus:border-[#C68642]"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="book-date" className="block text-xs uppercase tracking-[0.08em] text-[#F3E6D8]">
                    Preferred Kickoff Date <span className="text-[#C68642]">*</span>
                  </label>
                  <input
                    id="book-date"
                    type="date"
                    required
                    value={kickoffDate}
                    onChange={(e) => setKickoffDate(e.target.value)}
                    className="w-full px-4 py-3 text-sm bg-[#2A1C13]/75 border border-[#F3E6D8]/18 text-[#F3E6D8] focus:outline-none focus:border-[#C68642]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="book-business" className="block text-xs uppercase tracking-[0.08em] text-[#F3E6D8]">
                  Business / Brand Name (Optional)
                </label>
                <input
                  id="book-business"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Salon, restaurant, club, shop, or startup name"
                  className="w-full px-4 py-3 text-sm bg-[#2A1C13]/75 border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#9E8168] focus:outline-none focus:border-[#C68642]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label htmlFor="book-sender" className="block text-xs uppercase tracking-[0.08em] text-[#F3E6D8]">
                    Transfer Sender Name
                  </label>
                  <input
                    id="book-sender"
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Name on bank transfer"
                    className="w-full px-4 py-3 text-sm bg-[#2A1C13]/75 border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#9E8168] focus:outline-none focus:border-[#C68642]"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="book-ref" className="block text-xs uppercase tracking-[0.08em] text-[#F3E6D8]">
                    Transfer Session / Reference ID
                  </label>
                  <input
                    id="book-ref"
                    type="text"
                    value={transferReference}
                    onChange={(e) => setTransferReference(e.target.value)}
                    placeholder="Optional if transferring after"
                    className="w-full px-4 py-3 text-sm bg-[#2A1C13]/75 border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#9E8168] focus:outline-none focus:border-[#C68642]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="book-notes" className="block text-xs uppercase tracking-[0.08em] text-[#F3E6D8]">
                  Project Brief / Key Features
                </label>
                <textarea
                  id="book-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share pages, booking rules, payment flows, or inspiration links..."
                  className="w-full px-4 py-3 text-sm bg-[#2A1C13]/75 border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#9E8168] focus:outline-none focus:border-[#C68642]"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="border border-[#E07A6B]/45 bg-[#9C4130]/20 p-3.5 text-xs text-[#F2A399]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-7 py-4 text-xs font-semibold uppercase tracking-[0.08em] bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Confirming Booking...' : 'Confirm Booking & Log Transfer'}</span>
            </button>
          </form>

          {/* Right: Sticky Manual Transfer Summary */}
          <aside className="lg:col-span-5 space-y-6">
            <Reveal>
              <div className="border border-[#F3E6D8]/16 bg-[#2A1C13] p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-[#F3E6D8]/12 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Landmark className="w-4 h-4 text-[#C68642]" aria-hidden="true" />
                    <span className="font-index text-xs uppercase tracking-[0.12em] text-[#F3E6D8]">
                      Manual Bank Transfer
                    </span>
                  </div>
                  <span className="font-index text-xs text-[#C68642]">Nigeria (NGN)</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-[#C9B19B] block">Bank Name</span>
                    <span className="font-editorial text-3xl text-[#F3E6D8]">
                      {studioConfig.bankTransfer.bankName}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-[#C9B19B] block">Account Number</span>
                    <div className="flex items-center justify-between gap-3 mt-1 bg-[#1F140E] border border-[#F3E6D8]/14 px-4 py-3">
                      <span className="font-index text-xl text-[#F3E6D8] tracking-wider">
                        {studioConfig.bankTransfer.accountNumber}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyAccount}
                        className="inline-flex items-center gap-1.5 text-xs font-index text-[#F3E6D8] hover:text-[#C68642] cursor-pointer"
                      >
                        {copiedAcc ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#C68642]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-[#C9B19B] block">Account Name</span>
                    <span className="text-base font-medium text-[#F3E6D8]">
                      {studioConfig.bankTransfer.accountName}
                    </span>
                  </div>
                </div>

                <div className="border-t border-[#F3E6D8]/12 pt-5 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#C9B19B]">Selected Package</span>
                    <span className="text-[#F3E6D8] text-right">{activeTier.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#C9B19B]">Starting Build Total</span>
                    <span className="font-index text-[#F3E6D8]">{activeTier.priceDisplay}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#F3E6D8]/10 text-base">
                    <span className="text-[#F3E6D8] font-medium">50% Deposit Due Now</span>
                    <span className="font-index text-[#C68642] font-semibold">
                      ₦{activeTier.depositAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="bg-[#1F140E] border border-[#F3E6D8]/12 p-4 space-y-2 text-xs text-[#C9B19B] leading-relaxed">
                  <p className="text-[#F3E6D8] font-medium">Need a custom quote first?</p>
                  <p>
                    You can book a quick call on WhatsApp ({studioConfig.whatsappDisplay}) before
                    sending any transfer.
                  </p>
                  <div className="pt-1 flex flex-wrap gap-4">
                    <a
                      href={studioConfig.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#C68642] font-medium hover:underline"
                    >
                      <span>Book a call on WhatsApp</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                    <Link to="/services" className="text-[#F3E6D8] hover:underline">
                      Compare price list
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      )}
    </div>
  );
}
