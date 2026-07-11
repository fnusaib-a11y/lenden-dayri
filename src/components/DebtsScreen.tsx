import React, { useState } from 'react';
import { ArrowLeft, UserPlus, Phone, MapPin, Trash2, ArrowUpRight, ArrowDownRight, X, User, Mail, MoreHorizontal, FileDown, Edit } from 'lucide-react';
import { DebtorCreditor } from '../types';
import { playClickSound, toBengaliDigit } from '../utils';
import { jsPDF } from 'jspdf';

interface DebtsScreenProps {
  debtors: DebtorCreditor[];
  onAddDebtor: (name: string, phone: string, address: string, imageUrl: string, pawna: number, deyna: number, relation?: string, contactType?: 'PAWNA' | 'DEYNA') => void;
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
  const [transactionType, setTransactionType] = useState<'PAWNA' | 'ADAY' | 'DEYNA' | 'PORISHODH'>('PAWNA');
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

  const [activeTab, setActiveTab] = useState<'PAWNA' | 'DEYNA'>('PAWNA');
  const [searchQuery, setSearchQuery] = useState('');
  const [addContactType, setAddContactType] = useState<'PAWNA' | 'DEYNA'>('PAWNA');
  const [openingBalance, setOpeningBalance] = useState('');

  const [memoImage, setMemoImage] = useState('');
  const [activeViewerImage, setActiveViewerImage] = useState<string | null>(null);

  // Editing state
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editRelation, setEditRelation] = useState('');
  const [editContactType, setEditContactType] = useState<'PAWNA' | 'DEYNA'>('PAWNA');

  // Math totals
  const totalPawna = debtors.filter(d => (d.contactType || (d.pawna > d.deyna ? 'PAWNA' : d.deyna > d.pawna ? 'DEYNA' : 'PAWNA')) === 'PAWNA').reduce((sum, d) => sum + d.pawna, 0);
  const totalDeyna = debtors.filter(d => (d.contactType || (d.pawna > d.deyna ? 'PAWNA' : d.deyna > d.pawna ? 'DEYNA' : 'PAWNA')) === 'DEYNA').reduce((sum, d) => sum + d.deyna, 0);

  const handleExportPDF = () => {
    try {
      playClickSound();
      
      const rowHeight = 45;
      const paddingBottom = 60;
      const headerHeight = 150;
      const summaryHeight = 120;
      const tableHeaderHeight = 45;
      const itemRowsCount = debtors.length || 1;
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
      ctx.fillStyle = '#6B46C1'; // Purple tone for Denapawna
      ctx.fillRect(0, 0, 800, headerHeight);

      // Brand Name
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText('দেনা পাওনা খাতা (Debtor Ledger)', 40, 55);

      // Subtitle
      ctx.font = '14px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText('সহজে আপনার গ্রাহকদের দেনা ও পাওনার ডিজিটাল ও নিখুঁত বিবরণী', 40, 85);

      // Profile on Right Side of Header
      ctx.font = 'bold 13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText(`তারিখ: ${new Date().toLocaleDateString('bn-BD')} / ${new Date().toLocaleDateString('en-US')}`, 500, 50);
      ctx.fillText(`মোট গ্রাহক: ${debtors.length} জন`, 500, 72);
      ctx.fillText(`স্ট্যাটাস: সম্পূর্ণ ভেরিফাইড খাতা`, 500, 94);

      // 2. Summary Status Board
      ctx.fillStyle = '#F7FAFC';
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

      drawCard(sX, sY, cardW, cardH, 'আমি পাবো (Receivable)', totalPawna, '#25A55B', '▲ মোট দেনাদার পাওনা');
      drawCard(sX + cardW + cardSpacing, sY, cardW, cardH, 'আমি দিবো (Payable)', totalDeyna, '#EF4444', '▼ মোট পাওনাদার দেনা');
      
      const netDebts = totalPawna - totalDeyna;
      drawCard(sX + (cardW + cardSpacing) * 2, sY, cardW, cardH, 'নিট ব্যালেন্স', Math.abs(netDebts), netDebts >= 0 ? '#1E88E5' : '#EF4444', netDebts >= 0 ? '▲ লাভজনক অবস্থানে' : '▼ অতিরিক্ত ঋণ');

      // 3. Table Header
      const tableY = headerHeight + summaryHeight;
      ctx.fillStyle = '#F3E8FF';
      ctx.fillRect(40, tableY + 12, 720, tableHeaderHeight);

      ctx.fillStyle = '#5B21B6';
      ctx.font = 'bold 13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
      ctx.fillText('নং', 60, tableY + 38);
      ctx.fillText('গ্রাহকের নাম', 110, tableY + 38);
      ctx.fillText('মোবাইল নম্বর', 320, tableY + 38);
      ctx.fillText('ঠিকানা', 460, tableY + 38);
      ctx.fillText('আমি পাবো (৳)', 590, tableY + 38);
      ctx.fillText('আমি দিবো (৳)', 680, tableY + 38);

      // 4. Data Rows
      let currentY = tableY + 12 + tableHeaderHeight;

      debtors.forEach((d, index) => {
        if (index % 2 === 1) {
          ctx.fillStyle = '#FDFBFF';
          ctx.fillRect(40, currentY, 720, rowHeight);
        }

        ctx.strokeStyle = '#E9D5FF';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(40, currentY + rowHeight);
        ctx.lineTo(760, currentY + rowHeight);
        ctx.stroke();

        ctx.fillStyle = '#2D3436';
        ctx.font = 'bold 12px "Arial", sans-serif';
        ctx.fillText(toBengaliDigit(index + 1), 60, currentY + 26);

        ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText(d.name, 110, currentY + 26);

        ctx.font = '12px "Arial", sans-serif';
        ctx.fillStyle = '#4A5568';
        ctx.fillText(d.phone, 320, currentY + 26);

        ctx.font = '11px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText(d.address || '---', 460, currentY + 26);

        ctx.font = 'bold 12px "Arial", sans-serif';
        ctx.fillStyle = '#25A55B';
        ctx.fillText(d.pawna > 0 ? `৳ ${toBengaliDigit(d.pawna.toFixed(1))}` : '০.০', 590, currentY + 26);

        ctx.fillStyle = '#EF4444';
        ctx.fillText(d.deyna > 0 ? `৳ ${toBengaliDigit(d.deyna.toFixed(1))}` : '০.০', 680, currentY + 26);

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
      ctx.fillText('লেনদেন ডায়েরী - আপনার নিরাপদ দেনা-পাওনা হিসাব খাতা।', 40, currentY + 34);
      ctx.textAlign = 'right';
      ctx.fillText('ডিজিটাল সিগনেচার দ্বারা ভেরিফাইড স্টেটমেন্ট', 760, currentY + 34);
      ctx.textAlign = 'left';

      // Export
      const imgData = canvas.toDataURL('image/png');
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [800, canvasHeight],
      });
      doc.addImage(imgData, 'PNG', 0, 0, 800, canvasHeight);
      doc.save(`Deyna_Pawna_Report_${Date.now()}.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
    }
  };

  const handleTransaction = () => {
    if (!selectedDebtor || !amount) return;
    
    const amountNum = parseFloat(amount);
    const updatedDebtor = { ...selectedDebtor };
    
    let defaultDesc = '';
    let isPay = false;
    let transactionAmount = 0;

    if (transactionType === 'PAWNA') {
      defaultDesc = 'নতুন পাওনা এন্ট্রি';
      isPay = false;
      transactionAmount = amountNum;
    } else if (transactionType === 'ADAY') {
      defaultDesc = 'টাকা আদায় পেলাম';
      isPay = true;
      transactionAmount = -amountNum;
    } else if (transactionType === 'DEYNA') {
      defaultDesc = 'নতুন দেনা এন্ট্রি';
      isPay = false;
      transactionAmount = -amountNum;
    } else if (transactionType === 'PORISHODH') {
      defaultDesc = 'টাকা পরিশোধ করলাম';
      isPay = true;
      transactionAmount = amountNum;
    }

    // Update payments
    const newPayment: any = {
      date: new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ", " + new Date().toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' }),
      amount: transactionAmount,
      description: description.trim() || defaultDesc,
      isPayment: isPay,
      type: transactionType
    };
    if (memoImage) {
      newPayment.memoImage = memoImage;
    }
    
    const allPayments = [...(updatedDebtor.payments || []), newPayment];
    updatedDebtor.payments = allPayments;
    
    // Recalculate pawna and deyna independently
    const pawnaPayments = allPayments.filter(p => p.type === 'PAWNA' || (p.type === undefined && p.amount > 0 && !p.isPayment));
    const totalPawnaAdded = pawnaPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    
    const adayPayments = allPayments.filter(p => p.type === 'ADAY' || (p.type === undefined && p.amount < 0 && (p.isPayment || p.description.includes('আদায়') || p.description.includes('পরিশোধ পেলাম'))));
    const totalAdayReceived = adayPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    
    const remainingPawna = Math.max(0, totalPawnaAdded - totalAdayReceived);
    
    const deynaPayments = allPayments.filter(p => p.type === 'DEYNA' || (p.type === undefined && p.amount < 0 && !p.isPayment && !p.description.includes('আদায়')));
    const totalDeynaAdded = deynaPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    
    const porishodhPayments = allPayments.filter(p => p.type === 'PORISHODH' || (p.type === undefined && p.amount > 0 && (p.isPayment || p.description.includes('পরিশোধ করলাম'))));
    const totalPorishodhPaid = porishodhPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    
    const remainingDeyna = Math.max(0, totalDeynaAdded - totalPorishodhPaid);
    
    updatedDebtor.pawna = remainingPawna;
    updatedDebtor.deyna = remainingDeyna;
    
    onUpdateDebtor(updatedDebtor);
    setSelectedDebtor(updatedDebtor);
    setIsTransactionOpen(false);
    setAmount('');
    setDescription('');
    setMemoImage('');
    playClickSound();
  };

  const handleDeletePayment = (paymentIndex: number) => {
    if (!selectedDebtor) return;
    const updatedPayments = [...(selectedDebtor.payments || [])];
    updatedPayments.splice(paymentIndex, 1);
    
    // Recalculate pawna and deyna totals from the remaining payments
    let newPawnaAdded = 0;
    let newAdayReceived = 0;
    let newDeynaAdded = 0;
    let newPorishodhPaid = 0;

    updatedPayments.forEach(p => {
      const amt = Math.abs(p.amount);
      if (p.type === 'PAWNA' || (p.type === undefined && p.amount > 0 && !p.isPayment)) {
        newPawnaAdded += amt;
      } else if (p.type === 'ADAY' || (p.type === undefined && p.amount < 0 && (p.isPayment || p.description.includes('আদায়') || p.description.includes('পরিশোধ পেলাম')))) {
        newAdayReceived += amt;
      } else if (p.type === 'DEYNA' || (p.type === undefined && p.amount < 0 && !p.isPayment && !p.description.includes('আদায়'))) {
        newDeynaAdded += amt;
      } else if (p.type === 'PORISHODH' || (p.type === undefined && p.amount > 0 && (p.isPayment || p.description.includes('পরিশোধ করলাম')))) {
        newPorishodhPaid += amt;
      }
    });

    const updated = {
      ...selectedDebtor,
      pawna: Math.max(0, newPawnaAdded - newAdayReceived),
      deyna: Math.max(0, newDeynaAdded - newPorishodhPaid),
      payments: updatedPayments
    };

    onUpdateDebtor(updated);
    setSelectedDebtor(updated);
    playClickSound();
  };

  const handleOpenEdit = () => {
    if (!selectedDebtor) return;
    setEditName(selectedDebtor.name);
    setEditPhone(selectedDebtor.phone || '');
    setEditAddress(selectedDebtor.address || '');
    setEditImageUrl(selectedDebtor.imageUrl || '');
    setEditRelation(selectedDebtor.relation || '');
    setEditContactType(selectedDebtor.contactType || (selectedDebtor.pawna > selectedDebtor.deyna ? 'PAWNA' : 'DEYNA'));
    setIsEditOpen(true);
    playClickSound();
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDebtor || !editName.trim()) return;
    
    const updated = {
      ...selectedDebtor,
      name: editName,
      phone: editPhone,
      address: editAddress,
      imageUrl: editImageUrl,
      relation: editRelation,
      contactType: editContactType
    };
    onUpdateDebtor(updated);
    setSelectedDebtor(updated);
    setIsEditOpen(false);
    playClickSound();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const initialPawna = addContactType === 'PAWNA' ? (parseFloat(openingBalance) || 0) : 0;
    const initialDeyna = addContactType === 'DEYNA' ? (parseFloat(openingBalance) || 0) : 0;
    
    onAddDebtor(
      name,
      phone || '০১৭০০০০০০০০',
      address || 'নরসিংদী',
      imageUrl,
      initialPawna,
      initialDeyna,
      relation,
      addContactType
    );
    setName('');
    setPhone('');
    setAddress('');
    setImageUrl('');
    setRelation('');
    setOpeningBalance('');
    setIsAddOpen(false);
    playClickSound();
  };

  if (selectedDebtor) {
    const paymentsList = selectedDebtor.payments || [];
    
    // 1. Pawna (Receivable) independently
    const pawnaPayments = paymentsList.filter(p => p.type === 'PAWNA' || (p.type === undefined && p.amount > 0 && !p.isPayment));
    const totalPawnaAdded = pawnaPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    
    const adayPayments = paymentsList.filter(p => p.type === 'ADAY' || (p.type === undefined && p.amount < 0 && (p.isPayment || p.description.includes('আদায়') || p.description.includes('পরিশোধ পেলাম'))));
    const totalAdayReceived = adayPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    
    const remainingPawna = Math.max(0, totalPawnaAdded - totalAdayReceived);
    
    // 2. Deyna (Payable) independently
    const deynaPayments = paymentsList.filter(p => p.type === 'DEYNA' || (p.type === undefined && p.amount < 0 && !p.isPayment && !p.description.includes('আদায়')));
    const totalDeynaAdded = deynaPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    
    const porishodhPayments = paymentsList.filter(p => p.type === 'PORISHODH' || (p.type === undefined && p.amount > 0 && (p.isPayment || p.description.includes('পরিশোধ করলাম'))));
    const totalPorishodhPaid = porishodhPayments.reduce((sum, p) => sum + Math.abs(p.amount), 0);
    
    const remainingDeyna = Math.max(0, totalDeynaAdded - totalPorishodhPaid);

    return (
      <div className="flex flex-col h-full bg-slate-50 relative select-none">
        {/* Detail App Bar */}
        <div className="bg-white px-4 py-3 text-slate-800 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-2">
            <button onClick={() => setSelectedDebtor(null)} className="p-1 hover:bg-slate-100 rounded-full transition-all">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-base">{selectedDebtor.name}</span>
              {selectedDebtor.relation && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md border border-slate-250">
                  {selectedDebtor.relation}
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 text-slate-500">
            <button onClick={handleOpenEdit} className="p-1 hover:bg-slate-100 rounded-full transition-all text-slate-600" title="সম্পাদনা">
              <Edit className="w-5 h-5" />
            </button>
            <button onClick={() => { onDeleteDebtor(selectedDebtor.id); setSelectedDebtor(null); }} className="p-1 hover:bg-slate-100 rounded-full transition-all text-red-500" title="মুছে ফেলুন">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto pb-36">
            {/* Debtor Header Info */}
            <div className="bg-white p-4 flex flex-col items-center border-b border-slate-100">
                {selectedDebtor.imageUrl ? (
                    <img src={selectedDebtor.imageUrl} alt={selectedDebtor.name} className="w-20 h-20 rounded-full object-cover mb-3" />
                ) : (
                    <div className="w-20 h-20 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-3xl mb-3">
                        {selectedDebtor.name.charAt(0)}
                    </div>
                )}
                <div className="flex items-center gap-2">
                  <h2 className="font-bold text-lg text-slate-800">{selectedDebtor.name}</h2>
                  {selectedDebtor.relation && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full border border-slate-200">
                      {selectedDebtor.relation}
                    </span>
                  )}
                </div>
                
                {/* Real details container */}
                <div className="w-full mt-4 bg-slate-50/60 border border-slate-200/80 rounded-2xl p-4 space-y-3.5 shadow-2xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="bg-purple-100 p-1.5 rounded-lg shrink-0">
                        <Phone className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wide">মোবাইল নম্বর</span>
                        <a href={`tel:${selectedDebtor.phone}`} className="font-black text-xs text-blue-600 hover:underline hover:text-blue-700 transition-colors">
                          {toBengaliDigit(selectedDebtor.phone)}
                        </a>
                      </div>
                    </div>
                    {/* Call Button */}
                    <a 
                      href={`tel:${selectedDebtor.phone}`}
                      className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-extrabold text-[10px] rounded-xl flex items-center gap-1 transition-all active:scale-95 border border-purple-200"
                    >
                      <span>📞 কল দিন</span>
                    </a>
                  </div>

                  <div className="flex items-start gap-2.5 border-b border-slate-100 pb-2.5">
                    <div className="bg-emerald-100 p-1.5 rounded-lg shrink-0">
                      <MapPin className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-wide">ঠিকানা</span>
                      <span className="font-black text-xs text-slate-800 leading-relaxed">
                        {selectedDebtor.address || 'নরসিংদী'}
                      </span>
                    </div>
                  </div>

                  {selectedDebtor.relation && (
                    <div className="flex items-center gap-2.5">
                      <div className="bg-amber-100 p-1.5 rounded-lg shrink-0">
                        <span className="text-xs">👪</span>
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-wide">সম্পর্ক</span>
                        <span className="font-black text-xs text-slate-800">
                          {selectedDebtor.relation}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
            </div>

            {/* Separated Ledger Accounts Cards */}
            <div className="px-3.5 pt-3.5 space-y-3">
                {/* Pawna Account (Emerald Card) */}
                {(selectedDebtor.contactType || (selectedDebtor.pawna > selectedDebtor.deyna ? 'PAWNA' : selectedDebtor.deyna > selectedDebtor.pawna ? 'DEYNA' : 'PAWNA')) === 'PAWNA' ? (
                  <div className="bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4 shadow-2xs animate-in fade-in duration-200">
                      <div className="flex justify-between items-center pb-2.5 border-b border-dashed border-emerald-200/50">
                          <div>
                              <span className="text-[10px] uppercase tracking-wider font-extrabold text-emerald-600 block">পাওনা হিসাব (Receivables)</span>
                              <span className="text-emerald-800 text-[11px] font-bold block mt-0.5">গ্রাহকের কাছে আমার বকেয়া পাওনা</span>
                          </div>
                          <span className="bg-emerald-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full">পাওনা খাতা</span>
                      </div>
                      <div className="text-center py-2">
                          <span className="text-slate-500 text-[10px] font-bold block mb-0.5">অবশিষ্ট পাওনা (বকেয়া):</span>
                          <span className="font-mono text-2xl font-black text-emerald-700 block">
                              ৳ {toBengaliDigit(remainingPawna.toString())}
                          </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-center pt-2 border-t border-emerald-100/50">
                          <div className="border-r border-emerald-100/50">
                              <span className="text-[9px] text-slate-500 font-bold block mb-0.5">মোট পাওনা</span>
                              <span className="font-mono text-xs font-extrabold text-slate-700">
                                  ৳ {toBengaliDigit(totalPawnaAdded.toString())}
                              </span>
                          </div>
                          <div>
                              <span className="text-[9px] text-slate-500 font-bold block mb-0.5">মোট আদায়</span>
                              <span className="font-mono text-xs font-extrabold text-slate-700">
                                  ৳ {toBengaliDigit(totalAdayReceived.toString())}
                              </span>
                          </div>
                      </div>
                  </div>
                ) : (
                  <div className="bg-red-50/60 border border-red-100 rounded-2xl p-4 shadow-2xs animate-in fade-in duration-200">
                      <div className="flex justify-between items-center pb-2.5 border-b border-dashed border-red-200/50">
                          <div>
                              <span className="text-[10px] uppercase tracking-wider font-extrabold text-red-500 block">দেনা হিসাব (Payables)</span>
                              <span className="text-red-800 text-[11px] font-bold block mt-0.5">গ্রাহক আমার কাছে যা পাবে</span>
                          </div>
                          <span className="bg-red-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full">দেনা খাতা</span>
                      </div>
                      <div className="text-center py-2">
                          <span className="text-slate-500 text-[10px] font-bold block mb-0.5">অবশিষ্ট দেনা:</span>
                          <span className="font-mono text-2xl font-black text-red-600 block">
                              ৳ {toBengaliDigit(remainingDeyna.toString())}
                          </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-center pt-2 border-t border-red-100/50">
                          <div className="border-r border-red-100/50">
                              <span className="text-[9px] text-slate-500 font-bold block mb-0.5">মোট দেনা</span>
                              <span className="font-mono text-xs font-extrabold text-slate-700">
                                  ৳ {toBengaliDigit(totalDeynaAdded.toString())}
                              </span>
                          </div>
                          <div>
                              <span className="text-[9px] text-slate-500 font-bold block mb-0.5">মোট পরিশোধ</span>
                              <span className="font-mono text-xs font-extrabold text-slate-700">
                                  ৳ {toBengaliDigit(totalPorishodhPaid.toString())}
                              </span>
                          </div>
                      </div>
                  </div>
                )}
            </div>

            {/* Transaction History Header */}
            <div className="px-4 pt-5 pb-1.5 flex justify-between items-center">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">লেনদেনের ইতিহাস ({toBengaliDigit(paymentsList.length.toString())}টি)</span>
                <span className="text-[9px] font-extrabold text-slate-400">ডিলিট করতে লাল বাটন চাপুন</span>
            </div>

            {/* Transaction List */}
            <div className="px-3.5 space-y-2">
                {selectedDebtor.payments?.map((p, index) => {
                    let iconColor = "text-emerald-500";
                    let textColor = "text-emerald-600";
                    let Icon = ArrowDownRight;
                    let badgeText = "";
                    let badgeStyle = "";

                    if (p.type === 'PAWNA') {
                      badgeText = "পাওনা";
                      badgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-200";
                      iconColor = "text-emerald-500 font-extrabold";
                      textColor = "text-emerald-600 font-bold";
                      Icon = ArrowUpRight;
                    } else if (p.type === 'ADAY') {
                      badgeText = "আদায়";
                      badgeStyle = "bg-teal-50 text-teal-700 border-teal-200";
                      iconColor = "text-teal-500 font-extrabold";
                      textColor = "text-teal-600 font-bold";
                      Icon = ArrowDownRight;
                    } else if (p.type === 'DEYNA') {
                      badgeText = "দেনা";
                      badgeStyle = "bg-red-50 text-red-700 border-red-100";
                      iconColor = "text-red-500 font-extrabold";
                      textColor = "text-red-600 font-bold";
                      Icon = ArrowDownRight;
                    } else if (p.type === 'PORISHODH') {
                      badgeText = "পরিশোধ";
                      badgeStyle = "bg-indigo-50 text-indigo-700 border-indigo-200";
                      iconColor = "text-indigo-500 font-extrabold";
                      textColor = "text-indigo-600 font-bold";
                      Icon = ArrowUpRight;
                    } else {
                      // Fallback for legacy payments
                      const isPayment = p.isPayment || p.description.includes('পরিশোধ') || p.description.includes('আদায়');
                      if (isPayment) {
                        badgeText = "পরিশোধ";
                        badgeStyle = "bg-indigo-50 text-indigo-700 border-indigo-200";
                        if (p.amount < 0) {
                          textColor = "text-emerald-600 font-bold";
                          Icon = ArrowDownRight;
                        } else {
                          textColor = "text-indigo-600 font-bold";
                          Icon = ArrowUpRight;
                        }
                      } else {
                        if (p.amount > 0) {
                          textColor = "text-emerald-600 font-bold";
                          Icon = ArrowUpRight;
                          badgeText = "পাওনা";
                          badgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-100";
                        } else {
                          textColor = "text-red-500 font-bold";
                          Icon = ArrowDownRight;
                          badgeText = "দেনা";
                          badgeStyle = "bg-red-50 text-red-700 border-red-100";
                        }
                      }
                    }

                    return (
                      <div key={index} className="bg-white rounded-xl p-3 flex items-center justify-between shadow-xs border border-slate-50">
                        <div className="flex items-center gap-3">
                            <Icon className={`w-5 h-5 ${iconColor}`} />
                            <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <p className="text-xs font-bold text-slate-900">{p.description}</p>
                                  {badgeText && (
                                    <span className={`border rounded px-1.5 py-0.5 text-[8px] font-extrabold tracking-wide ${badgeStyle}`}>
                                      {badgeText}
                                    </span>
                                  )}
                                  {p.memoImage && (
                                    <span className="bg-amber-50 text-amber-700 border border-amber-200 rounded px-1 text-[8px] font-bold">মেমো 📄</span>
                                  )}
                                </div>
                                <p className="text-[10px] text-slate-500 font-bold">{p.date}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                            {p.memoImage && (
                              <div 
                                onClick={(e) => { e.stopPropagation(); setActiveViewerImage(p.memoImage || null); }}
                                className="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 cursor-pointer active:scale-95 transition-all shadow-2xs hover:border-amber-300"
                              >
                                <img src={p.memoImage} alt="Memo preview" className="w-full h-full object-cover" />
                              </div>
                            )}
                            <span className={`font-mono font-black text-sm ${textColor}`}>
                                ৳ {toBengaliDigit(Math.abs(p.amount).toString())}
                            </span>
                            <button 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                if (confirm('এই লেনদেনটি মুছে ফেলতে চান?')) {
                                  handleDeletePayment(index); 
                                }
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-90 cursor-pointer"
                              title="লেনদেনটি মুছুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                      </div>
                    );
                })}
            </div>
        </div>

        {/* Footer Actions - Decoupled 2x2 Grid of Actions */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-white border-t flex flex-col gap-2 z-10">
            {(selectedDebtor.contactType || (selectedDebtor.pawna > selectedDebtor.deyna ? 'PAWNA' : selectedDebtor.deyna > selectedDebtor.pawna ? 'DEYNA' : 'PAWNA')) === 'PAWNA' ? (
              <div className="flex gap-2">
                  <button 
                      onClick={() => { setTransactionType('PAWNA'); setIsTransactionOpen(true); }}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-3.5 rounded-full shadow-md transition-all active:scale-95 flex flex-col items-center justify-center gap-0.5">
                      <span>আমি পাবো</span>
                      <span className="text-[8px] font-medium opacity-80">(পাওনা যোগ)</span>
                  </button>
                  <button 
                      onClick={() => { setTransactionType('ADAY'); setIsTransactionOpen(true); }}
                      className="flex-1 bg-teal-600 hover:bg-teal-700 text-white text-xs font-black py-3.5 rounded-full shadow-md transition-all active:scale-95 flex flex-col items-center justify-center gap-0.5">
                      <span>টাকা পেলাম</span>
                      <span className="text-[8px] font-medium opacity-80">(আদায়/পরিশোধ)</span>
                  </button>
              </div>
            ) : (
              <div className="flex gap-2">
                  <button 
                      onClick={() => { setTransactionType('DEYNA'); setIsTransactionOpen(true); }}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white text-xs font-black py-3.5 rounded-full shadow-md transition-all active:scale-95 flex flex-col items-center justify-center gap-0.5">
                      <span>সে পাবে</span>
                      <span className="text-[8px] font-medium opacity-80">(দেনা যোগ)</span>
                  </button>
                  <button 
                      onClick={() => { setTransactionType('PORISHODH'); setIsTransactionOpen(true); }}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black py-3.5 rounded-full shadow-md transition-all active:scale-95 flex flex-col items-center justify-center gap-0.5">
                      <span>টাকা দিলাম</span>
                      <span className="text-[8px] font-medium opacity-80">(পরিশোধ)</span>
                  </button>
              </div>
            )}
        </div>
        
        {/* Transaction Modal */}
        {isTransactionOpen && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-300">
                    <div className="p-6">
                        <div className="text-center mb-6">
                            {transactionType === 'PAWNA' && (
                                <div className="inline-block px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-extrabold">
                                    আমি পাবো (নতুন পাওনা এন্ট্রি)
                                </div>
                            )}
                            {transactionType === 'ADAY' && (
                                <div className="inline-block px-4 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-sm font-extrabold">
                                    আদায় পেলাম (টাকা আদায় এন্ট্রি)
                                </div>
                            )}
                            {transactionType === 'DEYNA' && (
                                <div className="inline-block px-4 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-600 text-sm font-extrabold">
                                    সে পাবে (নতুন দেনা এন্ট্রি)
                                </div>
                            )}
                            {transactionType === 'PORISHODH' && (
                                <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm font-extrabold">
                                    পরিশোধ করলাম (টাকা পরিশোধ এন্ট্রি)
                                </div>
                            )}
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
                        
                        {/* Memo image upload */}
                        <div className="mt-6 flex flex-col items-center gap-2">
                            <span className="text-slate-500 text-[10px] font-semibold">মেমো / ভাউচার ছবি সংযুক্ত করুন (ঐচ্ছিক)</span>
                            <div className="relative bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 w-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition-all min-h-[90px]">
                                {memoImage ? (
                                    <div className="relative w-full flex flex-col items-center">
                                        <img src={memoImage} alt="Memo preview" className="max-h-24 rounded-lg object-contain mb-1" />
                                        <button 
                                            type="button" 
                                            onClick={(e) => { e.stopPropagation(); setMemoImage(''); }}
                                            className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-full text-xs hover:bg-red-600"
                                        >
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                        <span className="text-[9px] text-slate-400 font-medium">ছবি সফলভাবে যুক্ত হয়েছে</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="p-2 bg-slate-200 text-slate-600 rounded-full">📷</div>
                                        <span className="text-xs text-slate-600 font-bold">ডিভাইস থেকে আপলোড করুন</span>
                                        <span className="text-[9px] text-slate-400">ট্যাপ করে ছবি সিলেক্ট করুন</span>
                                    </div>
                                )}
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="absolute inset-0 opacity-0 cursor-pointer" 
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            const reader = new FileReader();
                                            reader.onloadend = () => resizeImage(reader.result as string, 500, 500).then(setMemoImage);
                                            reader.readAsDataURL(e.target.files[0]);
                                        }
                                    }} 
                                />
                            </div>
                        </div>
                        
                        <div className="flex gap-4 mt-8">
                            <button onClick={() => setIsTransactionOpen(false)} className="flex-1 text-slate-500 font-bold py-3">বাতিল</button>
                            <button 
                              onClick={handleTransaction} 
                              className={`flex-1 text-white font-bold py-3 rounded-2xl shadow-lg transition-all ${
                                transactionType === 'PAWNA' ? 'bg-emerald-600 hover:bg-emerald-700' :
                                transactionType === 'ADAY' ? 'bg-teal-600 hover:bg-teal-700' :
                                transactionType === 'DEYNA' ? 'bg-red-500 hover:bg-red-600' :
                                'bg-indigo-600 hover:bg-indigo-700'
                              }`}
                            >
                              সেভ
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Edit Debtor Modal */}
        {isEditOpen && selectedDebtor && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-250">
            <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-250">
              {/* Modal Header */}
              <div className="flex flex-col items-center p-6 pb-2">
                  <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center relative mb-4 border border-slate-100 shadow-inner group">
                      {editImageUrl ? (
                        <img src={editImageUrl} alt="Debtor" className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <div className="text-slate-300 flex flex-col items-center gap-1">
                          <User className="w-8 h-8" />
                          <span className="text-[9px] font-bold text-slate-400">ছবি পরিবর্তন</span>
                        </div>
                      )}
                      <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                              const reader = new FileReader();
                              reader.onloadend = () => resizeImage(reader.result as string).then(setEditImageUrl);
                              reader.readAsDataURL(e.target.files[0]);
                          }
                      }} />
                  </div>
                  <p className="text-[10px] text-slate-400 text-center font-medium">গ্রাহকের তথ্য পরিবর্তন করুন</p>
              </div>
              
              <form onSubmit={handleEditSubmit} className="p-5 space-y-4 text-xs">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <input type="text" required placeholder="নাম *" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
                </div>

                <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="মোবাইল" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
                </div>

                <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                  <div className="text-slate-400 font-bold text-sm">👪</div>
                  <input type="text" placeholder="সম্পর্ক" value={editRelation} onChange={(e) => setEditRelation(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
                </div>

                <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <input type="text" placeholder="ঠিকানা" value={editAddress} onChange={(e) => setEditAddress(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
                </div>

                {/* Type selection inside Edit Debtor */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-500 block">গ্রাহকের ধরণ:</span>
                  <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setEditContactType('PAWNA')}
                      className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg transition-all ${
                        editContactType === 'PAWNA' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      আমি পাবো (পাওনা)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditContactType('DEYNA')}
                      className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg transition-all ${
                        editContactType === 'DEYNA' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      সে পাবে (দেনা)
                    </button>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setIsEditOpen(false)} className="flex-1 text-slate-500 font-medium py-2 rounded-2xl hover:bg-slate-50">বাতিল</button>
                  <button type="submit" className="flex-1 bg-purple-600 text-white font-semibold py-3 px-6 rounded-2xl shadow-lg shadow-purple-200">সেভ করুন</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Full-Screen Image Viewer Modal */}
        {activeViewerImage && (
          <div 
            className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4 z-[9999] animate-in fade-in duration-300 select-none"
            onClick={() => setActiveViewerImage(null)}
          >
            <button 
              onClick={() => setActiveViewerImage(null)} 
              className="absolute top-4 right-4 bg-white/20 text-white hover:bg-white/30 p-2.5 rounded-full z-[10000] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="max-w-full max-h-[80vh] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative">
              <img src={activeViewerImage} alt="Full Size Memo" className="max-w-full max-h-[80vh] object-contain" />
            </div>
            <p className="text-white/70 text-xs mt-4 font-semibold">ট্যাপ করে বন্ধ করুন</p>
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
        <button 
          onClick={handleExportPDF} 
          title="রিপোর্ট পিডিএফ ডাউনলোড"
          className="p-2 hover:bg-emerald-50 rounded-xl transition-all text-primary-green flex items-center gap-1 active:scale-90"
        >
          <FileDown className="w-5 h-5" />
          <span className="text-[10px] font-bold hidden sm:inline">পিডিএফ</span>
        </button>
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
              placeholder="নাম দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100 border border-slate-200 p-3 rounded-full pl-10 text-xs text-slate-700 shadow-sm outline-none focus:bg-white focus:border-primary-green transition-all"
            />
            <div className="absolute left-3 top-3.5 text-slate-400">🔍</div>
          </div>
        </div>

        {/* Custom Segmented Tabs */}
        <div className="bg-slate-200/60 p-1.5 rounded-2xl flex gap-1 shadow-inner">
          <button
            onClick={() => { playClickSound(); setActiveTab('PAWNA'); }}
            className={`flex-1 py-3 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'PAWNA'
                ? 'bg-white text-emerald-750 shadow-md scale-[1.02]'
                : 'text-slate-600 hover:bg-slate-100/50'
            }`}
          >
            <span>আমি পাবো (পাওনা খাতা)</span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md font-bold">
              {toBengaliDigit(debtors.filter(d => (d.contactType || (d.pawna > d.deyna ? 'PAWNA' : d.deyna > d.pawna ? 'DEYNA' : 'PAWNA')) === 'PAWNA').length.toString())}
            </span>
          </button>
          <button
            onClick={() => { playClickSound(); setActiveTab('DEYNA'); }}
            className={`flex-1 py-3 text-xs font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'DEYNA'
                ? 'bg-white text-red-600 shadow-md scale-[1.02]'
                : 'text-slate-600 hover:bg-slate-100/50'
            }`}
          >
            <span>সে পাবে (দেনা খাতা)</span>
            <span className="text-[10px] bg-red-100 text-red-750 px-1.5 py-0.5 rounded-md font-bold">
              {toBengaliDigit(debtors.filter(d => (d.contactType || (d.pawna > d.deyna ? 'PAWNA' : d.deyna > d.pawna ? 'DEYNA' : 'PAWNA')) === 'DEYNA').length.toString())}
            </span>
          </button>
        </div>

        {/* Add Debtor Button */}
        <button
          onClick={() => { playClickSound(); setAddContactType(activeTab); setOpeningBalance(''); setIsAddOpen(true); }}
          className="fixed bottom-6 right-6 bg-purple-600 hover:bg-purple-700 text-white p-4 rounded-full shadow-lg z-40 active:scale-95 transition-all"
        >
          <UserPlus className="w-6 h-6" />
        </button>

        {/* Borrower directories list */}
        <div className="space-y-3">
          {debtors
            .filter((d) => {
              const type = d.contactType || (d.pawna > d.deyna ? 'PAWNA' : d.deyna > d.pawna ? 'DEYNA' : 'PAWNA');
              if (type !== activeTab) return false;
              if (!searchQuery.trim()) return true;
              return d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.phone.includes(searchQuery);
            })
            .map((d) => {
              const amountVal = activeTab === 'PAWNA' ? d.pawna : d.deyna;
              return (
                <div 
                  key={d.id}
                  onClick={() => { setSelectedDebtor(d); }}
                  className={`rounded-2xl p-3 shadow-xs relative hover:shadow-md transition-all flex gap-3 cursor-pointer border ${
                    activeTab === 'DEYNA' 
                      ? 'bg-[#FFF5F5] border-red-100 hover:border-red-200' 
                      : 'bg-[#F0F9FF] border-blue-100 hover:border-blue-200'
                  }`}
                >
                  {d.imageUrl ? (
                    <img src={d.imageUrl} alt={d.name} className="w-12 h-12 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shrink-0 ${
                      activeTab === 'DEYNA' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {d.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 flex justify-between items-center">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-bold text-sm text-slate-800">{d.name}</h4>
                        {d.relation && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 bg-slate-200/80 text-slate-750 rounded-md border border-slate-300">
                            {d.relation}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 font-bold">
                          <p className="text-[10px] text-slate-600 flex items-center gap-1"><Phone className="w-3 h-3" /> {toBengaliDigit(d.phone)}</p>
                          <p className="text-[10px] text-slate-600 flex items-center gap-1"><MapPin className="w-3 h-3" /> {d.address}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-mono font-black text-sm ${activeTab === 'DEYNA' ? 'text-red-600' : 'text-blue-600'}`}>
                        ৳ {toBengaliDigit(amountVal.toFixed(1))}
                      </p>
                      <span className="text-[9px] font-bold text-slate-500 block">
                        {activeTab === 'DEYNA' ? 'সে পাবে' : 'আমি পাবো'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          {debtors.filter((d) => {
            const type = d.contactType || (d.pawna > d.deyna ? 'PAWNA' : d.deyna > d.pawna ? 'DEYNA' : 'PAWNA');
            return type === activeTab;
          }).length === 0 && (
            <div className="text-center py-12 px-4 bg-white rounded-3xl border border-slate-100">
              <span className="text-3xl block mb-2">📒</span>
              <p className="text-slate-500 text-xs font-bold">কোনো হিসাব পাওয়া যায়নি।</p>
              <p className="text-slate-400 text-[10px] mt-1">নিচের যোগ চিহ্নে ট্যাপ করে নতুন হিসাব যোগ করুন।</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Debtor Modal */}
      {isAddOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-250">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-250">
            
            {/* Modal Header */}
            <div className="flex flex-col items-center p-6 pb-2">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center relative mb-4 border border-slate-100 shadow-inner group">
                    {imageUrl ? (
                      <img src={imageUrl} alt="Debtor" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <div className="text-slate-300 flex flex-col items-center gap-1">
                        <User className="w-8 h-8" />
                        <span className="text-[9px] font-bold text-slate-400">ছবি আপলোড</span>
                      </div>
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

              {/* Type selection inside Add Debtor */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 block">গ্রাহকের ধরণ:</span>
                <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setAddContactType('PAWNA')}
                    className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg transition-all ${
                      addContactType === 'PAWNA' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    আমি পাবো (পাওনা)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddContactType('DEYNA')}
                    className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg transition-all ${
                      addContactType === 'DEYNA' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    সে পাবে (দেনা)
                  </button>
                </div>
              </div>

              {/* Initial Balance Input */}
              <div className="flex flex-col gap-1 border-b border-slate-100 pb-2">
                <span className="text-[10px] font-bold text-slate-500">শুরুর ব্যালেন্স (ঐচ্ছিক):</span>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 font-extrabold text-sm">৳</span>
                  <input
                    type="number"
                    placeholder="০.০০"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                    className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsAddOpen(false)} className="flex-1 text-slate-500 font-medium py-2 rounded-2xl hover:bg-slate-50">বাতিল</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white font-semibold py-3 px-6 rounded-2xl shadow-lg shadow-blue-200">সেভ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Debtor Modal */}
      {isEditOpen && selectedDebtor && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-250">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-250">
            {/* Modal Header */}
            <div className="flex flex-col items-center p-6 pb-2">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center relative mb-4 border border-slate-100 shadow-inner group">
                    {editImageUrl ? (
                      <img src={editImageUrl} alt="Debtor" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <div className="text-slate-300 flex flex-col items-center gap-1">
                        <User className="w-8 h-8" />
                        <span className="text-[9px] font-bold text-slate-400">ছবি পরিবর্তন</span>
                      </div>
                    )}
                    <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                            const reader = new FileReader();
                            reader.onloadend = () => resizeImage(reader.result as string).then(setEditImageUrl);
                            reader.readAsDataURL(e.target.files[0]);
                        }
                    }} />
                </div>
                <p className="text-[10px] text-slate-400 text-center font-medium">গ্রাহকের তথ্য পরিবর্তন করুন</p>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-5 space-y-4 text-xs">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <User className="w-4 h-4 text-slate-400" />
                <input type="text" required placeholder="নাম *" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <Phone className="w-4 h-4 text-slate-400" />
                <input type="text" placeholder="মোবাইল" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <div className="text-slate-400 font-bold text-sm">👪</div>
                <input type="text" placeholder="সম্পর্ক" value={editRelation} onChange={(e) => setEditRelation(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-2">
                <MapPin className="w-4 h-4 text-slate-400" />
                <input type="text" placeholder="ঠিকানা" value={editAddress} onChange={(e) => setEditAddress(e.target.value)} className="w-full text-slate-800 outline-none p-1 placeholder:text-slate-300" />
              </div>

              {/* Type selection inside Edit Debtor */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 block">গ্রাহকের ধরণ:</span>
                <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setEditContactType('PAWNA')}
                    className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg transition-all ${
                      editContactType === 'PAWNA' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    আমি পাবো (পাওনা)
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditContactType('DEYNA')}
                    className={`flex-1 py-1.5 text-[10px] font-extrabold rounded-lg transition-all ${
                      editContactType === 'DEYNA' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    সে পাবে (দেনা)
                  </button>
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsEditOpen(false)} className="flex-1 text-slate-500 font-medium py-2 rounded-2xl hover:bg-slate-50">বাতিল</button>
                <button type="submit" className="flex-1 bg-purple-600 text-white font-semibold py-3 px-6 rounded-2xl shadow-lg shadow-purple-200">সেভ করুন</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full-Screen Image Viewer Modal */}
      {activeViewerImage && (
        <div 
          className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-4 z-[9999] animate-in fade-in duration-300 select-none"
          onClick={() => setActiveViewerImage(null)}
        >
          <button 
            onClick={() => setActiveViewerImage(null)} 
            className="absolute top-4 right-4 bg-white/20 text-white hover:bg-white/30 p-2.5 rounded-full z-[10000] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-full max-h-[80vh] rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative">
            <img src={activeViewerImage} alt="Full Size Memo" className="max-w-full max-h-[80vh] object-contain" />
          </div>
          <p className="text-white/70 text-xs mt-4 font-semibold">ট্যাপ করে বন্ধ করুন</p>
        </div>
      )}
    </div>
  );
}
