import React, { useEffect } from 'react';
import logo from '../assets/images/logo_1783070912486.jpg';

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-primary-green flex flex-col items-center justify-center z-[9999]">
      <div className="animate-in fade-in zoom-in duration-1000 flex flex-col items-center px-6">
        <div className="w-28 h-28 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-xl p-3">
          <img
            src={logo}
            alt="লেনদেন ডায়েরী"
            className="w-full h-full object-contain rounded-2xl"
            referrerPolicy="no-referrer"
            id="splash-logo"
          />
        </div>
        
        <h1 className="text-white font-bold text-lg mb-1 tracking-wide">লেনদেন ডায়েরী</h1>
        <p className="text-emerald-100 text-xs opacity-90 mb-6">আপনার ব্যবসার নিখুঁত হিসাবরক্ষক</p>
        
        {/* Sleek Progress Indicator */}
        <div className="mt-2 flex justify-center">
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
      <div className="absolute bottom-8 text-[11px] text-emerald-100/80 font-medium tracking-wider">
         Developed by <span className="font-bold text-white">Pipilika Lab's</span>
      </div>
    </div>
  );
}

