import React from 'react';
import PhoneEmulator from './components/PhoneEmulator';

export default function App() {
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
