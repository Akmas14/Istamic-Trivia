import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Share2, Check, X, Sparkles } from 'lucide-react';
import { Language } from '../../types/puzzle';
import { shareOrCopyText } from '../../utils/shareFormatter';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  title: string;
  subtitle: string;
  shareText: string;
  previewContent: React.ReactNode;
  nextGameLabel: string;
  nextGamePath: string;
}

export function ShareModal({
  isOpen,
  onClose,
  lang,
  title,
  subtitle,
  shareText,
  previewContent,
  nextGameLabel,
  nextGamePath,
}: ShareModalProps) {
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'shared'>('idle');

  if (!isOpen) return null;
  const isAr = lang === 'ar';

  const handleShare = async () => {
    const result = await shareOrCopyText(shareText);
    if (result === 'copied' || result === 'shared') {
      setCopiedState(result);
      window.setTimeout(() => setCopiedState('idle'), 2400);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:items-center">
      <div className="andalusian-pattern relative w-full max-w-sm overflow-hidden rounded-3xl border border-[#E6DEC8] bg-[#FAF7F2] p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 end-4 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#78716C] shadow-xs hover:text-[#1C1917]"
          aria-label="Close"
        >
          <X className="h-4 w-4"/>
        </button>

        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14532D] text-[#C89B3C]">
          <Sparkles className="h-6 w-6"/>
        </div>

        <h2 className="text-center text-xl font-extrabold text-[#1C1917]">{title}</h2>
        <p className="mt-1 text-center text-sm text-[#57534E]">{subtitle}</p>

        {/* Result Preview Card */}
        <div className="my-5 rounded-2xl border border-[#E7E0D2] bg-white p-4 text-center shadow-xs">
          {previewContent}
        </div>

        {/* Share CTA */}
        <button
          onClick={handleShare}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#14532D] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F4223] active:scale-[0.99]"
        >
          {copiedState !== 'idle' ? (
            <>
              <Check className="h-4 w-4 text-[#E8C97A]"/>
              <span>
                {copiedState === 'shared'
                  ? isAr
                    ? 'تمت المشاركة!'
                    : 'Shared!'
                  : isAr
                  ? 'تم نسخ النتيجة!'
                  : 'Copied to clipboard!'}
              </span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4"/>
              <span>{isAr ? 'مشاركة النتيجة' : 'Share Result'}</span>
            </>
          )}
        </button>

        {/* Cross-promote the other daily game */}
        <Link className="mt-2.5 flex w-full items-center justify-center rounded-xl border border-[#D8CEBC] bg-white py-2.5 text-sm font-bold text-[#14532D] transition hover:border-[#14532D]" onClick={onClose} to={nextGamePath}>
          {nextGameLabel}
        </Link>
      </div>
    </div>
  );
}