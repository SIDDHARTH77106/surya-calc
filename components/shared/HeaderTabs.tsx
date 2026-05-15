'use client';

import { type Dispatch, type SetStateAction } from 'react';
import { Home, Factory, ChevronsRight } from 'lucide-react';

type HeaderTabsProps = {
  activeTab: 'residential' | 'commercial';
  setActiveTab: Dispatch<SetStateAction<'residential' | 'commercial'>>;
};

export default function HeaderTabs({ activeTab, setActiveTab }: HeaderTabsProps) {
  return (
    // Mobile par full width aur max-width adjust kiya
    <div className="flex w-full max-w-[380px] md:max-w-max items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm mx-auto">
      
      {/* Residential Tab */}
      <button
        type="button"
        onClick={() => setActiveTab('residential')}
        className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 md:gap-3 rounded-full px-2 py-2 md:px-8 md:py-2.5 text-xs md:text-sm font-bold transition-all ${
          activeTab === 'residential'
            ? 'bg-[#fde68a] text-[#0f2a4a]'
            : 'bg-white text-slate-500 hover:bg-slate-50'
        }`}
      >
        <div className={`rounded-full p-1 md:p-1.5 transition-colors ${activeTab === 'residential' ? 'bg-[#0f2a4a] text-[#fde68a]' : 'bg-slate-100 text-slate-500'}`}>
          <Home className="w-3.5 h-3.5 md:w-4 md:h-4" />
        </div>
        <span className="whitespace-nowrap">Residential</span>
        <ChevronsRight className={`hidden md:block ml-1 w-4 h-4 md:w-5 md:h-5 transition-colors ${activeTab === 'residential' ? 'text-[#0f2a4a]' : 'text-slate-300'}`} />
      </button>

      {/* Commercial Tab */}
      <button
        type="button"
        onClick={() => setActiveTab('commercial')}
        className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 md:gap-3 rounded-full px-2 py-2 md:px-8 md:py-2.5 text-xs md:text-sm font-bold transition-all ${
          activeTab === 'commercial'
            ? 'scale-[1.02] md:scale-105 bg-[#0f2a4a] text-white shadow-md' 
            : 'bg-white text-slate-500 hover:bg-slate-50'
        }`}
      >
        <div className={`rounded-full p-1 md:p-1.5 transition-colors ${activeTab === 'commercial' ? 'bg-white text-[#0f2a4a]' : 'bg-slate-100 text-slate-500'}`}>
          <Factory className="w-3.5 h-3.5 md:w-4 md:h-4" />
        </div>
        {/* Mobile par sirf 'Commercial' dikhega, desktop par full name */}
        <span className="whitespace-nowrap sm:hidden">Commercial</span>
        <span className="hidden sm:inline whitespace-nowrap">Commercial & Industrial</span>
        <ChevronsRight className={`hidden md:block ml-1 w-4 h-4 md:w-5 md:h-5 transition-colors ${activeTab === 'commercial' ? 'text-[#fde68a]' : 'text-slate-300'}`} />
      </button>
      
    </div>
  );
}