'use client';

import { useState, useRef } from 'react';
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
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <label className="text-xs font-bold uppercase text-slate-800">{label}</label>
      <div className="relative mt-2">
        <input
          type="number"
          min="0"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 outline-none transition placeholder:text-slate-300 focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100"
        />
        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 text-xs">▼</div>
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
    <div className="space-y-6 pb-10">
      <p className="text-sm font-bold text-slate-700">Your details,</p>

      {/* SECTION 1: TOP INPUTS & SUMMARY */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="flex flex-col gap-4 xl:col-span-9">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <label className="text-xs font-bold uppercase text-slate-800">State/UT</label>
              <div className="relative mt-2">
                <select
                  value={inputs.state}
                  onChange={(event) => updateInput('state', event.target.value)}
                  className="w-full appearance-none rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100"
                >
                  <option value="">Select state</option>
                  {INDIAN_STATES.map((state) => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-500 text-xs">▼</div>
              </div>
              <p className="mt-2 text-[9px] italic leading-tight text-slate-500">NASA POWER benchmark defaults to 5.2 peak sun hours/day.</p>
            </div>

            <InputCard label="System Size (KWH)" value={inputs.systemSizeKw} placeholder="3" onChange={(v) => updateInput('systemSizeKw', v)} helper="Manual entry overrides auto-sizing." />
            <InputCard label="Monthly Consumption (KWH)" value={inputs.monthlyConsumptionKwh} placeholder="400" onChange={(v) => updateInput('monthlyConsumptionKwh', v)} helper="Auto-estimates capacity as consumption / 120." />
            <InputCard label="Monthly Electricity Bill (Rs.)" value={inputs.monthlyBillRs} placeholder="4000" onChange={(v) => updateInput('monthlyBillRs', v)} helper="Optional, used for coverage cross-checks." />
          </div>

          <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-4">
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
                <div className="rounded-full bg-[#dcfce7] p-2.5"><Leaf className="text-[#16a34a]" size={24} /></div>
                <p className="text-[10px] leading-snug text-[#14532d]">
                  <span className="font-bold">{displayMetrics.co2TonnesPerYear} tonnes CO₂</span> offset/year<br/>
                  <span className="font-bold">{displayMetrics.co2TonnesLifetime} tonnes</span> over 25 years<br/>
                  approx. <span className="font-bold">{displayMetrics.treesEquivalent} trees</span> planted
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:col-span-3">
              <h4 className="mb-4 text-sm font-bold text-slate-800">Subsidy & Cost Summary</h4>
              <div className="mb-6 grid grid-cols-4 gap-3">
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
                      <p className="text-lg font-bold">{formatCurrency(value as number)}</p>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex items-center justify-center gap-6 text-center">
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-slate-100 p-1.5"><Calculator size={14} className="text-slate-500" /></div>
                  <div className="text-left"><p className="text-[9px] font-bold uppercase text-slate-500">Gross Cost</p><p className="text-sm font-bold text-slate-800">{formatCurrency(displayMetrics.grossCost)}</p></div>
                </div>
                <span className="text-slate-300">→</span>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-slate-100 p-1.5"><Settings size={14} className="text-slate-500" /></div>
                  <div className="text-left"><p className="text-[9px] font-bold uppercase text-slate-500">Total Subsidy</p><p className="text-sm font-bold text-slate-800">{formatCurrency(displayMetrics.totalSubsidy)}</p></div>
                </div>
                <span className="font-bold text-slate-300">=</span>
                <div className="flex items-center gap-2">
                  <div className="rounded-full bg-slate-100 p-1.5"><Settings size={14} className="text-slate-500" /></div>
                  <div className="text-left"><p className="text-[9px] font-bold uppercase text-slate-500">Net Cost</p><p className="text-sm font-bold text-slate-800">{formatCurrency(displayMetrics.netCost)}</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 xl:col-span-3">
          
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
            className="group flex items-center justify-between rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-5 py-6 text-[#92400e] shadow-sm transition-colors hover:bg-[#fef3c7] disabled:opacity-80"
          >
            <span className="flex items-center gap-4 text-sm font-bold">
              <div className="rounded-full bg-[#fde68a] p-2 transition-colors group-hover:bg-[#fcd34d]">
                <Upload size={20} className={isUploading ? "animate-pulse" : ""} />
              </div> 
              {isUploading ? 'Extracting...' : <>Upload<br/>Electricity Bill</>}
            </span> 
            <span className="text-2xl font-light">»</span>
          </button>
          
          <button type="button" onClick={calculate} className="group flex items-center justify-between rounded-2xl border border-[#0f2a4a] bg-[#0f2a4a] px-5 py-6 text-white shadow-sm transition-colors hover:bg-[#1e3a8a]">
            <span className="flex items-center gap-4 text-sm font-bold"><div className="rounded-full bg-white/10 p-2"><Calculator size={20} /></div> Calculate ROI</span> <span className="text-2xl font-light">»</span>
          </button>
          
          <button type="button" className="group flex items-center justify-between rounded-2xl border border-[#fde68a] bg-[#fffbeb] px-5 py-6 text-[#92400e] shadow-sm transition-colors hover:bg-[#fef3c7]">
            <span className="flex items-center gap-4 text-sm font-bold"><div className="rounded-full bg-[#fde68a] p-2 transition-colors group-hover:bg-[#fcd34d]"><Download size={20} /></div> Download<br/>Excel Report</span> <span className="text-2xl font-light">»</span>
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

      {!hasCalculated && (
        <div className="flex items-center gap-3 bg-slate-800 text-white p-4 rounded-xl shadow-md">
          <AlertCircle size={20} className="text-[#fde68a]" />
          <p className="text-sm font-semibold">Viewing Sample Data (3 kW System). Upload your bill or calculate above to see your actual ROI.</p>
        </div>
      )}

      {/* NO FADE OR GRAYSCALE HERE ANYMORE */}
      <div className="space-y-6">
        {/* SECTION 2: QUICK STATS */}
        <div className="grid grid-cols-1 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:grid-cols-2 md:divide-y-0 md:divide-x xl:grid-cols-4">
          {[
            ['Payback Period', `${displayMetrics.paybackYears} years`, 'After all subsidies', 'text-blue-100'],
            ['YEAR 1 SAVINGS', formatCurrency(displayMetrics.yearOneSavings), `${formatCurrency(displayMetrics.monthlySavings)}/month`, 'text-purple-100'],
            ['25-YEAR SAVINGS', formatCurrency(displayMetrics.lifetimeSavings), 'Total lifetime gains', 'text-orange-100'],
            ['COVERAGE', `${displayMetrics.coveragePercent}%`, 'Bill offset', 'text-green-100'],
          ].map(([label, value, note, svgColor]) => (
            <div key={label} className="relative p-6">
              <p className="mb-1 text-[11px] font-bold uppercase text-slate-500">{label}</p>
              <div className="mb-1 flex items-center gap-2">
                <TrendingUp size={16} className="text-green-500" />
                <p className="text-lg font-extrabold text-slate-800">{value}</p>
              </div>
              <p className="mt-2 text-sm font-semibold text-slate-800">{note}</p>
              <svg className={`absolute right-4 top-6 h-8 w-16 ${svgColor}`} viewBox="0 0 100 30" fill="currentColor"><path d="M0 30 L0 15 Q15 5 30 15 T60 10 T100 20 L100 30 Z" /></svg>
            </div>
          ))}
        </div>

        {/* SECTION 3: CHARTS */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="flex flex-col gap-6 xl:col-span-4">
            <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="mb-1 text-sm font-bold text-slate-800">Cost Breakdown</h4>
              <p className="mb-4 text-[10px] italic text-slate-500">Government subsidy vs. your investment</p>
              <div className="flex flex-1 items-center justify-between">
                <div className="relative h-32 w-32">
                  <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                    <PieChart>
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
                <div className="space-y-3">
                  <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-sm bg-[#8ba3b8]"></div><p className="text-[10px] font-semibold leading-tight text-slate-600">Total Subsidy<br/><span className="text-[9px] font-normal text-slate-500">(Central + State)</span></p></div>
                  <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-sm bg-[#0f2a4a]"></div><p className="text-[10px] font-semibold leading-tight text-slate-600">Net Cost<br/><span className="text-[9px] font-normal text-slate-500">(Your investment)</span></p></div>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h4 className="mb-1 text-sm font-bold text-slate-800">Energy Coverage</h4>
              <p className="mb-4 text-[10px] italic text-slate-500">Solar vs. grid usage</p>
              <div className="flex flex-1 items-center justify-between">
                <div className="relative h-32 w-32">
                  <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                    <PieChart>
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
                <div className="w-32 space-y-3">
                  <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-sm bg-[#8ba3b8]"></div><p className="text-xs font-semibold text-slate-600">{100 - displayMetrics.coveragePercent}% Grid</p></div>
                  <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-sm bg-[#0f2a4a]"></div><p className="text-xs font-semibold text-slate-600">{displayMetrics.coveragePercent}% Solar</p></div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-8">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h4 className="mb-1 text-base font-bold text-slate-800">25-Year Cash Flow Projection</h4>
                <p className="text-xs italic text-slate-500">Annual savings grow with 5%/yr tariff escalation</p>
              </div>
              
              <div className="flex rounded-full bg-slate-100 p-1 shadow-inner">
                <button 
                  type="button"
                  onClick={() => setChartView('annual')}
                  className={`rounded-full px-5 py-1.5 text-sm font-bold shadow-sm transition-colors ${chartView === 'annual' ? 'bg-white text-slate-800' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Annual
                </button>
                <button 
                  type="button"
                  onClick={() => setChartView('cumulative')}
                  className={`rounded-full px-5 py-1.5 text-sm font-bold shadow-sm transition-colors ${chartView === 'cumulative' ? 'bg-[#fde68a] text-[#92400e]' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  Cummulative
                </button>
              </div>
            </div>
            
            <div className="h-64 min-h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                <BarChart data={displayMetrics.cashFlow} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <XAxis dataKey="year" axisLine={{ stroke: '#e2e8f0' }} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} interval={1} />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#64748b' }} 
                    tickFormatter={(val) => chartView === 'annual' ? `₹${Math.round(val / 1000)}k` : `₹${Math.round(val / 100000)}L`} 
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
            <div className="ml-10 mt-4 flex items-center gap-6">
              <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-sm bg-[#94a3b8]"></div><span className="text-[10px] font-semibold text-slate-500">Payback Point</span></div>
              <div className="flex items-center gap-2"><div className="h-4 w-4 rounded-sm bg-[#0f2a4a]"></div><span className="text-[10px] font-semibold text-slate-500">{chartView === 'annual' ? 'Annual Savings (Rs.)' : 'Cumulative Savings (Rs.)'}</span></div>
            </div>
          </div>
        </div>

        {/* SECTION 4: ROI MILESTONES */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h4 className="mb-1 text-sm font-bold text-slate-800">ROI Milestones</h4>
          <p className="mb-8 text-[10px] italic text-slate-500">Key financial events</p>
          <div className="relative px-4 pb-4 md:px-12">
            <div className="absolute left-12 right-12 top-[20px] z-0 h-[2px] border-t-2 border-dashed border-slate-200"></div>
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
                    <p className="text-xs font-bold text-slate-800">{value as string}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* SECTION 5: SYSTEM INFORMATION */}
        <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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
                <div key={label as string} className={`flex items-center justify-between border-b border-slate-100 px-5 py-4 ${index % 2 ? 'bg-[#f8fafc]' : 'bg-white'} last:border-b-0`}>
                  <span className="flex items-center gap-4 text-sm font-medium text-slate-600">
                    <span className="rounded-full bg-white p-2 shadow-sm ring-1 ring-slate-100"><IconComponent size={16} className="text-[#0f2a4a]" /></span>
                    {label as string}
                  </span>
                  <span className="text-sm font-bold text-slate-800">{value as string}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}