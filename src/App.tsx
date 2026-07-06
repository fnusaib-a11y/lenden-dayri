import React, { useState } from 'react';
import PhoneEmulator from './components/PhoneEmulator';
import SplashScreen from './components/SplashScreen';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <PhoneEmulator 
        externalNotiMsg={null} 
        onClearExternalNoti={() => {}}
        isVip={true}
        onToggleVip={() => {}}
        resetTrigger={0}
      />
    </div>
  );
}
