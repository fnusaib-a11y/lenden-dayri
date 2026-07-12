const englishToBengaliMap: { [key: string]: string } = {
  '0': '০',
  '1': '১',
  '2': '২',
  '3': '৩',
  '4': '৪',
  '5': '৫',
  '6': '৬',
  '7': '৭',
  '8': '৮',
  '9': '৯',
  '.': '.',
};

const bengaliToEnglishMap: { [key: string]: string } = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
  '.': '.',
};

/**
 * Converts English digits in a string/number to Bengali digits.
 */
export function toBengaliDigit(value: number | string | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  return str
    .split('')
    .map((char) => englishToBengaliMap[char] ?? char)
    .join('');
}

/**
 * Converts Bengali digits in a string to English digits (useful for mathematical parses).
 */
export function toEnglishDigit(bnStr: string): string {
  return bnStr
    .split('')
    .map((char) => bengaliToEnglishMap[char] ?? char)
    .join('');
}

/**
 * Formats currency in standard style with Bengali digits.
 * e.g., 45500.00 => "৪৫৫০০.০ ৳"
 */
export function formatCurrency(num: number): string {
  // Matches exact visual style in screenshot : "16000.0৳" or "16000.0`
  const numString = num.toFixed(1);
  return toBengaliDigit(numString) + ' ৳';
}

/**
 * Simple sound synthesis for tap feedback (gives a mobile feedback vibe).
 */
export function playClickSound() {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
    gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.05);
  } catch (e) {
    // Audio context not allowed or supported yet (silent fail)
  }
}

/**
 * Returns Tailwind background classes matching selected themeColor.
 */
export type ThemeColor = 'EMERALD' | 'BLUE' | 'INDIGO' | 'ORANGE' | 'SLATE' | 'PREMIUM_BLUE' | 'TEAL' | 'MAROON';

export function getThemeBgClass(theme?: ThemeColor): string {
  switch (theme) {
    case 'PREMIUM_BLUE': return 'bg-gradient-to-r from-blue-700 via-blue-600 to-blue-700';
    case 'BLUE': return 'bg-blue-600';
    case 'INDIGO': return 'bg-indigo-600';
    case 'ORANGE': return 'bg-[#F59E0B]';
    case 'TEAL': return 'bg-[#00D4B2]';
    case 'MAROON': return 'bg-[#7F1D1D]';
    case 'SLATE': return 'bg-slate-800';
    case 'EMERALD':
    default: return 'bg-[#25A55B]';
  }
}

/**
 * Returns Tailwind border classes matching selected themeColor.
 */
export function getThemeBorderClass(theme?: ThemeColor): string {
  switch (theme) {
    case 'PREMIUM_BLUE': return 'border-blue-600';
    case 'BLUE': return 'border-blue-500';
    case 'INDIGO': return 'border-indigo-500';
    case 'ORANGE': return 'border-[#F59E0B]';
    case 'TEAL': return 'border-[#00D4B2]';
    case 'MAROON': return 'border-[#7F1D1D]';
    case 'SLATE': return 'border-slate-800';
    case 'EMERALD':
    default: return 'border-[#25A55B]';
  }
}

/**
 * Returns Tailwind border-2 border-theme/20 classes matching selected themeColor.
 */
export function getThemeBorderLightClass(theme?: ThemeColor): string {
  switch (theme) {
    case 'PREMIUM_BLUE': return 'border-yellow-400/30';
    case 'BLUE': return 'border-blue-500/20';
    case 'INDIGO': return 'border-indigo-500/20';
    case 'ORANGE': return 'border-[#F59E0B]/20';
    case 'TEAL': return 'border-[#00D4B2]/20';
    case 'MAROON': return 'border-[#7F1D1D]/20';
    case 'SLATE': return 'border-slate-800/20';
    case 'EMERALD':
    default: return 'border-[#25A55B]/20';
  }
}

/**
 * Returns Tailwind text classes matching selected themeColor.
 */
export function getThemeTextClass(theme?: ThemeColor): string {
  switch (theme) {
    case 'PREMIUM_BLUE': return 'text-blue-700';
    case 'BLUE': return 'text-blue-600';
    case 'INDIGO': return 'text-indigo-600';
    case 'ORANGE': return 'text-[#F59E0B]';
    case 'TEAL': return 'text-[#00D4B2]';
    case 'MAROON': return 'text-[#7F1D1D]';
    case 'SLATE': return 'text-slate-800';
    case 'EMERALD':
    default: return 'text-[#25A55B]';
  }
}

/**
 * Returns Tailwind hover background classes matching selected themeColor.
 */
export function getThemeHoverClass(theme?: ThemeColor): string {
  switch (theme) {
    case 'PREMIUM_BLUE': return 'hover:bg-blue-800';
    case 'BLUE': return 'hover:bg-blue-700';
    case 'INDIGO': return 'hover:bg-indigo-700';
    case 'ORANGE': return 'hover:bg-amber-700';
    case 'TEAL': return 'hover:bg-[#02c0a1]';
    case 'MAROON': return 'hover:bg-red-800';
    case 'SLATE': return 'hover:bg-slate-900';
    case 'EMERALD':
    default: return 'hover:bg-emerald-700';
  }
}

/**
 * Returns Tailwind selection/light classes matching selected themeColor.
 */
export function getThemeLightBgClass(theme?: ThemeColor): string {
  switch (theme) {
    case 'PREMIUM_BLUE': return 'bg-blue-50/90 text-blue-800 border-l-4 border-yellow-400';
    case 'BLUE': return 'bg-blue-50 text-blue-700';
    case 'INDIGO': return 'bg-indigo-50 text-indigo-700';
    case 'ORANGE': return 'bg-amber-50 text-amber-700';
    case 'TEAL': return 'bg-teal-50 text-teal-700';
    case 'MAROON': return 'bg-rose-50 text-red-800';
    case 'SLATE': return 'bg-slate-100 text-slate-800';
    case 'EMERALD':
    default: return 'bg-emerald-50 text-[#25A55B]';
  }
}

