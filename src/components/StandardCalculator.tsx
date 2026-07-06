import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Delete, History, Copy, Check, Trash2, 
  Sparkles, Info 
} from 'lucide-react';
import { playClickSound } from '../utils';

interface CalculationLog {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export default function StandardCalculator({ onBack }: { onBack: () => void }) {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [livePreview, setLivePreview] = useState('');
  const [copied, setCopied] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyList, setHistoryList] = useState<CalculationLog[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('lenden_calc_history');
      if (stored) {
        setHistoryList(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load calculation history:", e);
    }
  }, []);

  // Save history to localStorage
  const saveHistory = (newList: CalculationLog[]) => {
    setHistoryList(newList);
    try {
      localStorage.setItem('lenden_calc_history', JSON.stringify(newList));
    } catch (e) {
      console.error("Failed to save calculation history:", e);
    }
  };

  const keys = [
    ['C', '(', ')', '÷'],
    ['৭', '৮', '৯', '×'],
    ['৪', '৫', '৬', '−'],
    ['১', '২', '৩', '+'],
    ['০০', '০', '.', '%'],
    ['+/-', '⌫', '📋', '=']
  ];

  // Helper mapping English numbers to Bengali digits
  const toBengaliDigit = (value: number | string | undefined | null): string => {
    if (value === undefined || value === null) return '';
    const str = String(value);
    const map: { [key: string]: string } = {
      '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
      '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
      '.': '.'
    };
    return str.split('').map(char => map[char] ?? char).join('');
  };

  // Indian/Bengali grouping comma formatting (e.g. 12,34,567.50)
  const formatNumberToBengali = (numStr: string): string => {
    if (!numStr || numStr === 'ভুল সমীকরণ' || numStr === 'Error') return numStr;
    
    // Split integer and decimal parts
    const parts = numStr.split('.');
    let integerPart = parts[0];
    const decimalPart = parts[1];
    
    // Indian grouping (last 3, then groups of 2)
    let lastThree = integerPart.substring(integerPart.length - 3);
    const otherParts = integerPart.substring(0, integerPart.length - 3);
    if (otherParts !== '') {
      lastThree = ',' + lastThree;
    }
    const formattedInteger = otherParts.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
    
    let formatted = formattedInteger;
    if (decimalPart !== undefined) {
      formatted += '.' + decimalPart;
    }
    
    return toBengaliDigit(formatted);
  };

  // Convert Bengali digits in expression to English and compute
  const evaluateExpression = (exp: string): string => {
    if (!exp.trim()) return '';
    
    let raw = exp;
    const mapObj: { [key: string]: string } = {
      '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5',
      '৬': '6', '৭': '7', '৮': '8', '৯': '9', '০': '0',
      '×': '*', '÷': '/', '−': '-'
    };
    raw = raw.replace(/[১-৯০×÷−]/g, m => mapObj[m] || m);

    let processed = raw;
    
    // Resolve percentage addition/subtraction, e.g., "500 - 10%"
    const percentAddSubRegex = /(\d+(?:\.\d+)?)\s*([\+\-])\s*(\d+(?:\.\d+)?)\s*%/g;
    while (percentAddSubRegex.test(processed)) {
      processed = processed.replace(percentAddSubRegex, (_, a, op, b) => {
        const factor = op === '+' ? `(1 + ${b}/100)` : `(1 - ${b}/100)`;
        return `(${a} * ${factor})`;
      });
    }

    // Resolve percentage multiplication/division, e.g., "500 * 10%"
    const percentMulDivRegex = /(\d+(?:\.\d+)?)\s*([\*\/])\s*(\d+(?:\.\d+)?)\s*%/g;
    while (percentMulDivRegex.test(processed)) {
      processed = processed.replace(percentMulDivRegex, (_, a, op, b) => {
        return `(${a} ${op} (${b}/100))`;
      });
    }

    // Standalone percentage, e.g., "25%"
    processed = processed.replace(/(\d+(?:\.\d+)?)\s*%/g, "($1/100)");

    try {
      // Safe context-free evaluation
      const res = Function(`"use strict"; return (${processed})`)();
      if (res === undefined || isNaN(res) || !isFinite(res)) {
        return 'Error';
      }
      const rounded = Math.round(res * 10000) / 10000;
      return String(rounded);
    } catch (err) {
      return 'Error';
    }
  };

  // Live preview effect
  useEffect(() => {
    if (!expression) {
      setLivePreview('');
      return;
    }
    // Only attempt evaluating if there's operators or expression looks complete
    const lastChar = expression[expression.length - 1];
    if (['+', '−', '×', '÷', '(', '.'].includes(lastChar)) {
      return; // Do not evaluate half-typed operators
    }
    const evalResult = evaluateExpression(expression);
    if (evalResult && evalResult !== 'Error') {
      setLivePreview(evalResult);
    } else {
      setLivePreview('');
    }
  }, [expression]);

  const handlePress = (char: string) => {
    playClickSound();
    
    if (char === 'C') {
      setExpression('');
      setResult('');
      setLivePreview('');
    } else if (char === '⌫') {
      setExpression(prev => prev.slice(0, -1));
    } else if (char === '০০') {
      setExpression(prev => prev + '০০');
    } else if (char === '+/-') {
      // Toggle sign of last number
      const match = expression.match(/(-?[১-৯০০\d\.]+)$/);
      if (match) {
        const lastNumber = match[1];
        let toggledNumber = '';
        if (lastNumber.startsWith('-')) {
          toggledNumber = lastNumber.slice(1);
        } else {
          toggledNumber = '-' + lastNumber;
        }
        setExpression(prev => prev.slice(0, -lastNumber.length) + toggledNumber);
      }
    } else if (char === '📋') {
      handleCopyToClipboard();
    } else if (char === '=') {
      if (!expression) return;
      const evalResult = evaluateExpression(expression);
      if (evalResult && evalResult !== 'Error') {
        const formattedRes = formatNumberToBengali(evalResult);
        setResult(formattedRes);
        
        // Add to history
        const newLog: CalculationLog = {
          id: Date.now().toString(),
          expression: expression,
          result: formattedRes,
          timestamp: new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })
        };
        const updatedHistory = [newLog, ...historyList].slice(0, 20);
        saveHistory(updatedHistory);
      } else {
        setResult('ভুল সমীকরণ');
      }
    } else {
      // Append character to expression
      setExpression(prev => {
        // Prevent typing multiple points
        if (char === '.' && prev.endsWith('.')) return prev;
        return prev + char;
      });
    }
  };

  const handleCopyToClipboard = () => {
    const valueToCopy = result || (livePreview ? formatNumberToBengali(livePreview) : '');
    if (!valueToCopy) return;
    
    navigator.clipboard.writeText(valueToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(err => {
      console.error("Failed to copy result:", err);
    });
  };

  const handleHistoryItemClick = (log: CalculationLog) => {
    playClickSound();
    setExpression(log.expression);
    setResult(log.result);
    setIsHistoryOpen(false);
  };

  const handleClearHistory = () => {
    playClickSound();
    if (confirm('আপনি কি হিসাবের ইতিহাস মুছে ফেলতে চান?')) {
      saveHistory([]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 select-none text-white relative overflow-hidden">
      {/* Curved Header / AppBar */}
      <div className="bg-primary-green px-4 pt-4 pb-5 text-white rounded-b-[24px] shadow-lg shrink-0 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <button 
            onClick={onBack} 
            className="p-1.5 hover:bg-emerald-700/50 rounded-full transition-all active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-left">
            <span className="font-extrabold text-base block tracking-wide">পেশাদার হিসাব ক্যালকুলেটর</span>
            <span className="text-[10px] text-emerald-100 font-semibold block">লেনদেন ও ব্যবসার দ্রুত হিসাব</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => { playClickSound(); setIsHistoryOpen(!isHistoryOpen); }}
            className={`p-2 rounded-xl transition-all flex items-center gap-1 text-[11px] font-bold ${isHistoryOpen ? 'bg-emerald-700 text-white shadow-inner' : 'bg-emerald-700/30 text-emerald-100 hover:bg-emerald-700/50'}`}
          >
            <History className="w-4 h-4" />
            <span>ইতিহাস</span>
          </button>
        </div>
      </div>

      {/* Main Container containing Calculator Display and Keyboard */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        
        {/* Output Console Screen - Styled beautifully with modern neon glass-like effects */}
        <div className="flex-1 p-5 flex flex-col justify-end text-right space-y-2 bg-gradient-to-b from-slate-950/20 to-slate-950/60 border-b border-slate-800/50 relative">
          
          {/* Subtle logo bg */}
          <div className="absolute top-4 left-4 flex items-center gap-1 opacity-15 text-white">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[10px] font-black uppercase tracking-wider font-mono">pipilika lab's</span>
          </div>

          {/* Copy Toast feedback */}
          {copied && (
            <div className="absolute top-4 right-4 bg-emerald-500 text-white font-extrabold text-[10px] px-3 py-1 rounded-full shadow-lg flex items-center gap-1 animate-bounce">
              <Check className="w-3.5 h-3.5" />
              <span>কপি করা হয়েছে!</span>
            </div>
          )}

          {/* Equation Expression */}
          <div className="text-slate-400 text-lg font-mono tracking-wider break-all min-h-[1.5rem] overflow-x-auto whitespace-nowrap scrollbar-none scroll-smooth">
            {expression || '০'}
          </div>
          
          {/* Real-time Live Preview under the equation */}
          {livePreview && !result && (
            <div className="text-emerald-400/70 text-sm font-bold tracking-wide animate-pulse">
              = {formatNumberToBengali(livePreview)}
            </div>
          )}

          {/* Final Comma-formatted Result */}
          <div className="text-white text-3xl font-black font-sans leading-none tracking-wide break-all min-h-[2.5rem] flex items-center justify-end gap-2.5">
            {result ? (
              <>
                <span className="text-emerald-400 font-extrabold">{result}</span>
                <button 
                  onClick={handleCopyToClipboard} 
                  title="Copy result"
                  className="p-1 text-slate-400 hover:text-emerald-400 active:scale-90 transition-all rounded-md bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </>
            ) : (
              <span className="text-slate-500">০</span>
            )}
          </div>
        </div>

        {/* Professional Heavy-duty Keypad */}
        <div className="bg-slate-950/90 p-4 shrink-0 space-y-2 pb-6">
          {keys.map((row, rIdx) => (
            <div key={rIdx} className="grid grid-cols-4 gap-2">
              {row.map((btn) => {
                let btnStyle = "bg-slate-850 hover:bg-slate-800 text-slate-100 text-lg font-black py-3.5 rounded-2xl flex items-center justify-center active:scale-95 hover:brightness-110 transition-all font-sans border border-slate-800/40 shadow-xs";
                
                // Color coding for clear, equals, operators, memory
                if (btn === 'C') {
                  btnStyle = "bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 hover:text-rose-400 text-lg font-black py-3.5 rounded-2xl flex items-center justify-center active:scale-95 transition-all text-center border border-rose-500/20 shadow-inner";
                } else if (btn === '=') {
                  btnStyle = "bg-primary-green hover:bg-emerald-600 text-white text-xl font-black py-3.5 rounded-2xl flex items-center justify-center active:scale-95 transition-all text-center shadow-md shadow-emerald-950/40 border border-emerald-500/30";
                } else if (['+', '−', '×', '÷', '(', ')', '%'].includes(btn)) {
                  btnStyle = "bg-slate-800/80 text-emerald-450 hover:bg-slate-850 hover:text-emerald-400 text-lg font-black py-3.5 rounded-2xl flex items-center justify-center active:scale-95 transition-all text-center border border-slate-700/30 shadow-xs";
                } else if (btn === '📋') {
                  btnStyle = "bg-slate-800/50 hover:bg-slate-800 text-slate-300 text-base py-3.5 rounded-2xl flex items-center justify-center active:scale-95 transition-all border border-slate-800";
                } else if (btn === '⌫') {
                  btnStyle = "bg-slate-800/80 text-amber-500 hover:bg-slate-800 hover:text-amber-400 text-lg py-3.5 rounded-2xl flex items-center justify-center active:scale-95 transition-all border border-slate-700/30";
                } else if (btn === '+/-') {
                  btnStyle = "bg-slate-800/50 hover:bg-slate-800 text-slate-300 text-base py-3.5 rounded-2xl flex items-center justify-center active:scale-95 transition-all border border-slate-800";
                }

                return (
                  <button
                    key={btn}
                    onClick={() => handlePress(btn)}
                    className={btnStyle}
                  >
                    {btn === '⌫' ? (
                      <Delete className="w-5 h-5" />
                    ) : (
                      btn
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Collapsible Slide-over History Panel */}
        {isHistoryOpen && (
          <div className="absolute inset-y-0 right-0 w-3/4 max-w-[280px] bg-slate-900 border-l border-slate-800 shadow-2xl z-20 flex flex-col animate-slide-in">
            {/* Header */}
            <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold text-xs">
                <History className="w-4 h-4" />
                <span>হিসাবের ইতিহাস</span>
              </div>
              <div className="flex items-center gap-1">
                {historyList.length > 0 && (
                  <button 
                    onClick={handleClearHistory}
                    title="Clear All History"
                    className="p-1 hover:bg-rose-500/20 text-slate-400 hover:text-rose-500 rounded-md transition-all active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button 
                  onClick={() => setIsHistoryOpen(false)}
                  className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-white text-[11px] font-bold"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {historyList.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-500 space-y-1">
                  <Info className="w-8 h-8 text-slate-650" />
                  <p className="text-[11px] font-semibold leading-relaxed">কোনো হিসাবের ইতিহাস নেই। নতুন হিসাব করলে তা এখানে দেখতে পাবেন।</p>
                </div>
              ) : (
                historyList.map((log) => (
                  <div 
                    key={log.id} 
                    onClick={() => handleHistoryItemClick(log)}
                    className="p-2.5 bg-slate-950/40 hover:bg-slate-950 border border-slate-800/60 rounded-xl cursor-pointer text-left transition-all active:scale-[0.98] group relative"
                  >
                    <span className="absolute right-2 top-2 text-[8px] text-slate-500 font-mono">{log.timestamp}</span>
                    <div className="text-[11px] text-slate-400 font-mono truncate max-w-[85%] pr-4 break-all">
                      {log.expression}
                    </div>
                    <div className="text-[13px] text-emerald-400 font-extrabold mt-1 truncate">
                      = {log.result}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Hint */}
            <div className="p-3 bg-slate-950/20 border-t border-slate-800/60 text-[9px] text-slate-500 text-center leading-relaxed">
              যেকোনো হিসাবের উপর ট্যাপ করলে সেটি ক্যালকুলেটরে পুনরায় লোড হবে।
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
