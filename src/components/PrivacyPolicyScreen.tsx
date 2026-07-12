import React from 'react';
import { ArrowLeft, Shield, Lock, Eye, CheckCircle2, Server, Globe, FileText } from 'lucide-react';
import { playClickSound } from '../utils';

interface PrivacyPolicyScreenProps {
  onBack: () => void;
}

export default function PrivacyPolicyScreen({ onBack }: PrivacyPolicyScreenProps) {
  return (
    <div className="flex flex-col h-full bg-slate-50 relative select-none">
      {/* App Bar */}
      <div className="bg-primary-green px-4 py-3 text-white flex items-center gap-2 shadow-md shrink-0">
        <button onClick={() => { playClickSound(); onBack(); }} className="p-1 hover:bg-emerald-700/50 rounded-full transition-all">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-semibold text-lg tracking-wide">প্রাইভেসি পলিসি (Privacy Policy)</span>
      </div>

      {/* Content Container */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-5 text-left text-slate-700">
        
        {/* Intro Card */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2.5">
          <div className="flex items-center gap-2 text-primary-green">
            <Shield className="w-5 h-5" />
            <h3 className="font-extrabold text-sm text-slate-800">লেনদেন ডায়েরী প্রাইভেসি পলিসি</h3>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            সর্বশেষ আপডেট: জুলাই ২০২৬। আমাদের গ্রাহকদের তথ্যের নিরাপত্তা ও গোপনীয়তা বজায় রাখা আমাদের সর্বোচ্চ অগ্রাধিকার। "লেনদেন ডায়েরী" অ্যাপটি ব্যবহার করার সময় আপনার তথ্য কীভাবে সংরক্ষিত এবং ব্যবহৃত হয় তা নিচে বিস্তারিত তুলে ধরা হলো।
          </p>
        </div>

        {/* Data Protection Points */}
        <div className="space-y-4">
          <h4 className="font-bold text-xs text-slate-800 px-1 border-l-4 border-emerald-500 pl-2">আমাদের তথ্যের ব্যবহারের মূল নীতিসমূহ:</h4>
          
          {/* Item 1 */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex gap-3 items-start">
            <div className="p-2 bg-emerald-50 rounded-lg text-primary-green shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h5 className="font-bold text-slate-800 text-[11px]">নিরাপদ ডাটাবেজ (Zero-Leak Cloud)</h5>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                আপনার সমস্ত বেচাকেনা, দেনা-পাওনা এবং কাস্টমার ডাটা গুগল ফায়ারবেস (Firebase Firestore) ক্লাউড সার্ভারে এনক্রিপ্ট অবস্থায় সংরক্ষিত থাকে। তৃতীয় পক্ষের কাছে এই ডাটা শেয়ার বা বিক্রি করা সম্পূর্ণ নিষিদ্ধ।
              </p>
            </div>
          </div>

          {/* Item 2 */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex gap-3 items-start">
            <div className="p-2 bg-emerald-50 rounded-lg text-primary-green shrink-0">
              <Server className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h5 className="font-bold text-slate-800 text-[11px]">অফলাইন লোকাল ডাটা (IndexedDB)</h5>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                ইন্টারনেট চলে গেলে আপনার সুবিধার্থে সমস্ত এন্ট্রি আপনার ডিভাইসের সুরক্ষিত মেমরিতে (IndexedDB/Local Storage) এনক্রিপ্ট হয়ে জমা থাকে। পরবর্তীতে ইন্টারনেট ফিরে আসা মাত্র ডাটা স্বয়ংক্রিয়ভাবে ক্লাউডে সিঙ্ক হয়ে যায়।
              </p>
            </div>
          </div>

          {/* Item 3 */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex gap-3 items-start">
            <div className="p-2 bg-emerald-50 rounded-lg text-primary-green shrink-0">
              <Eye className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h5 className="font-bold text-slate-800 text-[11px]">বিজ্ঞাপন ও ট্র্যাকিং নীতি</h5>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                আমরা কোনো ব্যবহারকারীর ব্যক্তিগত তথ্য বিজ্ঞাপনের উদ্দেশ্যে ট্র্যাক করি না। আমাদের প্রিমিয়াম গ্রাহকদের অ্যাপ সম্পূর্ণ বিজ্ঞাপন-মুক্ত এবং নিরাপদ।
              </p>
            </div>
          </div>

          {/* Item 4 */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex gap-3 items-start">
            <div className="p-2 bg-emerald-50 rounded-lg text-primary-green shrink-0">
              <Globe className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h5 className="font-bold text-slate-800 text-[11px]">কাস্টমার পোর্টাল ও স্বচ্ছতা</h5>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                প্রিমিয়াম ফিচারের অধীনে আপনি কাস্টমারদের বকেয়া বিবরণী শেয়ার করতে পারেন। কাস্টমাররা নির্দিষ্ট একটি লিঙ্কে গিয়ে শুধুমাত্র তাদের নিজেদের লেনদেন ইতিহাস দেখতে পারবেন। কোনো কাস্টমার অন্য কারো তথ্য দেখতে পাবেন না।
              </p>
            </div>
          </div>
        </div>

        {/* User Agreement */}
        <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 space-y-2 text-center">
          <div className="flex justify-center text-primary-green">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <span className="font-black text-xs text-slate-800 block">আমরা তথ্যের গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ</span>
          <p className="text-[9.5px] text-slate-500 leading-normal">
            অ্যাপটি ব্যবহারের মাধ্যমে আপনি আমাদের প্রাইভেসি পলিসির সকল শর্তাবলীতে সম্মতি প্রদান করছেন। যেকোনো জিজ্ঞাসা বা সাপোর্টের জন্য <span className="font-bold text-slate-700">support@pipilikajor.com</span> এ যোগাযোগ করুন।
          </p>
        </div>

        {/* Play Store Compliance */}
        <div className="p-3 text-center text-[9px] text-slate-400 font-medium">
          লেনদেন ডায়েরী অ্যাপ ও ক্লাউড ডাটাবেজ গুগল প্লে স্টোর ও ফায়ারবেস সিকিউরিটি স্ট্যান্ডার্ড মেনে সুরক্ষিত।
        </div>

      </div>
    </div>
  );
}
