import React, { useState, useRef } from 'react';
import { 
  ArrowLeft, Crown, CheckCircle2, ChevronRight, ChevronDown, ChevronUp, 
  MessageSquare, Lock, Sparkles, HelpCircle, X, Check,
  ArrowLeftRight, FileText, Filter, Percent, User, Users, Zap, Clock,
  ArrowUpDown, PieChart, PiggyBank, TrendingUp, FileHeart, BarChart3,
  Wallet, Notebook, ListTodo, Image, LayoutGrid, Moon, ShieldCheck, Infinity
} from 'lucide-react';
import { playClickSound, toBengaliDigit, getThemeBgClass } from '../utils';

interface PremiumScreenProps {
  profile: any;
  packageConfig?: any;
  onUpdateProfile: (updates: any) => Promise<void>;
  onBack: () => void;
  onTriggerNotification: (msg: string) => void;
}

interface PackageOption {
  id: string;
  duration: string;
  price: number;
  badge: string;
  hasOffer: boolean;
  perMonthText: string;
  terms: string[];
}

export default function PremiumScreen({ 
  profile, 
  packageConfig,
  onUpdateProfile, 
  onBack,
  onTriggerNotification 
}: PremiumScreenProps) {
  const [selectedPackage, setSelectedPackage] = useState<string>('1_year');
  const [isFeaturesExpanded, setIsFeaturesExpanded] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const featuresTableRef = useRef<HTMLDivElement>(null);

  const pkg_3_months_price = Number(packageConfig?.pkg_3_months_price ?? 100);
  const pkg_3_months_badge = String(packageConfig?.pkg_3_months_badge ?? 'সাশ্রয়ী');
  const pkg_3_months_has_offer = !!packageConfig?.pkg_3_months_has_offer;

  const pkg_1_year_price = Number(packageConfig?.pkg_1_year_price ?? 320);
  const pkg_1_year_badge = String(packageConfig?.pkg_1_year_badge ?? 'জনপ্রিয়');
  const pkg_1_year_has_offer = !!packageConfig?.pkg_1_year_has_offer;

  const pkg_10_years_price = Number(packageConfig?.pkg_10_years_price ?? 1700);
  const pkg_10_years_badge = String(packageConfig?.pkg_10_years_badge ?? 'বেস্ট অফার');
  const pkg_10_years_has_offer = !!packageConfig?.pkg_10_years_has_offer;

  const pkg_lifetime_price = Number(packageConfig?.pkg_lifetime_price ?? 2300);
  const pkg_lifetime_badge = String(packageConfig?.pkg_lifetime_badge ?? 'ওয়ান টাইম');
  const pkg_lifetime_has_offer = !!packageConfig?.pkg_lifetime_has_offer;

  const packages: PackageOption[] = [
    {
      id: '3_months',
      duration: '৩ মাস',
      price: pkg_3_months_price,
      badge: pkg_3_months_badge,
      hasOffer: pkg_3_months_has_offer,
      perMonthText: `মাসে মাত্র BDT ${(pkg_3_months_price / 3).toFixed(2)}`,
      terms: [
        `মূল্য: BDT ${pkg_3_months_price.toFixed(2)} (৩ মাসের জন্য)`,
        'যেকোনো সময় হোয়াটসঅ্যাপ সাপোর্ট নিয়ে সাহায্য নিতে পারবেন',
        'মেয়াদ শেষ হলে স্বয়ংক্রিয়ভাবে প্রিমিয়াম বন্ধ হবে',
        'বাতিল করলে বর্তমান মেয়াদ শেষ পর্যন্ত ব্যবহার করতে পারবেন'
      ]
    },
    {
      id: '1_year',
      duration: '১ বছর',
      price: pkg_1_year_price,
      badge: pkg_1_year_badge,
      hasOffer: pkg_1_year_has_offer,
      perMonthText: `মাসে মাত্র BDT ${(pkg_1_year_price / 12).toFixed(2)}`,
      terms: [
        `মূল্য: BDT ${pkg_1_year_price.toFixed(2)} (১ বছরের জন্য)`,
        '১ বছর আনলিমিটেড অ্যাক্সেস ও ক্লাউড ডাটা সিঙ্ক ব্যাকআপ',
        'মেয়াদ শেষ হলে স্বয়ংক্রিয়ভাবে প্রিমিয়াম বন্ধ হবে',
        'যেকোনো সময় হোয়াটসঅ্যাপ সাপোর্ট নিয়ে সাহায্য নিতে পারবেন'
      ]
    },
    {
      id: '10_years',
      duration: '১০ বছর',
      price: pkg_10_years_price,
      badge: pkg_10_years_badge,
      hasOffer: pkg_10_years_has_offer,
      perMonthText: `মাসে মাত্র BDT ${(pkg_10_years_price / 120).toFixed(2)}`,
      terms: [
        `মূল্য: BDT ${pkg_10_years_price.toFixed(2)} (১০ বছরের জন্য)`,
        '১০ বছর কোনো বাধা ছাড়া ব্যবসার আনলিমিটেড হিসাব ও ব্যাকআপ',
        'মেয়াদ শেষ হলে স্বয়ংক্রিয়ভাবে প্রিমিয়াম বন্ধ হবে',
        'ভবিষ্যতের সকল নতুন প্রিমিয়াম ফিচার সম্পূর্ণ ফ্রি পাবেন'
      ]
    },
    {
      id: 'lifetime',
      duration: 'ওয়ান টাইম',
      price: pkg_lifetime_price,
      badge: pkg_lifetime_badge,
      hasOffer: pkg_lifetime_has_offer,
      perMonthText: 'লাইফটাইম আনলিমিটেড অ্যাক্সেস',
      terms: [
        `মূল্য: BDT ${pkg_lifetime_price.toFixed(2)} (এককালীন লাইফটাইম)`,
        'কোনো অতিরিক্ত চার্জ ছাড়াই আজীবন ব্যবহার করতে পারবেন',
        'ভবিষ্যতের সকল নতুন প্রিমিয়াম ফিচার সম্পূর্ণ ফ্রি পাবেন',
        'একবার ক্রয়ে আজীবন মেম্বারশিপ উপভোগ করতে পারবেন'
      ]
    }
  ];

  const currentPkg = packages.find(p => p.id === selectedPackage) || packages[1];

  const handleUpgrade = async (isTrial: boolean = false) => {
    playClickSound();
    setLoading(true);
    try {
      let expiresAt = "";
      const now = new Date();
      if (isTrial) {
        now.setDate(now.getDate() + 7); // 7 days
        expiresAt = now.toISOString();
      } else {
        if (selectedPackage === '3_months') {
          now.setMonth(now.getMonth() + 3);
        } else if (selectedPackage === '1_year') {
          now.setFullYear(now.getFullYear() + 1);
        } else if (selectedPackage === '10_years') {
          now.setFullYear(now.getFullYear() + 10);
        } else if (selectedPackage === 'lifetime') {
          now.setFullYear(now.getFullYear() + 100); // Lifetime (100 years)
        }
        expiresAt = now.toISOString();
      }

      await onUpdateProfile({ 
        isPremium: true,
        premiumExpiresAt: expiresAt,
        premiumPackageId: isTrial ? 'trial' : selectedPackage
      });

      if (isTrial) {
        onTriggerNotification("🎉 অভিনন্দন! আপনার ৭ দিনের প্রিমিয়াম ফ্রি ট্রায়াল সফলভাবে চালু হয়েছে।");
      } else {
        onTriggerNotification(`🎉 অভিনন্দন! আপনার ${currentPkg.duration} মেম্বারশিপ সফলভাবে চালু হয়েছে।`);
      }
      onBack();
    } catch (err) {
      console.error(err);
      onTriggerNotification("⚠️ মেম্বারশিপ চালু করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { name: 'আয় ব্যয় ট্র্যাকার', free: true, premium: true, icon: ArrowLeftRight },
    { name: 'মাসিক রিপোর্ট', free: true, premium: true, icon: FileText },
    { name: 'আয় ব্যয় ফিল্টার', free: true, premium: true, icon: Filter },
    { name: 'পার্সেন্টেজ বার', free: true, premium: true, icon: Percent },
    { name: 'প্রোফাইল', free: true, premium: true, icon: User },
    { name: 'মাল্টি অ্যাকাউন্ট', free: false, premium: true, icon: Users },
    { name: 'কুইক এন্ট্রি', free: false, premium: true, icon: Zap },
    { name: 'রিপিট', free: false, premium: true, icon: Clock },
    { name: 'দেনা পাওনা রেকর্ড', free: false, premium: true, icon: ArrowUpDown },
    { name: 'আয় ব্যয় গ্রাফ', free: false, premium: true, icon: PieChart },
    { name: 'সঞ্চয় ট্র্যাকার', free: false, premium: true, icon: PiggyBank },
    { name: 'বাজেট ম্যানেজমেন্ট', free: false, premium: true, icon: TrendingUp },
    { name: 'রিপোর্ট কাস্টমাইজেশন', free: false, premium: true, icon: FileHeart },
    { name: 'বাৎসরিক রিপোর্ট', free: false, premium: true, icon: BarChart3 },
    { name: 'ওয়ালেট', free: false, premium: true, icon: Wallet },
    { name: 'নোট', free: false, premium: true, icon: Notebook },
    { name: 'টাস্ক ম্যানেজমেন্ট', free: false, premium: true, icon: ListTodo },
    { name: 'সিকিউরিটি পিন', free: false, premium: true, icon: Lock },
    { name: 'অ্যাপবার থিম', free: false, premium: true, icon: Image },
    { name: 'হোম উইজেট', free: false, premium: true, icon: LayoutGrid },
    { name: 'ডার্ক মোড', free: false, premium: true, icon: Moon },
    { name: 'বিজ্ঞাপন মুক্ত', free: false, premium: true, icon: ShieldCheck },
    { name: 'অনলিমিটেড ট্রানজেকশন', free: false, premium: true, icon: Infinity }
  ];

  return (
    <div className="flex flex-col h-full bg-[#f8fafc] relative select-none">
      {/* App Bar */}
      <div className={`px-4 py-3.5 text-white flex items-center justify-between shadow-md shrink-0 ${profile.isPremium ? `${getThemeBgClass(profile.themeColor)} border-b border-amber-450` : 'bg-emerald-600'}`}>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { playClickSound(); onBack(); }} 
            className="p-1 hover:bg-slate-700/20 rounded-full transition-all cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-extrabold text-base tracking-wide flex items-center gap-1.5">
            {profile.isPremium && <Crown className="w-5 h-5 text-amber-400 fill-amber-400 animate-pulse" />}
            প্রিমিয়াম নিন
          </span>
        </div>
        {profile.isPremium && (
          <span className="bg-amber-400 text-blue-900 font-black text-[9px] px-2 py-0.5 rounded-full animate-bounce">
            সক্রিয় আছে
          </span>
        )}
      </div>

      {/* Scrollable Contents */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 text-left">
        
        {/* WhatsApp Payment Support Banner */}
        <a 
          href="https://wa.me/8801877722819?text=আমি%20হিসাবী%20অ্যাপে%20প্রিমিয়াম%20কিনতে%20চাই"
          target="_blank"
          rel="noreferrer"
          onClick={() => playClickSound()}
          className="block w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:brightness-105 active:scale-99 transition-all text-white p-3.5 rounded-2xl shadow-xs border border-blue-500/20"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white text-blue-600 rounded-full flex items-center justify-center shadow-sm">
                {/* Custom WhatsApp Icon styled perfectly */}
                <svg className="w-5 h-5 fill-current text-green-500" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.966a9.9 9.9 0 0 0-6.979-2.836C6.208 1.004 1.78 5.373 1.776 10.8c-.002 1.785.485 3.5 1.411 4.973l-.973 3.555 3.655-.959c1.512.827 2.946 1.235 4.188 1.235z"/>
                </svg>
              </div>
              <div className="space-y-0.5 text-left">
                <span className="font-extrabold text-[12px] block">যেকোনো বিষয় হোয়াটসঅ্যাপ করুন</span>
                <span className="text-[10px] opacity-90 block">পেমেন্ট ও সাপোর্টের জন্য সরাসরি মেসেজ দিন: ০১৮৭৭-৭২২৮১৯</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 opacity-80" />
          </div>
        </a>

        {/* 7-Day Free Trial Banner */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs divide-y divide-slate-100">
          <div className="p-3.5 bg-blue-50/50 flex items-center gap-2 text-blue-700">
            <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
              <Crown className="w-4 h-4 fill-blue-600 text-blue-600" />
            </div>
            <div className="text-left space-y-0.5">
              <span className="font-extrabold text-xs block text-slate-800">৭ দিনের ফ্রি ট্রায়াল নিন</span>
              <span className="text-[10px] text-slate-400 block font-sans">কোনো কার্ড বা পেমেন্ট তথ্য দিতে হবে না</span>
            </div>
          </div>

          <div className="p-3.5 space-y-2.5 text-slate-650">
            <div className="space-y-2 text-[11px]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>ট্রায়াল পিরিয়ডে কোনো টাকা কাটা হবে না</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>৭ দিন পর স্বয়ংক্রিয়ভাবে ট্রায়াল বন্ধ হবে</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>ফ্রি ট্রায়ালে সব প্রিমিয়াম ফিচার ব্যবহার করতে পারবেন</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>ট্রায়াল শেষে প্রিমিয়াম ফিচার লক হয়ে যাবে</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleUpgrade(true)}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-between transition-colors shadow-xs cursor-pointer"
            >
              <span>৭ দিনের ফ্রি ট্রায়াল নিন</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Feature comparison table */}
        <div ref={featuresTableRef} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs scroll-mt-4">
          <div className="grid grid-cols-[1fr_75px_95px] items-center p-3.5 font-extrabold text-xs bg-slate-50 border-b border-slate-100">
            <span className="text-slate-800">ফিচার সমূহ</span>
            <span className="text-slate-700 text-center">ফ্রি</span>
            <span className="text-amber-600 text-center">প্রিমিয়াম</span>
          </div>

          <div className="divide-y divide-slate-100">
            {(isFeaturesExpanded ? features : features.slice(0, 5)).map((item, index) => {
              const IconComp = item.icon;
              return (
                <div key={index} className="grid grid-cols-[1fr_75px_95px] items-center p-3 text-xs text-slate-700 animate-in fade-in duration-200 hover:bg-slate-50/20">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 shrink-0">
                      <IconComp className="w-4.5 h-4.5" />
                    </div>
                    <span className="font-bold text-slate-700 truncate">{item.name}</span>
                  </div>
                  
                  {/* Free column status */}
                  <div className="flex justify-center">
                    {item.free ? (
                      <div className="w-5 h-5 rounded-full bg-[#34C759] flex items-center justify-center text-white shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[3.5]" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-[#FF3B30] flex items-center justify-center text-white shadow-xs">
                        <X className="w-3.5 h-3.5 stroke-[3.5]" />
                      </div>
                    )}
                  </div>

                  {/* Premium column status */}
                  <div className="flex justify-center">
                    {item.premium ? (
                      <div className="w-5 h-5 rounded-full bg-[#FF9500] flex items-center justify-center text-white shadow-xs">
                        <Check className="w-3.5 h-3.5 stroke-[3.5]" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-slate-350">
                        <Lock className="w-2.5 h-2.5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {!isFeaturesExpanded && (
            <button 
              type="button"
              onClick={() => { playClickSound(); setIsFeaturesExpanded(true); }}
              className="w-full py-3.5 text-center text-xs font-extrabold text-blue-600 hover:bg-slate-50 transition-colors border-t border-slate-100 flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>সকল ফিচার ও তুলনা দেখুন</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          )}
        </div>

        {isFeaturesExpanded && (
          <div className="flex justify-center pt-1 pb-2">
            <button
              type="button"
              onClick={() => {
                playClickSound();
                setIsFeaturesExpanded(false);
                featuresTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="w-11 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer"
              title="ফিচার তালিকা বন্ধ করুন"
            >
              <ChevronUp className="w-5 h-5 stroke-[3]" />
            </button>
          </div>
        )}

        {/* Dynamic Packages Grid */}
        <div className="grid grid-cols-2 gap-3">
          {(() => {
            const pkgVisuals: { [key: string]: { border: string; ring: string; bg: string; badge: string; text: string; lightBg: string } } = {
              '3_months': {
                border: 'border-blue-500',
                ring: 'ring-blue-500 ring-2',
                bg: 'bg-blue-50/10',
                badge: 'bg-blue-600 text-white',
                text: 'text-blue-600',
                lightBg: 'bg-blue-50 text-blue-700'
              },
              '1_year': {
                border: 'border-[#00D4B2]',
                ring: 'ring-[#00D4B2] ring-2',
                bg: 'bg-[#00D4B2]/5',
                badge: 'bg-[#00D4B2] text-white',
                text: 'text-[#00D4B2]',
                lightBg: 'bg-teal-50 text-[#00c5a0]'
              },
              '10_years': {
                border: 'border-[#F59E0B]',
                ring: 'ring-[#F59E0B] ring-2',
                bg: 'bg-[#F59E0B]/5',
                badge: 'bg-[#F59E0B] text-white',
                text: 'text-[#F59E0B]',
                lightBg: 'bg-amber-50 text-amber-700'
              },
              'lifetime': {
                border: 'border-[#7F1D1D]',
                ring: 'ring-[#7F1D1D] ring-2',
                bg: 'bg-[#7F1D1D]/5',
                badge: 'bg-[#7F1D1D] text-white',
                text: 'text-[#7F1D1D]',
                lightBg: 'bg-rose-50 text-red-800'
              }
            };

            return packages.map((pkg) => {
              const isSelected = selectedPackage === pkg.id;
              const visual = pkgVisuals[pkg.id] || pkgVisuals['3_months'];
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => { playClickSound(); setSelectedPackage(pkg.id); }}
                  className={`p-3.5 rounded-2xl border text-center relative flex flex-col justify-between min-h-[105px] transition-all cursor-pointer ${
                    isSelected 
                      ? `${visual.border} ${visual.bg} ${visual.ring} shadow-md scale-102` 
                      : 'border-slate-200 bg-white hover:border-slate-300 shadow-3xs'
                  }`}
                >
                  {/* Floating custom badge label */}
                  <span className={`absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] font-black px-2 py-0.2 rounded-full tracking-wider font-sans whitespace-nowrap flex items-center gap-0.5 shadow-2xs ${visual.badge}`}>
                    {pkg.hasOffer && <Sparkles className="w-2.5 h-2.5 animate-pulse" />}
                    {pkg.badge}
                  </span>

                  <div className="pt-2 text-slate-700 space-y-1">
                    <span className={`font-extrabold text-[13px] block flex items-center justify-center gap-1 ${isSelected ? visual.text : ''}`}>
                      {pkg.duration}
                      {pkg.hasOffer && <span className="text-[9px] bg-red-500 text-white px-1 rounded">অফার</span>}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-sans">BDT</span>
                  </div>

                  <div className={`font-extrabold text-sm font-sans tracking-tight ${isSelected ? visual.text : 'text-slate-800'}`}>
                    {toBengaliDigit(pkg.price.toFixed(2))}
                  </div>
                </button>
              );
            });
          })()}
        </div>

        {/* Selected Package Monthly Bar Banner */}
        <div className={`border rounded-xl p-3 flex justify-between items-center text-xs animate-in fade-in duration-250 ${
          selectedPackage === '3_months' ? 'bg-blue-50 border-blue-200 text-blue-800' :
          selectedPackage === '1_year' ? 'bg-teal-50 border-teal-200 text-teal-800' :
          selectedPackage === '10_years' ? 'bg-amber-50 border-amber-200 text-amber-800' :
          'bg-rose-50 border-rose-200 text-rose-900'
        }`}>
          <div className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full animate-ping ${
              selectedPackage === '3_months' ? 'bg-blue-500' :
              selectedPackage === '1_year' ? 'bg-teal-500' :
              selectedPackage === '10_years' ? 'bg-amber-500' :
              'bg-red-600'
            }`} />
            <span className="font-extrabold text-[11px] uppercase tracking-wider">{currentPkg.perMonthText}</span>
          </div>
          <span className="font-black font-sans text-[13px]">
            BDT {toBengaliDigit(currentPkg.price.toFixed(2))}
          </span>
        </div>

        {/* Dynamic Payment & Support Box */}
        <div className="bg-amber-50/60 border border-amber-200 rounded-2xl p-4 text-xs space-y-2.5 text-slate-800">
          <span className="font-extrabold text-[11.5px] text-amber-850 flex items-center gap-1.5">
            💳 বিকাশ ও নগদ পেমেন্ট গাইডলাইন (Payment Guideline)
          </span>
          <p className="text-[11px] leading-relaxed">
            মেম্বারশিপ কিনতে বিকাশ অথবা নগদ পার্সোনাল নাম্বার <span className="font-black text-blue-700 font-sans">01877-722819</span>-এ মোট <span className="font-bold text-amber-700">BDT {toBengaliDigit(currentPkg.price.toFixed(2))}</span> সেন্ড মানি করুন।
          </p>
          <p className="text-[11px] leading-relaxed">
            পেমেন্ট সফল হলে ট্রানজেকশন আইডি এবং আপনার একাউন্ট জিমেইল সহ আমাদের হোয়াটসঅ্যাপ নাম্বার <span className="font-bold font-sans">01877-722819</span>-এ মেসেজ দিন অথবা সাপোর্ট ইমেইল <span className="font-bold text-blue-600 underline font-sans">fnusaib@gmail.com</span>-এ ইমেইল করুন। আমরা ৫ মিনিটের মধ্যে আপনার প্রিমিয়াম এক্টিভেট করে দেবো।
          </p>
        </div>

        {/* Main Subscribe Button */}
        <button
          type="button"
          onClick={() => handleUpgrade(false)}
          disabled={loading}
          className={`w-full text-white font-extrabold py-3.5 rounded-2xl text-sm shadow-lg active:scale-99 transition-all cursor-pointer flex items-center justify-center gap-2 font-sans ${
            selectedPackage === '3_months' ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20' :
            selectedPackage === '1_year' ? 'bg-[#00D4B2] hover:bg-[#02c0a1] shadow-teal-500/20' :
            selectedPackage === '10_years' ? 'bg-[#F59E0B] hover:bg-amber-600 shadow-amber-500/20' :
            'bg-[#7F1D1D] hover:bg-red-800 shadow-red-900/20'
          }`}
        >
          <Crown className="w-4.5 h-4.5 fill-white text-white" />
          <span>প্রিমিয়াম চালু করুন</span>
        </button>

        {/* Subscription Terms Condition */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-slate-700">
            <HelpCircle className="w-4 h-4 text-slate-500" />
            <span className="font-extrabold text-[11px] uppercase tracking-wider">সাবস্ক্রিপশন শর্তাবলী</span>
          </div>
          
          <ul className="space-y-1.5 text-[10px] text-slate-500 leading-normal font-sans">
            {currentPkg.terms.map((term, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="text-blue-600 font-bold shrink-0">•</span>
                <span>{term}</span>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
}
