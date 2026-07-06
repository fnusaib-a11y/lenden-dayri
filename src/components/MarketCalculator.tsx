import React, { useState } from 'react';
import { ArrowLeft, RefreshCw, ShoppingCart, HelpCircle } from 'lucide-react';
import { toBengaliDigit, playClickSound, toEnglishDigit } from '../utils';

export default function MarketCalculator({ onBack }: { onBack: () => void }) {
  // Active focused cell: 
  // 'kgPrice1' = Row 1 price, 'grams' = Row 1 grams
  // 'kgPrice2' = Row 2 price, 'taka' = Row 2 budget
  const [focusedCell, setFocusedCell] = useState<'kgPrice1' | 'grams' | 'kgPrice2' | 'taka'>('kgPrice1');

  const [kgPrice1, setKgPrice1] = useState<string>('৯৫০');
  const [grams, setGrams] = useState<string>('৭২০');

  const [kgPrice2, setKgPrice2] = useState<string>('৬৩০');
  const [taka, setTaka] = useState<string>('৭৫');

  // Clear focus cell or active value
  const handleKeypadPress = (key: string) => {
    playClickSound();

    let setter: React.Dispatch<React.SetStateAction<string>>;
    let currentVal: string;

    if (focusedCell === 'kgPrice1') {
      setter = setKgPrice1;
      currentVal = kgPrice1;
    } else if (focusedCell === 'grams') {
      setter = setGrams;
      currentVal = grams;
    } else if (focusedCell === 'kgPrice2') {
      setter = setKgPrice2;
      currentVal = kgPrice2;
    } else {
      setter = setTaka;
      currentVal = taka;
    }

    if (key === 'C') {
      setter('');
    } else if (key === '=') {
      // De-focus or move to next
      if (focusedCell === 'kgPrice1') setFocusedCell('grams');
      else if (focusedCell === 'grams') setFocusedCell('kgPrice2');
      else if (focusedCell === 'kgPrice2') setFocusedCell('taka');
      else setFocusedCell('kgPrice1');
    } else {
      // Avoid starting with multiple zeros unless decimals
      if (currentVal === '০' && key !== '.') {
        setter(key);
      } else {
        setter(currentVal + key);
      }
    }
  };

  // Safe float parsing helper
  const calculateResult1 = () => {
    const p = parseFloat(toEnglishDigit(kgPrice1)) || 0;
    const g = parseFloat(toEnglishDigit(grams)) || 0;
    const result = (p / 1000) * g;
    return result % 1 === 0 ? result.toFixed(0) : result.toFixed(1);
  };

  const calculateResult2 = () => {
    const p = parseFloat(toEnglishDigit(kgPrice2)) || 0;
    const t = parseFloat(toEnglishDigit(taka)) || 0;
    if (p === 0) return '০';
    const result = (t / p) * 1000;
    return result.toFixed(4); // Shows 4 decimal places like "১১৯.০৪৭৬" in screenshot!
  };

  const keypadLayout = [
    ['৭', '৮', '৯'],
    ['৪', '৫', '৬'],
    ['১', '২', '৩'],
    ['C', '০', '='],
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* App Bar */}
      <div className="bg-primary-green px-4 py-3 text-white flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="p-1 hover:bg-emerald-700/50 rounded-full transition-all active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-lg tracking-wide">বাজার ক্যালকুলেটর</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => {
              setKgPrice1('৯৫০');
              setGrams('৭২০');
              setKgPrice2('৬৩০');
              setTaka('৭৫');
            }}
            className="p-1.5 bg-emerald-700/30 hover:bg-emerald-700/50 rounded-full transition-all"
            title="রিসেট করুন"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Scrollable */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4">
        {/* Banner Explainer */}
        <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl text-xs text-primary-green flex items-start gap-2 leading-relaxed">
          <ShoppingCart className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <span className="font-semibold">বাজার করার সময় সঠিক হিসেব রাখুন:</span> নিচে হলুদ আকৃতির কোষে ক্লিক করে কাস্টম কীপ্যাড দিয়ে সংখ্যা পূরণ করুন। সূত্র স্বয়ংক্রিয়ভাবে হিসাব মেলাবে।
          </div>
        </div>

        {/* Calculation Block 1: দাম থেকে মোট মূল্য */}
        <div className="bg-white border-2 border-primary-green/20 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-primary-green/10 text-emerald-900 text-center font-semibold text-sm py-1.5 border-b border-primary-green/20">
            সমীকরণ ১: ওজন অনুযায়ী দাম নির্ণয়
          </div>
          
          <div className="grid grid-cols-3 divide-x divide-primary-green/20">
            {/* Cell 1: 1 kg price */}
            <div 
              onClick={() => { playClickSound(); setFocusedCell('kgPrice1'); }}
              className={`p-2 cursor-pointer transition-all ${
                focusedCell === 'kgPrice1' ? 'bg-amber-50/70 scale-[0.98]' : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="bg-primary-green text-center text-white py-1 text-xs font-medium rounded-t-lg">
                ১ কেজির দাম
              </div>
              <div className="border border-t-0 border-primary-green rounded-b-lg text-center py-3">
                <span className="font-mono text-xl font-bold text-slate-800">
                  {kgPrice1 || <span className="text-slate-300">০</span>}
                </span>
                <span className="text-[10px] text-slate-500 ml-1 block">টাকা</span>
              </div>
            </div>

            {/* Cell 2: weight in grams */}
            <div 
              onClick={() => { playClickSound(); setFocusedCell('grams'); }}
              className={`p-2 cursor-pointer transition-all ${
                focusedCell === 'grams' ? 'bg-amber-50/70 scale-[0.98]' : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="bg-primary-green text-center text-white py-1 text-xs font-medium rounded-t-lg">
                কত গ্রাম কিনব
              </div>
              <div className="border border-t-0 border-primary-green rounded-b-lg text-center py-3">
                <span className="font-mono text-xl font-bold text-slate-800">
                  {grams || <span className="text-slate-300">০</span>}
                </span>
                <span className="text-[10px] text-slate-500 ml-1 block">গ্রাম</span>
              </div>
            </div>

            {/* Cell 3: Total Price Output */}
            <div className="p-2 bg-emerald-50/50">
              <div className="bg-primary-green text-center text-white py-1 text-xs font-medium rounded-t-lg">
                মোট দাম
              </div>
              <div className="border border-t-0 border-primary-green rounded-b-lg text-center py-3 bg-white">
                <span className="font-mono text-xl font-black text-emerald-600">
                  {toBengaliDigit(calculateResult1())}
                </span>
                <span className="text-[10px] text-emerald-600 font-semibold ml-1 block">টাকা</span>
              </div>
            </div>
          </div>
        </div>

        {/* Calculation Block 2: টাকার পরিমাপ থেকে মোট গ্রাম */}
        <div className="bg-white border-2 border-primary-green/20 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-primary-green/10 text-emerald-900 text-center font-semibold text-sm py-1.5 border-b border-primary-green/20">
            সমীকরণ ২: টাকা অনুযায়ী ওজন নির্ণয়
          </div>
          
          <div className="grid grid-cols-3 divide-x divide-primary-green/20">
            {/* Cell 4: 1 kg price for row 2 */}
            <div 
              onClick={() => { playClickSound(); setFocusedCell('kgPrice2'); }}
              className={`p-2 cursor-pointer transition-all ${
                focusedCell === 'kgPrice2' ? 'bg-amber-50/70 scale-[0.98]' : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="bg-primary-green text-center text-white py-1 text-xs font-medium rounded-t-lg">
                ১ কেজির দাম
              </div>
              <div className="border border-t-0 border-primary-green rounded-b-lg text-center py-3">
                <span className="font-mono text-xl font-bold text-slate-800">
                  {kgPrice2 || <span className="text-slate-300">০</span>}
                </span>
                <span className="text-[10px] text-slate-500 ml-1 block">টাকা</span>
              </div>
            </div>

            {/* Cell 5: কত টাকার কিনব */}
            <div 
              onClick={() => { playClickSound(); setFocusedCell('taka'); }}
              className={`p-2 cursor-pointer transition-all ${
                focusedCell === 'taka' ? 'bg-amber-50/70 scale-[0.98]' : 'bg-white hover:bg-slate-50'
              }`}
            >
              <div className="bg-primary-green text-center text-white py-1 text-xs font-medium rounded-t-lg">
                কত টাকার কিনব
              </div>
              <div className="border border-t-0 border-primary-green rounded-b-lg text-center py-3">
                <span className="font-mono text-xl font-bold text-slate-800">
                  {taka || <span className="text-slate-300">০</span>}
                </span>
                <span className="text-[10px] text-slate-500 ml-1 block">টাকা</span>
              </div>
            </div>

            {/* Cell 6: Total Weight Output (e.g. 119.0476) */}
            <div className="p-2 bg-emerald-50/50">
              <div className="bg-primary-green text-center text-white py-1 text-xs font-medium rounded-t-lg">
                মোট গ্রাম
              </div>
              <div className="border border-t-0 border-primary-green rounded-b-lg text-center py-3 bg-white">
                <span className="font-mono text-[14px] font-black text-emerald-600 break-all leading-tight">
                  {toBengaliDigit(calculateResult2())}
                </span>
                <span className="text-[10px] text-emerald-600 font-semibold ml-1 block">গ্রাম</span>
              </div>
            </div>
          </div>
        </div>

        {/* Custom Screen Calculator Keypad */}
        <div className="bg-slate-100 p-2.5 rounded-2xl border border-slate-200">
          <div className="grid grid-cols-3 gap-2">
            {keypadLayout.map((row) =>
              row.map((btn) => {
                let btnStyle = "bg-primary-green text-white text-xl font-bold py-3.5 rounded-xl shadow-sm hover:brightness-95 active:scale-95 transition-all text-center";
                if (btn === 'C') {
                  btnStyle = "bg-accent-red text-white text-xl font-bold py-3.5 rounded-xl shadow-sm hover:brightness-95 active:scale-95 transition-all text-center";
                } else if (btn === '=') {
                  btnStyle = "bg-emerald-600 text-white text-xl font-bold py-3.5 rounded-xl shadow-sm hover:brightness-95 active:scale-95 transition-all text-center";
                }
                return (
                  <button
                    key={btn}
                    onClick={() => handleKeypadPress(btn)}
                    className={btnStyle}
                  >
                    {btn}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
