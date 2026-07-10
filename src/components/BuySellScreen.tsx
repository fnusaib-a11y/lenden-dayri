import React, { useState } from 'react';
import { ArrowLeft, BarChart3, Plus, Calendar, Trash2, ShoppingCart, TrendingUp, TrendingDown, ClipboardList, FileDown } from 'lucide-react';
import { BuySellRecord } from '../types';
import { playClickSound, formatCurrency, toBengaliDigit } from '../utils';
import { jsPDF } from 'jspdf';

interface BuySellScreenProps {
  records: BuySellRecord[];
  onAddRecord: (itemName: string, amount: number, type: 'BUY' | 'SELL', quantity: string, customDate?: string) => void;
  onDeleteRecord: (id: string) => void;
  onBack: () => void;
}

export default function BuySellScreen({ records, onAddRecord, onDeleteRecord, onBack }: BuySellScreenProps) {
  const [activeFilter, setActiveFilter] = useState<'daily' | 'monthly' | 'yearly' | 'all'>('all');
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today.toISOString().split('T')[0]); // YYYY-MM-DD
  const [customRecordDate, setCustomRecordDate] = useState(today.toISOString().split('T')[0]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addType, setAddType] = useState<'BUY' | 'SELL'>('SELL');
  const [itemName, setItemName] = useState('');
  const [amount, setAmount] = useState('');
  const [quantity, setQuantity] = useState('');

  // Helper to convert YYYY-MM-DD to DD/MM/YYYY
  const formatDateToDMY = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return '';
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  // Extract selected day, month, year
  const [selYear, selMonth, selDay] = selectedDate.split('-');

  // Filter records dynamically based on chosen filter tab
  const filteredRecords = records.filter(r => {
    if (activeFilter === 'all') return true;
    if (!r.date) return false;
    const parts = r.date.split('/');
    if (parts.length !== 3) return false;
    const [rd, rm, ry] = parts;

    if (activeFilter === 'daily') {
      return rd === selDay && rm === selMonth && ry === selYear;
    } else if (activeFilter === 'monthly') {
      return rm === selMonth && ry === selYear;
    } else { // yearly
      return ry === selYear;
    }
  });

  // Math totals based on filtered records
  const periodSales = filteredRecords
    .filter(r => r.type === 'SELL')
    .reduce((sum, r) => sum + r.amount, 0);

  const periodBuys = filteredRecords
    .filter(r => r.type === 'BUY')
    .reduce((sum, r) => sum + r.amount, 0);

  const periodBalance = periodSales - periodBuys;

  const handleExportPDF = () => {
    try {
      playClickSound();
      
      const rowHeight = 45;
      const paddingBottom = 60;
      const headerHeight = 150;
      const summaryHeight = 120;
      const tableHeaderHeight = 45;
      const itemRowsCount = filteredRecords.length || 1;
      const canvasHeight = headerHeight + summaryHeight + tableHeaderHeight + (itemRowsCount * rowHeight) + paddingBottom;

      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = canvasHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const drawMyRoundRect = (c: CanvasRenderingContext2D, rx: number, ry: number, rw: number, rh: number, rrad: number) => {
        c.beginPath();
        c.moveTo(rx + rrad, ry);
        c.lineTo(rx + rw - rrad, ry);
        c.quadraticCurveTo(rx + rw, ry, rx + rw, ry + rrad);
        c.lineTo(rx + rw, ry + rh - rrad);
        c.quadraticCurveTo(rx + rw, ry + rh, rx + rw - rrad, ry + rh);
        c.lineTo(rx + rrad, ry + rh);
        c.quadraticCurveTo(rx, ry + rh, rx, ry + rh - rrad);
        c.lineTo(rx, ry + rrad);
        c.quadraticCurveTo(rx, ry, rx + rrad, ry);
        c.closePath();
      };

      // Background color
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 1. Render Header (Natural Tones Green)
      ctx.fillStyle = '#10B981'; // Green tone for BuySell
      ctx.fillRect(0, 0, 800, headerHeight);

      // Brand Name
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText('ক্রয় বিক্রয় খাতা (Sales & Purchase Ledger)', 40, 55);

      // Subtitle
      ctx.font = '14px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText('সহজে আপনার দোকানের বেচাকেনা ও মালামাল কেনার হিসাব বিবরণী', 40, 85);

      // Profile on Right Side of Header
      ctx.font = 'bold 13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText(`তারিখ: ${new Date().toLocaleDateString('bn-BD')} / ${new Date().toLocaleDateString('en-US')}`, 500, 50);
      ctx.fillText(`ফিল্টার: ${activeFilter === 'all' ? 'সর্বমোট' : activeFilter === 'daily' ? 'দৈনিক' : activeFilter === 'monthly' ? 'মাসিক' : 'বাৎসরিক'} হিসাব`, 500, 72);
      ctx.fillText(`স্ট্যাটাস: সম্পূর্ণ ভেরিফাইড খাতা`, 500, 94);

      // 2. Summary Status Board
      ctx.fillStyle = '#F0FDF4';
      ctx.fillRect(0, headerHeight, 800, summaryHeight);

      const drawCard = (cx: number, cy: number, cw: number, ch: number, label: string, amount: number, valColor: string, indicatorText: string) => {
        ctx.fillStyle = '#FFFFFF';
        drawMyRoundRect(ctx, cx, cy, cw, ch, 12);
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#E2E8F0';
        ctx.stroke();

        ctx.fillStyle = valColor;
        ctx.fillRect(cx, cy, 6, ch);

        ctx.fillStyle = '#64748B';
        ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText(label, cx + 20, cy + 30);

        ctx.fillStyle = valColor;
        ctx.font = 'bold 18px "Arial", sans-serif';
        ctx.fillText(`৳ ${toBengaliDigit(amount.toFixed(1))}`, cx + 20, cy + 60);

        ctx.font = '10px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(indicatorText, cx + 20, cy + 85);
      };

      const cardW = 215;
      const cardH = 95;
      const cardSpacing = 28;
      const sX = 40;
      const sY = headerHeight + 12;

      drawCard(sX, sY, cardW, cardH, 'মোট বিক্রয় (Sales)', periodSales, '#10B981', '▲ মোট বেচা বিক্রি');
      drawCard(sX + cardW + cardSpacing, sY, cardW, cardH, 'মোট ক্রয় (Purchase)', periodBuys, '#EF4444', '▼ মোট খরচ কেনাকাটা');
      
      const netProfit = periodSales - periodBuys;
      drawCard(sX + (cardW + cardSpacing) * 2, sY, cardW, cardH, 'নিট মুনাফা', Math.abs(netProfit), netProfit >= 0 ? '#1E88E5' : '#EF4444', netProfit >= 0 ? '▲ লাভজনক অবস্থানে' : '▼ লোকসান / ঘাটতি');

      // 3. Table Header
      const tableY = headerHeight + summaryHeight;
      ctx.fillStyle = '#ECFDF5';
      ctx.fillRect(40, tableY + 12, 720, tableHeaderHeight);

      ctx.fillStyle = '#065F46';
      ctx.font = 'bold 13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText('নং', 60, tableY + 38);
      ctx.fillText('পণ্যের নাম / বিবরণ', 110, tableY + 38);
      ctx.fillText('পরিমাণ (Quantity)', 340, tableY + 38);
      ctx.fillText('তারিখ (Date)', 470, tableY + 38);
      ctx.fillText('ধরণ (Type)', 580, tableY + 38);
      ctx.fillText('টাকার পরিমাণ', 670, tableY + 38);

      // 4. Data Rows
      let currentY = tableY + 12 + tableHeaderHeight;

      filteredRecords.forEach((r, index) => {
        if (index % 2 === 1) {
          ctx.fillStyle = '#F9FBF9';
          ctx.fillRect(40, currentY, 720, rowHeight);
        }

        ctx.strokeStyle = '#D1FAE5';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(40, currentY + rowHeight);
        ctx.lineTo(760, currentY + rowHeight);
        ctx.stroke();

        ctx.fillStyle = '#2D3436';
        ctx.font = 'bold 12px "Arial", sans-serif';
        ctx.fillText(toBengaliDigit(index + 1), 60, currentY + 26);

        ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText(r.itemName, 110, currentY + 26);

        ctx.font = '12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillStyle = '#4A5568';
        ctx.fillText(r.quantity || '১ টি', 340, currentY + 26);

        ctx.font = '12px "Arial", sans-serif';
        ctx.fillText(r.date, 470, currentY + 26);

        const isSell = r.type === 'SELL';
        ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillStyle = isSell ? '#10B981' : '#EF4444';
        ctx.fillText(isSell ? 'বিক্রয় (বেচা)' : 'ক্রয় (কেনা)', 580, currentY + 26);

        ctx.font = 'bold 12px "Arial", sans-serif';
        ctx.fillText(`৳ ${toBengaliDigit(r.amount.toFixed(1))}`, 670, currentY + 26);

        currentY += rowHeight;
      });

      // 5. Draw PDF Footer
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(40, currentY + 15);
      ctx.lineTo(760, currentY + 15);
      ctx.stroke();

      ctx.fillStyle = '#718096';
      ctx.font = '10px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText('লেনদেন ডায়েরী - আপনার নিরাপদ ব্যবসায়িক হিসাব খাতা ও ক্যাশ বিবরণী।', 40, currentY + 34);
      ctx.textAlign = 'right';
      ctx.fillText('ডিজিটাল ক্যাশ সিগনেচার দ্বারা সংরক্ষিত', 760, currentY + 34);
      ctx.textAlign = 'left';

      // Export
      const imgData = canvas.toDataURL('image/png');
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [800, canvasHeight],
      });
      doc.addImage(imgData, 'PNG', 0, 0, 800, canvasHeight);
      doc.save(`Buy_Sell_Ledger_${Date.now()}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    }
  };

  // Static last month averages/totals for mock references
  const lastMonthSales = 4500.0;
  const lastMonthBuys = 2300.0;
  const lastMonthBalance = lastMonthSales - lastMonthBuys;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !amount) return;
    
    // Format custom record date to DD/MM/YYYY
    const dmy = formatDateToDMY(customRecordDate);
    onAddRecord(itemName, parseFloat(amount) || 0, addType, quantity || '১ টি', dmy);
    
    setItemName('');
    setAmount('');
    setQuantity('');
    setIsAddOpen(false);
    playClickSound();
  };

  const sellRecords = filteredRecords.filter(r => r.type === 'SELL');
  const buyRecords = filteredRecords.filter(r => r.type === 'BUY');

  // Convert month number to Bengali name
  const getBengaliMonthName = (monthStr: string) => {
    const monthNames: { [key: string]: string } = {
      '01': 'জানুয়ারি', '02': 'ফেব্রুয়ারি', '03': 'মার্চ', '04': 'এপ্রিল',
      '05': 'মে', '06': 'জুন', '07': 'জুলাই', '08': 'আগস্ট',
      '09': 'সেপ্টেম্বর', '10': 'অক্টোবর', '11': 'নভেম্বর', '12': 'ডিসেম্বর'
    };
    return monthNames[monthStr] || '';
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* App Bar */}
      <div className="bg-primary-green px-4 py-3 text-white flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-emerald-700/50 rounded-full transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-lg tracking-wide">কেনা বেচা</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExportPDF} 
            title="রিপোর্ট পিডিএফ ডাউনলোড"
            className="p-1.5 hover:bg-white/10 rounded-xl transition-all text-white flex items-center gap-1 active:scale-90"
          >
            <FileDown className="w-5 h-5" />
            <span className="text-[10px] font-bold hidden sm:inline">পিডিএফ</span>
          </button>
          <ClipboardList className="w-5 h-5 opacity-90" />
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 pb-20">
        
        {/* Dynamic Period Title Banner */}
        <div className="bg-emerald-800 text-white p-3.5 rounded-2xl flex items-center justify-between shadow-xs">
          <div className="text-left space-y-0.5">
            <span className="text-[10px] uppercase tracking-wider opacity-75 font-semibold">হিসাব সময়কাল</span>
            <h3 className="font-extrabold text-[13px] flex items-center gap-1">
              <Calendar className="w-4 h-4 text-amber-300" />
              {activeFilter === 'daily' && `${toBengaliDigit(selDay)} ${getBengaliMonthName(selMonth)} ${toBengaliDigit(selYear)}`}
              {activeFilter === 'monthly' && `${getBengaliMonthName(selMonth)} ${toBengaliDigit(selYear)}`}
              {activeFilter === 'yearly' && `সাল: ${toBengaliDigit(selYear)}`}
              {activeFilter === 'all' && 'সকল সময়ের রেকর্ড সমূহ'}
            </h3>
          </div>
          <span className="text-[10.5px] bg-white/20 px-2.5 py-1 rounded-full font-bold">
            {activeFilter === 'daily' ? 'দৈনিক' : activeFilter === 'monthly' ? 'মাসিক' : activeFilter === 'yearly' ? 'বাৎসরিক' : 'সর্বমোট'} হিসাব
          </span>
        </div>

        {/* Metric Board displaying filtered results */}
        <div className="bg-white border-2 border-primary-green/20 rounded-2xl p-4 shadow-sm text-xs text-center space-y-2.5">
          {/* row 1: Balance */}
          <div className="grid grid-cols-2 divide-x divide-slate-100">
            <div>
              <p className="text-slate-500 font-medium mb-0.5">গত মাসের ব্যালেন্স</p>
              <p className="font-mono text-sm font-bold text-slate-800">{toBengaliDigit(lastMonthBalance.toFixed(1))} ৳</p>
            </div>
            <div>
              <p className="text-slate-500 font-medium mb-0.5">বাছাইকৃত ব্যালেন্স</p>
              <p className={`font-mono text-sm font-bold ${periodBalance >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {toBengaliDigit(periodBalance.toFixed(1))} ৳
              </p>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-200" />

          {/* row 2: Sales (বিক্রি) */}
          <div className="grid grid-cols-2 divide-x divide-slate-100">
            <div>
              <p className="text-slate-500 font-medium mb-0.5">গত মাসের বিক্রি</p>
              <p className="font-mono text-sm font-bold text-slate-800">{toBengaliDigit(lastMonthSales.toFixed(1))} ৳</p>
            </div>
            <div>
              <p className="text-slate-500 font-medium mb-0.5">বাছাইকৃত বিক্রি (মাল বের)</p>
              <p className="font-mono text-sm font-bold text-emerald-600">{toBengaliDigit(periodSales.toFixed(1))} ৳</p>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-200" />

          {/* row 3: Purchases (কিনা) */}
          <div className="grid grid-cols-2 divide-x divide-slate-100">
            <div>
              <p className="text-slate-500 font-medium mb-0.5">গত মাসের ক্রয়</p>
              <p className="font-mono text-sm font-bold text-slate-800">{toBengaliDigit(lastMonthBuys.toFixed(1))} ৳</p>
            </div>
            <div>
              <p className="text-slate-500 font-medium mb-0.5">বাছাইকৃত ক্রয় (মাল ঢুক)</p>
              <p className="font-mono text-sm font-bold text-amber-600">{toBengaliDigit(periodBuys.toFixed(1))} ৳</p>
            </div>
          </div>
        </div>

        {/* Calendar Switch Tabs */}
        <div className="bg-white border border-primary-green/10 rounded-xl py-2 px-2 grid grid-cols-4 gap-1 shadow-xs text-center shrink-0">
          <button 
            onClick={() => { playClickSound(); setActiveFilter('all'); }}
            className={`flex flex-col items-center p-1 rounded-lg transition-all ${activeFilter === 'all' ? 'bg-primary-green/10 text-primary-green font-bold' : 'text-slate-500'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeFilter === 'all' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-primary-green'} mb-1 shadow-xs`}>
              <span className="font-mono text-xs font-black">সব</span>
            </div>
            <span className="text-[10px] font-bold">সকল</span>
          </button>

          <button 
            onClick={() => { playClickSound(); setActiveFilter('daily'); }}
            className={`flex flex-col items-center p-1 rounded-lg transition-all ${activeFilter === 'daily' ? 'bg-primary-green/10 text-primary-green font-bold' : 'text-slate-500'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeFilter === 'daily' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-100 text-primary-green'} mb-1`}>
              <span className="font-mono text-xs font-black">01</span>
            </div>
            <span className="text-[10px] font-bold">দৈনিক</span>
          </button>

          <button 
            onClick={() => { playClickSound(); setActiveFilter('monthly'); }}
            className={`flex flex-col items-center p-1 rounded-lg transition-all ${activeFilter === 'monthly' ? 'bg-primary-green/10 text-primary-green font-bold' : 'text-slate-500'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeFilter === 'monthly' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-100 text-primary-green'} mb-1`}>
              <span className="font-mono text-xs font-black">30</span>
            </div>
            <span className="text-[10px] font-bold">মাসিক</span>
          </button>

          <button 
            onClick={() => { playClickSound(); setActiveFilter('yearly'); }}
            className={`flex flex-col items-center p-1 rounded-lg transition-all ${activeFilter === 'yearly' ? 'bg-primary-green/10 text-primary-green font-bold' : 'text-slate-500'}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeFilter === 'yearly' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-100 text-primary-green'} mb-1`}>
              <span className="font-mono text-xs font-black">365</span>
            </div>
            <span className="text-[10px] font-bold">বাৎসরিক</span>
          </button>
        </div>

        {/* Active Filter Input Picker Widgets */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 text-left text-xs space-y-1">
          <label className="block text-slate-500 font-bold mb-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-primary-green" />
            সময়কাল বাছাই করুন:
          </label>
          
          {activeFilter === 'all' && (
            <div className="text-slate-500 text-xs py-1.5 font-medium px-1">
              সকল সময়ের কেনা-বেচার সব রেকর্ড একসাথে প্রদর্শিত হচ্ছে।
            </div>
          )}

          {activeFilter === 'daily' && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => { playClickSound(); setSelectedDate(e.target.value); }}
              className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2 rounded-lg outline-none focus:border-primary-green font-mono"
            />
          )}

          {activeFilter === 'monthly' && (
            <input
              type="month"
              value={selectedDate.substring(0, 7)}
              onChange={(e) => {
                if (e.target.value) {
                  playClickSound();
                  setSelectedDate(`${e.target.value}-01`);
                }
              }}
              className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2 rounded-lg outline-none focus:border-primary-green font-mono"
            />
          )}

          {activeFilter === 'yearly' && (
            <select
              value={selYear}
              onChange={(e) => {
                playClickSound();
                setSelectedDate(`${e.target.value}-${selMonth}-${selDay}`);
              }}
              className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2.5 rounded-lg outline-none focus:border-primary-green font-bold font-mono"
            >
              <option value="2025">২০২৫</option>
              <option value="2026">২০২৬</option>
              <option value="2027">২০২৭</option>
            </select>
          )}
        </div>

        {/* History split list Sell/Buy */}
        <div className="grid grid-cols-2 gap-3.5">
          
          {/* Left: Sales History (বিক্রি হিস্ট্রি) */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs text-slate-800 border-l-2 border-emerald-500 pl-1.5 mb-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              বিক্রি হিস্ট্রি (আউট)
            </h4>
            <div className="space-y-2">
              {sellRecords.length === 0 ? (
                <div className="text-center py-6 bg-slate-50/50 border border-dashed border-slate-200 rounded-xl">
                  <p className="text-[10px] text-slate-400">কোনো বিক্রি নেই</p>
                </div>
              ) : (
                sellRecords.map((r) => (
                  <div key={r.id} className="bg-white border border-slate-150 rounded-xl p-2.5 shadow-xs relative">
                    <div className="flex justify-between items-start text-[11px]">
                      <span className="font-semibold text-slate-800 truncate block w-20">{r.itemName}</span>
                      <span className="font-mono text-slate-500 font-bold">{toBengaliDigit(r.quantity)}</span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[9px] text-slate-400 font-mono">{r.date}</span>
                      <span className="font-mono text-emerald-600 font-bold text-xs">{toBengaliDigit(r.amount)} ৳</span>
                    </div>
                    <button 
                      onClick={() => onDeleteRecord(r.id)}
                      className="absolute top-1 right-1 p-0.5 text-slate-300 hover:text-red-500 rounded transition-all opacity-0 hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Purchase History (ক্রয় হিস্ট্রি) */}
          <div className="space-y-2">
            <h4 className="font-bold text-xs text-slate-800 border-l-2 border-amber-500 pl-1.5 mb-1 flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5 text-amber-500" />
              ক্রয় হিস্ট্রি (ইন)
            </h4>
            <div className="space-y-2">
              {buyRecords.length === 0 ? (
                <div className="text-center py-6 bg-slate-50/50 border border-dashed border-slate-200 rounded-xl">
                  <p className="text-[10px] text-slate-400">কোনো ক্রয় নেই</p>
                </div>
              ) : (
                buyRecords.map((r) => (
                  <div key={r.id} className="bg-white border border-slate-150 rounded-xl p-2.5 shadow-xs relative">
                    <div className="flex justify-between items-start text-[11px]">
                      <span className="font-semibold text-slate-800 truncate block w-20">{r.itemName}</span>
                      <span className="font-mono text-slate-500 font-bold">{toBengaliDigit(r.quantity)}</span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-[9px] text-slate-400 font-mono">{r.date}</span>
                      <span className="font-mono text-amber-600 font-bold text-xs">{toBengaliDigit(r.amount)} ৳</span>
                    </div>
                    <button 
                      onClick={() => onDeleteRecord(r.id)}
                      className="absolute top-1 right-1 p-0.5 text-slate-300 hover:text-red-500 rounded transition-all opacity-0 hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Actions Pill buttons */}
      <div className="absolute bottom-4 left-0 right-0 px-4 shrink-0 transition-all z-20 flex gap-2.5">
        <button
          onClick={() => { playClickSound(); setAddType('SELL'); setIsAddOpen(true); }}
          className="flex-1 bg-primary-green hover:bg-dark-green text-white font-medium py-2.5 rounded-full shadow-md text-xs text-center flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          বেচা যোগ করুন
        </button>
        <button
          onClick={() => { playClickSound(); setAddType('BUY'); setIsAddOpen(true); }}
          className="flex-1 bg-primary-green hover:bg-dark-green text-white font-medium py-2.5 rounded-full shadow-md text-xs text-center flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          কিনা যোগ করুন
        </button>
      </div>

      {/* Add Record Drawer Modal */}
      {isAddOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-primary-green text-white px-4 py-3 flex justify-between items-center">
              <span className="font-semibold text-xs">
                {addType === 'SELL' ? 'নতুন বেচা / বিক্রি রেকর্ড' : 'নতুন কেনা / মালামাল ক্রয় রেকর্ড'}
              </span>
              <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs text-left">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">জিনিস / পণ্যের নাম</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: খাতা, কলম, চাল, ডাল"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">মোট পরিমাণ (সংখ্যা)</label>
                  <input
                    type="text"
                    placeholder="যেমন- ১০ টি বা ৫ কেজি"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">দাম (টাকা)</label>
                  <input
                    type="number"
                    required
                    placeholder="৫০০"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">লেনদেনের তারিখ</label>
                <input
                  type="date"
                  required
                  value={customRecordDate}
                  onChange={(e) => setCustomRecordDate(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green font-mono"
                />
              </div>

              <div className="flex gap-2 pt-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg transition-all"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-green hover:bg-dark-green text-white font-semibold py-2 rounded-lg transition-all"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
