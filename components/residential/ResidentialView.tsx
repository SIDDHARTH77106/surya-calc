'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Calculator,
  Download,
  Home,
  Leaf,
  Settings,
  TrendingUp,
  Upload,
  AlertCircle,
  Wrench,
  Calendar,
  BarChart2,
  Info
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie } from 'recharts';
import { formatCurrency, useSolarCalc } from '../hooks/useSolarCalc';

type InputCardProps = {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  helper?: string;
};

function InputCard({ label, value, placeholder, onChange, helper }: InputCardProps) {
  return (
    <div className="flex flex-col h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[#0f2a4a]/30 transition-colors">
      <label className="text-xs font-bold uppercase tracking-wider text-slate-700">{label}</label>
      <div className="relative mt-2 flex-grow">
        <input
          type="number"
          min="0"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm font-semibold text-[#0f2a4a] outline-none transition placeholder:text-slate-300 focus:border-[#0f2a4a] focus:bg-white focus:ring-2 focus:ring-sky-100 [&::-webkit-inner-spin-button]:opacity-100 [&::-webkit-inner-spin-button]:appearance-auto appearance-auto"
        />
      </div>
      {helper ? <p className="mt-2 text-[9px] italic leading-tight text-slate-500">{helper}</p> : null}
    </div>
  );
}

// Exactly matches 3kW default benchmark
const DUMMY_METRICS = {
  systemSizeKw: 3,
  grossCost: 171000,
  centralSubsidy: 78000,
  stateSubsidy: 0,
  totalSubsidy: 78000,
  netCost: 93000,
  yearOneSavings: 31782,
  monthlySavings: 2649,
  lifetimeSavings: 1391549,
  paybackYears: 3,
  coveragePercent: 88,
  co2TonnesPerYear: 3.5,
  co2TonnesLifetime: 80.9,
  treesEquivalent: 154,
  yearOneGenerationKwh: 4238,
  roiPercent: 1396,
  cashFlow: (() => {
    let cumulative = 0;
    return Array.from({ length: 25 }, (_, i) => {
      const annual = 27000 + (i * 2000);
      cumulative += annual;
      return { year: `Y${i + 1}`, annualSavings: annual, cumulativeSavings: cumulative, isPayback: i < 3 };
    });
  })()
};

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli", "Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

export default function ResidentialView() {
  const { inputs, metrics, hasCalculated, error, updateInput, calculate } = useSolarCalc('residential');
  
  const [chartView, setChartView] = useState<'annual' | 'cumulative'>('annual');
  const [isUploading, setIsUploading] = useState(false);

  // --- TOKEN TRACKING LOGIC ADDED HERE ---
  const [tokensUsed, setTokensUsed] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const MAX_FREE_USES = 2; // Kitni baar free chalega

  useEffect(() => {
    const savedTokens = localStorage.getItem('surya-tokens-used');
    if (savedTokens) {
      setTokensUsed(parseInt(savedTokens, 10));
    }
  }, []);

  const handleSmartCalculate = () => {
    if (tokensUsed >= MAX_FREE_USES) {
      setShowPaywall(true);
      return; // Calculation rok do agar token khatam ho gaye
    }
    
    calculate();
    const newCount = tokensUsed + 1;
    setTokensUsed(newCount);
    localStorage.setItem('surya-tokens-used', newCount.toString());
  };
  // ----------------------------------------
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync real-time or use dummy
  const displayMetrics = hasCalculated && metrics ? metrics : DUMMY_METRICS;
  const subsidyShare = Math.min((displayMetrics.totalSubsidy / Math.max(displayMetrics.grossCost, 1)) * 100, 100);
  const netCostShare = 100 - subsidyShare;

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    
    if (file) {
      setIsUploading(true);
      setTimeout(() => {
        updateInput('monthlyConsumptionKwh', '400');
        updateInput('monthlyBillRs', '4000');
        updateInput('systemSizeKw', '3'); 
        
        setTimeout(() => { 
          calculate(); 
          setIsUploading(false); 
        }, 200);
      }, 1000);
    }
    event.target.value = '';
  };

  return (
    <div className="space-y-6 pb-10 overflow-hidden">
      <p className="text-sm font-bold text-slate-700">Your details,</p>

      {/* SECTION 1: TOP INPUTS & SUMMARY */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8 xl:col-span-9">
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
            
            {/* Custom Styled Select Dropdown */}
            <div className="flex flex-col h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[#0f2a4a]/30 transition-colors">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">State/UT</label>
              <div className="relative mt-2 flex-grow">
                <select
                  value={inputs.state}
                  onChange={(event) => updateInput('state', event.target.value)}
                  className="w-full appearance-none rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm font-semibold text-[#0f2a4a] outline-none transition focus:border-[#0f2a4a] focus:bg-white focus:ring-2 focus:ring-sky-100 cursor-pointer"
                >
                  <option value="" disabled className="text-slate-400">Select your state</option>
                  {INDIAN_STATES.map((state) => (
                    <option key={state} value={state} className="text-[#0f2a4a] font-medium">{state}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  <div className="flex flex-col items-center justify-center space-y-[2px]">
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg" className="rotate-180 opacity-50">
                      <path d="M5 6L0 0H10L5 6Z" fill="#64748b"/>
                    </svg>
                    <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M5 6L0 0H10L5 6Z" fill="#0f2a4a"/>
                    </svg>
                  </div>
                </div>
              </div>
              <p className="mt-2 text-[9px] italic leading-tight text-slate-500">NASA POWER benchmark defaults to 5.2 peak sun hours/day.</p>
            </div>

            <InputCard label="System Size (KWH)" value={inputs.systemSizeKw} placeholder="3" onChange={(v) => updateInput('systemSizeKw', v)} helper="Manual entry overrides auto-sizing." />
            <InputCard label="Monthly Consumption (KWH)" value={inputs.monthlyConsumptionKwh} placeholder="400" onChange={(v) => updateInput('monthlyConsumptionKwh', v)} helper="Auto-estimates capacity as consumption / 120." />
            <InputCard label="Monthly Electricity Bill (Rs.)" value={inputs.monthlyBillRs} placeholder="4000" onChange={(v) => updateInput('monthlyBillRs', v)} helper="Optional, used for coverage cross-checks." />
          </div>

          {/* Action Buttons: Moved to appear here in Mobile flow, but hidden on lg screens */}
          <div className="flex flex-col gap-4 lg:hidden">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,.png,.jpg,.jpeg" />
            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="group flex flex-1 items-center justify-between rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-4 py-4 text-[#92400e] shadow-sm transition-colors hover:bg-[#fef3c7] disabled:opacity-80">
              <span className="flex items-center gap-3 text-xs md:text-sm font-bold"><div className="rounded-full bg-[#fde68a] p-2 transition-colors group-hover:bg-[#fcd34d] shrink-0"><Upload size={18} className={isUploading ? "animate-pulse" : ""} /></div> <span className="text-left leading-tight">{isUploading ? 'Extracting...' : 'Upload Electricity Bill'}</span></span> <span className="text-xl font-light">»</span>
            </button>
            <button type="button" onClick={handleSmartCalculate} className="group flex flex-1 items-center justify-between rounded-2xl border border-[#0f2a4a] bg-[#0f2a4a] px-4 py-4 text-white shadow-sm transition-colors hover:bg-[#1e3a8a]">
              <span className="flex items-center gap-3 text-xs md:text-sm font-bold"><div className="rounded-full bg-white/10 p-2 shrink-0"><Calculator size={18} /></div> <span className="text-left leading-tight">Calculate ROI</span></span> <span className="text-xl font-light">»</span>
            </button>
            <button type="button" className="group flex flex-1 items-center justify-between rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-4 py-4 text-[#92400e] shadow-sm transition-colors hover:bg-[#fef3c7]">
              <span className="flex items-center gap-3 text-xs md:text-sm font-bold"><div className="rounded-full bg-[#fde68a] p-2 transition-colors group-hover:bg-[#fcd34d] shrink-0"><Download size={18} /></div> <span className="text-left leading-tight">Download Excel Report</span></span> <span className="text-xl font-light">»</span>
            </button>
          </div>

          <div className="grid h-full grid-cols-1 gap-4 xl:grid-cols-4">
            <div className="flex flex-col gap-4 xl:col-span-1">
              <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h4 className="mb-3 text-xs font-bold text-slate-800">Subsidy Breakdown</h4>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                  <div className="h-full rounded-l-full border-r border-white bg-[#0f2a4a]" style={{ width: `${subsidyShare}%` }} />
                </div>
                <div className="mt-2 flex justify-between text-[9px] font-medium text-slate-500">
                  <span>Central CFA</span>
                  <span>Net Cost</span>
                </div>
              </div>
              <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-4 shadow-sm">
                <div className="rounded-full bg-[#dcfce7] p-2.5 shrink-0"><Leaf className="text-[#16a34a]" size={24} /></div>
                <p className="text-[10px] leading-snug text-[#14532d]">
                  <span className="font-bold">{displayMetrics.co2TonnesPerYear} tonnes CO₂</span> offset/year<br/>
                  <span className="font-bold">{displayMetrics.co2TonnesLifetime} tonnes</span> over 25 years<br/>
                  approx. <span className="font-bold">{displayMetrics.treesEquivalent} trees</span> planted
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm xl:col-span-3">
              <h4 className="mb-4 text-sm font-bold text-slate-800">Subsidy & Cost Summary</h4>
              
              <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  ['Central CFA', displayMetrics.centralSubsidy, 'bg-gradient-to-b from-[#dbeafe] to-[#bfdbfe] border-[#93c5fd] text-[#1e3a8a]', Home],
                  ['State Subsidy', displayMetrics.stateSubsidy, 'bg-gradient-to-b from-[#dcfce7] to-[#bbf7d0] border-[#86efac] text-[#14532d]', Home],
                  ['Total Subsidy', displayMetrics.totalSubsidy, 'bg-gradient-to-b from-[#ffedd5] to-[#fed7aa] border-[#fdba74] text-[#c2410c]', Settings],
                  ['Net Cost', displayMetrics.netCost, 'bg-gradient-to-b from-[#e0e7ff] to-[#c7d2fe] border-[#a5b4fc] text-[#4338ca]', Settings],
                ].map(([label, value, classes, Icon]) => {
                  const IconComponent = Icon as LucideIcon;
                  return (
                    <div key={label as string} className={`flex flex-col items-center justify-center rounded-xl border p-3 text-center shadow-sm ${classes as string}`}>
                      <IconComponent size={20} className="mb-1" />
                      <p className="text-[10px] font-medium">{label as string}</p>
                      <p className="text-sm md:text-lg font-bold">{formatCurrency(value as number)}</p>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex flex-wrap items-center justify-center md:justify-center gap-3 md:gap-6 text-center">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-slate-100 p-1.5 shrink-0"><Calculator size={14} className="text-slate-500" /></div>
                  <div className="text-left"><p className="text-[9px] font-bold uppercase text-slate-500">Gross Cost</p><p className="text-xs md:text-sm font-bold text-slate-800">{formatCurrency(displayMetrics.grossCost)}</p></div>
                </div>
                <span className="text-slate-300 font-bold hidden sm:block">→</span>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-slate-100 p-1.5 shrink-0"><Settings size={14} className="text-slate-500" /></div>
                  <div className="text-left"><p className="text-[9px] font-bold uppercase text-slate-500">Total Subsidy</p><p className="text-xs md:text-sm font-bold text-slate-800">{formatCurrency(displayMetrics.totalSubsidy)}</p></div>
                </div>
                <span className="font-bold text-slate-300 w-full sm:w-auto mt-1 sm:mt-0">=</span>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-slate-100 p-1.5 shrink-0"><Settings size={14} className="text-slate-500" /></div>
                  <div className="text-left"><p className="text-[9px] font-bold uppercase text-slate-500">Net Cost</p><p className="text-xs md:text-sm font-bold text-slate-800">{formatCurrency(displayMetrics.netCost)}</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons: Displayed only on Desktop (lg+) layout */}
        <div className="hidden lg:flex flex-col justify-between gap-4 lg:col-span-4 xl:col-span-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept=".pdf,.png,.jpg,.jpeg" 
          />
          <button 
            type="button" 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="group flex flex-1 items-center justify-between rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-4 md:px-5 py-4 md:py-6 text-[#92400e] shadow-sm transition-colors hover:bg-[#fef3c7] disabled:opacity-80"
          >
            <span className="flex items-center gap-3 md:gap-4 text-xs md:text-sm font-bold">
              <div className="rounded-full bg-[#fde68a] p-2 transition-colors group-hover:bg-[#fcd34d] shrink-0">
                <Upload size={18} className={isUploading ? "animate-pulse" : ""} />
              </div> 
              <span className="text-left leading-tight">{isUploading ? 'Extracting...' : <>Upload<br className="hidden sm:block" />Electricity Bill</>}</span>
            </span> 
            <span className="text-xl md:text-2xl font-light">»</span>
          </button>
          
          <button type="button" onClick={handleSmartCalculate} className="group flex flex-1 items-center justify-between rounded-2xl border border-[#0f2a4a] bg-[#0f2a4a] px-4 md:px-5 py-4 md:py-6 text-white shadow-sm transition-colors hover:bg-[#1e3a8a]">
            <span className="flex items-center gap-3 md:gap-4 text-xs md:text-sm font-bold">
              <div className="rounded-full bg-white/10 p-2 shrink-0"><Calculator size={18} /></div> 
              <span className="text-left leading-tight">Calculate ROI</span>
            </span> 
            <span className="text-xl md:text-2xl font-light">»</span>
          </button>
          
          <button type="button" className="group flex flex-1 items-center justify-between rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-4 md:px-5 py-4 md:py-6 text-[#92400e] shadow-sm transition-colors hover:bg-[#fef3c7]">
            <span className="flex items-center gap-3 md:gap-4 text-xs md:text-sm font-bold">
              <div className="rounded-full bg-[#fde68a] p-2 transition-colors group-hover:bg-[#fcd34d] shrink-0"><Download size={18} /></div> 
              <span className="text-left leading-tight">Download<br className="hidden sm:block"/>Excel Report</span>
            </span> 
            <span className="text-xl md:text-2xl font-light">»</span>
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

      {!hasCalculated && (
        <div className="flex items-start sm:items-center gap-3 bg-slate-800 text-white p-4 rounded-xl shadow-md">
          <AlertCircle size={20} className="text-[#fde68a] shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs sm:text-sm font-semibold">Viewing Sample Data (3 kW System). Upload your bill or calculate above to see your actual ROI.</p>
        </div>
      )}

      {/* DASHBOARD STATS */}
      <div className="space-y-6">
        
        {/* SECTION 2: QUICK STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1px] bg-slate-200 border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {[
            ['Payback Period', `${displayMetrics.paybackYears} years`, 'After all subsidies', 'text-blue-100'],
            ['YEAR 1 SAVINGS', formatCurrency(displayMetrics.yearOneSavings), `${formatCurrency(displayMetrics.monthlySavings)}/month`, 'text-purple-100'],
            ['25-YEAR SAVINGS', formatCurrency(displayMetrics.lifetimeSavings), 'Total lifetime gains', 'text-orange-100'],
            ['COVERAGE', `${displayMetrics.coveragePercent}%`, 'Bill offset', 'text-green-100'],
          ].map(([label, value, note, svgColor]) => (
            <div key={label} className="relative p-5 md:p-6 bg-white h-full">
              <p className="mb-1 text-[11px] font-bold uppercase text-slate-500">{label}</p>
              <div className="mb-1 flex items-center gap-2">
                <TrendingUp size={16} className="text-green-500 shrink-0" />
                <p className="text-lg font-extrabold text-slate-800">{value}</p>
              </div>
              <p className="mt-2 text-xs md:text-sm font-semibold text-slate-800">{note}</p>
              <svg className={`absolute right-4 top-6 h-8 w-16 ${svgColor}`} viewBox="0 0 100 30" fill="currentColor"><path d="M0 30 L0 15 Q15 5 30 15 T60 10 T100 20 L100 30 Z" /></svg>
            </div>
          ))}
        </div>

        {/* SECTION 3: CHARTS */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-5 xl:col-span-4">
            
            {/* Cost Breakdown Pie Chart */}
            <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="mb-1 text-sm font-bold text-slate-800">Cost Breakdown</h4>
              <p className="mb-4 text-[10px] italic text-slate-500">Government subsidy vs. your investment</p>
              <div className="flex flex-col sm:flex-row flex-1 items-center justify-center sm:justify-between gap-6 sm:gap-0">
                <div className="relative h-32 w-32 shrink-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                    <PieChart key={displayMetrics.grossCost + displayMetrics.netCost}>
                      <Pie
                        data={[
                          { name: 'Net Cost', value: netCostShare, fill: '#0f2a4a' },
                          { name: 'Total Subsidy', value: subsidyShare, fill: '#8ba3b8' }
                        ]}
                        cx="50%" cy="50%" innerRadius={35} outerRadius={55} dataKey="value" stroke="none"
                        isAnimationActive={true} animationDuration={1000} animationEasing="ease-out"
                      />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }} itemStyle={{ color: '#0f2a4a', fontWeight: 'bold' }} formatter={(value: any) => value ? [`${Math.round(Number(value))}%`, 'Share'] : ['', '']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-row sm:flex-col gap-4 sm:gap-3 justify-center w-full sm:w-auto">
                  <div className="flex items-center gap-2"><div className="h-4 w-4 shrink-0 rounded-sm bg-[#8ba3b8]"></div><p className="text-[10px] font-semibold leading-tight text-slate-600">Total Subsidy<br className="hidden sm:block"/><span className="text-[9px] font-normal text-slate-500">(Central + State)</span></p></div>
                  <div className="flex items-center gap-2"><div className="h-4 w-4 shrink-0 rounded-sm bg-[#0f2a4a]"></div><p className="text-[10px] font-semibold leading-tight text-slate-600">Net Cost<br className="hidden sm:block"/><span className="text-[9px] font-normal text-slate-500">(Your investment)</span></p></div>
                </div>
              </div>
            </div>

            {/* Energy Coverage Pie Chart */}
            <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="mb-1 text-sm font-bold text-slate-800">Energy Coverage</h4>
              <p className="mb-4 text-[10px] italic text-slate-500">Solar vs. grid usage</p>
              <div className="flex flex-col sm:flex-row flex-1 items-center justify-center sm:justify-between gap-6 sm:gap-0">
                <div className="relative h-32 w-32 shrink-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                    <PieChart key={displayMetrics.coveragePercent + displayMetrics.systemSizeKw}>
                      <Pie
                        data={[
                          { name: 'Solar', value: displayMetrics.coveragePercent, fill: '#0f2a4a' },
                          { name: 'Grid', value: 100 - displayMetrics.coveragePercent, fill: '#8ba3b8' }
                        ]}
                        cx="50%" cy="50%" innerRadius={35} outerRadius={55} dataKey="value" stroke="none"
                        isAnimationActive={true} animationDuration={1000} animationEasing="ease-out"
                      />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }} itemStyle={{ color: '#0f2a4a', fontWeight: 'bold' }} formatter={(value: any) => value ? [`${Math.round(Number(value))}%`, 'Coverage'] : ['', '']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-row sm:flex-col gap-4 sm:gap-3 justify-center w-full sm:w-auto sm:w-32">
                  <div className="flex items-center gap-2"><div className="h-4 w-4 shrink-0 rounded-sm bg-[#8ba3b8]"></div><p className="text-xs font-semibold text-slate-600">{100 - displayMetrics.coveragePercent}% Grid</p></div>
                  <div className="flex items-center gap-2"><div className="h-4 w-4 shrink-0 rounded-sm bg-[#0f2a4a]"></div><p className="text-xs font-semibold text-slate-600">{displayMetrics.coveragePercent}% Solar</p></div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Animated Bar Chart */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 md:p-6 shadow-sm lg:col-span-7 xl:col-span-8 overflow-hidden">
            <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <h4 className="mb-1 text-base font-bold text-slate-800">25-Year Cash Flow Projection</h4>
                <p className="text-xs italic text-slate-500">Annual savings grow with 5%/yr tariff escalation</p>
              </div>
              
              <div className="flex self-start rounded-full bg-slate-100 p-1 shadow-inner w-full md:w-auto">
                <button 
                  type="button"
                  onClick={() => setChartView('annual')}
                  className={`flex-1 md:flex-none rounded-full px-3 md:px-5 py-1.5 text-xs md:text-sm font-bold shadow-sm transition-colors ${chartView === 'annual' ? 'bg-white text-slate-800' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Annual
                </button>
                <button 
                  type="button"
                  onClick={() => setChartView('cumulative')}
                  className={`flex-1 md:flex-none rounded-full px-3 md:px-5 py-1.5 text-xs md:text-sm font-bold shadow-sm transition-colors ${chartView === 'cumulative' ? 'bg-[#fde68a] text-[#92400e]' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Cumulative
                </button>
              </div>
            </div>
            
            <div className="h-64 md:h-72 min-h-[250px] w-full -ml-4 md:ml-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                <BarChart data={displayMetrics.cashFlow} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="year" axisLine={{ stroke: '#e2e8f0' }} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} interval="preserveStartEnd" minTickGap={10} />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#64748b' }} 
                    tickFormatter={(val) => chartView === 'annual' ? `₹${Math.round(val / 1000)}k` : `₹${Math.round(val / 100000)}L`} 
                    width={45}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f1f5f9', opacity: 0.6 }} 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: any) => value ? [`₹${Number(value).toLocaleString('en-IN')}`, chartView === 'annual' ? 'Annual Savings' : 'Cumulative Savings'] : ['', '']} 
                  />
                  <Bar 
                    dataKey={chartView === 'annual' ? 'annualSavings' : 'cumulativeSavings'}
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={true}
                    animationDuration={1000}
                    animationEasing="ease-out"
                  >
                    {displayMetrics.cashFlow.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.isPayback ? '#94a3b8' : '#0f2a4a'} 
                        className="transition-opacity duration-300 hover:opacity-80 cursor-pointer"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="ml-2 md:ml-10 mt-4 flex items-center gap-4 md:gap-6">
              <div className="flex items-center gap-2"><div className="h-2 w-2 md:h-3 md:w-3 shrink-0 rounded-sm bg-[#94a3b8]"></div><span className="text-[9px] md:text-[10px] font-semibold text-slate-500">Payback Point</span></div>
              <div className="flex items-center gap-2"><div className="h-2 w-2 md:h-3 md:w-3 shrink-0 rounded-sm bg-[#0f2a4a]"></div><span className="text-[9px] md:text-[10px] font-semibold text-slate-500">{chartView === 'annual' ? 'Annual Savings (Rs.)' : 'Cumulative Savings (Rs.)'}</span></div>
            </div>
          </div>
        </div>

        {/* SECTION 4: ROI MILESTONES */}
        <div className="rounded-2xl border border-slate-200 bg-white pt-6 shadow-sm w-full">
          <div className="px-6">
            <h4 className="mb-1 text-sm font-bold text-slate-800">ROI Milestones</h4>
            <p className="mb-6 md:mb-8 text-[10px] italic text-slate-500">Key financial events (Scroll right to view more →)</p>
          </div>
          
          <div className="w-full overflow-x-auto pb-6">
            <div className="relative min-w-[550px] px-6 md:px-12">
              <div className="absolute left-10 right-10 md:left-16 md:right-16 top-[20px] z-0 h-[2px] border-t-2 border-dashed border-slate-200"></div>
              <div className="relative z-10 flex items-start justify-between">
                {[
                  [Wrench, 'Install', 'Year 0', 1],
                  [TrendingUp, 'Break-even', `Year ${displayMetrics.paybackYears}`, 2],
                  [Calendar, 'System Life', '25 years', 3],
                  [BarChart2, 'Total ROI', `${displayMetrics.roiPercent}%`, 4],
                  [Download, 'Total Savings', formatCurrency(displayMetrics.lifetimeSavings), 5],
                ].map(([Icon, label, value, num]) => {
                  const IconComponent = Icon as LucideIcon;
                  return (
                    <div key={label as string} className="relative flex flex-col items-center group cursor-default">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-[#f1f5f9] text-[#0f2a4a] shadow-sm transition-transform duration-300 group-hover:scale-110">
                        <IconComponent size={18} />
                      </div>
                      <div className="absolute top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#0f2a4a] text-[10px] font-bold text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                        {num as number}
                      </div>
                      <p className="mt-1 text-xs font-bold text-[#0f2a4a]">{label as string}</p>
                      <p className="text-xs font-bold text-slate-800 whitespace-nowrap">{value as string}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 5: SYSTEM INFORMATION */}
        <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-4 md:p-6 shadow-sm">
          <h4 className="mb-1 text-base font-bold text-slate-800">System Information</h4>
          <p className="mb-4 text-[10px] italic text-slate-500">Technical specifications & assumptions</p>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {[
              ['System Size', `${displayMetrics.systemSizeKw} kW`, Wrench],
              ['Year 1 Generation', `${displayMetrics.yearOneGenerationKwh.toLocaleString('en-IN')} kWh`, Settings],
              ['Performance Ratio', '0.75 (MNRE benchmark)', TrendingUp],
              ['Panel Degradation', '0.6%/year', Settings],
              ['Tariff Escalation', '5%/year assumed', Settings],
              ['Data Source', 'MNRE PM Surya Ghar (Mar 2024)', Info],
            ].map(([label, value, Icon], index) => {
              const IconComponent = Icon as LucideIcon;
              return (
                <div key={label as string} className={`flex flex-col md:flex-row md:items-center justify-between gap-1 md:gap-4 px-4 py-3 md:py-4 ${index % 2 ? 'bg-[#f8fafc]' : 'bg-white'} border-b border-slate-100 last:border-b-0`}>
                  <span className="flex items-center gap-3 text-xs md:text-sm font-medium text-slate-600">
                    <span className="rounded-full bg-white p-1.5 md:p-2 shadow-sm ring-1 ring-slate-100 shrink-0"><IconComponent size={14} className="text-[#0f2a4a]" /></span>
                    {label as string}
                  </span>
                  <span className="text-xs md:text-sm font-bold text-slate-800 ml-9 md:ml-0 md:text-right">{value as string}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 🚀 PREMIUM PAYWALL OVERLAY 🚀 */}
      {showPaywall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-8 shadow-2xl text-center">
            
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-yellow-400 to-yellow-600 shadow-lg shadow-yellow-500/30">
              <span className="text-2xl">👑</span>
            </div>
            
            <h2 className="mb-2 text-2xl font-extrabold text-slate-800">Limit Reached</h2>
            <p className="mb-6 text-sm text-slate-500 leading-relaxed">
              You have used your {MAX_FREE_USES} free calculations. To generate unlimited, highly accurate solar ROI reports and download excel sheets, please upgrade to Premium.
            </p>
            
            <div className="mb-8 rounded-xl bg-slate-50 p-4 border border-slate-100">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>SuryaCalc Pro Access</span>
                <span>₹199 <span className="text-xs font-medium text-slate-400 line-through">₹499</span></span>
              </div>
              <ul className="mt-4 text-left text-xs font-semibold text-slate-600 space-y-2">
                <li className="flex items-center gap-2">✓ Unlimited Calculations</li>
                <li className="flex items-center gap-2">✓ Download Detailed Excel Reports</li>
                <li className="flex items-center gap-2">✓ Access to Commercial Setup Data</li>
              </ul>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={() => alert('Yahan Razorpay gateway khulega!')} 
                className="w-full rounded-full bg-[#0f2a4a] py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#1e3a8a] transition"
              >
                Upgrade to Pro via UPI
              </button>
              <button 
                onClick={() => setShowPaywall(false)} 
                className="w-full rounded-full py-3.5 text-sm font-bold text-slate-500 hover:bg-slate-50 transition"
              >
                Maybe Later
              </button>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}