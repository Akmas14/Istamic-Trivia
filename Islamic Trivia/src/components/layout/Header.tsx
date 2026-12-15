import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Flame, ArrowLeft, ArrowRight } from 'lucide-react';
import { Language } from '../../types/puzzle';
import { HilalLogo } from './HilalLogo';

interface HeaderProps {
  lang: Language;
  onToggleLang: () => void;
  streak: number;
  onOpenStats: () => void;
}

export function Header({ lang, onToggleLang, streak, onOpenStats }: HeaderProps) {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isAr = lang === 'ar';

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E0D2] bg-[#FAF7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
        {/* Start: Back button on games, or Language Toggle on Home */}
        <div className="flex items-center gap-2">
          {!isHome ? (
            <Link
              to="/"
              aria-label={isAr ? 'العودة للرئيسية' : 'Back home'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2D9C8] bg-white text-[#1C1917] transition hover:border-[#14532D]"
            >
              {isAr ? <ArrowRight className="h-4 w-4"/> : <ArrowLeft className="h-4 w-4"/>}
            </Link>
          ) : null}

          <button
            onClick={onToggleLang}
            className="flex items-center gap-1 rounded-full border border-[#E2D9C8] bg-white px-2.5 py-1 text-xs font-bold shadow-xs transition hover:border-[#C89B3C]"
            aria-label="Toggle language"
          >
            <span className={lang === 'ar' ? 'text-[#14532D]' : 'text-[#8C857B]'}>عربي</span>
            <span className="text-[#D4CBB8]">|</span>
            <span className={lang === 'en' ? 'text-[#14532D]' : 'text-[#8C857B]'}>EN</span>
          </button>
        </div>

        {/* Center: Brand Logo */}
        <Link className="flex items-center gap-2" to="/">
          <HilalLogo size={30}/>
          <span className="text-base font-extrabold tracking-tight text-[#14532D]">
            {isAr ? 'هلال' : 'HILAL'}
          </span>
        </Link>

        {/* End: Streak & Stats */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenStats}
            className="flex items-center gap-1 rounded-full bg-[#F6ECD4] px-2.5 py-1 text-xs font-bold text-[#9A6F18] transition hover:bg-[#EFE0BC]"
            title={isAr ? 'سلسلة الأيام' : 'Daily Streak'}
          >
            <Flame className="h-3.5 w-3.5 fill-[#C89B3C] text-[#C89B3C]"/>
            <span>{streak}</span>
          </button>
          <button
            onClick={onOpenStats}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2D9C8] bg-white text-[#1C1917] transition hover:border-[#14532D]"
            aria-label={isAr ? 'الإحصائيات' : 'Statistics'}
          >
            <BarChart3 className="h-4 w-4"/>
          </button>
        </div>
      </div>
    </header>
  );
}