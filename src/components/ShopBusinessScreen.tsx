import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Store, Coins, Trash2, Plus, Calendar, DollarSign, 
  CheckCircle, AlertCircle, Package, TrendingUp, TrendingDown, ClipboardList, Zap, FileDown, ShoppingCart,
  Search, Printer, X
} from 'lucide-react';
import { RentRecord, ElectricityBill, InventoryItem, BuySellRecord } from '../types';
import { playClickSound, toBengaliDigit } from '../utils';
import { jsPDF } from 'jspdf';

interface ShopBusinessScreenProps {
  rentRecords: RentRecord[];
  utilityBills: ElectricityBill[];
  inventoryItems: InventoryItem[];
  buySellRecords: BuySellRecord[];
  
  onAddRent: (month: string, paid: number, due: number, date: string, note: string) => void;
  onDeleteRent: (id: string) => void;
  
  onAddUtility: (
    month: string,
    amount: number,
    date: string,
    isPaid: boolean,
    prevReading?: number,
    currReading?: number,
    unitRate?: number,
    otherCharges?: number,
    isSubMeter?: boolean
  ) => void;
  onDeleteUtility: (id: string) => void;
  
  onAddInventory: (name: string, qty: number, unit: string, cost: number, sell: number, date: string, extraFields?: Partial<InventoryItem>) => void;
  onDeleteInventory: (id: string) => void;
  onUpdateInventoryQty?: (id: string, newQty: number) => void;
  
  onBack: () => void;

  activeTab?: 'rent' | 'utility' | 'inventory' | 'buy_sell' | 'analytics' | 'pos' | 'due';
  setActiveTab?: (tab: 'rent' | 'utility' | 'inventory' | 'buy_sell' | 'analytics' | 'pos' | 'due') => void;
  onAddBuySell: (
    itemName: string,
    amount: number,
    type: 'BUY' | 'SELL',
    quantity: string,
    customDate?: string,
    costPrice?: number,
    profit?: number,
    extraFields?: Partial<BuySellRecord>
  ) => void;
  onDeleteBuySell: (id: string) => void;
}

export default function ShopBusinessScreen({
  rentRecords,
  utilityBills,
  inventoryItems,
  buySellRecords,
  onAddRent,
  onDeleteRent,
  onAddUtility,
  onDeleteUtility,
  onAddInventory,
  onDeleteInventory,
  onBack,
  activeTab: propActiveTab,
  setActiveTab: propSetActiveTab,
  onAddBuySell,
  onDeleteBuySell,
  onUpdateInventoryQty
}: ShopBusinessScreenProps) {
  // Tabs: 'rent' | 'utility' | 'inventory' | 'buy_sell' | 'analytics' | 'pos' | 'due'
  const [activeTab, setActiveTabLocal] = useState<'rent' | 'utility' | 'inventory' | 'buy_sell' | 'analytics' | 'pos' | 'due'>(propActiveTab || 'rent');

  useEffect(() => {
    if (propActiveTab) {
      setActiveTabLocal(propActiveTab);
    }
  }, [propActiveTab]);

  const setActiveTab = (tab: 'rent' | 'utility' | 'inventory' | 'buy_sell' | 'analytics' | 'pos' | 'due') => {
    setActiveTabLocal(tab);
    if (propSetActiveTab) {
      propSetActiveTab(tab);
    }
  };

  const handleExportPDF = () => {
    try {
      playClickSound();
      
      const canvas = document.createElement('canvas');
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

      if (activeTab === 'rent') {
        const rowHeight = 45;
        const paddingBottom = 60;
        const headerHeight = 150;
        const summaryHeight = 110;
        const tableHeaderHeight = 45;
        const itemRowsCount = rentRecords.length || 1;
        const canvasHeight = headerHeight + summaryHeight + tableHeaderHeight + (itemRowsCount * rowHeight) + paddingBottom;
        
        canvas.width = 800;
        canvas.height = canvasHeight;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Header
        ctx.fillStyle = '#0F766E'; // Teal for shop rent
        ctx.fillRect(0, 0, 800, headerHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 26px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('দোনাক ভাড়া খাতা (Shop Rent Ledger)', 40, 55);
        ctx.font = '13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('আপনার দোকান ভাড়ার নিয়মিত পেমেন্ট ও বকেয়ার হিসাব বিবরণী', 40, 85);

        ctx.font = 'bold 12px "Arial", sans-serif';
        ctx.fillText(`তারিখ: ${new Date().toLocaleDateString('bn-BD')} / ${new Date().toLocaleDateString('en-US')}`, 500, 55);

        // Summary
        ctx.fillStyle = '#F0FDFA';
        ctx.fillRect(0, headerHeight, 800, summaryHeight);
        
        const totalPaid = rentRecords.reduce((sum, r) => sum + r.paidAmount, 0);
        const totalDue = rentRecords.reduce((sum, r) => sum + r.dueAmount, 0);

        ctx.fillStyle = '#115E59';
        ctx.font = 'bold 14px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText(`সর্বমোট পরিশোধিত ভাড়া: ৳ ${toBengaliDigit(totalPaid.toFixed(1))}`, 40, headerHeight + 45);
        ctx.fillStyle = '#991B1B';
        ctx.fillText(`সর্বমোট বকেয়া ভাড়া: ৳ ${toBengaliDigit(totalDue.toFixed(1))}`, 40, headerHeight + 80);

        // Table Header
        const tableY = headerHeight + summaryHeight;
        ctx.fillStyle = '#E6F4F1';
        ctx.fillRect(40, tableY + 12, 720, tableHeaderHeight);

        ctx.fillStyle = '#115E59';
        ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('নং', 60, tableY + 38);
        ctx.fillText('ভাড়ার মাস / বছর', 120, tableY + 38);
        ctx.fillText('পরিশোধের তারিখ', 320, tableY + 38);
        ctx.fillText('পরিশোধিত (৳)', 470, tableY + 38);
        ctx.fillText('বকেয়া (৳)', 590, tableY + 38);
        ctx.fillText('মন্তব্য', 680, tableY + 38);

        let currentY = tableY + 12 + tableHeaderHeight;
        rentRecords.forEach((r, index) => {
          if (index % 2 === 1) {
            ctx.fillRect(40, currentY, 720, rowHeight);
          }
          ctx.strokeStyle = '#CCFBF1';
          ctx.beginPath();
          ctx.moveTo(40, currentY + rowHeight);
          ctx.lineTo(760, currentY + rowHeight);
          ctx.stroke();

          ctx.fillStyle = '#1E293B';
          ctx.font = 'bold 12px "Arial", sans-serif';
          ctx.fillText(toBengaliDigit(index + 1), 60, currentY + 26);
          ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
          ctx.fillText(r.month, 120, currentY + 26);
          ctx.font = '11px "Arial", sans-serif';
          ctx.fillText(r.paymentDate, 320, currentY + 26);
          ctx.font = 'bold 12px "Arial", sans-serif';
          ctx.fillStyle = '#0F766E';
          ctx.fillText(`৳ ${toBengaliDigit(r.paidAmount.toFixed(1))}`, 470, currentY + 26);
          ctx.fillStyle = r.dueAmount > 0 ? '#EF4444' : '#64748B';
          ctx.fillText(`৳ ${toBengaliDigit(r.dueAmount.toFixed(1))}`, 590, currentY + 26);
          ctx.fillStyle = '#475569';
          ctx.font = '11px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
          ctx.fillText(r.note || '---', 680, currentY + 26);

          currentY += rowHeight;
        });

        // Footer
        ctx.strokeStyle = '#CBD5E1';
        ctx.beginPath();
        ctx.moveTo(40, currentY + 15);
        ctx.lineTo(760, currentY + 15);
        ctx.stroke();
        ctx.fillStyle = '#64748B';
        ctx.font = '10px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('লেনদেন ডায়েরী - আপনার বিশ্বস্ত ক্যাশ ও দোকান ভাড়া বিবরণী।', 40, currentY + 32);

        const imgData = canvas.toDataURL('image/png');
        const doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: [800, canvasHeight] });
        doc.addImage(imgData, 'PNG', 0, 0, 800, canvasHeight);
        doc.save(`Shop_Rent_Report_${Date.now()}.pdf`);
      } 
      else if (activeTab === 'utility') {
        const rowHeight = 45;
        const paddingBottom = 60;
        const headerHeight = 150;
        const summaryHeight = 110;
        const tableHeaderHeight = 45;
        const itemRowsCount = utilityBills.length || 1;
        const canvasHeight = headerHeight + summaryHeight + tableHeaderHeight + (itemRowsCount * rowHeight) + paddingBottom;

        canvas.width = 800;
        canvas.height = canvasHeight;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Header
        ctx.fillStyle = '#B45309'; // Amber for electricity
        ctx.fillRect(0, 0, 800, headerHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 26px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('বিদ্যুৎ ও কারেন্ট বিল খাতা (Utility Bills Ledger)', 40, 55);
        ctx.font = '13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('আপনার সাব-মিটার রিডিং ও আনুমানিক কারেন্ট বিলের হিসাব বিবরণী', 40, 85);

        // Summary
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(0, headerHeight, 800, summaryHeight);
        
        const totalBill = utilityBills.reduce((sum, b) => sum + b.amount, 0);

        ctx.fillStyle = '#78350F';
        ctx.font = 'bold 14px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText(`মোট বিদ্যুৎ বিলের পরিমাণ: ৳ ${toBengaliDigit(totalBill.toFixed(1))}`, 40, headerHeight + 50);

        // Table Header
        const tableY = headerHeight + summaryHeight;
        ctx.fillStyle = '#FEF3C7';
        ctx.fillRect(40, tableY + 12, 720, tableHeaderHeight);

        ctx.fillStyle = '#78350F';
        ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('নং', 60, tableY + 38);
        ctx.fillText('বিলিং মাস / বছর', 120, tableY + 38);
        ctx.fillText('পূর্ববর্তী রিডিং', 280, tableY + 38);
        ctx.fillText('বর্তমান রিডিং', 400, tableY + 38);
        ctx.fillText('মোট বিল (৳)', 530, tableY + 38);
        ctx.fillText('অবস্থা (Status)', 660, tableY + 38);

        let currentY = tableY + 12 + tableHeaderHeight;
        utilityBills.forEach((b, index) => {
          if (index % 2 === 1) {
            ctx.fillStyle = '#FFFDF5';
            ctx.fillRect(40, currentY, 720, rowHeight);
          }
          ctx.strokeStyle = '#FDE68A';
          ctx.beginPath();
          ctx.moveTo(40, currentY + rowHeight);
          ctx.lineTo(760, currentY + rowHeight);
          ctx.stroke();

          ctx.fillStyle = '#1E293B';
          ctx.font = 'bold 12px "Arial", sans-serif';
          ctx.fillText(toBengaliDigit(index + 1), 60, currentY + 26);
          ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
          ctx.fillText(b.month, 120, currentY + 26);
          ctx.font = '11px "Arial", sans-serif';
          ctx.fillText(b.prevReading !== undefined ? toBengaliDigit(b.prevReading.toString()) : '---', 280, currentY + 26);
          ctx.fillText(b.currReading !== undefined ? toBengaliDigit(b.currReading.toString()) : '---', 400, currentY + 26);
          ctx.font = 'bold 12px "Arial", sans-serif';
          ctx.fillText(`৳ ${toBengaliDigit(b.amount.toFixed(1))}`, 530, currentY + 26);
          
          ctx.font = 'bold 11px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
          ctx.fillStyle = b.isPaid ? '#10B981' : '#EF4444';
          ctx.fillText(b.isPaid ? 'পরিশোধিত (Paid)' : 'বকেয়া (Unpaid)', 660, currentY + 26);

          currentY += rowHeight;
        });

        // Export
        const imgData = canvas.toDataURL('image/png');
        const doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: [800, canvasHeight] });
        doc.addImage(imgData, 'PNG', 0, 0, 800, canvasHeight);
        doc.save(`Utility_Bills_Report_${Date.now()}.pdf`);
      } 
      else if (activeTab === 'inventory') {
        const rowHeight = 45;
        const paddingBottom = 60;
        const headerHeight = 150;
        const summaryHeight = 110;
        const tableHeaderHeight = 45;
        const itemRowsCount = inventoryItems.length || 1;
        const canvasHeight = headerHeight + summaryHeight + tableHeaderHeight + (itemRowsCount * rowHeight) + paddingBottom;

        canvas.width = 800;
        canvas.height = canvasHeight;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Header
        ctx.fillStyle = '#047857'; // Green tone for Inventory
        ctx.fillRect(0, 0, 800, headerHeight);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 26px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('মাল স্টক ও ইনভেন্টরি খাতা (Inventory Ledger)', 40, 55);
        ctx.font = '13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('আপনার দোকানের বর্তমান পণ্যের স্টক, কেনা দাম ও লাভ বিবরণী', 40, 85);

        // Summary
        ctx.fillStyle = '#ECFDF5';
        ctx.fillRect(0, headerHeight, 800, summaryHeight);
        
        const totalItemsQty = inventoryItems.reduce((sum, item) => sum + item.quantity, 0);
        const totalStockCost = inventoryItems.reduce((sum, item) => sum + (item.costPrice * item.quantity), 0);

        ctx.fillStyle = '#065F46';
        ctx.font = 'bold 14px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText(`মোট স্টকের পরিমাণ: ${toBengaliDigit(totalItemsQty.toString())} টি পণ্য`, 40, headerHeight + 45);
        ctx.fillText(`মোট স্টক পণ্যের কেনা দাম: ৳ ${toBengaliDigit(totalStockCost.toFixed(1))}`, 40, headerHeight + 80);

        // Table Header
        const tableY = headerHeight + summaryHeight;
        ctx.fillStyle = '#D1FAE5';
        ctx.fillRect(40, tableY + 12, 720, tableHeaderHeight);

        ctx.fillStyle = '#065F46';
        ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('নং', 60, tableY + 38);
        ctx.fillText('পণ্যের নাম / বিবরণ', 120, tableY + 38);
        ctx.fillText('স্টক পরিমাণ', 300, tableY + 38);
        ctx.fillText('কেনা মূল্য (Cost)', 420, tableY + 38);
        ctx.fillText('বিক্রয় মূল্য (Sell)', 540, tableY + 38);
        ctx.fillText('মোট মূল্য (৳)', 660, tableY + 38);

        let currentY = tableY + 12 + tableHeaderHeight;
        inventoryItems.forEach((item, index) => {
          if (index % 2 === 1) {
            ctx.fillStyle = '#F0FDF4';
            ctx.fillRect(40, currentY, 720, rowHeight);
          }
          ctx.strokeStyle = '#A7F3D0';
          ctx.beginPath();
          ctx.moveTo(40, currentY + rowHeight);
          ctx.lineTo(760, currentY + rowHeight);
          ctx.stroke();

          ctx.fillStyle = '#1E293B';
          ctx.font = 'bold 12px "Arial", sans-serif';
          ctx.fillText(toBengaliDigit(index + 1), 60, currentY + 26);
          ctx.font = 'bold 12px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
          ctx.fillText(item.name, 120, currentY + 26);
          ctx.font = '11px "Arial", sans-serif';
          ctx.fillText(`${toBengaliDigit(item.quantity.toString())} ${item.unit || 'টি'}`, 300, currentY + 26);
          ctx.fillText(`৳ ${toBengaliDigit(item.costPrice.toString())}`, 420, currentY + 26);
          ctx.fillText(`৳ ${toBengaliDigit(item.sellPrice.toString())}`, 540, currentY + 26);
          ctx.font = 'bold 12px "Arial", sans-serif';
          ctx.fillText(`৳ ${toBengaliDigit((item.costPrice * item.quantity).toFixed(1))}`, 660, currentY + 26);

          currentY += rowHeight;
        });

        // Export
        const imgData = canvas.toDataURL('image/png');
        const doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: [800, canvasHeight] });
        doc.addImage(imgData, 'PNG', 0, 0, 800, canvasHeight);
        doc.save(`Shop_Inventory_Report_${Date.now()}.pdf`);
      }
      else {
        // Analytics general report
        const canvasHeight = 700;
        canvas.width = 800;
        canvas.height = canvasHeight;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#111827'; // Dark charcoal for analytics
        ctx.fillRect(0, 0, 800, 150);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 26px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('ব্যবসায়িক লাভ-ক্ষতি ও পারফরম্যান্স বিশ্লেষণ রিপোর্ট', 40, 55);
        ctx.font = '13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('দোকান ও ব্যবসা খাতার সার্বিক সামারি বিবরণী', 40, 85);

        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 150, 800, 550);

        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 16px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('সারসংক্ষেপ হিসাব:', 40, 190);

        ctx.fillStyle = '#FFFFFF';
        drawMyRoundRect(ctx, 40, 210, 720, 300, 15);
        ctx.fill();
        ctx.strokeStyle = '#E2E8F0';
        ctx.stroke();

        ctx.fillStyle = '#334155';
        ctx.font = '13px "Kalpurush", "Siyam Rupali", "Arial", sans-serif';
        ctx.fillText('মোট কেনাবেচা রেকর্ড সংখ্যা:', 60, 250);
        ctx.fillText('মোট ইনভেন্টরি স্টক আইটেম সংখ্যা:', 60, 290);
        ctx.fillText('মোট কারেন্ট বিল পরিশোধ সংখ্যা:', 60, 330);
        ctx.fillText('দোকান ভাড়া পরিশোধের রেকর্ড:', 60, 370);

        ctx.fillStyle = '#0F172A';
        ctx.font = 'bold 13px "Arial", sans-serif';
        ctx.fillText(`${toBengaliDigit(buySellRecords.length.toString())} টি`, 380, 250);
        ctx.fillText(`${toBengaliDigit(inventoryItems.length.toString())} টি পণ্য`, 380, 290);
        ctx.fillText(`${toBengaliDigit(utilityBills.length.toString())} বার`, 380, 330);
        ctx.fillText(`${toBengaliDigit(rentRecords.length.toString())} মাস`, 380, 370);

        // Export
        const imgData = canvas.toDataURL('image/png');
        const doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: [800, canvasHeight] });
        doc.addImage(imgData, 'PNG', 0, 0, 800, canvasHeight);
        doc.save(`Business_Analytics_Report_${Date.now()}.pdf`);
      }
    } catch (err) {
      console.error("PDF generation failed:", err);
    }
  };

  // Rent form state
  const [rentMonth, setRentMonth] = useState('');
  const [rentPaid, setRentPaid] = useState('');
  const [rentDue, setRentDue] = useState('');
  const [rentDate, setRentDate] = useState(new Date().toISOString().split('T')[0]);
  const [rentNote, setRentNote] = useState('');

  // Utility form state
  const [utilityMonth, setUtilityMonth] = useState('');
  const [utilityAmount, setUtilityAmount] = useState('');
  const [utilityIsPaid, setUtilityIsPaid] = useState(true);
  const [utilityDate, setUtilityDate] = useState(new Date().toISOString().split('T')[0]);

  // Sub-meter calculator state
  const [isSubMeter, setIsSubMeter] = useState(false);
  const [prevReading, setPrevReading] = useState('');
  const [currReading, setCurrReading] = useState('');
  const [unitRate, setUnitRate] = useState('১০');
  const [otherCharges, setOtherCharges] = useState('');

  // Inventory form state
  const [invName, setInvName] = useState('');
  const [invQty, setInvQty] = useState('');
  const [invUnit, setInvUnit] = useState('টি');
  const [invCost, setInvCost] = useState('');
  const [invSell, setInvSell] = useState('');
  const [invDate, setInvDate] = useState(new Date().toISOString().split('T')[0]);

  // Modals active states
  const [isAddRentOpen, setIsAddRentOpen] = useState(false);
  const [isAddUtilityOpen, setIsAddUtilityOpen] = useState(false);
  const [isAddInvOpen, setIsAddInvOpen] = useState(false);

  // BuySell-related states
  const [activeFilter, setActiveFilter] = useState<'daily' | 'monthly' | 'yearly' | 'all'>('all');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
  const [customRecordDate, setCustomRecordDate] = useState(new Date().toISOString().split('T')[0]);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addType, setAddType] = useState<'BUY' | 'SELL'>('SELL');
  const [itemName, setItemName] = useState('');
  const [amount, setAmount] = useState('');
  const [quantity, setQuantity] = useState('');
  const [manualCostPrice, setManualCostPrice] = useState('');

  // Selling stocked items states
  const [isSellStockOpen, setIsSellStockOpen] = useState(false);
  const [selectedStockItem, setSelectedStockItem] = useState<InventoryItem | null>(null);
  const [sellQty, setSellQty] = useState('1');
  const [sellPriceInput, setSellPriceInput] = useState('');
  const [sellDateInput, setSellDateInput] = useState(new Date().toISOString().split('T')[0]);

  // Extended features states
  const [invCategory, setInvCategory] = useState('');
  const [invBarcode, setInvBarcode] = useState('');
  const [invMinPrice, setInvMinPrice] = useState('');
  const [invSupplierName, setInvSupplierName] = useState('');
  const [invAlertThreshold, setInvAlertThreshold] = useState('5');

  // POS State
  const [posSelectedId, setPosSelectedId] = useState('');
  const [posQty, setPosQty] = useState('1');
  const [posPrice, setPosPrice] = useState('');
  const [posDiscount, setPosDiscount] = useState('0');
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posCustomerPhone, setPosCustomerPhone] = useState('');
  const [posCashGiven, setPosCashGiven] = useState('');
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [receiptRecord, setReceiptRecord] = useState<BuySellRecord | null>(null);

  // Due State
  const [selectedDueRecord, setSelectedDueRecord] = useState<BuySellRecord | null>(null);
  const [isDuePaybackOpen, setIsDuePaybackOpen] = useState(false);
  const [duePaybackAmount, setDuePaybackAmount] = useState('');
  const [duePaybackNote, setDuePaybackNote] = useState('');
  const [dueQuery, setDueQuery] = useState('');

  // helper from BuySellScreen
  const formatDateToDMY = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return '';
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  const getBengaliMonthName = (monthStr: string) => {
    const monthNames: { [key: string]: string } = {
      '01': 'জানুয়ারি', '02': 'ফেব্রুয়ারি', '03': 'মার্চ', '04': 'এপ্রিল',
      '05': 'মে', '06': 'জুন', '07': 'জুলাই', '08': 'আগস্ট',
      '09': 'সেপ্টেম্বর', '10': 'অক্টোবর', '11': 'নভেম্বর', '12': 'ডিসেম্বর'
    };
    return monthNames[monthStr] || '';
  };

  const [selYear, selMonth, selDay] = selectedDate.split('-');

  const filteredRecords = buySellRecords.filter(r => {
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

  const periodSales = filteredRecords
    .filter(r => r.type === 'SELL')
    .reduce((sum, r) => sum + r.amount, 0);

  const periodBuys = filteredRecords
    .filter(r => r.type === 'BUY')
    .reduce((sum, r) => sum + r.amount, 0);

  const periodBalance = periodSales - periodBuys;

  const periodProfit = filteredRecords
    .filter(r => r.type === 'SELL')
    .reduce((sum, r) => sum + (r.profit !== undefined ? r.profit : 0), 0);

  const lastMonthSales = 4500.0;
  const lastMonthBuys = 2300.0;
  const lastMonthBalance = lastMonthSales - lastMonthBuys;

  const handleBuySellSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !amount) return;
    
    const dmy = formatDateToDMY(customRecordDate);
    const saleAmount = parseFloat(amount) || 0;
    
    let cost: number | undefined = undefined;
    let profit: number | undefined = undefined;

    if (addType === 'SELL' && manualCostPrice) {
      cost = parseFloat(manualCostPrice) || 0;
      profit = saleAmount - cost;
    }

    onAddBuySell(itemName, saleAmount, addType, quantity || '১ টি', dmy, cost, profit);
    
    setItemName('');
    setAmount('');
    setQuantity('');
    setManualCostPrice('');
    setIsAddOpen(false);
    playClickSound();
  };

  const handleInitiateSellStock = (item: InventoryItem) => {
    setSelectedStockItem(item);
    setSellQty('1');
    setSellPriceInput(item.sellPrice.toString());
    setSellDateInput(new Date().toISOString().split('T')[0]);
    setIsSellStockOpen(true);
  };

  const handleSellStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStockItem) return;

    const qtyToSell = parseFloat(sellQty) || 0;
    if (qtyToSell <= 0) {
      alert("বিক্রয় পরিমাণ অবশ্যই ০ এর বেশি হতে হবে!");
      return;
    }

    if (qtyToSell > selectedStockItem.quantity) {
      alert(`দুঃখিত! স্টকে পর্যাপ্ত মালামাল নেই। বর্তমানে স্টকে আছে: ${toBengaliDigit(selectedStockItem.quantity)} ${selectedStockItem.unit}`);
      return;
    }

    const unitSellPrice = parseFloat(sellPriceInput) || 0;
    const totalAmount = qtyToSell * unitSellPrice;
    
    // costPrice for total quantity sold:
    const totalCost = qtyToSell * selectedStockItem.costPrice;
    
    // profit calculated as actual sell price minus actual buy price:
    const profit = totalAmount - totalCost;

    const formattedDate = formatDateToDMY(sellDateInput);

    onAddBuySell(
      selectedStockItem.name,
      totalAmount,
      'SELL',
      `${qtyToSell} ${selectedStockItem.unit}`,
      formattedDate,
      totalCost,
      profit
    );

    if (onUpdateInventoryQty) {
      onUpdateInventoryQty(selectedStockItem.id, selectedStockItem.quantity - qtyToSell);
    }

    setIsSellStockOpen(false);
    setSelectedStockItem(null);
    playClickSound();
  };

  const sellRecords = filteredRecords.filter(r => r.type === 'SELL');
  const buyRecords = filteredRecords.filter(r => r.type === 'BUY');

  // Form handle submits
  const handleAddRentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rentMonth.trim() || !rentPaid) return;
    onAddRent(
      rentMonth,
      parseFloat(rentPaid) || 0,
      parseFloat(rentDue) || 0,
      rentDate,
      rentNote
    );
    // Reset
    setRentMonth('');
    setRentPaid('');
    setRentDue('');
    setRentNote('');
    setIsAddRentOpen(false);
    playClickSound();
  };

  const handleAddUtilitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!utilityMonth.trim()) return;

    // Convert Bengali digits in inputs if any, or parse directly
    const parseBengaliOrEnglishFloat = (val: string) => {
      const eng = val.replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d).toString());
      return parseFloat(eng) || 0;
    };

    let finalAmount = 0;
    const pRead = parseBengaliOrEnglishFloat(prevReading);
    const cRead = parseBengaliOrEnglishFloat(currReading);
    const rate = parseBengaliOrEnglishFloat(unitRate);
    const other = parseBengaliOrEnglishFloat(otherCharges);

    if (isSubMeter) {
      if (cRead < pRead) {
        alert("বর্তমান রিডিং অবশ্যই পূর্ববর্তী রিডিং অপেক্ষা বড় হতে হবে!");
        return;
      }
      finalAmount = (cRead - pRead) * rate + other;
    } else {
      finalAmount = parseFloat(utilityAmount) || 0;
    }

    if (finalAmount <= 0) {
      alert("বিলের পরিমাণ অবশ্যই ০ এর বেশি হতে হবে!");
      return;
    }

    onAddUtility(
      utilityMonth,
      finalAmount,
      utilityDate,
      utilityIsPaid,
      isSubMeter ? pRead : undefined,
      isSubMeter ? cRead : undefined,
      isSubMeter ? rate : undefined,
      isSubMeter ? other : undefined,
      isSubMeter
    );

    setUtilityMonth('');
    setUtilityAmount('');
    setPrevReading('');
    setCurrReading('');
    setOtherCharges('');
    setIsSubMeter(false);
    setIsAddUtilityOpen(false);
    playClickSound();
  };

  const handleAddInventorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invName.trim() || !invQty || !invCost) return;
    onAddInventory(
      invName,
      parseFloat(invQty) || 0,
      invUnit,
      parseFloat(invCost) || 0,
      parseFloat(invSell) || 0,
      invDate,
      {
        category: invCategory.trim() || undefined,
        barcode: invBarcode.trim() || undefined,
        supplierName: invSupplierName.trim() || undefined,
        minPrice: invMinPrice ? parseFloat(invMinPrice) : undefined,
        alertThreshold: invAlertThreshold ? parseInt(invAlertThreshold) : 5,
        soldQuantity: 0
      }
    );
    setInvName('');
    setInvQty('');
    setInvCost('');
    setInvSell('');
    setInvCategory('');
    setInvBarcode('');
    setInvSupplierName('');
    setInvMinPrice('');
    setInvAlertThreshold('5');
    setIsAddInvOpen(false);
    playClickSound();
  };

  // Calculations for Dashboards
  const totalRentPaid = rentRecords.reduce((sum, r) => sum + r.paidAmount, 0);
  const totalRentDue = rentRecords.reduce((sum, r) => sum + r.dueAmount, 0);
  
  const totalUtilityPaid = utilityBills.filter(b => b.isPaid).reduce((sum, b) => sum + b.amount, 0);
  const totalUtilityUnpaid = utilityBills.filter(b => !b.isPaid).reduce((sum, b) => sum + b.amount, 0);

  const totalInventoryStockCost = inventoryItems.reduce((sum, item) => sum + (item.costPrice * item.quantity), 0);
  const totalInventoryEstRevenue = inventoryItems.reduce((sum, item) => sum + (item.sellPrice * item.quantity), 0);
  const estTradingProfit = totalInventoryEstRevenue - totalInventoryStockCost;

  // Real-time Profit/Loss analytics
  // Purchases represent BUY transactions in BuySellRecord PLUS the inventory costs logged!
  const totalSales = buySellRecords.filter(r => r.type === 'SELL').reduce((sum, r) => sum + r.amount, 0);
  const totalSalesProfit = buySellRecords.filter(r => r.type === 'SELL').reduce((sum, r) => sum + (r.profit !== undefined ? r.profit : 0), 0);
  const totalBuyExpenses = buySellRecords.filter(r => r.type === 'BUY').reduce((sum, r) => sum + r.amount, 0);
  
  // Total expenses = Stock costs purchased + Rents paid + Utility expenses paid + normal BUY records
  const totalExpensesPlusOverheads = totalRentPaid + totalUtilityPaid + totalBuyExpenses + totalInventoryStockCost;
  const netEarningsSummary = totalSales - totalExpensesPlusOverheads;

  // Handle Due payback/collection
  const handleCollectDuePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDueRecord) return;
    const paybackAmt = parseFloat(duePaybackAmount) || 0;
    if (paybackAmt <= 0) {
      alert("আদায়ের পরিমাণ অবশ্যই ০ এর বেশি হতে হবে!");
      return;
    }
    const currentDue = selectedDueRecord.dueAmount || 0;
    if (paybackAmt > currentDue) {
      alert("আদায়ের পরিমাণ বকেয়া পরিমাণের চেয়ে বেশি হতে পারবে না!");
      return;
    }

    // Prepare updated record
    const updatedDue = currentDue - paybackAmt;
    const updatedPaid = (selectedDueRecord.paidAmount || 0) + paybackAmt;
    const isPaidNow = updatedDue === 0;

    const previousPayments = selectedDueRecord.duePayments || [];
    const newPaymentLog = {
      date: new Date().toLocaleDateString('en-GB'),
      amount: paybackAmt,
      note: duePaybackNote.trim() || 'বাকি আদায়'
    };

    const updatedRecord: Partial<BuySellRecord> = {
      ...selectedDueRecord,
      paidAmount: updatedPaid,
      dueAmount: updatedDue,
      isDuePaid: isPaidNow,
      duePayments: [...previousPayments, newPaymentLog]
    };

    // 1. Delete the old record
    onDeleteBuySell(selectedDueRecord.id);

    // 2. Add the updated record using the same date
    onAddBuySell(
      selectedDueRecord.itemName,
      selectedDueRecord.amount, // original price
      selectedDueRecord.type,
      selectedDueRecord.quantity,
      selectedDueRecord.date, // Pass existing date
      selectedDueRecord.costPrice,
      selectedDueRecord.profit,
      updatedRecord
    );

    setIsDuePaybackOpen(false);
    setSelectedDueRecord(null);
    setDuePaybackAmount('');
    setDuePaybackNote('');
    alert("সাফল্যের সাথে বাকি আদায় করা হয়েছে!");
    playClickSound();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none text-left">
      {/* App Bar */}
      <div className="bg-primary-green px-4 py-3 text-white flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 hover:bg-emerald-700/50 rounded-full transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-base tracking-wide flex items-center gap-1.5">
            <Store className="w-4.5 h-4.5" />
            দোকান ও ব্যবসা খাতা
          </span>
        </div>
        <button 
          onClick={handleExportPDF} 
          title="রিপোর্ট পিডিএফ ডাউনলোড"
          className="p-1.5 hover:bg-white/10 rounded-xl transition-all text-white flex items-center gap-1 active:scale-90"
        >
          <FileDown className="w-5 h-5" />
          <span className="text-[10px] font-bold hidden sm:inline">পিডিএফ</span>
        </button>
      </div>

      {/* Tab Navigation Row */}
      <div className="bg-white border-b border-slate-100 flex overflow-x-auto whitespace-nowrap p-1.5 shrink-0 shadow-xs gap-1 scrollbar-none">
        <button
          onClick={() => { playClickSound(); setActiveTab('rent'); }}
          className={`shrink-0 py-1.5 px-3 text-center text-xs font-bold rounded-xl transition-all ${
            activeTab === 'rent' 
              ? 'bg-emerald-50 text-primary-green font-extrabold' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          দোকান ভাড়া
        </button>
        <button
          onClick={() => { playClickSound(); setActiveTab('utility'); }}
          className={`shrink-0 py-1.5 px-3 text-center text-xs font-bold rounded-xl transition-all ${
            activeTab === 'utility' 
              ? 'bg-emerald-50 text-primary-green font-extrabold' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          কারেন্ট বিল
        </button>
        <button
          onClick={() => { playClickSound(); setActiveTab('inventory'); }}
          className={`shrink-0 py-1.5 px-3 text-center text-xs font-bold rounded-xl transition-all ${
            activeTab === 'inventory' 
              ? 'bg-emerald-50 text-primary-green font-extrabold' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          মাল স্টক
        </button>
        <button
          onClick={() => { playClickSound(); setActiveTab('pos'); }}
          className={`shrink-0 py-1.5 px-3 text-center text-xs font-bold rounded-xl transition-all ${
            activeTab === 'pos' 
              ? 'bg-purple-50 text-purple-700 border border-purple-200/50 font-extrabold' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          পণ্য বিক্রয় (POS)
        </button>
        <button
          onClick={() => { playClickSound(); setActiveTab('due'); }}
          className={`shrink-0 py-1.5 px-3 text-center text-xs font-bold rounded-xl transition-all ${
            activeTab === 'due' 
              ? 'bg-red-50 text-red-600 border border-red-200/50 font-extrabold' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          বাকি খাতা (Due)
        </button>
        <button
          onClick={() => { playClickSound(); setActiveTab('buy_sell'); }}
          className={`shrink-0 py-1.5 px-3 text-center text-xs font-bold rounded-xl transition-all ${
            activeTab === 'buy_sell' 
              ? 'bg-emerald-50 text-primary-green font-extrabold' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          কেনা-বেচা ইতিহাস
        </button>
        <button
          onClick={() => { playClickSound(); setActiveTab('analytics'); }}
          className={`shrink-0 py-1.5 px-3 text-center text-xs font-bold rounded-xl transition-all ${
            activeTab === 'analytics' 
              ? 'bg-amber-50 text-amber-700 border border-amber-200/50 font-extrabold' 
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          লাভ-লোকসান
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 pb-24">
        
        {/* =============== TAB 1: RENT TRACKER =============== */}
        {activeTab === 'rent' && (
          <div className="space-y-4">
            {/* Rent Metric Header */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded-2xl border border-emerald-100 shadow-xs">
                <span className="text-[10px] text-slate-400 font-bold block">মোট ভাড়া পরিশোধ</span>
                <span className="text-emerald-600 font-black text-sm block">৳ {toBengaliDigit(totalRentPaid)}</span>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-rose-100 shadow-xs">
                <span className="text-[10px] text-slate-400 font-bold block">মোট বকেয়া ভাড়া</span>
                <span className="text-rose-600 font-black text-sm block">৳ {toBengaliDigit(totalRentDue)}</span>
              </div>
            </div>

            {/* List or Empty state */}
            <div className="bg-white border border-slate-100 rounded-2xl p-3.5 space-y-3 shadow-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="font-bold text-xs text-slate-800">ভাড়া পরিশোধ ইতিহাস</span>
                <button
                  onClick={() => { playClickSound(); setIsAddRentOpen(true); }}
                  className="bg-primary-green hover:bg-emerald-700 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 transition-all active:scale-95"
                >
                  <Plus className="w-3 h-3" /> পরিশোধ যোগ করুন
                </button>
              </div>

              {rentRecords.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <Coins className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-400">এখনো পর্যন্ত কোনো ভাড়ার তথ্য যোগ করা হয়নি।</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {rentRecords.map((item) => (
                    <div key={item.id} className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 flex justify-between items-start text-xs relative group">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-slate-800 bg-emerald-100/60 text-primary-green px-1.5 py-0.5 rounded text-[10px]">
                            {item.month}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">{item.paymentDate}</span>
                        </div>
                        <p className="text-slate-700 font-medium">পরিশোধিত: ৳ <span className="font-bold">{toBengaliDigit(item.paidAmount)}</span></p>
                        {item.dueAmount > 0 && (
                          <p className="text-rose-600 text-[10px] font-bold">বকেয়া রয়েছে: ৳ <span className="font-extrabold">{toBengaliDigit(item.dueAmount)}</span></p>
                        )}
                        {item.note && <p className="text-[10px] text-slate-400 italic">নোট: {item.note}</p>}
                      </div>

                      <button
                        onClick={() => { playClickSound(); onDeleteRent(item.id); }}
                        className="p-1 hover:bg-red-50 text-slate-300 hover:text-red-500 rounded-lg transition-all absolute top-2 right-2 duration-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =============== TAB 2: UTILITY / ELECTRICAL BILL =============== */}
        {activeTab === 'utility' && (
          <div className="space-y-4">
            {/* Utility Metric Header */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded-2xl border border-emerald-100 shadow-xs flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-50 text-primary-green rounded-xl flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-primary-green fill-primary-green" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">পরিশোধিত বিল</span>
                  <span className="text-emerald-600 font-black text-sm block">৳ {toBengaliDigit(totalUtilityPaid)}</span>
                </div>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-amber-100 shadow-xs flex items-center gap-2">
                <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">বকেয়া বিল</span>
                  <span className="text-amber-600 font-black text-sm block">৳ {toBengaliDigit(totalUtilityUnpaid)}</span>
                </div>
              </div>
            </div>

            {/* List or Empty state */}
            <div className="bg-white border border-slate-100 rounded-2xl p-3.5 space-y-3 shadow-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="font-bold text-xs text-slate-800">বিদ্যুৎ বিল খাতা</span>
                <button
                  onClick={() => { playClickSound(); setIsAddUtilityOpen(true); }}
                  className="bg-primary-green hover:bg-emerald-700 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 transition-all active:scale-95"
                >
                  <Plus className="w-3 h-3" /> বিল যোগ করুন
                </button>
              </div>

              {utilityBills.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <Zap className="w-8 h-8 text-slate-350 mx-auto" />
                  <p className="text-xs text-slate-400">বিদ্যুৎ বা কারেন্ট বিলের তথ্য পাওয়া যায়নি।</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {utilityBills.map((bill) => (
                    <div key={bill.id} className="border border-slate-100 rounded-xl p-3 bg-slate-50/50 flex flex-col gap-2 text-xs relative">
                      <div className="flex justify-between items-center w-full">
                        <div className="space-y-0.5 text-left">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-extrabold text-slate-800">{bill.month}</span>
                            <span className={`${bill.isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'} px-1.5 py-0.5 rounded text-[9px] font-bold`}>
                              {bill.isPaid ? 'পরিশোধিত' : 'বকেয়া'}
                            </span>
                            {bill.isSubMeter && (
                              <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-[9px] font-bold">
                                সাবমিটার
                              </span>
                            )}
                          </div>
                          <p className="text-slate-400 font-mono text-[9px]">{bill.paymentDate}</p>
                        </div>

                        <div className="flex items-center gap-2.5 mr-6">
                          <span className="font-black text-slate-800 text-xs">৳ {toBengaliDigit(bill.amount)}</span>
                          <button
                            onClick={() => { playClickSound(); onDeleteUtility(bill.id); }}
                            className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-all duration-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {bill.isSubMeter && (
                        <div className="bg-blue-50/30 border border-blue-100/30 rounded-lg p-2.5 text-[10px] text-slate-600 space-y-0.5 text-left">
                          <div className="flex justify-between">
                            <span>সাবমিটার রিডিং:</span>
                            <span className="font-bold text-slate-700 font-mono">
                              {toBengaliDigit(bill.prevReading || 0)} থেকে {toBengaliDigit(bill.currReading || 0)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>মোট ইউনিট ব্যবহার:</span>
                            <span className="font-black text-blue-700 font-mono">
                              {toBengaliDigit((bill.currReading || 0) - (bill.prevReading || 0))} ইউনিট
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>ইউনিট রেট ও চার্জ:</span>
                            <span className="font-medium text-slate-700">
                              ৳ {toBengaliDigit(bill.unitRate || 0)} / ইউনিট (অন্যান্য: ৳ {toBengaliDigit(bill.otherCharges || 0)})
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =============== TAB 3: INVENTORY STOCK =============== */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            {/* Inventory Metric Board */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded-2xl border border-emerald-100 shadow-xs">
                <span className="text-[10px] text-slate-400 font-bold block">মোট স্টক ক্রয়মূল্য</span>
                <span className="text-slate-900 font-black text-sm block">৳ {toBengaliDigit(totalInventoryStockCost)}</span>
              </div>
              <div className="bg-white p-3 rounded-2xl border border-blue-100 shadow-xs">
                <span className="text-[10px] text-slate-400 font-bold block">আনুমানিক বিক্রয়মূল্য</span>
                <span className="text-blue-600 font-black text-sm block">৳ {toBengaliDigit(totalInventoryEstRevenue)}</span>
              </div>
            </div>

            {/* List or Empty state */}
            <div className="bg-white border border-slate-100 rounded-2xl p-3.5 space-y-3 shadow-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="font-bold text-xs text-slate-800">মাল স্টক খাতা</span>
                <button
                  onClick={() => { playClickSound(); setIsAddInvOpen(true); }}
                  className="bg-primary-green hover:bg-emerald-700 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 transition-all active:scale-95"
                >
                  <Plus className="w-3 h-3" /> নতুন স্টক যোগ করুন
                </button>
              </div>

              {inventoryItems.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <Package className="w-8 h-8 text-slate-350 mx-auto" />
                  <p className="text-xs text-slate-400">কোনো মালামাল স্টক করা হয়নি।</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {inventoryItems.map((item) => {
                    const threshold = item.alertThreshold !== undefined ? item.alertThreshold : 5;
                    const isLowStock = item.quantity <= threshold;
                    
                    return (
                      <div key={item.id} className={`border rounded-xl p-3 flex flex-col gap-1.5 text-xs relative ${
                        isLowStock && item.quantity > 0 
                          ? 'border-rose-200 bg-rose-50/20' 
                          : item.quantity === 0 
                            ? 'border-slate-200 bg-slate-150/40 opacity-75' 
                            : 'border-slate-100 bg-slate-50/50'
                      }`}>
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-extrabold text-slate-800 text-sm">{item.name}</span>
                              {item.category && (
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.5 rounded text-[9px] font-bold">
                                  {item.category}
                                </span>
                              )}
                              {isLowStock && item.quantity > 0 && (
                                <span className="bg-rose-100 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded text-[9px] font-black animate-pulse">
                                  কম স্টক!
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                              <span>যোগের তারিখ: {item.dateAdded}</span>
                              {item.barcode && (
                                <span className="font-mono text-slate-500 bg-slate-100 px-1 py-0.2 rounded">
                                  ║ {item.barcode}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => { playClickSound(); onDeleteInventory(item.id); }}
                            className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-all absolute top-2.5 right-2"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.supplierName && (
                          <div className="text-[10px] text-slate-500 border-t border-slate-100/50 pt-1">
                            সরবরাহকারী: <span className="font-bold text-slate-700">{item.supplierName}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-100/60 text-[10px] text-slate-600 font-medium text-center">
                          <div>
                            <span className="text-slate-400 block font-bold">স্টক পরিমাণ</span>
                            <span className={`font-bold text-xs ${isLowStock ? 'text-rose-600 font-black' : 'text-slate-800'}`}>
                              {toBengaliDigit(item.quantity)} {item.unit}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-bold">কিনাদর</span>
                            <span className="font-bold text-amber-600 font-mono text-xs">৳ {toBengaliDigit(item.costPrice)}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block font-bold">বিক্রয়দর</span>
                            <span className="font-bold text-emerald-600 font-mono text-xs">৳ {toBengaliDigit(item.sellPrice)}</span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2.5 pt-1">
                          <div className="bg-emerald-50/50 p-2 rounded-lg text-[10px] flex-1 flex justify-between font-bold text-slate-700">
                            <span>মোট ইনভেস্টমেন্ট:</span>
                            <span className="text-slate-900 font-extrabold text-xs">৳ {toBengaliDigit(item.costPrice * item.quantity)}</span>
                          </div>
                          {item.quantity > 0 ? (
                            <button
                              onClick={() => { playClickSound(); handleInitiateSellStock(item); }}
                              className="bg-primary-green hover:bg-emerald-700 text-white font-black text-[10px] px-3.5 py-2 rounded-lg flex items-center gap-1 transition-all active:scale-95 shadow-xs shrink-0"
                            >
                              <TrendingUp className="w-3.5 h-3.5" /> বিক্রি করুন
                            </button>
                          ) : (
                            <span className="text-rose-500 font-extrabold text-[10px] bg-rose-50 border border-rose-100 px-2 py-1.5 rounded-lg text-center shrink-0">
                              স্টক আউট
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =============== TAB 4: BUY-SELL LEDGER (কেনা-বেচা) =============== */}
        {activeTab === 'buy_sell' && (
          <div className="space-y-4">
            {/* Dynamic Period Title Banner */}
            <div className="bg-emerald-800 text-white p-3 rounded-2xl flex items-center justify-between shadow-xs">
              <div className="text-left space-y-0.5">
                <span className="text-[9px] uppercase tracking-wider opacity-75 font-semibold">হিসাব সময়কাল</span>
                <h3 className="font-extrabold text-xs flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-300" />
                  {activeFilter === 'all' && 'সকল সময়ের রেকর্ড'}
                  {activeFilter === 'daily' && `${toBengaliDigit(selDay)} ${getBengaliMonthName(selMonth)} ${toBengaliDigit(selYear)}`}
                  {activeFilter === 'monthly' && `${getBengaliMonthName(selMonth)} ${toBengaliDigit(selYear)}`}
                  {activeFilter === 'yearly' && `সাল: ${toBengaliDigit(selYear)}`}
                </h3>
              </div>
              <span className="text-[9.5px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                {activeFilter === 'daily' ? 'দৈনিক' : activeFilter === 'monthly' ? 'মাসিক' : activeFilter === 'yearly' ? 'বাৎসরিক' : 'সর্বমোট'} হিসাব
              </span>
            </div>

            {/* Metric Board */}
            <div className="bg-white border border-slate-100 rounded-2xl p-3.5 shadow-xs text-xs text-center space-y-2.5">
              <div className="grid grid-cols-2 divide-x divide-slate-100">
                <div>
                  <p className="text-slate-400 font-bold mb-0.5">মোট বিক্রয় (বেচা)</p>
                  <p className="font-bold text-sm text-emerald-600">৳ {toBengaliDigit(periodSales.toFixed(1))}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-bold mb-0.5">মোট ক্রয় (কেনা)</p>
                  <p className="font-bold text-sm text-amber-600">৳ {toBengaliDigit(periodBuys.toFixed(1))}</p>
                </div>
              </div>

              <div className="border-t border-dashed border-slate-100" />

              <div className="flex justify-between items-center px-2">
                <span className="text-slate-500 font-bold text-[11px]">নিট ব্যালেন্স (বেচা - কেনা):</span>
                <span className={`font-mono text-xs font-black ${periodBalance >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                  ৳ {toBengaliDigit(periodBalance.toFixed(1))}
                </span>
              </div>

              {periodProfit > 0 && (
                <div className="flex justify-between items-center px-2 bg-emerald-50/50 py-1.5 rounded-lg border border-emerald-100/50">
                  <span className="text-emerald-700 font-extrabold text-[11px] flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                    মোট বিক্রি লাভ:
                  </span>
                  <span className="font-mono text-xs font-black text-emerald-600">
                    ৳ {toBengaliDigit(periodProfit.toFixed(1))}
                  </span>
                </div>
              )}
            </div>

            {/* Calendar Switch Tabs */}
            <div className="bg-white border border-slate-100 rounded-xl py-1.5 px-1.5 grid grid-cols-4 gap-1 shadow-xs text-center">
              <button 
                onClick={() => { playClickSound(); setActiveFilter('all'); }}
                className={`flex flex-col items-center p-1 rounded-lg transition-all ${activeFilter === 'all' ? 'bg-primary-green/5 text-primary-green font-bold' : 'text-slate-500'}`}
              >
                <span className="text-[10px] font-bold">সকল সময়ের</span>
              </button>

              <button 
                onClick={() => { playClickSound(); setActiveFilter('daily'); }}
                className={`flex flex-col items-center p-1 rounded-lg transition-all ${activeFilter === 'daily' ? 'bg-primary-green/5 text-primary-green font-bold' : 'text-slate-500'}`}
              >
                <span className="text-[10px] font-bold">দৈনিক</span>
              </button>

              <button 
                onClick={() => { playClickSound(); setActiveFilter('monthly'); }}
                className={`flex flex-col items-center p-1 rounded-lg transition-all ${activeFilter === 'monthly' ? 'bg-primary-green/5 text-primary-green font-bold' : 'text-slate-500'}`}
              >
                <span className="text-[10px] font-bold">মাসিক</span>
              </button>

              <button 
                onClick={() => { playClickSound(); setActiveFilter('yearly'); }}
                className={`flex flex-col items-center p-1 rounded-lg transition-all ${activeFilter === 'yearly' ? 'bg-primary-green/5 text-primary-green font-bold' : 'text-slate-500'}`}
              >
                <span className="text-[10px] font-bold">বাৎসরিক</span>
              </button>
            </div>

            {/* Time Period Picker Widget */}
            <div className="bg-white p-2.5 rounded-xl border border-slate-100 text-left text-xs space-y-1">
              <label className="block text-slate-500 font-bold flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-primary-green" />
                সময়কাল বাছাই করুন:
              </label>
              
              {activeFilter === 'all' && (
                <div className="text-slate-400 text-[10px] font-medium py-1">
                  সকল সময়ের ক্রয়-বিক্রয়ের সব হিসাব একসাথে দেখাচ্ছে।
                </div>
              )}

              {activeFilter === 'daily' && (
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => { playClickSound(); setSelectedDate(e.target.value); }}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-1.5 rounded-lg outline-none focus:border-primary-green font-semibold"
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
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-1.5 rounded-lg outline-none focus:border-primary-green font-semibold"
                />
              )}

              {activeFilter === 'yearly' && (
                <select
                  value={selYear}
                  onChange={(e) => {
                    playClickSound();
                    setSelectedDate(`${e.target.value}-${selMonth}-${selDay}`);
                  }}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-1.5 rounded-lg outline-none focus:border-primary-green font-semibold"
                >
                  <option value="2025">২০২৫</option>
                  <option value="2026">২০২৬</option>
                  <option value="2027">২০২৭</option>
                </select>
              )}
            </div>

            {/* Lists Card */}
            <div className="bg-white border border-slate-100 rounded-2xl p-3.5 space-y-3 shadow-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <span className="font-bold text-xs text-slate-800">লেনদেন ও বিবরণী খাতা</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => { playClickSound(); setAddType('SELL'); setIsAddOpen(true); }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-0.5 transition-all active:scale-95"
                  >
                    <Plus className="w-3 h-3" /> বেচা যোগ
                  </button>
                  <button
                    onClick={() => { playClickSound(); setAddType('BUY'); setIsAddOpen(true); }}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-0.5 transition-all active:scale-95"
                  >
                    <Plus className="w-3 h-3" /> কেনা যোগ
                  </button>
                </div>
              </div>

              {/* Grid breakdown of Sell and Buy lists */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                
                {/* Sales (SELL) List */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-emerald-600 border-l-2 border-emerald-500 pl-1 block">
                    বিক্রি হিস্ট্রি (আউট)
                  </span>
                  <div className="space-y-2">
                    {sellRecords.length === 0 ? (
                      <div className="text-center py-6 bg-slate-50/40 border border-dashed border-slate-200 rounded-xl">
                        <span className="text-[9px] text-slate-400 font-bold">কোনো বিক্রি নেই</span>
                      </div>
                    ) : (
                      sellRecords.map((r) => (
                        <div key={r.id} className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 relative">
                          <div className="flex justify-between items-start text-[10px] gap-1">
                            <span className="font-bold text-slate-800 truncate block max-w-[60px]">{r.itemName}</span>
                            <span className="text-slate-500 text-[9px] whitespace-nowrap font-bold">{toBengaliDigit(r.quantity)}</span>
                          </div>

                          {r.profit !== undefined && (
                            <div className="flex justify-between items-center bg-emerald-100/55 px-1 py-0.5 rounded text-[9px] mt-1 text-emerald-800 font-bold">
                              <span>লাভ:</span>
                              <span>৳ {toBengaliDigit(r.profit)}</span>
                            </div>
                          )}

                          <div className="flex justify-between items-center mt-1.5 text-[10px]">
                            <span className="text-[8px] text-slate-400 font-mono">{r.date}</span>
                            <span className="font-mono text-emerald-600 font-bold">৳ {toBengaliDigit(r.amount)}</span>
                          </div>
                          <button 
                            type="button"
                            onClick={() => { playClickSound(); onDeleteBuySell(r.id); }}
                            className="absolute top-1 right-1 p-1 text-slate-350 hover:text-rose-600 rounded transition-all opacity-100"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Purchases (BUY) List */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-amber-600 border-l-2 border-amber-500 pl-1 block">
                    ক্রয় হিস্ট্রি (ইন)
                  </span>
                  <div className="space-y-2">
                    {buyRecords.length === 0 ? (
                      <div className="text-center py-6 bg-slate-50/40 border border-dashed border-slate-200 rounded-xl">
                        <span className="text-[9px] text-slate-400 font-bold">কোনো ক্রয় নেই</span>
                      </div>
                    ) : (
                      buyRecords.map((r) => (
                        <div key={r.id} className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 relative">
                          <div className="flex justify-between items-start text-[10px] gap-1">
                            <span className="font-bold text-slate-800 truncate block max-w-[60px]">{r.itemName}</span>
                            <span className="text-slate-500 text-[9px] whitespace-nowrap font-bold">{toBengaliDigit(r.quantity)}</span>
                          </div>
                          <div className="flex justify-between items-center mt-1.5 text-[10px]">
                            <span className="text-[8px] text-slate-400 font-mono">{r.date}</span>
                            <span className="font-mono text-amber-600 font-bold">৳ {toBengaliDigit(r.amount)}</span>
                          </div>
                          <button 
                            type="button"
                            onClick={() => { playClickSound(); onDeleteBuySell(r.id); }}
                            className="absolute top-1 right-1 p-1 text-slate-350 hover:text-rose-600 rounded transition-all opacity-100"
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
          </div>
        )}

        {/* =============== TAB 5: COMPREHENSIVE ANALYTICS / PROFIT & LOSS =============== */}
        {activeTab === 'analytics' && (
          <div className="space-y-4">
            
            {/* Net Earning Meter Card */}
            <div className={`p-4 rounded-3xl text-white select-none ${
              netEarningsSummary >= 0 
                ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-emerald-250/55 shadow-lg' 
                : 'bg-gradient-to-br from-rose-500 to-rose-700 shadow-rose-250/55 shadow-lg'
            }`}>
              <div className="flex justify-between items-center opacity-90 text-[10px] uppercase font-bold tracking-widest">
                <span>দোকান লাভ-ক্ষতি হিসাব</span>
                <span className="bg-white/20 px-2 py-0.5 rounded-full text-[9px]">লাইভ রিপোর্ট</span>
              </div>
              <h3 className="text-2xl font-black mt-2 font-mono tracking-tight">
                ৳ {toBengaliDigit(netEarningsSummary)}
              </h3>
              <p className="text-[10px] mt-1.5 opacity-85 leading-relaxed">
                এটি সব বেচা-কেনা, স্টক কেনা, ভাড়া ও কারেন্ট বিল বাদ দিয়ে আপনার নিট ব্যবসার লভ্যাংশ নির্দেশ করছে।
              </p>
            </div>

            {/* Breakdown Bars in list */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 space-y-4 shadow-xs">
              <span className="font-extrabold text-xs text-slate-800 uppercase tracking-wider block border-l-3 border-emerald-500 pl-2">আয় ও ব্যয়ের বিবরণ</span>

              <div className="space-y-3 text-xs">
                {/* Sale Income Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>১. মোট বিক্রয় আয় (বেচাকেনা থেকে)</span>
                    <span className="font-bold text-emerald-600">৳ {toBengaliDigit(totalSales)}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${totalSales > 0 ? '100%' : '0%'}` }}></div>
                  </div>
                </div>

                {/* Sales Profit Card */}
                <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100/60 text-slate-705">
                  <div className="flex justify-between font-extrabold text-emerald-800">
                    <span className="flex items-center gap-1.5 text-xs">
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      ২. মালামাল বিক্রি থেকে অর্জিত লাভ (মুনাফা)
                    </span>
                    <span className="font-mono text-emerald-600">৳ {toBengaliDigit(totalSalesProfit)}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 pl-5.5 leading-relaxed">
                    এটি কেনা দাম এবং বিক্রি দামের মধ্যবর্তী ব্যবধান থেকে হিসাব করা লাভ।
                  </p>
                </div>

                {/* Stock investment Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>৩. মালামাল স্টক ইনভেস্টমেন্ট</span>
                    <span className="font-bold text-slate-800">৳ {toBengaliDigit(totalInventoryStockCost)}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${totalSales > 0 ? `${Math.min(100, (totalInventoryStockCost / totalSales) * 100)}%` : '0%'}` }}></div>
                  </div>
                </div>

                {/* Rent expenses Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>৪. দোকান ঘর ভাড়া ব্যয়</span>
                    <span className="font-bold text-slate-800">৳ {toBengaliDigit(totalRentPaid)}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${totalSales > 0 ? `${Math.min(100, (totalRentPaid / totalSales) * 100)}%` : '0%'}` }}></div>
                  </div>
                </div>

                {/* Electric expenses Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>৫. বিদ্যুৎ / কারেন্ট বিল পরিশোধ</span>
                    <span className="font-bold text-slate-800">৳ {toBengaliDigit(totalUtilityPaid)}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-rose-400 h-full rounded-full" style={{ width: `${totalSales > 0 ? `${Math.min(100, (totalUtilityPaid / totalSales) * 100)}%` : '0%'}` }}></div>
                  </div>
                </div>
              </div>

              <div className="border-t border-dashed border-slate-200 pt-3 flex justify-between font-extrabold text-slate-805 text-xs">
                <span>মোট ব্যয় ও ওভারহেড:</span>
                <span className="text-rose-600">৳ {toBengaliDigit(totalExpensesPlusOverheads)}</span>
              </div>
            </div>

            {/* Quick action message card */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3.5 flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 text-primary-green shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">
                অভিভাবক টিপস: লাভ বাড়ানোর জন্য অপ্রয়োজনীয় বিদ্যুৎ খরচ কমান এবং মালের স্টক বৃদ্ধির সাথে সাথে ক্যাশ বিক্রির পরিমাণ বাড়ানোর চেষ্টা করুন। বকেয়া ভাড়া ও দেনার তাগিদ করুন নিয়মিত।
              </p>
            </div>
          </div>
        )}

        {/* =============== TAB: POS PRODUCT SALES =============== */}
        {activeTab === 'pos' && (
          <div className="space-y-4 text-left">
            {/* POS Sales Panel */}
            <div className="bg-white border border-slate-100 rounded-2xl p-4 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                  <ShoppingCart className="w-4 h-4 text-purple-600" />
                  পণ্য বিক্রয় কাউন্টার (POS)
                </span>
                <span className="text-[9px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full font-bold">লাইভ কাউন্টার</span>
              </div>

              <div className="space-y-3.5 text-xs">
                {/* Barcode Quick Search / Scanner Input */}
                <div>
                  <label className="block text-slate-500 font-bold mb-1">বারকোড সার্চ / স্ক্যানার</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="পণ্য বারকোড লিখুন..."
                      className="w-full border border-slate-200 rounded-lg p-2 pl-8 font-semibold bg-slate-50 text-slate-800 focus:ring-1 focus:ring-purple-400 focus:outline-none"
                      onChange={(e) => {
                        const bVal = e.target.value.trim();
                        if (!bVal) return;
                        const found = inventoryItems.find(item => item.barcode === bVal);
                        if (found) {
                          setPosSelectedId(found.id);
                          setPosPrice(found.sellPrice.toString());
                          setPosQty('1');
                          playClickSound();
                        }
                      }}
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                  </div>
                </div>

                {/* Product Dropdown */}
                <div>
                  <label className="block text-slate-500 font-bold mb-1">পণ্য নির্বাচন করুন <span className="text-red-500">*</span></label>
                  <select
                    value={posSelectedId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setPosSelectedId(id);
                      const found = inventoryItems.find(item => item.id === id);
                      if (found) {
                        setPosPrice(found.sellPrice.toString());
                        setPosQty('1');
                      } else {
                        setPosPrice('');
                      }
                      playClickSound();
                    }}
                    className="w-full border border-slate-200 rounded-lg p-2 font-bold bg-white text-slate-850 focus:ring-1 focus:ring-purple-400 focus:outline-none"
                  >
                    <option value="">-- পণ্য সিলেক্ট করুন --</option>
                    {inventoryItems.map(item => (
                      <option key={item.id} value={item.id} disabled={item.quantity <= 0}>
                        {item.name} {item.category ? `(${item.category})` : ''} - স্টক: {toBengaliDigit(item.quantity)} {item.unit} {item.quantity <= 0 ? '(স্টক আউট)' : `[৳ ${toBengaliDigit(item.sellPrice)}]`}
                      </option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const selectedItem = inventoryItems.find(item => item.id === posSelectedId);
                  if (!selectedItem) return null;

                  const pQty = parseFloat(posQty) || 0;
                  const pPrice = parseFloat(posPrice) || 0;
                  const pDiscount = parseFloat(posDiscount) || 0;
                  const subTotal = pQty * pPrice;
                  const finalTotal = Math.max(0, subTotal - pDiscount);
                  
                  const pCash = parseFloat(posCashGiven) || 0;
                  const returnChange = pCash >= finalTotal ? pCash - finalTotal : 0;
                  const dueAmt = pCash < finalTotal ? finalTotal - pCash : 0;
                  
                  const minPrice = selectedItem.minPrice || 0;
                  const isBelowMin = minPrice > 0 && pPrice < minPrice;

                  const hasStockWarning = pQty > selectedItem.quantity;

                  const handleCompletePOSSale = (e: React.FormEvent) => {
                    e.preventDefault();
                    if (!selectedItem) return;
                    if (pQty <= 0) {
                      alert('বিক্রয়ের পরিমাণ অবশ্যই ০ এর বেশি হতে হবে!');
                      return;
                    }
                    if (hasStockWarning) {
                      alert(`দুঃখিত! এই পণ্যটির স্টক পরিমাণ মাত্র ${toBengaliDigit(selectedItem.quantity)} ${selectedItem.unit}। অতিরিক্ত বিক্রি করা যাবে না!`);
                      return;
                    }
                    if (isBelowMin) {
                      const confirmSell = window.confirm(`সতর্কতা: বিক্রয়মূল্য পণ্যটির সেটকৃত ন্যূনতম বিক্রয়মূল্যের (৳ ${toBengaliDigit(minPrice)}) চেয়ে কম! আপনি কি এই দামে বিক্রি করতে চান?`);
                      if (!confirmSell) return;
                    }

                    // Calculate profit: (sellPrice - costPrice) * qty - discount
                    const unitProfit = pPrice - selectedItem.costPrice;
                    const totalProfit = (unitProfit * pQty) - pDiscount;

                    const extraBsFields: Partial<BuySellRecord> = {
                      category: selectedItem.category,
                      barcode: selectedItem.barcode,
                      customerName: posCustomerName.trim() || undefined,
                      customerPhone: posCustomerPhone.trim() || undefined,
                      discount: pDiscount || undefined,
                      paidAmount: pCash || undefined,
                      dueAmount: dueAmt || undefined,
                      changeAmount: returnChange || undefined,
                      totalOriginalAmount: subTotal,
                      isDuePaid: dueAmt === 0,
                      duePayments: []
                    };

                    // 1. Add BuySell Sale record
                    onAddBuySell(
                      selectedItem.name,
                      finalTotal,
                      'SELL',
                      `${pQty} ${selectedItem.unit}`,
                      new Date().toISOString().split('T')[0], // YYYY-MM-DD
                      selectedItem.costPrice,
                      totalProfit,
                      extraBsFields
                    );

                    // 2. Reduce stock quantity
                    if (onUpdateInventoryQty) {
                      onUpdateInventoryQty(selectedItem.id, selectedItem.quantity - pQty);
                    }

                    // Generate receipt details
                    const savedRecord: BuySellRecord = {
                      id: 'bs_temp_' + Date.now(),
                      itemName: selectedItem.name,
                      amount: finalTotal,
                      type: 'SELL',
                      date: new Date().toLocaleDateString('en-GB'),
                      quantity: `${pQty} ${selectedItem.unit}`,
                      costPrice: selectedItem.costPrice,
                      profit: totalProfit,
                      ...extraBsFields
                    };

                    setReceiptRecord(savedRecord);
                    setIsReceiptOpen(true);

                    // Reset POS form
                    setPosSelectedId('');
                    setPosQty('1');
                    setPosPrice('');
                    setPosDiscount('0');
                    setPosCustomerName('');
                    setPosCustomerPhone('');
                    setPosCashGiven('');
                    playClickSound();
                  };

                  return (
                    <form onSubmit={handleCompletePOSSale} className="space-y-3 pt-3 border-t border-dashed border-slate-200">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-slate-500 font-bold mb-1">বিক্রয় পরিমাণ ({selectedItem.unit}) <span className="text-red-500">*</span></label>
                          <input
                            type="number"
                            required
                            min="0.01"
                            step="any"
                            max={selectedItem.quantity}
                            value={posQty}
                            onChange={(e) => setPosQty(e.target.value)}
                            className={`w-full border rounded-lg p-2 font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-400 ${hasStockWarning ? 'border-red-500 bg-red-50' : 'border-slate-200 bg-white'}`}
                          />
                          {hasStockWarning && (
                            <span className="text-[9px] text-red-500 font-bold block mt-0.5">স্টকে মাত্র {toBengaliDigit(selectedItem.quantity)} {selectedItem.unit} আছে।</span>
                          )}
                        </div>
                        <div>
                          <label className="block text-slate-500 font-bold mb-1">বিক্রয় দর (৳ / ইউনিট) <span className="text-red-500">*</span></label>
                          <input
                            type="number"
                            required
                            min="0"
                            step="any"
                            value={posPrice}
                            onChange={(e) => setPosPrice(e.target.value)}
                            className={`w-full border rounded-lg p-2 font-bold text-slate-850 font-mono focus:outline-none focus:ring-1 focus:ring-purple-400 ${isBelowMin ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white'}`}
                          />
                          {isBelowMin && (
                            <span className="text-[9px] text-amber-600 font-bold block mt-0.5">ন্যূনতম মূল্য ৳ {toBengaliDigit(minPrice)} এর নিচে!</span>
                          )}
                        </div>
                      </div>

                      {/* Discount Input */}
                      <div>
                        <label className="block text-slate-500 font-bold mb-1">ডিসকাউন্ট দিন (টাকায় - ৳)</label>
                        <input
                          type="number"
                          placeholder="উদাঃ ৫০"
                          min="0"
                          value={posDiscount}
                          onChange={(e) => setPosDiscount(e.target.value)}
                          className="w-full border border-slate-200 rounded-lg p-2 font-bold bg-white text-slate-855 font-mono focus:outline-none focus:ring-1 focus:ring-purple-400"
                        />
                      </div>

                      {/* Customer Info */}
                      <div className="p-2.5 bg-slate-50 border border-slate-100 rounded-lg space-y-2">
                        <span className="font-bold text-[10px] text-slate-400 block uppercase tracking-wider">কাস্টমার তথ্য (বাকি বিক্রির জন্য আবশ্যক)</span>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <input
                              type="text"
                              placeholder="কাস্টমার নাম"
                              value={posCustomerName}
                              onChange={(e) => setPosCustomerName(e.target.value)}
                              className="w-full border border-slate-200 rounded-lg p-2 text-[11px] font-semibold bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-400"
                            />
                          </div>
                          <div>
                            <input
                              type="text"
                              placeholder="মোবাইল নম্বর"
                              value={posCustomerPhone}
                              onChange={(e) => setPosCustomerPhone(e.target.value)}
                              className="w-full border border-slate-200 rounded-lg p-2 text-[11px] font-semibold bg-white text-slate-800 font-mono focus:outline-none focus:ring-1 focus:ring-purple-400"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Cash Paid input */}
                      <div className="grid grid-cols-2 gap-3 items-center pt-2 border-t border-slate-100/60">
                        <div>
                          <label className="block text-purple-900 font-extrabold mb-1">কাস্টমারের দেওয়া টাকা (৳)</label>
                          <input
                            type="number"
                            required
                            min="0"
                            placeholder="৳"
                            value={posCashGiven}
                            onChange={(e) => setPosCashGiven(e.target.value)}
                            className="w-full border border-purple-200 rounded-lg p-2 font-bold bg-white text-purple-950 font-mono focus:outline-none focus:ring-1 focus:ring-purple-400"
                          />
                        </div>
                        <div className="bg-slate-100/75 p-2 rounded-lg text-right h-full flex flex-col justify-center">
                          <span className="text-[10px] text-slate-400 font-bold block">মোট মূল্য</span>
                          <span className="text-slate-850 font-black text-sm block font-mono">৳ {toBengaliDigit(finalTotal)}</span>
                        </div>
                      </div>

                      {/* Real-time Change / Due feedback display */}
                      <div className="flex justify-between items-center bg-purple-50/50 p-2.5 rounded-xl border border-purple-100 text-[11px] font-bold">
                        {dueAmt > 0 ? (
                          <div className="flex justify-between w-full text-red-650">
                            <span>বকেয়া (বাকি থাকবে):</span>
                            <span className="font-extrabold font-mono">৳ {toBengaliDigit(dueAmt)}</span>
                          </div>
                        ) : (
                          <div className="flex justify-between w-full text-purple-800">
                            <span>ফেরত পাবেন (চেঞ্জ):</span>
                            <span className="font-extrabold font-mono text-emerald-600">৳ {toBengaliDigit(returnChange)}</span>
                          </div>
                        )}
                      </div>

                      {/* Submit Buttons */}
                      <button
                        type="submit"
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-extrabold py-3 rounded-xl transition-all shadow-md active:scale-95 text-center text-xs tracking-wider uppercase mt-1 flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle className="w-4 h-4" /> বিক্রয় সম্পন্ন ও রশিদ প্রিন্ট
                      </button>
                    </form>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* =============== TAB: DUE TRACKER (বাকি খাতা) =============== */}
        {activeTab === 'due' && (
          <div className="space-y-4 text-left">
            {/* Due Search */}
            <div className="bg-white border border-slate-100 rounded-2xl p-3 shadow-xs">
              <div className="relative">
                <input
                  type="text"
                  placeholder="কাস্টমারের নাম বা মোবাইল দিয়ে খুঁজুন..."
                  value={dueQuery}
                  onChange={(e) => setDueQuery(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 pl-8 text-xs font-semibold bg-slate-50 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
              </div>
            </div>

            {/* Due List */}
            {(() => {
              // Find all SELL transactions with a dueAmount > 0
              const dueRecords = buySellRecords.filter(r => 
                r.type === 'SELL' && 
                r.dueAmount && r.dueAmount > 0 &&
                (!dueQuery || 
                  (r.customerName && r.customerName.toLowerCase().includes(dueQuery.toLowerCase())) ||
                  (r.customerPhone && r.customerPhone.includes(dueQuery)))
              );

              const totalDues = dueRecords.reduce((sum, r) => sum + (r.dueAmount || 0), 0);

              return (
                <div className="space-y-3">
                  {/* Due Metrics */}
                  <div className="bg-rose-50 border border-rose-100 rounded-2xl p-3.5 flex justify-between items-center text-xs">
                    <span className="font-extrabold text-rose-800">মোট বকেয়া বকেয়া (Due Amount):</span>
                    <span className="font-black text-rose-700 text-sm font-mono">৳ {toBengaliDigit(totalDues)}</span>
                  </div>

                  <div className="bg-white border border-slate-100 rounded-2xl p-3.5 space-y-3 shadow-xs">
                    <span className="font-extrabold text-xs text-slate-800 block pb-2 border-b border-slate-100">বাকি খাতার তালিকা</span>

                    {dueRecords.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 text-xs">
                        কোনো বকেয়া (বাকি) হিসেব পাওয়া যায়নি।
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {dueRecords.map(r => (
                          <div key={r.id} className="border border-rose-100 rounded-xl p-3 bg-rose-50/10 space-y-2 relative">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="font-extrabold text-slate-800 text-xs block">{r.customerName || 'বেনামী কাস্টমার'}</span>
                                <span className="text-[10px] text-slate-400 font-mono block">{r.customerPhone || 'মোবাইল নম্বর নেই'}</span>
                              </div>
                              <span className="text-[10px] bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full font-extrabold">
                                ৳ {toBengaliDigit(r.dueAmount || 0)} বাকি
                              </span>
                            </div>

                            <div className="text-[10px] text-slate-500 space-y-0.5 border-t border-slate-100 pt-1.5">
                              <div>পণ্য: <span className="font-bold text-slate-700">{r.itemName} ({toBengaliDigit(r.quantity)})</span></div>
                              <div>বিক্রয় মূল্য: <span className="font-bold text-slate-750 font-mono">৳ {toBengaliDigit(r.amount)}</span></div>
                              <div>তারিখ: <span className="font-mono text-slate-450">{r.date}</span></div>
                            </div>

                            {/* Paid back payments logs */}
                            {r.duePayments && r.duePayments.length > 0 && (
                              <div className="bg-white border border-slate-100 p-2 rounded-lg text-[9px] space-y-1">
                                <span className="font-bold text-slate-400 block border-b border-slate-50 pb-0.5">পরিশোধ ইতিহাস:</span>
                                {r.duePayments.map((p, idx) => (
                                  <div key={idx} className="flex justify-between text-slate-600">
                                    <span>{p.date} ({p.note || 'আদায়'})</span>
                                    <span className="text-emerald-600 font-bold">+ ৳ {toBengaliDigit(p.amount)}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="flex gap-2 pt-1">
                              <button
                                onClick={() => {
                                  playClickSound();
                                  setSelectedDueRecord(r);
                                  setDuePaybackAmount(r.dueAmount ? r.dueAmount.toString() : '');
                                  setIsDuePaybackOpen(true);
                                }}
                                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-2 rounded-lg text-[10px] text-center transition-all active:scale-95"
                              >
                                বাকি টাকা আদায়
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* ======================= MODAL FORMS ==================== */}
      {/* ========================================================= */}

      {/* MODAL 1: ADD RENT PAYMENT */}
      {isAddRentOpen && (
        <div className="absolute inset-0 bg-[#00000080] backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <form onSubmit={handleAddRentSubmit} className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in text-left">
            <div className="bg-primary-green text-white px-4 py-3 font-bold text-sm">নতুন ভাড়ার বিবরণ তালিকাভুক্তি</div>
            <div className="p-4 space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-500 font-bold mb-1">ভাড়ার মাস (যেমন: জানুয়ারি ২০২৬)</label>
                <input
                  type="text"
                  required
                  placeholder="উদাঃ জানুয়ারি ২০২৬"
                  value={rentMonth}
                  onChange={(e) => setRentMonth(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-slate-50 text-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-bold mb-1">পরিশোধিত টাকা (৳)</label>
                  <input
                    type="number"
                    required
                    placeholder="উদাঃ ৮০০০"
                    value={rentPaid}
                    onChange={(e) => setRentPaid(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-slate-50 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">বকেয়া রয়েছে (৳)</label>
                  <input
                    type="number"
                    placeholder="উদাঃ ২০০০"
                    value={rentDue}
                    onChange={(e) => setRentDue(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-slate-50 text-slate-800"
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-500 font-bold mb-1">পরিশোধের তারিখ</label>
                <input
                  type="date"
                  required
                  value={rentDate}
                  onChange={(e) => setRentDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-slate-50 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-slate-500 font-bold mb-1">অতিরিক্ত নোট / বিবরণ</label>
                <input
                  type="text"
                  placeholder="উদাঃ ব্যাংক ট্র্যান্সফার করা হয়েছে"
                  value={rentNote}
                  onChange={(e) => setRentNote(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-slate-50 text-slate-800"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddRentOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 py-2 rounded-lg font-bold transition-all text-center"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-green hover:bg-emerald-700 text-white py-2 rounded-lg font-bold transition-all text-center"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: ADD UTILITY / ELECTRIC BILL */}
      {isAddUtilityOpen && (
        <div className="absolute inset-0 bg-[#00000080] backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <form onSubmit={handleAddUtilitySubmit} className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in text-left">
            <div className="bg-primary-green text-white px-4 py-3 font-bold text-sm">নতুন বিদ্যুৎ বিল যোগ</div>
            
            {/* Simple Toggle between Normal and Sub-meter billing */}
            <div className="px-4 pt-3 flex border-b border-slate-100">
              <button
                type="button"
                onClick={() => { playClickSound(); setIsSubMeter(false); }}
                className={`flex-1 pb-2.5 text-center font-bold text-xs border-b-2 transition-all ${!isSubMeter ? 'border-primary-green text-primary-green' : 'border-transparent text-slate-400'}`}
              >
                সাধারণ বিদ্যুৎ বিল
              </button>
              <button
                type="button"
                onClick={() => { playClickSound(); setIsSubMeter(true); }}
                className={`flex-1 pb-2.5 text-center font-bold text-xs border-b-2 transition-all ${isSubMeter ? 'border-primary-green text-primary-green' : 'border-transparent text-slate-400'}`}
              >
                সাবমিটার হিসাব
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs max-h-[380px] overflow-y-auto">
              <div>
                <label className="block text-slate-500 font-bold mb-1">বিলের মাস (উদাঃ মে ২০২৬)</label>
                <input
                  type="text"
                  required
                  placeholder="উদাঃ মে ২০২৬"
                  value={utilityMonth}
                  onChange={(e) => setUtilityMonth(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-slate-50 text-slate-800"
                />
              </div>

              {isSubMeter ? (
                // Sub-meter dynamic inputs
                <div className="space-y-3 bg-blue-50/30 p-2.5 border border-blue-100 rounded-xl">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-blue-900 font-bold mb-1">পূর্ববর্তী রিডিং (ইউনিট)</label>
                      <input
                        type="text"
                        required
                        placeholder="উদাঃ ১০৫০"
                        value={prevReading}
                        onChange={(e) => setPrevReading(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-blue-900 font-bold mb-1">বর্তমান রিডিং (ইউনিট)</label>
                      <input
                        type="text"
                        required
                        placeholder="উদাঃ ১২১০"
                        value={currReading}
                        onChange={(e) => setCurrReading(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-blue-900 font-bold mb-1">ইউনিট রেট (৳)</label>
                      <input
                        type="text"
                        required
                        placeholder="১০"
                        value={unitRate}
                        onChange={(e) => setUnitRate(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-blue-900 font-bold mb-1">অন্যান্য চার্জ (৳)</label>
                      <input
                        type="text"
                        placeholder="উদাঃ ৫০"
                        value={otherCharges}
                        onChange={(e) => setOtherCharges(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                      />
                    </div>
                  </div>

                  {/* Dynamic calculation feedback display */}
                  {(() => {
                    const engPrev = prevReading.replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d).toString());
                    const engCurr = currReading.replace(/[০-৯]/g, d => "০১২৩৪৫৬৭৮৯".indexOf(d).toString());
                    const pR = parseFloat(engPrev) || 0;
                    const cR = parseFloat(engCurr) || 0;
                    const rt = parseFloat(unitRate) || 0;
                    const ot = parseFloat(otherCharges) || 0;
                    const unitsUsed = Math.max(0, cR - pR);
                    const cost = unitsUsed * rt + ot;

                    return (
                      <div className="pt-2 border-t border-blue-200 text-[10.5px] text-blue-900">
                        <div className="flex justify-between">
                          <span>মোট ইউনিট ব্যবহার:</span>
                          <span className="font-bold">{toBengaliDigit(unitsUsed)} ইউনিট</span>
                        </div>
                        <div className="flex justify-between font-black mt-0.5">
                          <span>হিসাবকৃত মোট বিল:</span>
                          <span className="text-primary-green">৳ {toBengaliDigit(cost)}</span>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                // Normal bill input
                <div>
                  <label className="block text-slate-500 font-bold mb-1">বিলের পরিমাণ (৳)</label>
                  <input
                    type="number"
                    required
                    placeholder="উদাঃ ১২৫০"
                    value={utilityAmount}
                    onChange={(e) => setUtilityAmount(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-slate-50 text-slate-800"
                  />
                </div>
              )}

              <div>
                <label className="block text-slate-500 font-bold mb-2">পেমেন্ট স্ট্যাটাস</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-1.5 font-bold text-slate-700">
                    <input
                      type="radio"
                      checked={utilityIsPaid === true}
                      onChange={() => setUtilityIsPaid(true)}
                      className="accent-primary-green w-4 h-4"
                    />
                    পরিশোধিত
                  </label>
                  <label className="flex items-center gap-1.5 font-bold text-slate-700">
                    <input
                      type="radio"
                      checked={utilityIsPaid === false}
                      onChange={() => setUtilityIsPaid(false)}
                      className="accent-primary-green w-4 h-4"
                    />
                    বকেয়া
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">তারিখ</label>
                <input
                  type="date"
                  required
                  value={utilityDate}
                  onChange={(e) => setUtilityDate(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-slate-50 text-slate-800"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddUtilityOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 py-2 rounded-lg font-bold transition-all text-center"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-green hover:bg-emerald-700 text-white py-2 rounded-lg font-bold transition-all text-center"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2A: POS RETAIL RECEIPT */}
      {isReceiptOpen && receiptRecord && (
        <div className="absolute inset-0 bg-[#00000080] backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in text-left border-2 border-dashed border-slate-300">
            <div className="bg-purple-600 text-white px-4 py-3 font-bold text-sm flex justify-between items-center">
              <span className="flex items-center gap-1.5">
                <Printer className="w-4 h-4" /> বিক্রয় রশিদ (POS Memo)
              </span>
              <button 
                type="button" 
                onClick={() => { playClickSound(); setIsReceiptOpen(false); }} 
                className="text-white hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5 space-y-4 text-xs font-mono text-slate-800 bg-amber-50/15">
              {/* Receipt Header */}
              <div className="text-center space-y-1 pb-3 border-b border-dashed border-slate-300">
                <h4 className="font-black text-sm uppercase">দোকান ব্যবসা খাতা</h4>
                <p className="text-[10px] text-slate-500">স্মার্ট রিটেইল ও ডিজিটাল পিওএস</p>
                <div className="text-[9px] text-slate-400">তারিখ: {receiptRecord.date} | সময়: {new Date().toLocaleTimeString()}</div>
              </div>

              {/* Customer details if present */}
              {(receiptRecord.customerName || receiptRecord.customerPhone) && (
                <div className="text-[10px] bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <span className="font-extrabold text-slate-600 block text-[9px] uppercase tracking-wider mb-0.5">ক্রেতার বিবরণ</span>
                  {receiptRecord.customerName && <div>নাম: <span className="font-bold">{receiptRecord.customerName}</span></div>}
                  {receiptRecord.customerPhone && <div>মোবাইল: <span className="font-bold">{receiptRecord.customerPhone}</span></div>}
                </div>
              )}

              {/* Items Table */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-bold border-b border-dashed border-slate-200 pb-1 text-[10px] text-slate-400">
                  <span>পণ্য ও পরিমাণ</span>
                  <span>মোট মূল্য</span>
                </div>
                <div className="flex justify-between items-start pt-1">
                  <div>
                    <span className="font-extrabold block text-slate-900">{receiptRecord.itemName}</span>
                    <span className="text-[10px] text-slate-500">পরিমাণ: {toBengaliDigit(receiptRecord.quantity)}</span>
                  </div>
                  <span className="font-bold text-slate-900">৳ {toBengaliDigit(receiptRecord.amount + (receiptRecord.discount || 0))}</span>
                </div>
              </div>

              {/* Price Calculation Breakdowns */}
              <div className="border-t border-dashed border-slate-200 pt-3 space-y-1.5 text-right font-bold text-[11px]">
                {receiptRecord.discount && receiptRecord.discount > 0 ? (
                  <div className="flex justify-between text-slate-500">
                    <span>ডিসকাউন্ট:</span>
                    <span>- ৳ {toBengaliDigit(receiptRecord.discount)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-slate-900 text-sm font-black border-t border-slate-100 pt-1.5">
                  <span>সর্বমোট প্রদেয় (Net Payable):</span>
                  <span>৳ {toBengaliDigit(receiptRecord.amount)}</span>
                </div>
                <div className="flex justify-between text-purple-700">
                  <span>কাস্টমার পরিশোধ করেছেন:</span>
                  <span>৳ {toBengaliDigit(receiptRecord.paidAmount || 0)}</span>
                </div>
                
                {receiptRecord.dueAmount && receiptRecord.dueAmount > 0 ? (
                  <div className="flex justify-between text-rose-600 bg-rose-50 px-2 py-1 rounded">
                    <span>বকেয়া পরিমাণ (বাকি):</span>
                    <span>৳ {toBengaliDigit(receiptRecord.dueAmount)}</span>
                  </div>
                ) : (
                  <div className="flex justify-between text-primary-green">
                    <span>ফেরত টাকা (চেঞ্জ):</span>
                    <span>৳ {toBengaliDigit(receiptRecord.changeAmount || 0)}</span>
                  </div>
                )}
              </div>

              {/* Footer Note */}
              <div className="text-center pt-3 border-t border-dashed border-slate-300 text-[10px] text-slate-400 italic">
                ধন্যবাদ! আবার আসবেন।
              </div>
            </div>

            {/* Print and Actions footer */}
            <div className="bg-slate-50 px-4 py-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  alert("ডিভাইসে প্রিন্টার পাওয়া যায়নি! ডেমো প্রিন্ট সফল হয়েছে।");
                }}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
              >
                <Printer className="w-4 h-4" /> প্রিন্ট করুন
              </button>
              <button
                type="button"
                onClick={() => { playClickSound(); setIsReceiptOpen(false); }}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold transition-all"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2B: DUE PAYBACK COLLECTION */}
      {isDuePaybackOpen && selectedDueRecord && (
        <div className="absolute inset-0 bg-[#00000080] backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <form onSubmit={handleCollectDuePayment} className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in text-left">
            <div className="bg-rose-600 text-white px-4 py-3 font-bold text-sm flex justify-between items-center">
              <span>বাকি টাকা আদায় করুন</span>
              <button 
                type="button" 
                onClick={() => { playClickSound(); setIsDuePaybackOpen(false); setSelectedDueRecord(null); }} 
                className="text-white hover:text-rose-100 text-lg"
              >
                &times;
              </button>
            </div>
            
            <div className="p-4 space-y-3.5 text-xs">
              <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl">
                <div className="flex justify-between font-bold text-rose-800">
                  <span>ক্রেতার নাম:</span>
                  <span>{selectedDueRecord.customerName || 'বেনামী কাস্টমার'}</span>
                </div>
                <div className="flex justify-between font-semibold text-slate-500 mt-1">
                  <span>মোবাইল নম্বর:</span>
                  <span className="font-mono">{selectedDueRecord.customerPhone || 'নেই'}</span>
                </div>
                <div className="flex justify-between font-black text-rose-900 border-t border-rose-200 mt-2 pt-2 text-sm">
                  <span>মোট বকেয়া বকেয়া:</span>
                  <span className="font-mono">৳ {toBengaliDigit(selectedDueRecord.dueAmount || 0)}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">আদায়ের পরিমাণ (৳) <span className="text-red-500">*</span></label>
                <input
                  type="number"
                  required
                  min="1"
                  max={selectedDueRecord.dueAmount}
                  placeholder="৳ আদায়ের পরিমাণ লিখুন"
                  value={duePaybackAmount}
                  onChange={(e) => setDuePaybackAmount(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 font-bold bg-slate-50 text-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-500 font-bold mb-1">আদায় নোট (যেমন: ক্যাশ আদায়, বিকাশ ইত্যাদি)</label>
                <input
                  type="text"
                  placeholder="উদাঃ ক্যাশে পরিশোধ পেলো"
                  value={duePaybackNote}
                  onChange={(e) => setDuePaybackNote(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 font-semibold bg-slate-50 text-slate-800"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => { playClickSound(); setIsDuePaybackOpen(false); setSelectedDueRecord(null); }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 py-2 rounded-lg font-bold transition-all text-center"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-2 rounded-lg font-bold transition-all text-center"
                >
                  আদায় নিশ্চিত করুন
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: ADD INVENTORY ITEM */}
      {isAddInvOpen && (
        <div className="absolute inset-0 bg-[#00000080] backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <form onSubmit={handleAddInventorySubmit} className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in text-left">
            <div className="bg-primary-green text-white px-4 py-3 font-bold text-sm flex justify-between items-center">
              <span>নতুন পণ্য স্টক ভুক্তি</span>
              <button type="button" onClick={() => setIsAddInvOpen(false)} className="text-white hover:text-slate-200 text-lg">&times;</button>
            </div>
            <div className="p-4 space-y-3.5 max-h-[80vh] overflow-y-auto text-xs">
              
              {/* ১. পণ্য তথ্য */}
              <div className="p-2.5 bg-slate-50 rounded-lg space-y-2 border border-slate-200/60">
                <div className="text-primary-green font-bold text-[10px] uppercase tracking-wider">১. পণ্য বিবরণী</div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">পণ্যের নাম <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="যেমনঃ টাওয়েল, সাবান, তেল"
                    value={invName}
                    onChange={(e) => setInvName(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">ক্যাটাগরি</label>
                    <input
                      type="text"
                      placeholder="যেমনঃ মুদি, কসমেটিকস"
                      value={invCategory}
                      onChange={(e) => setInvCategory(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">বারকোড (ঐচ্ছিক)</label>
                    <input
                      type="text"
                      placeholder="উদাঃ ৮৯০১২৩..."
                      value={invBarcode}
                      onChange={(e) => setInvBarcode(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">ইউনিট (একক) নির্বাচন করুন <span className="text-red-500">*</span></label>
                  <select
                    value={['পিস (Pc)', 'কেজি (Kg)', 'গ্রাম (g)', 'ডজন', 'লিটার', 'প্যাকেট', 'কার্টন'].includes(invUnit) ? invUnit : 'কাস্টম'}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'কাস্টম') {
                        setInvUnit('');
                      } else {
                        setInvUnit(val);
                      }
                    }}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800"
                  >
                    <option value="পিস (Pc)">পিস (Pc)</option>
                    <option value="কেজি (Kg)">কেজি (Kg)</option>
                    <option value="গ্রাম (g)">গ্রাম (g)</option>
                    <option value="ডজন">ডজন</option>
                    <option value="লিটার">লিটার</option>
                    <option value="প্যাকেট">প্যাকেট</option>
                    <option value="কার্টন">কার্টন</option>
                    <option value="কাস্টম">কাস্টম ইউনিট (নিজে লিখুন)</option>
                  </select>
                  {!['পিস (Pc)', 'কেজি (Kg)', 'গ্রাম (g)', 'ডজন', 'লিটার', 'প্যাকেট', 'কার্টন'].includes(invUnit) && (
                    <input
                      type="text"
                      required
                      placeholder="কাস্টম একক লিখুন (উদাঃ গজ, বস্তা)"
                      value={invUnit}
                      onChange={(e) => setInvUnit(e.target.value)}
                      className="w-full mt-1.5 border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800"
                    />
                  )}
                </div>
              </div>

              {/* ২. ক্রয় তথ্য */}
              <div className="p-2.5 bg-emerald-50/40 rounded-lg space-y-2 border border-emerald-100">
                <div className="text-emerald-700 font-bold text-[10px] uppercase tracking-wider">২. ক্রয় তথ্য</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">ক্রয় পরিমাণ <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      placeholder="যেমনঃ ১০০"
                      value={invQty}
                      onChange={(e) => setInvQty(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">ক্রয়মূল্য (প্রতি ইউনিট) <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      placeholder="উদাঃ ৫০"
                      value={invCost}
                      onChange={(e) => setInvCost(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-500 font-bold mb-1">মোট ক্রয়মূল্য (স্বয়ংক্রিয়)</label>
                  <div className="w-full border border-emerald-200 rounded-lg p-2 bg-white text-emerald-700 font-bold font-mono">
                    ৳ {toBengaliDigit((parseFloat(invQty) || 0) * (parseFloat(invCost) || 0))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">সরবরাহকারী</label>
                    <input
                      type="text"
                      placeholder="উদাঃ রহিম এন্টারপ্রাইজ"
                      value={invSupplierName}
                      onChange={(e) => setInvSupplierName(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">ক্রয়ের তারিখ</label>
                    <input
                      type="date"
                      required
                      value={invDate}
                      onChange={(e) => setInvDate(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* ৩. বিক্রয় মূল্য ও সতর্কতা */}
              <div className="p-2.5 bg-slate-50 rounded-lg space-y-2 border border-slate-200/60">
                <div className="text-primary-green font-bold text-[10px] uppercase tracking-wider">৩. বিক্রয়মূল্য ও স্টক সীমা</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">ডিফল্ট বিক্রয়মূল্য <span className="text-red-500">*</span></label>
                    <input
                      type="number"
                      required
                      placeholder="উদাঃ ৭৫"
                      value={invSell}
                      onChange={(e) => setInvSell(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">ন্যূনতম বিক্রয়মূল্য</label>
                    <input
                      type="number"
                      placeholder="উদাঃ ৬০"
                      value={invMinPrice}
                      onChange={(e) => setInvMinPrice(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">স্টক সতর্কবার্তা সীমা (Alert)</label>
                  <input
                    type="number"
                    placeholder="৫"
                    value={invAlertThreshold}
                    onChange={(e) => setInvAlertThreshold(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2 font-semibold bg-white text-slate-800 font-mono"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">মালের স্টক এই সংখ্যার নিচে নামলে লাল নোটিফিকেশন এলার্ট দিবে।</p>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddInvOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-lg font-bold transition-all text-center"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-green hover:bg-emerald-700 text-white py-2.5 rounded-lg font-bold transition-all text-center"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
      {/* MODAL 4: ADD BUY-SELL RECORD */}
      {isAddOpen && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in">
            <div className="bg-primary-green text-white px-4 py-3 flex justify-between items-center">
              <span className="font-semibold text-xs font-bold">
                {addType === 'SELL' ? 'নতুন বেচা / বিক্রি রেকর্ড' : 'নতুন কেনা / মালামাল ক্রয় রেকর্ড'}
              </span>
              <button onClick={() => setIsAddOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleBuySellSubmit} className="p-4 space-y-3.5 text-xs text-left">
              <div>
                <label className="block text-slate-600 font-semibold mb-1 font-bold">জিনিস / পণ্যের নাম</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: খাতা, কলম, চাল, ডাল"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2.5 rounded-lg outline-none focus:border-primary-green focus:bg-white font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 font-bold">মোট পরিমাণ (সংখ্যা)</label>
                  <input
                    type="text"
                    placeholder="যেমন- ১০ টি বা ৫ কেজি"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2.5 rounded-lg outline-none focus:border-primary-green font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 font-bold">দাম (টাকা)</label>
                  <input
                    type="number"
                    required
                    placeholder="৫০০"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2.5 rounded-lg outline-none focus:border-primary-green font-semibold"
                  />
                </div>
              </div>

              {addType === 'SELL' && (
                <div>
                  <label className="block text-slate-600 font-bold mb-1 text-amber-700">
                    মোট ক্রয়মূল্য / কেনা দাম (লাভ হিসাবের জন্য - ঐচ্ছিক)
                  </label>
                  <input
                    type="number"
                    placeholder="উদাঃ ৩০০"
                    value={manualCostPrice}
                    onChange={(e) => setManualCostPrice(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-amber-50/20 p-2.5 rounded-lg outline-none focus:border-amber-500 focus:bg-white font-semibold"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">কেনা দামের তুলনায় বিক্রি দামের তফাৎ থেকে মুনাফা হিসাব করা হবে।</p>
                </div>
              )}

              <div>
                <label className="block text-slate-600 font-semibold mb-1 font-bold">লেনদেনের তারিখ</label>
                <input
                  type="date"
                  required
                  value={customRecordDate}
                  onChange={(e) => setCustomRecordDate(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2.5 rounded-lg outline-none focus:border-primary-green font-mono font-semibold"
                />
              </div>

              <div className="flex gap-2 pt-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 py-2 rounded-lg font-bold transition-all text-center"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-green hover:bg-dark-green text-white font-semibold py-2 rounded-lg font-bold transition-all text-center"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: SELL INVENTORY STOCK */}
      {isSellStockOpen && selectedStockItem && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-scale-in">
            <div className="bg-primary-green text-white px-4 py-3 flex justify-between items-center">
              <span className="font-bold text-xs">
                স্টক থেকে পণ্য বিক্রি করুন
              </span>
              <button onClick={() => setIsSellStockOpen(false)} className="p-1 hover:bg-white/20 rounded-full">
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSellStockSubmit} className="p-4 space-y-3.5 text-xs text-left">
              <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-100/50 space-y-1">
                <p className="text-slate-500 font-bold text-[10px] uppercase">নির্বাচিত পণ্য</p>
                <p className="font-bold text-slate-800 text-sm">{selectedStockItem.name}</p>
                <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                  <span>বর্তমানে স্টকে আছে: <b className="text-slate-700">{toBengaliDigit(selectedStockItem.quantity)} {selectedStockItem.unit}</b></span>
                  <span>ক্রয়মূল্য (একক): <b className="text-amber-700">৳ {toBengaliDigit(selectedStockItem.costPrice)}</b></span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">বিক্রয়ের পরিমাণ ({selectedStockItem.unit})</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={selectedStockItem.quantity}
                    value={sellQty}
                    onChange={(e) => setSellQty(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2.5 rounded-lg outline-none focus:border-primary-green font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">একক বিক্রয়মূল্য (৳)</label>
                  <input
                    type="number"
                    required
                    value={sellPriceInput}
                    onChange={(e) => setSellPriceInput(e.target.value)}
                    className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2.5 rounded-lg outline-none focus:border-primary-green font-semibold"
                  />
                </div>
              </div>

              <div className="bg-amber-50/50 p-2.5 rounded-lg border border-amber-100/30 text-[10px] text-slate-600 space-y-1">
                <div className="flex justify-between font-medium">
                  <span>মোট বিক্রয় মূল্য:</span>
                  <span className="font-bold text-slate-800">৳ {toBengaliDigit((parseFloat(sellQty) || 0) * (parseFloat(sellPriceInput) || 0))}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>মোট স্টক ক্রয় মূল্য (কেনা দাম):</span>
                  <span className="font-bold text-slate-800">৳ {toBengaliDigit((parseFloat(sellQty) || 0) * selectedStockItem.costPrice)}</span>
                </div>
                <div className="flex justify-between font-extrabold border-t border-dashed border-amber-200 pt-1 mt-1 text-emerald-800">
                  <span className="flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> আনুমানিক লাভ:</span>
                  <span className="text-emerald-600 font-black">৳ {toBengaliDigit(Math.max(0, ((parseFloat(sellQty) || 0) * (parseFloat(sellPriceInput) || 0)) - ((parseFloat(sellQty) || 0) * selectedStockItem.costPrice)))}</span>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">বিক্রয়ের তারিখ</label>
                <input
                  type="date"
                  required
                  value={sellDateInput}
                  onChange={(e) => setSellDateInput(e.target.value)}
                  className="w-full text-slate-800 border border-slate-200 bg-slate-50 p-2.5 rounded-lg outline-none focus:border-primary-green font-mono font-semibold"
                />
              </div>

              <div className="flex gap-2 pt-2.5">
                <button
                  type="button"
                  onClick={() => setIsSellStockOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-705 py-2 rounded-lg font-bold transition-all text-center"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-primary-green hover:bg-emerald-700 text-white font-semibold py-2 rounded-lg font-bold transition-all text-center"
                >
                  বিক্রি নিশ্চিত করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
