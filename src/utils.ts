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
