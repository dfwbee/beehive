import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, MessageSquare, Send, X } from 'lucide-react';
import { studioConfig } from '../config/studio';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const quickPrompts = [
  'Can you build a booking site for my salon?',
  'How much is a restaurant or shop website?',
  'How do manual Moniepoint bookings work?',
];

export function AskHiveChat() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'chat' | 'lead'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Hello — I am Ask Hive, the BEE HIVE studio receptionist. Ask me about websites, salon or club booking systems, pricing (starting from ₦100,000), or timelines.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Lead capture form state
  const [leadName, setLeadName] = useState('');
  const [leadContact, setLeadContact] = useState('');
  const [leadBusiness, setLeadBusiness] = useState('');
  const [leadNotes, setLeadNotes] = useState('');
  const [leadStatus, setLeadStatus] = useState<string>('');

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ask-hive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Ask Hive is temporarily unavailable.');
      }
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            err instanceof Error
              ? err.message
              : `Unable to respond right now. Message WhatsApp (${studioConfig.whatsappDisplay}) directly.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadStatus('');
    setLoading(true);
    try {
      const res = await fetch('/api/ask-hive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead: {
            name: leadName,
            contact: leadContact,
            businessType: leadBusiness,
            notes: leadNotes,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save enquiry.');
      }
      setLeadStatus(data.reply);
      setLeadName('');
      setLeadContact('');
      setLeadBusiness('');
      setLeadNotes('');
    } catch (err) {
      setLeadStatus(err instanceof Error ? err.message : 'Unable to save enquiry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Ask Hive AI Receptionist"
            className="mb-3 w-[min(92vw,390px)] bg-[#1F140E] border border-[#F3E6D8]/22 shadow-2xl flex flex-col max-h-[76vh]"
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-[#F3E6D8]/12 flex items-center justify-between gap-3 bg-[#2A1C13]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F3E6D8]">
                  Ask Hive
                </p>
                <p className="text-[11px] text-[#C9B19B]">24/7 Studio Receptionist</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMode(mode === 'chat' ? 'lead' : 'chat')}
                  className="px-2.5 py-1 text-[11px] font-index border border-[#F3E6D8]/22 text-[#F3E6D8] bg-[#1F140E] hover:border-[#C68642] cursor-pointer whitespace-nowrap"
                >
                  {mode === 'chat' ? 'Leave Enquiry' : 'Back to Chat'}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Ask Hive chat"
                  className="w-8 h-8 inline-flex items-center justify-center text-[#C9B19B] hover:text-[#F3E6D8] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {mode === 'chat' ? (
              <>
                {/* Messages */}
                <div className="p-4 space-y-3 overflow-y-auto flex-1 min-h-[240px] max-h-[340px]">
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`text-xs leading-relaxed p-3 border ${
                        m.role === 'user'
                          ? 'ml-6 bg-[#C68642] border-[#C68642] text-[#1F140E]'
                          : 'mr-4 bg-[#2A1C13] border-[#F3E6D8]/14 text-[#F3E6D8]'
                      }`}
                    >
                      <span
                        className={`block font-index text-[10px] uppercase tracking-[0.1em] mb-1 ${
                          m.role === 'user' ? 'text-[#1F140E]/80' : 'text-[#C68642]'
                        }`}
                      >
                        {m.role === 'user' ? 'You' : 'Ask Hive'}
                      </span>
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    </div>
                  ))}
                  {loading && (
                    <div className="mr-4 bg-[#2A1C13] border border-[#F3E6D8]/14 p-3 text-xs text-[#C9B19B]">
                      Typing response...
                    </div>
                  )}
                </div>

                {/* Quick Prompt Chips */}
                <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-left text-[11px] px-2.5 py-1 bg-[#2A1C13] border border-[#F3E6D8]/14 text-[#C9B19B] hover:text-[#F3E6D8] hover:border-[#C68642] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {/* Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(input);
                  }}
                  className="p-3 border-t border-[#F3E6D8]/12 flex items-center gap-2 bg-[#2A1C13]/85"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about salon booking, prices..."
                    aria-label="Message Ask Hive"
                    className="flex-1 px-3 py-2 text-xs bg-[#1F140E] border border-[#F3E6D8]/20 text-[#F3E6D8] placeholder:text-[#C9B19B]/70 focus:outline-none focus:border-[#C68642]"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    aria-label="Send message"
                    className="w-9 h-9 inline-flex items-center justify-center bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            ) : (
              <form onSubmit={handleLeadSubmit} className="p-4 space-y-3 overflow-y-auto">
                <p className="text-xs text-[#C9B19B]">
                  Leave your contact details and project idea. Bibioluwa will reach out directly.
                </p>
                <input
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Your name *"
                  className="w-full px-3 py-2 text-xs bg-[#2A1C13] border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#C9B19B]/65"
                />
                <input
                  type="text"
                  required
                  value={leadContact}
                  onChange={(e) => setLeadContact(e.target.value)}
                  placeholder="WhatsApp number or email *"
                  className="w-full px-3 py-2 text-xs bg-[#2A1C13] border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#C9B19B]/65"
                />
                <input
                  type="text"
                  value={leadBusiness}
                  onChange={(e) => setLeadBusiness(e.target.value)}
                  placeholder="Business type (e.g. Salon, Restaurant, Shop)"
                  className="w-full px-3 py-2 text-xs bg-[#2A1C13] border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#C9B19B]/65"
                />
                <textarea
                  rows={3}
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  placeholder="What do you want to build?"
                  className="w-full px-3 py-2 text-xs bg-[#2A1C13] border border-[#F3E6D8]/18 text-[#F3E6D8] placeholder:text-[#C9B19B]/65"
                />
                {leadStatus && (
                  <p className="text-xs text-[#F3E6D8] bg-[#2A1C13] border border-[#C68642]/50 p-2.5">
                    {leadStatus}
                  </p>
                )}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors cursor-pointer"
                  >
                    {loading ? 'Saving...' : 'Submit Enquiry'}
                  </button>
                  <Link
                    to="/book"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1 text-xs text-[#F3E6D8] hover:text-[#C68642]"
                  >
                    <span>Or book slot</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-2.5 px-4 py-3 bg-[#C68642] text-[#1F140E] hover:bg-[#F3E6D8] border border-[#F3E6D8]/20 transition-colors shadow-lg font-semibold text-xs uppercase tracking-[0.08em] cursor-pointer"
      >
        <MessageSquare className="w-4 h-4" aria-hidden="true" />
        <span>{open ? 'Close Ask Hive' : 'Ask Hive'}</span>
      </button>
    </div>
  );
}
