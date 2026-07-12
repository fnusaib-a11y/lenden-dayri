import React, { useState, useEffect } from 'react';
import { 
  Menu, Bell, UserPlus, CreditCard, Receipt, DollarSign, 
  BookOpen, Calculator, Landmark, HelpCircle, 
  ChevronLeft, ChevronRight, MessageSquare, FlameKindling, BellRing, ClipboardCheck, ArrowUpRight,
  Store, Lock
 } from 'lucide-react';
import { UserProfile, SummaryData, Banner, ActiveScreen, RentRecord } from '../types';
import { playClickSound, formatCurrency, toBengaliDigit } from '../utils';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';

interface HomeDashboardProps {
  profile: UserProfile;
  summary: SummaryData;
  banners: Banner[];
  onNavigate: (screen: ActiveScreen) => void;
  onOpenDrawer: () => void;
  rentRecords?: RentRecord[];
  isOnline?: boolean;
  onToggleOnline?: () => void;
}

export default function HomeDashboard({
  profile,
  summary,
  banners,
  onNavigate,
  onOpenDrawer,
  rentRecords = [],
  isOnline = true,
  onToggleOnline,
}: HomeDashboardProps) {
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const { t } = useTranslation();

  const renderValue = (value: string | number, colorClass: string) => {
    if (profile.role === 'EMPLOYEE') {
      return (
        <span className="relative inline-flex items-center justify-center select-none scale-95 origin-center my-0.5">
          <span className="blur-[4.5px] select-none pointer-events-none text-slate-300 font-mono text-[11px] opacity-40">৳ ৯৯,৯৯৯</span>
          <span className="absolute inset-x-0 flex items-center justify-center">
            <span className="bg-rose-50/95 border border-rose-100 rounded px-1 py-0.2 text-[8px] font-black text-rose-600 tracking-tight flex items-center gap-0.5 shadow-3xs animate-pulse">
              <Lock className="w-2 h-2 text-rose-500" />
              <span>লকড</span>
            </span>
          </span>
        </span>
      );
    }
    return <span className={colorClass}>{toBengaliDigit(value)}</span>;
  };

  // Auto sliding banners carousel
  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % banners.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [banners.length]);

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      
      {/* Curved Header Section with Avatar - Natural Tones theme */}
      <div className="bg-primary-green text-white pt-6 pb-8 px-5 rounded-b-[32px] relative shadow-md shrink-0 space-y-4">
        
        {/* Top Navbar Row */}
        <div className="flex justify-between items-center">
          <button 
            onClick={() => { playClickSound(); onOpenDrawer(); }}
            className="p-2 hover:bg-white/20 rounded-xl transition-all active:scale-90"
          >
            <Menu className="w-5 h-5 text-white" />
          </button>
          
          <h2 className="font-bold text-lg tracking-wide flex items-center gap-1 animate-fade-in">
            {t('appName')}
          </h2>

          {/* Right features icons */}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => onNavigate('ALARM')}
              className="p-2 hover:bg-white/20 rounded-xl transition-all relative"
            >
              <Bell className="w-5 h-5 text-white" />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-400 rounded-full border border-white" />
            </button>
            
            <button 
              onClick={() => { playClickSound(); onNavigate('PROFILE'); }}
              className="w-10 h-10 rounded-full border border-white/20 overflow-hidden shadow-sm active:scale-90 hover:brightness-95 transition-all flex items-center justify-center bg-white"
            >
              {profile.imageUrl && profile.imageUrl.trim() !== '' ? (
                <img 
                  src={profile.imageUrl} 
                  alt="User avatar" 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer" 
                />
              ) : (
                <div className="w-full h-full bg-emerald-550 flex items-center justify-center bg-emerald-100 text-primary-green font-bold text-xs">
                  {profile.name ? profile.name.charAt(0).toUpperCase() : '👤'}
                </div>
              )}
            </button>
          </div>
        </div>

        {/* User Greeting Section */}
        <div className="flex items-center justify-between pb-2">
          <div 
            onClick={() => { playClickSound(); onNavigate('PROFILE'); }}
            className="space-y-0.5 text-left cursor-pointer hover:opacity-85 transition-opacity"
          >
            <span className="text-xs opacity-90 block">{t('hello')}</span>
            <span className="text-xl font-bold block">
              {profile.name}
            </span>
          </div>
          
          <div className="bg-white/20 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl border border-white/10 backdrop-blur-md flex items-center gap-1">
            <FlameKindling className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            {toBengaliDigit(18)} {t('streak')}
          </div>
        </div>
      </div>

      {profile.role === 'EMPLOYEE' && (
        <div className="bg-rose-50 border-b border-rose-100 px-4 py-2 flex items-center justify-between text-xs animate-in slide-in-from-top duration-250 shrink-0">
          <div className="flex items-center gap-1.5 text-rose-700 font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
            <span>⚠️ কর্মচারী মোড চালু আছে</span>
          </div>
          <button
            onClick={() => {
              playClickSound();
              onNavigate('SETTINGS');
            }}
            className="bg-rose-600 hover:bg-rose-700 text-white font-extrabold px-2.5 py-1 rounded-lg scale-90 active:scale-95 transition-all"
          >
            মালিক মোডে যান
          </button>
        </div>
      )}

      {/* Main Grid & Banner Slider Section (Scrollable) */}
      <div className="flex-1 overflow-y-auto px-4 pt-4 pb-20 space-y-4">
        
        {/* Floating Summary - Natural Tones Grid layout wrapper */}
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 select-none space-y-3">
          <div className="flex items-center justify-between border-b border-dashed border-slate-100 pb-2">
            <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              গত ২৪ ঘন্টার হিসাব
            </span>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
              সংক্ষিপ্ত বিবরণ
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center border-b border-dashed border-slate-200 pb-3">
            <div>
              <span className="text-xs font-bold text-slate-600 block">আয়</span>
              {renderValue(summary.cashIn, 'font-black text-emerald-600 block text-sm mt-0.5')}
            </div>
            <div>
              <span className="text-xs font-bold text-slate-600 block">ব্যয়</span>
              {renderValue(summary.cashOut, 'font-black text-red-500 block text-sm mt-0.5')}
            </div>
            <div>
              <span className="text-xs font-bold text-slate-600 block">মোট ব্যালেন্স</span>
              {renderValue(summary.totalBalance, 'font-black text-slate-800 block text-sm mt-0.5')}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center border-b border-dashed border-slate-200 pb-3">
             <div>
              <span className="text-xs font-bold text-slate-600 block">এই মাসের ব্যালেন্স</span>
              {renderValue(summary.currentMonthBalance, 'font-black text-amber-500 block text-sm mt-0.5')}
            </div>
             <div>
              <span className="text-xs font-bold text-slate-600 block">গত মাসের ব্যালেন্স</span>
              {renderValue(summary.lastMonthBalance, 'font-black text-blue-500 block text-sm mt-0.5')}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center border-b border-dashed border-slate-200 pb-3">
             <div onClick={() => { playClickSound(); onNavigate('BUY_SELL'); }} className="cursor-pointer">
              <span className="text-xs font-bold text-slate-600 block">মোট কেনা</span>
              <span className="font-black text-amber-600 block text-sm mt-0.5">{toBengaliDigit(summary.totalBuy || 0)}</span>
            </div>
             <div onClick={() => { playClickSound(); onNavigate('BUY_SELL'); }} className="cursor-pointer">
              <span className="text-xs font-bold text-slate-600 block">মোট বেচা</span>
              <span className="font-black text-emerald-600 block text-sm mt-0.5">{toBengaliDigit(summary.totalSell || 0)}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center pt-1">
             <div onClick={() => { playClickSound(); if (profile.role !== 'EMPLOYEE') onNavigate('SAVINGS'); }} className="cursor-pointer">
              <span className="text-xs font-bold text-slate-600 block">সঞ্চয়</span>
              {renderValue(summary.totalSavings, 'font-black text-pink-500 block text-sm mt-0.5')}
            </div>
             <div onClick={() => { playClickSound(); if (profile.role !== 'EMPLOYEE') onNavigate('DEYNA_PAWNA'); }} className="cursor-pointer">
              <span className="text-xs font-bold text-slate-600 block">দেনা</span>
              {renderValue(summary.totalDeyna, 'font-black text-purple-600 block text-sm mt-0.5')}
            </div>
             <div onClick={() => { playClickSound(); if (profile.role !== 'EMPLOYEE') onNavigate('DEYNA_PAWNA'); }} className="cursor-pointer">
              <span className="text-xs font-bold text-slate-600 block">পাওনা</span>
              {renderValue(Math.abs(summary.totalPawna), 'font-black text-pink-500 block text-sm mt-0.5')}
            </div>
          </div>
        </div>
        
        {/* Banner Auto Slider */}
        {banners.length > 0 && (
          <div className="relative aspect-[19/6] w-full rounded-2xl overflow-hidden shadow-xs border border-slate-100 select-none bg-slate-100">
            <div className="absolute inset-0 transition-all duration-700 ease-in-out flex">
              {banners.map((ban, idx) => (
                <div 
                  key={ban.id} 
                  className={`w-full h-full shrink-0 relative transition-opacity duration-300 absolute inset-0 ${
                    idx === activeBannerIdx ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {ban.imageUrl && (
                    <img 
                      src={ban.imageUrl} 
                      alt="" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Navigation dots */}
            {banners.length > 1 && (
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10 bg-black/25 px-2 py-1 rounded-full backdrop-blur-xs">
                {banners.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => { playClickSound(); setActiveBannerIdx(idx); }}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      idx === activeBannerIdx ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Interactive Feature Grid Icons - Exact replica of the visual styling */}
        <div className="grid grid-cols-3 gap-3">
          
          {/* Feature 1: দেনা-পাওনা */}
          <button 
            onClick={() => { playClickSound(); onNavigate('DEYNA_PAWNA'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-[#E8F5E9] text-[#25A55B] rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <UserPlus className="w-6 h-6" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">দেনা-পাওনা</span>
          </button>
 
          {/* Feature 2: বাজেট করুন */}
          <button 
            onClick={() => { playClickSound(); onNavigate('BUDGET'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-[#E8F5E9] text-[#25A55B] rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <CreditCard className="w-6 h-6" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">বাজেট করুন</span>
          </button>
 
          {/* Feature 3: আমার সঞ্চয়ী */}
          <button 
            onClick={() => { playClickSound(); onNavigate('SAVINGS'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-[#E3F2FD] text-[#2196F3] rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <Landmark className="w-6 h-6" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">আমার সঞ্চয়ী</span>
          </button>
 
          {/* Feature 4: টাকা গুণুন / আয়-ব্যয় */}
          <button 
            onClick={() => { playClickSound(); onNavigate('INCOME_EXPENSE'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-[#FFF3E0] text-[#FF9800] rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <Receipt className="w-6 h-6" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">আয়-ব্যয়</span>
          </button>
 
          {/* Feature 5: দোকান ও ব্যবসা */}
          <button 
            onClick={() => { playClickSound(); onNavigate('SHOP_BUSINESS'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-emerald-50 text-primary-green rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <Store className="w-6 h-6 text-primary-green" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">দোকান ও ব্যবসা</span>
          </button>
 
          {/* Feature 6: নোট বুক */}
          <button 
            onClick={() => { playClickSound(); onNavigate('NOTEBOOK'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-[#EFEBE9] text-[#795548] rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">নোট বুক</span>
          </button>
 
          {/* Feature 7: বাজার হিসাব */}
          <button 
            onClick={() => { playClickSound(); onNavigate('MARKET_CALC'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-[#F1F8E9] text-[#33691E] rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <Calculator className="w-6 h-6" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">বাজার হিসাব</span>
          </button>
 
          {/* Feature 8: এলার্ম */}
          <button 
            onClick={() => { playClickSound(); onNavigate('ALARM'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-[#FFFDE7] text-[#FBC02D] rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <BellRing className="w-6 h-6" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">এলার্ম</span>
          </button>
 
          {/* Feature 9: ক্যালকুলেটর */}
          <button 
            onClick={() => { playClickSound(); onNavigate('CALCULATOR'); }}
            className="bg-[#FFFFFF] border border-gray-100 p-3 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs hover:shadow-md active:scale-95 transition-all text-xs"
          >
            <div className="w-12 h-12 bg-[#FFEBEE] text-[#D32F2F] rounded-2xl flex items-center justify-center mb-1.5 shadow-xs">
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <span className="font-bold text-xs text-slate-800 tracking-wide">ক্যালকুলেটর</span>
          </button>
        </div>


        {/* দোকান ঘর ভাড়া ট্র্যাকার (চলতি মাস) - Dedicated Section */}
        <div className="bg-white border border-slate-100 rounded-3xl p-4 shadow-xs space-y-3 text-left">
          <div className="flex justify-between items-center">
            <h3 className="font-extrabold text-[12px] text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
              <span className="w-1.5 h-3 bg-primary-green rounded-full"></span>
              দোকান ভাড়া ট্র্যাকার (চলতি মাস)
            </h3>
            <button
              onClick={() => { playClickSound(); onNavigate('SHOP_BUSINESS'); }}
              className="text-primary-green text-[10px] font-extrabold flex items-center gap-0.5 hover:underline"
            >
              বিস্তারিত খাতা <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {(() => {
            // Calculate current Bengali month & year
            const date = new Date();
            const months = [
              'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 
              'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
            ];
            const currentMonthName = `${months[date.getMonth()]} ${toBengaliDigit(date.getFullYear())}`;
            
            // Find rent record matching this month name
            const currentRent = rentRecords.find(r => r.month === currentMonthName);

            // Due Date details (let's assume general due date is 5th of current month)
            const dueDateStr = `০৫/${toBengaliDigit(String(date.getMonth() + 1).padStart(2, '0'))}/${toBengaliDigit(date.getFullYear())}`;

            if (currentRent) {
              const isFullyPaid = currentRent.dueAmount === 0;
              const isUnpaid = currentRent.paidAmount === 0;
              
              return (
                <div className="space-y-3">
                  {/* Month header & status badge */}
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold">চলতি কিস্তি</span>
                      <span className="font-extrabold text-slate-800 text-xs">{currentRent.month}</span>
                    </div>
                    {isFullyPaid ? (
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-emerald-200">
                        সম্পূর্ণ পরিশোধিত
                      </span>
                    ) : isUnpaid ? (
                      <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-rose-200 animate-pulse">
                        বকেয়া রয়েছে
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-850 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-amber-200">
                        আংশিক পরিশোধিত
                      </span>
                    )}
                  </div>

                  {/* Financial Breakdown Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-emerald-50/40 border border-emerald-100/50 p-2.5 rounded-xl text-left">
                      <span className="text-[9px] text-slate-400 font-bold block">ভাড়া প্রদান</span>
                      <span className="text-emerald-600 font-black text-[13px]">
                        ৳ {toBengaliDigit(currentRent.paidAmount)}
                      </span>
                    </div>
                    <div className="bg-rose-50/40 border border-rose-100/50 p-2.5 rounded-xl text-left">
                      <span className="text-[9px] text-slate-400 font-bold block">বকেয়া পরিমাণ</span>
                      <span className={`${currentRent.dueAmount > 0 ? 'text-rose-600' : 'text-slate-600'} font-black text-[13px]`}>
                        ৳ {toBengaliDigit(currentRent.dueAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Date paid / note */}
                  <div className="flex justify-between items-center text-[10px] font-medium text-slate-500 bg-slate-50/50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                    <span>প্রদানের তারিখ: <span className="font-bold text-slate-700">{toBengaliDigit(currentRent.paymentDate)}</span></span>
                    {currentRent.note && (
                      <span className="truncate max-w-[150px] italic">নোট: {currentRent.note}</span>
                    )}
                  </div>
                </div>
              );
            }

            // If index empty, tell them the payment isn't recorded
            return (
              <div className="space-y-3">
                <div className="bg-amber-50/60 border border-amber-100/80 p-3 rounded-2xl flex items-start gap-2 text-xs">
                  <span className="w-5 h-5 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center shrink-0 font-extrabold">!</span>
                  <div className="space-y-0.5 text-left flex-1">
                    <span className="font-extrabold text-amber-900 block">{currentMonthName} মাসের ভাড়া বাকি?</span>
                    <span className="text-[10px] text-slate-500 block leading-relaxed">
                      চলতি মাসের কোনো ভাড়ার তথ্য পাওয়া যায়নি। পরিশোধের শেষ সময়সীমা: <span className="font-bold text-slate-750">{dueDateStr}</span>
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[11px] font-bold text-slate-600">
                  <span>স্ট্যাটাস: <span className="text-rose-600 font-extrabold">বকেয়া (অনির্ধারিত)</span></span>
                  <button
                    onClick={() => { playClickSound(); onNavigate('SHOP_BUSINESS'); }}
                    className="bg-primary-green hover:bg-emerald-700 text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl transition-all shadow-xs active:scale-95"
                  >
                    ভাড়া পরিশোধ তুলুন
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

      </div>


    </div>
  );
}
