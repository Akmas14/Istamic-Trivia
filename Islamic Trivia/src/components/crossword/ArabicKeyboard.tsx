import { Delete, ArrowLeftRight } from 'lucide-react';
import { Direction } from '../../types/puzzle';

interface ArabicKeyboardProps {
  direction: Direction;
  onKeyPress: (char: string) => void;
  onBackspace: () => void;
  onToggleDirection: () => void;
}

const ROW_1 = ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج'];
const ROW_2 = ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'];
const ROW_3 = ['ذ', 'د', 'ز', 'ر', 'و', 'ة', 'ظ', 'ء'];

export function ArabicKeyboard({
  direction,
  onKeyPress,
  onBackspace,
  onToggleDirection,
}: ArabicKeyboardProps) {
  return (
    <div
      dir="rtl"
      className="font-arabic w-full select-none rounded-t-2xl border-t border-[#E4DCCB] bg-[#F2ECE0] px-1.5 pt-2 pb-3"
    >
      {/* Row 1 */}
      <div className="mb-1.5 grid grid-cols-11 gap-1">
        {ROW_1.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onKeyPress(key)}
            className="flex h-11 items-center justify-center rounded-lg border-b-2 border-[#D6CDBA] bg-white text-base font-bold text-[#1C1917] shadow-2xs active:translate-y-0.5 active:bg-[#F6ECD4]"
          >
            {key}
          </button>
        ))}
      </div>

      {/* Row 2 */}
      <div className="mb-1.5 grid grid-cols-11 gap-1">
        {ROW_2.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onKeyPress(key)}
            className="flex h-11 items-center justify-center rounded-lg border-b-2 border-[#D6CDBA] bg-white text-base font-bold text-[#1C1917] shadow-2xs active:translate-y-0.5 active:bg-[#F6ECD4]"
          >
            {key}
          </button>
        ))}
      </div>

      {/* Row 3 */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleDirection}
          className="flex h-11 shrink-0 items-center justify-center gap-1 rounded-lg border-b-2 border-[#104123] bg-[#14532D] px-2.5 text-xs font-bold text-white active:translate-y-0.5"
          title="تغيير الاتجاه"
        >
          <ArrowLeftRight className="h-3.5 w-3.5"/>
          <span>{direction === 'across' ? 'أفقي' : 'عمودي'}</span>
        </button>

        <div className="grid flex-1 grid-cols-8 gap-1">
          {ROW_3.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onKeyPress(key)}
              className="flex h-11 items-center justify-center rounded-lg border-b-2 border-[#D6CDBA] bg-white text-base font-bold text-[#1C1917] shadow-2xs active:translate-y-0.5 active:bg-[#F6ECD4]"
            >
              {key}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onBackspace}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-b-2 border-[#C8BEAA] bg-[#E5DDD0] text-[#1C1917] active:translate-y-0.5"
          aria-label="حذف"
        >
          <Delete className="h-5 w-5"/>
        </button>
      </div>
    </div>
  );
}