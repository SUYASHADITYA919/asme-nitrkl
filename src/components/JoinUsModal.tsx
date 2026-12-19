import { useState } from 'react';
import { ArrowUpRight, ClipboardList, MessageCircle, X } from 'lucide-react';

interface JoinUsModalProps {
  open: boolean;
  onClose: () => void;
}

// Replace these two URLs with your official WhatsApp Community invite & Google Form links
const WHATSAPP_COMMUNITY_URL = '';
const INDUCTION_GOOGLE_FORM_URL = '';

export function JoinUsModal({ open, onClose }: JoinUsModalProps) {
  const [notice, setNotice] = useState<'whatsapp' | 'form' | null>(null);

  if (!open) return null;

  const handleClose = () => {
    setNotice(null);
    onClose();
  };

  const whatsappInner = (
    <>
      <div>
        <div className="w-14 h-14 rounded-[6px] bg-[#25D366]/15 border border-[#25D366]/45 text-[#25D366] flex items-center justify-center mb-5">
          <MessageCircle className="w-7 h-7" />
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#E6EAF0] leading-tight">
          WhatsApp Community
        </h3>
        <p className="mt-2.5 text-sm text-[#98A2B3] leading-relaxed">
          Join our official section community for workshop notices, Innovision updates, buildathon announcements, and open Q&amp;A with senior leads.
        </p>
      </div>
      <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#25D366]">
        <span>Join Community</span>
        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </>
  );

  const formInner = (
    <>
      <div>
        <div className="w-14 h-14 rounded-[6px] bg-[#1D7BE8]/15 border border-[#1D7BE8]/45 text-[#368EF0] flex items-center justify-center mb-5">
          <ClipboardList className="w-7 h-7" />
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#E6EAF0] leading-tight">
          Club Induction Form
        </h3>
        <p className="mt-2.5 text-sm text-[#98A2B3] leading-relaxed">
          Submit your application through our official Google Form to try out for Team BlueStreak, Team BluePrint, Team BlueBird, or the Core Team.
        </p>
      </div>
      <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#368EF0]">
        <span>Open Google Form</span>
        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </>
  );

  const whatsappCardClass =
    'group text-left p-7 bg-[#0E1310] border border-[#25D366]/35 hover:border-[#25D366] rounded-[6px] flex flex-col justify-between min-h-[248px] transition-all duration-200 hover:-translate-y-1 cursor-pointer';
  const formCardClass =
    'group text-left p-7 bg-[#0F131A] border border-[#1D7BE8]/40 hover:border-[#368EF0] rounded-[6px] flex flex-col justify-between min-h-[248px] transition-all duration-200 hover:-translate-y-1 cursor-pointer';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Join ASME NIT Rourkela"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-3xl bg-[#12161D] border border-white/15 rounded-[6px] overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-wide text-[#E6EAF0]">
              Join ASME NIT Rourkela
            </h2>
            <p className="mt-0.5 text-xs text-[#98A2B3]">
              Choose how you would like to connect with the student section.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close join dialog"
            onClick={handleClose}
            className="w-9 h-9 inline-flex items-center justify-center text-[#98A2B3] hover:text-[#E6EAF0] border border-white/10 rounded-[4px] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {/* Two big prominent portal boxes */}
          <div className="grid md:grid-cols-2 gap-5">
            {WHATSAPP_COMMUNITY_URL ? (
              <a
                href={WHATSAPP_COMMUNITY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={whatsappCardClass}
              >
                {whatsappInner}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setNotice('whatsapp')}
                className={whatsappCardClass}
              >
                {whatsappInner}
              </button>
            )}

            {INDUCTION_GOOGLE_FORM_URL ? (
              <a
                href={INDUCTION_GOOGLE_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={formCardClass}
              >
                {formInner}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setNotice('form')}
                className={formCardClass}
              >
                {formInner}
              </button>
            )}
          </div>

          {notice && (
            <div className="mt-5 px-4 py-3 bg-[#0B0D11] border border-[#e09454]/45 rounded-[4px] text-xs text-[#e6d5c1]">
              {notice === 'whatsapp'
                ? 'WhatsApp Community invite link is ready to be attached here.'
                : 'Google Form link for Club Induction is ready to be attached here.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
