import React, { useState } from 'react';
import { ArrowLeft, Target, Award, Plus, Trash2, Edit2, AlertCircle } from 'lucide-react';
import { Budget } from '../types';
import { playClickSound, toBengaliDigit } from '../utils';

interface BudgetScreenProps {
  budgets: Budget[];
  onUpdateLimit: (id: string, limit: number) => void;
  onAddBudget: (category: string, limit: number) => void;
  onDeleteBudget: (id: string) => void;
  onBack: () => void;
}

export default function BudgetScreen({
  budgets,
  onUpdateLimit,
  onAddBudget,
  onDeleteBudget,
  onBack,
}: BudgetScreenProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim() || !limit) return;
    onAddBudget(category, parseFloat(limit) || 1000);
    setCategory('');
    setLimit('');
    setIsAddOpen(false);
    playClickSound();
  };

  const handleEditSubmit = (id: string) => {
    onUpdateLimit(id, parseFloat(editVal) || 0);
    setEditId(null);
    setEditVal('');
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
          <span className="font-semibold text-lg tracking-wide">মাসিক বাজেট হিসাব</span>
        </div>
        <Target className="w-5 h-5 opacity-90" />
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20">
        
        {/* Progress Alert */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2.5 text-xs text-amber-800 leading-relaxed">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">স্মার্ট বাজেট সতর্কতা:</span> কোনো খাতের ব্যয় বাজেটের ৮০% ছাড়িয়ে গেলে ফ্লোটিং সংকেত বা লাল নির্দেশক রেখা দেখা যাবে।
          </div>
        </div>

        {/* Budgets list */}
        <div className="space-y-3.5">
          {budgets.map((b) => {
            const ratio = b.limit > 0 ? b.spent / b.limit : 0;
            const pctVal = Math.min(100, Math.round(ratio * 100));
            const isWarning = pctVal >= 80;
            const isOver = b.spent > b.limit;

            return (
              <div 
                key={b.id} 
                className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs relative space-y-2.5"
              >
                {/* Title and stats bar */}
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">{b.category}</h4>
                    <span className="text-[10px] text-slate-400 font-medium">বিগত ৩০ দিনের হিসেব</span>
                  </div>
                  
                  <div className="text-right">
                    {editId === b.id ? (
                      <div className="flex gap-1 items-center">
                        <input
                          type="number"
                          value={editVal}
                          onChange={(e) => setEditVal(e.target.value)}
                          className="w-16 border rounded text-xs p-1 outline-none font-mono"
                          placeholder="লিমিট"
                        />
                        <button
                          onClick={() => handleEditSubmit(b.id)}
                          className="bg-primary-green text-white px-2 py-1 rounded text-[10px]"
                        >
                          ঠিক
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 justify-end">
                        <span className="font-mono font-bold text-xs text-slate-700">
                          {toBengaliDigit(b.spent)} / {toBengaliDigit(b.limit)} ৳
                        </span>
                        <button 
                          onClick={() => { playClickSound(); setEditId(b.id); setEditVal(String(b.limit)); }}
                          className="p-1 text-slate-400 hover:text-slate-600"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                    <span className={`text-[9px] font-black tracking-wide ${isOver ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-emerald-600'}`}>
                      {isOver ? 'বাজেট অতিক্রম হয়েছে!' : isWarning ? 'সীমার সন্নিকটে!' : 'নিরাপদ সীমায় রয়েছে'} ({toBengaliDigit(pctVal)}%)
                    </span>
                  </div>
                </div>

                {/* Progress bar structure */}
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      isOver ? 'bg-red-500' : isWarning ? 'bg-amber-500' : 'bg-primary-green'
                    }`}
                    style={{ width: `${pctVal}%` }}
                  />
                </div>

                {/* Absolute trash deletion option */}
                <button
                  onClick={() => { playClickSound(); onDeleteBudget(b.id); }}
                  className="absolute bottom-2.5 right-3 p-1 text-slate-300 hover:text-red-500 rounded transition-all"
                  title="বাজেট মুছুন"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Plus button */}
      <div className="absolute bottom-4 left-0 right-0 px-4 shrink-0 transition-all z-20">
        <button
          onClick={() => { playClickSound(); setIsAddOpen(true); }}
          className="w-full bg-primary-green hover:bg-dark-green text-white font-medium py-3 rounded-full shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all text-sm"
        >
          <Plus className="w-5 h-5" />
          নতুন বাজেট যোগ করুন
        </button>
      </div>

      {/* Add Budget Modal */}
      {isAddOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-250">
            <div className="bg-primary-green text-white px-4 py-3.5 flex justify-between items-center">
              <span className="font-semibold text-sm">নতুন বাজেট লিমিট যোগ করুন</span>
              <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAdd} className="p-4 space-y-3.5 text-xs text-left">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">ক্যাটাগরি বা খরচ খাত</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: ঘরভাড়া, বিনোদন, খাবার সামগ্রী"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">ধাপ / মাসিক বাজেট সর্বোচ্চ লিমিট (৳)</label>
                <input
                  type="number"
                  required
                  placeholder="যেমন: ১৫০০০0"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green"
                />
              </div>

              <div className="flex gap-2 pt-2">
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
                  তৈরি করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
