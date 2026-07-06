import React, { useState } from 'react';
import { ArrowLeft, UserPlus, Phone, MapPin, Trash2, ArrowUpRight, ArrowDownRight, X, User, Mail, MoreHorizontal } from 'lucide-react';
import { DebtorCreditor } from '../types';
import { playClickSound, toBengaliDigit } from '../utils';

interface DebtsScreenProps {
  debtors: DebtorCreditor[];
  onAddDebtor: (name: string, phone: string, address: string, imageUrl: string, pawna: number, deyna: number) => void;
  onDeleteDebtor: (id: string) => void;
  onUpdateDebtor: (debtor: DebtorCreditor) => void;
  onBack: () => void;
}

const resizeImage = (base64Str: string, maxWidth = 200, maxHeight = 200): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height *= maxWidth / width;
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width *= maxHeight / height;
          height = maxHeight;
        }
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.5));
    };
  });
};

export default function DebtsScreen({ debtors, onAddDebtor, onDeleteDebtor, onUpdateDebtor, onBack }: DebtsScreenProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isTransactionOpen, setIsTransactionOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<'RECEIVED' | 'GAVE'>('RECEIVED');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [relation, setRelation] = useState('');
  const [pawna, setPawna] = useState('');
  const [deyna, setDeyna] = useState('');
  const [selectedDebtor, setSelectedDebtor] = useState<DebtorCreditor | null>(null);

  // Math totals
  const totalPawna = debtors.reduce((sum, d) => sum + d.pawna, 0);
  const totalDeyna = debtors.reduce((sum, d) => sum + d.deyna, 0);

  const handleTransaction = () => {
    if (!selectedDebtor || !amount) return;
    
    const amountNum = parseFloat(amount);
    const updatedDebtor = { ...selectedDebtor };
    
    // Update payments
    const newPayment = {
      date: new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ", " + new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      amount: transactionType === 'RECEIVED' ? -amountNum : amountNum,
      description: description || (transactionType === 'RECEIVED' ? 'আমি পাব' : 'সে পাবে')
    };
    updatedDebtor.payments = [...(updatedDebtor.payments || []), newPayment];
    
    // Update totals
    if (transactionType === 'RECEIVED') {
        updatedDebtor.pawna -= amountNum;
    } else {
        updatedDebtor.deyna += amountNum;
    }
    
    onUpdateDebtor(updatedDebtor);
    setSelectedDebtor(updatedDebtor);
    setIsTransactionOpen(false);
    setAmount('');
    setDescription('');
    playClickSound();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddDebtor(
      name,
      phone || '০১৭০০০০০০০০',
      address || 'নরসিংদী',
      imageUrl,
      parseFloat(pawna) || 0,
      parseFloat(deyna) || 0
    );
    setName('');
    setPhone('');
    setAddress('');
    setImageUrl('');
    setRelation('');
    setPawna('');
    setDeyna('');
    setIsAddOpen(false);
    playClickSound();
  };

  if (selectedDebtor) {
    const netBalance = selectedDebtor.deyna - selectedDebtor.pawna;
    
    return (
      <div className="flex flex-col h-full bg-slate-50 relative select-none">
        {/* Detail App Bar */}
        <div className="bg-white px-4 py-3 text-slate-800 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-2">
            <button onClick={() => setSelectedDebtor(null)} className="p-1 hover:bg-slate-100 rounded-full transition-all">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-semibold text-base">{selectedDebtor.name}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-500">
            <MoreHorizontal className="w-5 h-5 cursor-pointer" />
            <Trash2 className="w-5 h-5 cursor-pointer text-red-500" onClick={() => { onDeleteDebtor(selectedDebtor.id); setSelectedDebtor(null); }} />
          </div>
        </div>

        {/* Debtor Header Info */}
        <div className="bg-white p-4 flex flex-col items-center border-b border-slate-100">
            {selectedDebtor.imageUrl ? (
                <img src={selectedDebtor.imageUrl} alt={selectedDebtor.name} className="w-20 h-20 rounded-full object-cover mb-3" />
            ) : (
                <div className="w-20 h-20 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold text-3xl mb-3">
                    {selectedDebtor.name.charAt(0)}
                </div>
            )}
            <h2 className="font-bold text-lg text-slate-800">{selectedDebtor.name}</h2>
            <div className="text-xs text-slate-500 mt-1">{selectedDebtor.relation || '---'}</div>
            <div className="text-xs text-slate-500 mt-1">{selectedDebtor.address}</div>
            <div className="flex gap-4 mt-3 text-emerald-700">
                <Phone className="w-5 h-5" />
                <MapPin className="w-5 h-5" />
                <Mail className="w-5 h-5" />
            </div>
        </div>

        {/* Balance Card */}
        <div className="bg-[#FFF5F5] m-3.5 border border-red-100 rounded-2xl p-4 text-center">
            <span className="text-red-500 text-xs font-semibold block mb-1">
                {netBalance > 0 ? "আমি দিবো:" : "আমি পাবো:"}
            </span>
            <span className="font-mono text-xl font-black text-red-500 block">
                ৳ {toBengaliDigit(Math.abs(netBalance).toString())}
            </span>
        </div>

        {/* Transaction List */}
        <div className="flex-1 overflow-y-auto px-3.5 space-y-2 pb-24">
            {selectedDebtor.payments?.map((p, index) => (
                <div key={index} className="bg-white rounded-xl p-3 flex items-center justify-between shadow-xs border border-slate-50">
                    <div className="flex items-center gap-3">
                        {p.amount > 0 ? (
                            <ArrowUpRight className="w-5 h-5 text-red-500" />
                        ) : (
                            <ArrowDownRight className="w-5 h-5 text-emerald-500" />
                        )}
                        <div>
                            <p className="text-xs font-semibold text-slate-800">{p.description}</p>
                            <p className="text-[10px] text-slate-400">{p.date}</p>
                        </div>
                    </div>
                    <span className={`font-mono font-bold text-sm ${p.amount > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                        ৳ {toBengaliDigit(Math.abs(p.amount).toString())}
                    </span>
                    <MoreHorizontal className="w-4 h-4 text-slate-400 ml-2" />
                </div>
            ))}
        </div>

        {/* Footer Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-white border-t flex gap-3">
            <button 
                onClick={() => { setTransactionType('RECEIVED'); setIsTransactionOpen(true); }}
                className="flex-1 bg-emerald-600 text-white text-base font-extrabold py-3.5 rounded-full shadow-lg">আমি পাব</button>
            <button 
                onClick={() => { setTransactionType('GAVE'); setIsTransactionOpen(true); }}
                className="flex-1 bg-red-500 text-white text-base font-extrabold py-3.5 rounded-full shadow-lg">সে পাবে</button>
        </div>
        
        {/* Transaction Modal */}
        {isTransactionOpen && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
                    <div className="p-6">
                        <div className="flex bg-slate-100 p-1 rounded-full mb-6">
                            <button 
                                onClick={() => setTransactionType('RECEIVED')} 
                                className={`flex-1 text-base font-extrabold py-3 rounded-full transition-all ${transactionType === 'RECEIVED' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500'}`}
                            >আমি পাব</button>
                            <button 
                                onClick={() => setTransactionType('GAVE')} 
                                className={`flex-1 text-base font-extrabold py-3 rounded-full transition-all ${transactionType === 'GAVE' ? 'bg-red-500 text-white shadow-md' : 'text-slate-500'}`}
                            >সে পাবে</button>
                        </div>
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-slate-500 text-xs">সময়: {new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ", " + new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-slate-500 text-xs mb-1">টাকার পরিমাণ</label>
                                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full text-xl font-bold p-2 border-b-2 border-slate-300 outline-none focus:border-blue-500" />
                            </div>
                            <div>
                                <label className="block text-slate-500 text-xs mb-1">বিবরণ (ঐচ্ছিক)</label>
                                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-2 border-b-2 border-slate-300 outline-none focus:border-blue-500" />
                            </div>
                        </div>
                        
                        {/* Memo image placeholder - just design for now */}
                        <div className="mt-6 flex justify-center">
                            <div className="bg-slate-100 rounded-full py-3 px-6 flex items-center gap-2 text-slate-600 text-sm">
                                <div className="p-2 bg-white rounded-full"><User className="w-4 h-4" /></div>
                                মেমো ছবি
                            </div>
                        </div>
                        
                        <div className="flex gap-4 mt-8">
                            <button onClick={() => setIsTransactionOpen(false)} className="flex-1 text-slate-500 font-bold py-3">বাতিল</button>
                            <button onClick={handleTransaction} className="flex-1 bg-emerald-600 text-white font-bold py-3 rounded-2xl shadow-lg">সেভ</button>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* App Bar */}
      <div className="bg-white px-4 py-3 text-slate-800 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-slate-100 rounded-full transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-lg tracking-wide">দেনা পাওনা</span>
        </div>
        <div className="w-5 h-5" />
      </div>

      {/* Main Content Drawer */}
      <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4 pb-20">
        
        {/* Summary Card */}
        <div className="bg-[#EBF8FF] border border-[#BEE3F8] rounded-2xl p-4 shadow-sm grid grid-cols-3 gap-2">
            <div className="text-center">
                <span className="text-emerald-700 text-[10px] font-semibold block mb-0.5">আমি পাবো</span>
                <span className="font-mono text-lg font-black text-slate-800 block">{toBengaliDigit(Math.abs(totalPawna).toFixed(1))}</span>
            </div>
            <div className="text-center border-l border-[#BEE3F8]">
                <span className="text-red-700 text-[10px] font-semibold block mb-0.5">আমি দিবো</span>
                <span className="font-mono text-lg font-black text-slate-800 block">{toBengaliDigit(totalDeyna.toFixed(1))}</span>
            </div>
            <div className="text-center border-l border-[#BEE3F8]">
                <span className="text-blue-700 text-[10px] font-semibold block mb-0.5">লেনদেন</span>
                <span className="font-mono text-lg font-black text-slate-800 block">{toBengaliDigit(debtors.length.toString())} জন</span>
            </div>
        </div>

        {/* Search Bar and Filters */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="নাম বা বিবরণ দিয়ে খুঁজুন..."
              className="w-full bg-slate-100 border border-slate-200 p-3 rounded-full pl-10 text-xs text-slate-700 shadow-sm outline-none focus:bg-white focus:border-primary-green transition-all"
            />
            <div className="absolute left-3 top-3.5 text-slate-400">🔍</div>
          </div>
          <button className="bg-slate-100 p-3 rounded-full text-slate-600"><div className="w-5 h-5 flex items-center justify-center">▼</div></button>
          <button className="bg-slate-100 p-3 rounded-full text-slate-600"><div className="w-5 h-5 flex items-center justify-center">≡</div></button>
        </div>

        {/* Add Debtor Button */}
        <button
          onClick={() => { playClickSound(); setIsAddOpen(true); }}
          className="fixed bottom-6 right-6 bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-full shadow-lg z-40 active:scale-95 transition-all"
        >
          <UserPlus className="w-6 h-6" />
        </button>

        {/* Borrower directories list */}
        <div className="space-y-3">
          {debtors.map((d) => {
            const balance = d.deyna - d.pawna;
            return (
              <div 
                key={d.id}
                onClick={() => { setSelectedDebtor(d); }}
                className={`rounded-2xl p-3 shadow-xs relative hover:shadow-md transition-all flex gap-3 cursor-pointer border ${balance > 0 ? 'bg-[#FFF5F5] border-red-100' : 'bg-[#F0F9FF] border-blue-100'}`}
              >
                {d.imageUrl ? (
                  <img src={d.imageUrl} alt={d.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-lg shrink-0">
                    {d.name.charAt(0)}
                  </div>
                )}
                <div className="flex-1 flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-sm text-slate-800">{d.name}</h4>
                    <p className="text-[10px] text-slate-500">{d.relation || '---'}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <p className="text-[10px] text-slate-500 flex items-center gap-1"><Phone className="w-3 h-3" /> {toBengaliDigit(d.phone)}</p>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {d.address}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-mono font-black text-sm ${balance > 0 ? 'text-red-600' : 'text-blue-600'}`}>৳ {toBengaliDigit(Math.abs(balance).toString())}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Debtor Modal */}
      {isAddOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
            
            {/* Modal Header */}
            <div className="flex flex-col items-center p-6 pb-2">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center relative mb-4 border border-slate-100 shadow-inner">
                    {imageUrl ? (
                      <img src={imageUrl} alt="Debtor" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <div className="text-slate-300"><User className="w-10 h-10" /></div>
                    )}
                    <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                            const reader = new FileReader();
                            reader.onloadend = () => resizeImage(reader.result as string).then(setImageUrl);
                            reader.readAsDataURL(e.target.files[0]);
                        }
                    }} />
                </div>
                <p className="text-[10px] text-slate-400 text-center font-medium">সুন্দর এক্সপেরিয়েন্সের জন্য তথ্য বাংলায় লিখুন</p>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <User className="w-4 h-4 text-slate-400" />
                <input type="text" required placeholder="নাম *" value={name} onChange={(e) => setName(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <Phone className="w-4 h-4 text-slate-400" />
                <input type="text" placeholder="মোবাইল" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <div className="text-slate-400 font-bold text-sm">👪</div>
                <input type="text" placeholder="সম্পর্ক" value={relation} onChange={(e) => setRelation(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <MapPin className="w-4 h-4 text-slate-400" />
                <input type="text" placeholder="ঠিকানা" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <input type="email" placeholder="ই-মেইল" className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsAddOpen(false)} className="flex-1 text-slate-500 font-medium py-2 rounded-2xl hover:bg-slate-50">বাতিল</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white font-semibold py-3 px-6 rounded-2xl shadow-lg shadow-blue-200">সেভ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
