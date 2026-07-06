import React, { useState } from 'react';
import { ArrowLeft, Landmark, LandmarkIcon, Trash2, Plus, Sparkles, MessageSquareDot, HelpCircle, LandmarkIcon as BankIcon, CloudLightning } from 'lucide-react';
import { BankAccount } from '../types';
import { playClickSound, formatCurrency, toBengaliDigit } from '../utils';

interface SavingsScreenProps {
  accounts: BankAccount[];
  onAddAccount: (name: string, accountNumber: string, address: string, balance: number) => void;
  onDeleteAccount: (id: string) => void;
  onBack: () => void;
}

export default function SavingsScreen({ accounts, onAddAccount, onDeleteAccount, onBack }: SavingsScreenProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [bankName, setBankName] = useState('');
  const [acNo, setAcNo] = useState('');
  const [address, setAddress] = useState('');
  const [balance, setBalance] = useState('');

  const totalSavings = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim() || !acNo.trim() || !balance) return;
    onAddAccount(bankName, acNo, address || 'ঢাকা', parseFloat(balance) || 0);
    setBankName('');
    setAcNo('');
    setAddress('');
    setBalance('');
    setIsAddOpen(false);
    playClickSound();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* App Bar */}
      <div className="bg-primary-green px-4 py-3 text-white flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-emerald-700/50 rounded-full transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-lg tracking-wide">সঞ্চয়ী হিসাব</span>
        </div>
        <button 
          onClick={() => { playClickSound(); alert("সঞ্চয় ডাটা ক্লাউডে সুরক্ষিত করা হয়েছে!"); }}
          className="p-1.5 bg-emerald-700/30 hover:bg-emerald-700/50 rounded-full transition-all"
        >
          <CloudLightning className="w-4 h-4 animate-bounce text-emerald-100" />
        </button>
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4 pb-20">
        
        {/* Total Savings display - exact outline box from screenshot */}
        <div className="bg-white border border-primary-green rounded-2xl p-4 shadow-xs flex flex-col items-center justify-center">
          <span className="text-emerald-700 text-xs font-semibold mb-1">সর্বমোট সঞ্চয়</span>
          <div className="border-2 border-primary-green/60 rounded-xl px-8 py-2 bg-slate-50 relative">
            <span className="font-mono text-xl font-bold text-slate-800 tracking-wide">
              {toBengaliDigit(totalSavings.toFixed(1))} ৳
            </span>
          </div>
        </div>

        {/* Bank list */}
        <div className="space-y-3">
          {accounts.map((acc) => (
            <div 
              key={acc.id}
              className="bg-white border border-primary-green/20 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex select-none"
            >
              {/* Left Stripe Indicator */}
              <div className="w-1.5 bg-primary-green" />

              {/* Main Info */}
              <div className="flex-1 p-3 flex justify-between items-center text-xs relative">
                <div className="space-y-1.5">
                  {/* Bank Name Badge */}
                  <h4 className="font-bold text-sm text-emerald-700">{acc.name}</h4>
                  
                  {/* Account Number in red label with rose bg */}
                  <div className="inline-block bg-red-50 text-red-600 text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm">
                    AC- {acc.accountNumber}
                  </div>

                  {/* Address */}
                  <p className="text-slate-500 font-medium">
                    ঠিকানা – <span className="text-slate-700">{acc.address}</span>
                  </p>

                  <p className="text-[9px] text-slate-400 font-mono">2026-05-23 16:17:33 PM</p>
                </div>

                {/* Balance section list right */}
                <div className="text-right pr-6">
                  <span className="text-[10px] text-slate-400 font-medium block">ব্যালেন্স</span>
                  <span className="font-mono text-sm font-black text-blue-600">
                    {acc.balance.toFixed(1)}
                  </span>
                </div>

                {/* Operation button: Trash */}
                <button
                  onClick={() => { playClickSound(); onDeleteAccount(acc.id); }}
                  className="absolute right-2 top-2 p-1.5 text-slate-300 hover:text-red-500 rounded-full transition-all"
                  title="হিসাব মুছুন"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating Add Savings Profile */}
      <div className="absolute bottom-4 left-0 right-0 px-4 shrink-0 transition-all z-20">
        <button
          onClick={() => { playClickSound(); setIsAddOpen(true); }}
          className="w-full bg-primary-green hover:bg-dark-green text-white font-medium py-3 rounded-full shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all text-sm"
        >
          <Plus className="w-5 h-5" />
          সঞ্চয় প্রোফাইল যোগ করুন
        </button>
      </div>

      {/* Add Bank Modal */}
      {isAddOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-primary-green text-white px-4 py-3.5 flex justify-between items-center">
              <span className="font-semibold text-sm">নতুন সঞ্চয় অ্যাকাউন্ট প্রোফাইল</span>
              <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs text-left">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">ব্যাংক অথবা খাতের নাম</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: জনতা ব্যাংক, সোনালী ব্যাংক, পার্সোনাল ড্রয়ার"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">অ্যাকউন্ট নম্বর / সিরিয়াল</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: ১০২৫৭৪৩৬৯০ বা ০ (যদি না থাকে)"
                  value={acNo}
                  onChange={(e) => setAcNo(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">শাখা / ঠিকানা</label>
                  <input
                    type="text"
                    required
                    placeholder="নরসিংদী ব্রাঞ্চ"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">বর্তমান ব্যালেন্স (৳)</label>
                  <input
                    type="number"
                    required
                    placeholder="১০০০০"
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green"
                  />
                </div>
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
                  অ্যাকাউন্ট খুলুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
