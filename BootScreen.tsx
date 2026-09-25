/**
 * API HUB — Initializing Boot Screen
 * Section 42: Developer initialization sequence transitioning smoothly to dashboard
 */

import React, { useEffect, useState } from 'react';

interface BootScreenProps {
  onComplete: () => void;
}

export const BootScreen: React.FC<BootScreenProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 350);
    const t2 = setTimeout(() => setStep(2), 700);
    const t3 = setTimeout(() => setStep(3), 1050);
    const t4 = setTimeout(() => setStep(4), 1400);
    const tEnd = setTimeout(() => onComplete(), 1900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(tEnd);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#050805] flex items-center justify-center p-4">
      <div className="max-w-md w-full border border-[#063D20] bg-[#0B110C] rounded-lg p-6 font-mono text-[#F5F5F5] shadow-2xl shadow-[#00FF66]/5 relative">
        <div className="flex items-center justify-between border-b border-[#063D20] pb-3 mb-5">
          <div className="flex items-center gap-2">
            <img src="/api-hub-logo.svg" alt="API HUB" className="w-5 h-5" />
            <span className="text-xs font-semibold tracking-wider text-[#00FF66]">SYS_BOOT // v1.0.0</span>
          </div>
          <button
            onClick={onComplete}
            className="text-[11px] text-[#7D8B82] hover:text-[#00FF66] transition-colors cursor-pointer"
          >
            [ESC to Skip]
          </button>
        </div>

        <div className="text-center my-4 space-y-1">
          <h1 className="text-xl font-bold tracking-widest text-[#00FF66]">API HUB</h1>
          <p className="text-xs tracking-wider text-[#7D8B82]">ONE HUB. EVERY API. LIVE DATA.</p>
        </div>

        <div className="bg-[#050805] border border-[#063D20] rounded p-4 text-xs space-y-2.5 my-5">
          <div className="text-[#7D8B82]">Initializing systems...</div>
          
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${step >= 1 ? 'bg-[#00FF66]' : 'bg-[#19331D]'}`} />
              API Gateway
            </span>
            <span className={step >= 1 ? 'text-[#00FF66]' : 'text-[#7D8B82]'}>
              {step >= 1 ? 'ONLINE' : 'PENDING'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${step >= 2 ? 'bg-[#00FF66]' : 'bg-[#19331D]'}`} />
              Monitoring Core
            </span>
            <span className={step >= 2 ? 'text-[#00FF66]' : 'text-[#7D8B82]'}>
              {step >= 2 ? 'READY' : 'PENDING'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${step >= 3 ? 'bg-[#00FF66]' : 'bg-[#19331D]'}`} />
              API Services & Probes
            </span>
            <span className={step >= 3 ? 'text-[#00FF66]' : 'text-[#7D8B82]'}>
              {step >= 3 ? 'CONNECTED' : 'PENDING'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${step >= 4 ? 'bg-[#00FF66]' : 'bg-[#19331D]'}`} />
              Developer Dashboard
            </span>
            <span className={step >= 4 ? 'text-[#00FF66]' : 'text-[#7D8B82]'}>
              {step >= 4 ? 'MOUNTED' : 'PENDING'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#7D8B82] pt-1">
          <span>Saravana Vel • Developer Edition</span>
          <span className="terminal-cursor"></span>
        </div>
      </div>
    </div>
  );
};
