'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Bell } from 'lucide-react';
import HeaderTabs from '../components/shared/HeaderTabs';
import ResidentialView from '../components/residential/ResidentialView';
import CommercialView from '../components/commercial/CommercialView';
import Image from 'next/image';

export default function SuryaCalcDashboard() {
  const [activeTab, setActiveTab] = useState<'residential' | 'commercial'>('residential');
  const [isMounted, setIsMounted] = useState(false);

  // Load saved tab from memory on page load
  useEffect(() => {
    const savedTab = localStorage.getItem('surya-active-tab') as 'residential' | 'commercial';
    if (savedTab) {
      setActiveTab(savedTab);
    }
    // Halki si deri (simulate loading) taaki pre-loader ka smooth effect dikhe
    setTimeout(() => {
      setIsMounted(true);
    }, 400); 
  }, []);

  // Save tab to memory whenever user clicks a different tab
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('surya-active-tab', activeTab);
    }
  }, [activeTab, isMounted]);

  // Awesome Premium Pre-Loader
  if (!isMounted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8fafc]">
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center">
          {/* Outer spinning ring */}
          <div className="absolute inset-0 rounded-full border-4 border-slate-200"></div>
          <div className="absolute inset-0 animate-spin rounded-full border-4 border-[#0f2a4a] border-t-transparent"></div>
          {/* Inner pulsing logo */}
          <Image 
            src="/sangam logo.png" 
            alt="Loading SuryaCalc" 
            fill
            sizes="96px"
            className="animate-pulse object-contain p-4"
            priority
          />
        </div>
        <p className="animate-pulse text-sm font-bold tracking-widest text-slate-500">
          LOADING DASHBOARD...
        </p>
      </div>
    );
  }

  // Main Dashboard (Added fade-in animation)
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans pb-10 animate-in fade-in duration-700">
      
      {/* Top Navbar */}
      <div className="flex justify-between items-center py-4 px-6 md:px-12 bg-white border-b border-slate-200">
        <div className="flex items-center gap-4">
          <div className="relative flex items-center justify-center w-12 h-12 overflow-hidden">
            <Image 
              src="/sangam logo.png" 
              alt="Sangam Logo" 
              fill
              sizes="(max-width: 768px) 100vw, 48px"
              className="object-contain"
              priority
            />
          </div>
          <div className="text-2xl font-bold text-[#0f2a4a]">SuryaCalc</div>
          <div className="text-slate-300 text-2xl font-light">|</div>
          <div className="text-slate-500 text-sm tracking-widest font-medium mt-1">
            SOLAR SUBSIDY & ROI · INDIA
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2.5 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 transition">
            <MessageCircle size={18} />
          </button>
          <button className="p-2.5 rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 transition">
            <Bell size={18} />
          </button>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="max-w-[1400px] mx-auto px-6 mt-8">
        <div className="relative bg-transparent pt-16 px-2 md:px-6">
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-10">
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