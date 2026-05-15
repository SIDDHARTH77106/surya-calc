'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Bell } from 'lucide-react';
import HeaderTabs from '../components/shared/HeaderTabs';
// Aapke apne path ke hisaab se imports check kar lena
import ResidentialView from '../components/residential/ResidentialView';
import CommercialView from '../components/commercial/CommercialView';
import Image from 'next/image';

export default function SuryaCalcDashboard() {
  const [activeTab, setActiveTab] = useState<'residential' | 'commercial'>('residential');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const savedTab = localStorage.getItem('surya-active-tab') as 'residential' | 'commercial';
    if (savedTab) {
      setActiveTab(savedTab);
    }
    setTimeout(() => {
      setIsMounted(true);
    }, 400); 
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('surya-active-tab', activeTab);
    }
  }, [activeTab, isMounted]);

  if (!isMounted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc]">
        <div className="relative mb-6 flex h-20 w-20 md:h-24 md:w-24 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-[#0f2a4a] border-t-transparent"></div>
          <Image 
            src="/sangam logo.png" 
            alt="Loading SuryaCalc" 
            fill
            sizes="96px"
            className="animate-pulse object-contain p-4"
            priority
          />
        </div>
        <p className="animate-pulse text-xs md:text-sm font-bold tracking-widest text-slate-500">
          LOADING DASHBOARD...
        </p>
      </div>
    );
  }

  return (
    // overflow-x-hidden add kiya taaki screen width se bahar kuch na jaye
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans pb-10 animate-in fade-in duration-700 overflow-x-hidden">
      
      {/* Top Navbar */}
      <div className="flex justify-between items-center py-3 px-4 md:py-4 md:px-12 bg-white border-b border-slate-200">
        <div className="flex items-center gap-2 md:gap-4">
          <div className="relative flex items-center justify-center w-9 h-9 md:w-12 md:h-12 overflow-hidden">
            <Image 
              src="/sangam logo.png" 
              alt="Sangam Logo" 
              fill
              sizes="(max-width: 768px) 100vw, 48px"
              className="object-contain"
              priority
            />
          </div>
          <div className="text-xl md:text-2xl font-bold text-[#0f2a4a]">SuryaCalc</div>
          {/* Mobile par divider aur sub-title hide kiya */}
          <div className="hidden md:block text-slate-300 text-2xl font-light">|</div>
          <div className="hidden md:block text-slate-500 text-sm tracking-widest font-medium mt-1">
            SOLAR SUBSIDY & ROI · INDIA
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <button className="p-2 md:p-2.5 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 transition">
            <MessageCircle size={18} />
          </button>
          <button className="p-2 md:p-2.5 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 transition">
            <Bell size={18} />
          </button>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 mt-10 md:mt-8">
        <div className="relative bg-transparent pt-12 md:pt-16 px-0 md:px-6">
          
          {/* Tabs Container - Mobile ke liye w-full aur padding adjust ki */}
          <div className="absolute -top-6 md:-top-7 left-0 right-0 z-10 flex justify-center px-4">
            <HeaderTabs activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>

          <div className="animate-in slide-in-from-bottom-2 fade-in duration-500">
            {activeTab === 'residential' ? <ResidentialView /> : <CommercialView />}
          </div>
        </div>
      </div>
    </div>
  );
}