'use client';

import { type Dispatch, type SetStateAction } from 'react';
import { Home, Factory, ChevronsRight } from 'lucide-react';

type HeaderTabsProps = {
  activeTab: 'residential' | 'commercial';
  setActiveTab: Dispatch<SetStateAction<'residential' | 'commercial'>>;
};

export default function HeaderTabs({ activeTab, setActiveTab }: HeaderTabsProps) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1.5 shadow-sm">
      
      {/* Residential Tab */}
      <button
        type="button"
        onClick={() => setActiveTab('residential')}
        className={`flex items-center gap-3 rounded-full px-6 py-2.5 text-sm font-bold transition-all md:px-8 ${
          activeTab === 'residential'
            ? 'bg-[#fde68a] text-[#0f2a4a]'
            : 'bg-white text-slate-500 hover:bg-slate-50'
        }`}
      >
        <div className={`rounded-full p-1.5 transition-colors ${activeTab === 'residential' ? 'bg-[#0f2a4a] text-[#fde68a]' : 'bg-slate-100 text-slate-500'}`}>
          <Home size={16} />
        </div>
        Residential
        <ChevronsRight size={18} className={`ml-1 transition-colors ${activeTab === 'residential' ? 'text-[#0f2a4a]' : 'text-slate-300'}`} />
      </button>

      {/* Commercial Tab */}
      <button
        type="button"
        onClick={() => setActiveTab('commercial')}
        className={`flex items-center gap-3 rounded-full px-6 py-2.5 text-sm font-bold transition-all md:px-8 ${
          activeTab === 'commercial'
            ? 'scale-105 bg-[#0f2a4a] text-white shadow-md' // Active hone par thoda pop-out effect aayega
            : 'bg-white text-slate-500 hover:bg-slate-50'
        }`}
      >
        <div className={`rounded-full p-1.5 transition-colors ${activeTab === 'commercial' ? 'bg-white text-[#0f2a4a]' : 'bg-slate-100 text-slate-500'}`}>
          <Factory size={16} />
        </div>
        Commercial & Industrial
        <ChevronsRight size={18} className={`ml-1 transition-colors ${activeTab === 'commercial' ? 'text-[#fde68a]' : 'text-slate-300'}`} />
      </button>
      
    </div>
  );
}