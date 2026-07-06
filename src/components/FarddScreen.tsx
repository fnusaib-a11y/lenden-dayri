import React, { useState } from 'react';
import { ArrowLeft, CheckSquare, Square, Plus, Trash2, ShoppingBasket, DollarSign } from 'lucide-react';
import { ChecklistItem } from '../types';
import { playClickSound, toBengaliDigit } from '../utils';

interface FarddScreenProps {
  checklist: ChecklistItem[];
  onAddChecklistItem: (text: string, quantity: string, price: number) => void;
  onToggleChecklistItem: (id: string) => void;
  onDeleteChecklistItem: (id: string) => void;
  onBack: () => void;
}

export default function FarddScreen({
  checklist,
  onAddChecklistItem,
  onToggleChecklistItem,
  onDeleteChecklistItem,
  onBack,
}: FarddScreenProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [text, setText] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');

  const totalSum = checklist.reduce((sum, item) => sum + (item.price || 0), 0);
  const completedSum = checklist
    .filter((item) => item.completed)
    .reduce((sum, item) => sum + (item.price || 0), 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddChecklistItem(text, qty || '১ টি', parseFloat(price) || 0);
    setText('');
    setQty('');
    setPrice('');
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
          <span className="font-semibold text-lg tracking-wide">ফর্দ / ফর্ম খাতা</span>
        </div>
        <ShoppingBasket className="w-5 h-5 opacity-90" />
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20">
        {/* Statistics and calculations banner */}
        <div className="bg-white border-2 border-primary-green/20 rounded-2xl p-4.5 shadow-xs grid grid-cols-2 text-center divide-x divide-slate-100">
          <div>
            <span className="text-slate-500 text-[10px] font-medium block">ফর্দের মোট হিসাব</span>
            <span className="font-mono text-base font-black text-slate-800">
              {toBengaliDigit(totalSum)} ৳
            </span>
          </div>
          <div>
            <span className="text-emerald-700 text-[10px] font-medium block">ক্রয়কৃত মালামাল</span>
            <span className="font-mono text-base font-black text-emerald-600">
              {toBengaliDigit(completedSum)} ৳
            </span>
          </div>
        </div>

        {/* Checklist Rows list */}
        <div className="space-y-3">
          {checklist.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">কোনো ফর্দ বা বাজারের তালিকা নেই</p>
          ) : (
            checklist.map((item) => (
              <div 
                key={item.id}
                className={`bg-white border p-3 rounded-2xl shadow-xs transition-all flex items-center justify-between ${
                  item.completed ? 'border-primary-green bg-emerald-50/10' : 'border-slate-200'
                }`}
              >
                <div 
                  onClick={() => { playClickSound(); onToggleChecklistItem(item.id); }}
                  className="flex items-center gap-3 cursor-pointer flex-1"
                >
                  <div className={`p-1.5 rounded-lg ${item.completed ? 'text-primary-green' : 'text-slate-400'}`}>
                    {item.completed ? (
                      <CheckSquare className="w-5 h-5" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <h5 className={`font-bold text-xs text-slate-800 ${item.completed ? 'line-through text-slate-400 font-medium' : ''}`}>
                      {item.text}
                    </h5>
                    <div className="flex gap-2 items-center text-[10px] text-slate-500 font-medium mt-0.5">
                      <span className="bg-slate-100 px-1.5 py-0.5 rounded-md font-mono">{toBengaliDigit(item.quantity)}</span>
                      {item.price ? <span className="font-mono text-primary-green font-bold text-[11px]">{toBengaliDigit(item.price)} ৳</span> : null}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => { playClickSound(); onDeleteChecklistItem(item.id); }}
                  className="p-1 px-1.5 text-slate-300 hover:text-red-500 rounded transition-all"
                  title="মুছুন"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Floating Plus Add Item */}
      <div className="absolute bottom-4 left-0 right-0 px-4 shrink-0 transition-all z-20">
        <button
          onClick={() => { playClickSound(); setIsAddOpen(true); }}
          className="w-full bg-primary-green hover:bg-dark-green text-white font-medium py-3 rounded-full shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all text-sm"
        >
          <Plus className="w-5 h-5" />
          ফর্দে মাল যোগ করুন
        </button>
      </div>

      {/* Add Item Modal */}
      {isAddOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-250">
            <div className="bg-primary-green text-white px-4 py-3.5 flex justify-between items-center">
              <span className="font-semibold text-sm">নতুন জিনিস যোগ করুন</span>
              <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-3.5 text-xs text-left">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">জিনিসের নাম</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: মসুর ডাল, রুই মাছ, কলম"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">পরিমাণ / ওজন</label>
                  <input
                    type="text"
                    placeholder="যেমন: ৫০০ গ্রাম বা ৫ টি"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">প্রত্যাশিত দাম (৳)</label>
                  <input
                    type="number"
                    placeholder="যেমন: ১৯০"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50/50 p-2.5 rounded-lg outline-none focus:border-primary-green font-mono"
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
                  তালিকায় তুলুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
