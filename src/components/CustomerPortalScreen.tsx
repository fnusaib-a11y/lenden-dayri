import React, { useState, useEffect } from 'react';
import { ArrowLeft, Search, Phone, ShieldAlert, CheckCircle, Clock, FileText, UserCheck, Smartphone, Lock } from 'lucide-react';
import { playClickSound, toBengaliDigit } from '../utils';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DebtorCreditor, UserProfile } from '../types';

interface CustomerPortalScreenProps {
  onBack: () => void;
  shopOwnerId?: string | null;
  shopProfile?: UserProfile | null;
}

export default function CustomerPortalScreen({ onBack, shopOwnerId, shopProfile }: CustomerPortalScreenProps) {
  const [targetPhone, setTargetPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [customerData, setCustomerData] = useState<DebtorCreditor | null>(null);
  const [shopInfo, setShopInfo] = useState<UserProfile | null>(shopProfile || null);
  const [shopId, setShopId] = useState<string | null>(shopOwnerId || null);

  // Search Shop Lists if we don't have a direct shop context
  const [searchShopPhone, setSearchShopPhone] = useState('');
  const [shopSearchLoading, setShopSearchLoading] = useState(false);

  // Load shop profile if shopId is provided but shopInfo is not loaded
  useEffect(() => {
    async function loadShop() {
      if (shopId && !shopInfo) {
        try {
          const shopDoc = await getDoc(doc(db, 'users', shopId));
          if (shopDoc.exists()) {
            setShopInfo(shopDoc.data() as UserProfile);
          }
        } catch (err) {
          console.error("Error loading shop for portal:", err);
        }
      }
    }
    loadShop();
  }, [shopId, shopInfo]);

  // Find Shop by its phone/email/businessName if not already selected
  const handleFindShop = async () => {
    if (!searchShopPhone.trim()) {
      setErrorMsg('দয়া করে দোকানদারের মোবাইল নম্বরটি দিন');
      return;
    }
    playClickSound();
    setShopSearchLoading(true);
    setErrorMsg('');
    setCustomerData(null);
    try {
      const q = query(
        collection(db, 'users'),
        where('phone', '==', searchShopPhone.trim())
      );
      const querySnap = await getDocs(q);
      if (querySnap.empty) {
        // Try query by email or businessName as fallback
        setErrorMsg('কোনো দোকান বা ব্যবসা প্রতিষ্ঠান খুঁজে পাওয়া যায়নি!');
        setShopInfo(null);
        setShopId(null);
      } else {
        const foundDoc = querySnap.docs[0];
        const data = foundDoc.data() as UserProfile;
        setShopInfo(data);
        setShopId(foundDoc.id);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('সার্ভার ত্রুটি! আবার চেষ্টা করুন।');
    } finally {
      setShopSearchLoading(false);
    }
  };

  // Search Customer Ledger
  const handleSearchLedger = async () => {
    if (!shopId || !shopInfo) {
      setErrorMsg('দয়া করে প্রথমে দোকানদার খুঁজুন');
      return;
    }
    
    // Safety check: portal is premium only!
    if (!shopInfo.isPremium) {
      setErrorMsg('দুঃখিত, এই ব্যবসার কাস্টমার পোর্টাল নিষ্ক্রিয় আছে। শুধুমাত্র প্রিমিয়াম ভার্সনে এটি সচল থাকে।');
      return;
    }

    if (!targetPhone.trim()) {
      setErrorMsg('দয়া করে আপনার নিজের মোবাইল নম্বরটি দিন');
      return;
    }

    playClickSound();
    setLoading(true);
    setErrorMsg('');
    setCustomerData(null);

    try {
      const debtsRef = collection(db, 'users', shopId, 'debts');
      const q = query(debtsRef, where('phone', '==', targetPhone.trim()));
      const querySnap = await getDocs(q);

      if (querySnap.empty) {
        setErrorMsg('আপনার নম্বরে এই দোকানে কোনো দেনা-পাওনার হিসাব পাওয়া যায়নি!');
      } else {
        const docData = querySnap.docs[0].data() as DebtorCreditor;
        setCustomerData(docData);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('তথ্য খুঁজতে ব্যর্থ হয়েছে, পুনরায় চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* App Bar */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-4 py-3 text-white flex items-center gap-2 shadow-md shrink-0">
        <button onClick={() => { playClickSound(); onBack(); }} className="p-1 hover:bg-emerald-700/50 rounded-full transition-all">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-semibold text-sm tracking-wide">কাস্টমার পোর্টাল (গ্রাহক স্বচ্ছতা)</span>
      </div>

      {/* Main Form container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 text-left">
        
        {/* Banner */}
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-4 rounded-2xl text-white text-xs space-y-1.5 shadow-sm">
          <h3 className="font-extrabold text-sm flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" /> আপনার দেনা-পাওনা চেক করুন
          </h3>
          <p className="text-[10px] text-emerald-100 leading-normal">
            ব্যবসায়ের ১০০% স্বচ্ছতা নিশ্চিত করতে তৈরি আমাদের এই ডিজিটাল কাস্টমার পোর্টাল। নিচে আপনার রেজিস্টার্ড মোবাইল নম্বর দিয়ে আপনার ব্যক্তিগত লেনদেনের বিবরণী সরাসরি দেখে নিন।
          </p>
        </div>

        {/* STEP 1: Find Shop if not provided */}
        {!shopId && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-3xs space-y-3">
            <div>
              <span className="font-extrabold text-slate-800 text-[11px] block">ধাপ ১: দোকানদার খুঁজুন</span>
              <p className="text-[9.5px] text-slate-400 mt-0.5">যে দোকানের লেনদেন দেখতে চান তার রেজিস্টার্ড মোবাইল নম্বর দিন</p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="tel"
                  value={searchShopPhone}
                  onChange={(e) => setSearchShopPhone(e.target.value)}
                  placeholder="যেমন: ০১৭১২৩৪৫৬৭৮"
                  className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-emerald-500 font-bold font-mono"
                />
                <Smartphone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
              <button
                onClick={handleFindShop}
                disabled={shopSearchLoading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shrink-0 flex items-center justify-center gap-1"
              >
                {shopSearchLoading ? 'খোঁজা হচ্ছে...' : 'দোকান খুঁজুন'}
              </button>
            </div>
          </div>
        )}

        {/* Shop Information Header (if shop found/provided) */}
        {shopInfo && (
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-3xs flex items-center justify-between gap-3">
            <div className="text-xs">
              <span className="bg-slate-100 text-slate-500 font-extrabold text-[8px] px-1.5 py-0.5 rounded-full uppercase tracking-wider">সংযুক্ত দোকান</span>
              <h4 className="font-black text-slate-800 text-xs mt-1">{shopInfo.businessName || 'লেনদেন ডায়েরী এন্টারপ্রাইজ'}</h4>
              <p className="text-[9.5px] text-slate-400">মালিক: {shopInfo.name} • {shopInfo.phone}</p>
            </div>
            
            {/* Status indicator */}
            <div className="shrink-0 flex flex-col items-end">
              {shopInfo.isPremium ? (
                <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[8.5px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
                  ✓ সচল পোর্টাল
                </span>
              ) : (
                <span className="bg-rose-50 border border-rose-100 text-rose-600 text-[8.5px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5 text-rose-500" />
                  <span>পোর্টাল বন্ধ</span>
                </span>
              )}
              {!shopOwnerId && (
                <button 
                  onClick={() => { playClickSound(); setShopId(null); setShopInfo(null); setCustomerData(null); }}
                  className="text-[8px] text-emerald-600 hover:underline font-bold mt-1.5"
                >
                  দোকান পরিবর্তন
                </button>
              )}
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl flex items-start gap-2 text-[10px] leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 2: Find Customer Ledger if shop is selected */}
        {shopId && shopInfo && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-3xs space-y-3">
            <div>
              <span className="font-extrabold text-slate-800 text-[11px] block">ধাপ ২: গ্রাহকের মোবাইল নম্বর দিয়ে খুঁজুন</span>
              <p className="text-[9.5px] text-slate-400 mt-0.5">দোকানটিতে আপনার রেজিস্টারকৃত মোবাইল নম্বরটি দিন</p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="tel"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                  placeholder="যেমন: ০১৭১২৩৪৫৬৭৮"
                  className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-emerald-500 font-bold font-mono"
                />
                <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
              <button
                onClick={handleSearchLedger}
                disabled={loading || !shopInfo.isPremium}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shrink-0 flex items-center justify-center gap-1 disabled:opacity-50"
              >
                {loading ? 'অনুসন্ধান...' : 'হিসাব দেখুন'}
              </button>
            </div>
          </div>
        )}

        {/* Customer Ledger Details Display */}
        {customerData && (
          <div className="space-y-3.5 animate-in fade-in duration-250">
            
            {/* Customer Header card */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-3xs space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-primary-green text-sm font-black uppercase">
                  {customerData.name ? customerData.name.trim().charAt(0) : 'ক'}
                </div>
                <div>
                  <h4 className="font-black text-slate-800 text-[12px]">{customerData.name}</h4>
                  <p className="text-[10px] text-slate-400">{customerData.phone} • {customerData.address || 'ঠিকানা দেওয়া নেই'}</p>
                </div>
              </div>

              {/* Status metrics */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
                {/* Out dues */}
                <div className="p-2.5 bg-rose-50/50 border border-rose-100 rounded-xl text-left">
                  <span className="text-[9.5px] text-slate-500 font-bold">দোকানদার পাবেন (বকেয়া)</span>
                  <div className="text-sm font-black text-rose-600 mt-0.5">৳ {toBengaliDigit(customerData.pawna || 0)}</div>
                </div>
                {/* Advanced paid */}
                <div className="p-2.5 bg-emerald-50/50 border border-emerald-100 rounded-xl text-left">
                  <span className="text-[9.5px] text-slate-500 font-bold">গ্রাহক পাবেন (জমা)</span>
                  <div className="text-sm font-black text-emerald-600 mt-0.5">৳ {toBengaliDigit(customerData.deyna || 0)}</div>
                </div>
              </div>
            </div>

            {/* Ledger statement list */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-3xs text-xs">
              <div className="bg-slate-100 p-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-700">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span className="font-black text-[10px] uppercase tracking-wider">লেনদেনের ইতিহাস</span>
                </div>
                <span className="text-[8.5px] text-slate-400 font-mono font-bold">Total: {customerData.payments?.length || 0} Records</span>
              </div>

              <div className="divide-y divide-slate-100 max-h-[250px] overflow-y-auto">
                {(!customerData.payments || customerData.payments.length === 0) ? (
                  <div className="p-6 text-center text-slate-400 text-[10px]">
                    এখনো কোনো লেনদেনের ইতিহাস নেই।
                  </div>
                ) : (
                  customerData.payments.map((p, idx) => (
                    <div key={idx} className="p-3 hover:bg-slate-50 transition-all flex items-center justify-between gap-3 text-left">
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-700 font-bold block leading-snug">{p.description}</span>
                        <div className="flex items-center gap-1.5 text-[8.5px] text-slate-400">
                          <Clock className="w-3 h-3 text-slate-300" />
                          <span>{p.date}</span>
                        </div>
                      </div>
                      
                      {/* Amount and type indicator */}
                      <div className="text-right">
                        <span className={`font-black font-mono text-[11px] block ${
                          p.isPayment || p.type === 'ADAY' || p.type === 'PORISHODH' ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {p.isPayment || p.type === 'ADAY' || p.type === 'PORISHODH' ? '+' : '-'} ৳ {toBengaliDigit(p.amount)}
                        </span>
                        <span className={`text-[8px] font-black uppercase px-1 py-0.2 rounded-xs border scale-95 inline-block mt-0.5 ${
                          p.isPayment || p.type === 'ADAY' || p.type === 'PORISHODH'
                            ? 'bg-emerald-50 border-emerald-100 text-emerald-700'
                            : 'bg-rose-50 border-rose-100 text-rose-700'
                        }`}>
                          {p.isPayment || p.type === 'ADAY' || p.type === 'PORISHODH' ? 'জমা দিয়েছেন' : 'বকেয়া হয়েছে'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
