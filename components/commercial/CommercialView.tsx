'use client';

import { useState, useRef, useEffect } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  Info,
  Leaf,
  Settings,
  TrendingUp,
  Upload,
  Wrench,
  Calculator,
  BarChart2,
  Calendar
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie } from 'recharts';
import { formatCurrency, formatLakhs, useSolarCalc } from '../hooks/useSolarCalc';

type FieldProps = {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  helper?: string;
  isBlueBorder?: boolean;
};

function Field({ label, value, placeholder, onChange, helper, isBlueBorder }: FieldProps) {
  return (
    <div className="flex flex-col h-full">
      <label className="text-[10px] font-bold uppercase text-slate-500">{label}</label>
      <div className="relative mt-2 flex-grow">
        <input
          type="number"
          min="0"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full rounded-lg border ${isBlueBorder ? 'border-slate-300' : 'border-slate-200'} bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none transition placeholder:text-slate-300 focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100 [&::-webkit-inner-spin-button]:opacity-100 [&::-webkit-inner-spin-button]:appearance-auto appearance-auto`}
        />
      </div>
      {helper ? <p className="mt-2 text-[9px] italic leading-tight text-slate-400">{helper}</p> : null}
    </div>
  );
}

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli", "Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

// Exact Dummy Data based on 100kW setup
const DUMMY_METRICS = {
  systemSizeKw: 100,
  costPerKwRs: 64000,
  grossCost: 6400000,
  yearOneSavings: 810000,
  lifetimeSavings: 29430000,
  paybackYears: 8.6,
  yearOneGenerationKwh: 144000,
  selfConsumedSavings: 810000,
  exportCredit: 0,
  oAndMYearOne: 64000,
  co2TonnesPerYear: 101.66,
  co2TonnesLifetime: 2541.5,
  treesEquivalent: 118742,
  roiPercent: 360,
  cashFlow: (() => {
    let cumulative = 0;
    return Array.from({ length: 25 }, (_, i) => {
      const annual = 746000 + (i * 30000);
      cumulative += annual;
      return {
        year: `Y${i + 1}`,
        yearNumber: i + 1,
        generationKwh: 144000 - (i * 864), 
        oAndM: 64000,
        annualSavings: annual,
        cumulativeSavings: cumulative,
        isPayback: i < 8
      };
    });
  })()
};

export default function CommercialView() {
  const { inputs, metrics, hasCalculated, error, updateInput, calculate } = useSolarCalc('commercial');
  
  const [chartView, setChartView] = useState<'annual' | 'cumulative'>('annual');
  const [isUploading, setIsUploading] = useState(false);
  const [includeOM, setIncludeOM] = useState(true);
  
  const [capacityUnit, setCapacityUnit] = useState<'kW' | 'MW'>('kW');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- TOKEN TRACKING LOGIC ---
  const [tokensUsed, setTokensUsed] = useState(0);
  const [showPaywall, setShowPaywall] = useState(false);
  const MAX_FREE_USES = 2;

  useEffect(() => {
    const savedTokens = localStorage.getItem('surya-tokens-used');
    if (savedTokens) {
      setTokensUsed(parseInt(savedTokens, 10));
    }
  }, []);

  const handleSmartCalculate = () => {
    if (tokensUsed >= MAX_FREE_USES) {
      setShowPaywall(true);
      return;
    }
    
    calculate();
    const newCount = tokensUsed + 1;
    setTokensUsed(newCount);
    localStorage.setItem('surya-tokens-used', newCount.toString());
  };
  // -----------------------------

  const displayMetrics = hasCalculated && metrics ? metrics : DUMMY_METRICS;
  const selfConsumption = Number(inputs.selfConsumptionPercent || 100);
  const exportShare = Math.max(100 - selfConsumption, 0);

  const handleAutoCalculate = () => {
    if (tokensUsed >= MAX_FREE_USES) {
      setShowPaywall(true);
      return;
    }

    if (inputs.monthlyConsumptionKwh) {
      const estimatedKw = Math.round(Number(inputs.monthlyConsumptionKwh) / 120);
      updateInput('systemSizeKw', estimatedKw.toString());
      setCapacityUnit('kW'); 
      calculate(); 
      
      // Token deduct here as well
      const newCount = tokensUsed + 1;
      setTokensUsed(newCount);
      localStorage.setItem('surya-tokens-used', newCount.toString());
    }
  };

  const handleCapacityInput = (val: string) => {
    if (capacityUnit === 'MW') {
      updateInput('systemSizeKw', (Number(val) * 1000).toString());
    } else {
      updateInput('systemSizeKw', val);
    }
  };

  const displayCapacityValue = inputs.systemSizeKw 
    ? (capacityUnit === 'MW' ? (Number(inputs.systemSizeKw) / 1000).toString() : inputs.systemSizeKw) 
    : '';

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsUploading(true);
      
      setTimeout(() => {
        updateInput('monthlyConsumptionKwh', '40000');
        updateInput('monthlyBillRs', '320000');
        updateInput('systemSizeKw', '100'); 
        setCapacityUnit('kW');
        
        setTimeout(() => { 
          handleSmartCalculate(); 
          setIsUploading(false); 
        }, 300);
      }, 1500);
    }
    event.target.value = '';
  };

  const handleOMToggle = () => {
    setIncludeOM(!includeOM);
    updateInput('oAndMPercent', !includeOM ? '1' : '0'); 
  };

  return (
    <div className="space-y-6 pb-10 relative">
      
      {/* Interactive Tooltip Warning Banner instead of fixed text */}
      <div className="relative mt-4 group inline-flex items-center gap-2 cursor-help">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#fde68a] text-[#b45309] font-extrabold shadow-sm transition-colors group-hover:bg-[#b45309] group-hover:text-white">
          !
        </div>
        <span className="text-xs font-bold text-slate-500 border-b border-dashed border-slate-400">Important Disclaimer</span>
        
        {/* Tooltip Dropdown */}
        <div className="absolute left-0 top-8 z-50 hidden w-[300px] sm:w-[450px] rounded-xl border border-[#fde68a] bg-[#fffbeb] p-4 text-xs leading-relaxed text-[#92400e] shadow-xl group-hover:block transition-all">
          <p>
            <strong className="text-[#713f12]">Important:</strong> All pre-filled values (tariffs, surplus rates, OA charges) are sourced from official SERC orders and MNRE/PIB notifications. However, net metering tariffs and SERC rates change every financial year. You must verify the current rate from your state's official SERC website before making any financial commitments. Accelerated Depreciation (AD 40%) and GST (5%) are central government rules and do not change state-by-state.
          </p>
        </div>
      </div>

      <p className="text-sm font-bold text-slate-700">Your details,</p>

      {/* SECTION 1: Top Inputs & Facility Usage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4 h-full flex flex-col">
          <label className="text-xs font-bold uppercase text-slate-800">State/UT</label>
          <div className="relative mt-2">
            <select
              value={inputs.state}
              onChange={(event) => updateInput('state', event.target.value)}
              className="w-full appearance-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none transition focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100"
            >
              <option value="">Select state</option>
              {INDIAN_STATES.map((state) => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400 text-xs">▼</div>
          </div>
          <p className="mt-2 text-[9px] italic leading-tight text-slate-400">
            NASA POWER: 5.26 peak sun hours/day for Andhra Pradesh ✓
          </p>
          <div className="mt-4 rounded-lg border border-[#fde68a] bg-[#fffbeb] p-3 text-[10px] leading-relaxed text-[#92400e]">
            <span className="font-semibold">AP net metering at retail for consumed; surplus at DISCOM FIT (APERC-set). Virtual & Group NM enabled via Regulation 10 of 2025 (Dec 2025 final order). Max 500 kW (industry urging 1 MW).</span>
            <br />
            <span className="text-[9px] text-[#b45309] mt-1 inline-block">Source: APERC Regulation 10 of 2025 (Virtual/Group NM)</span>
          </div>
        </div>

        <div className="rounded-2xl border-[1.5px] border-[#38bdf8] bg-white p-5 md:p-6 shadow-sm lg:col-span-8">
          <h4 className="mb-5 text-sm font-bold uppercase text-[#0f2a4a] flex flex-col sm:flex-row sm:items-center sm:gap-2">
            YOUR FACILITY'S ELECTRICITY USAGE 
            <span className="normal-case font-normal text-slate-500 mt-1 sm:mt-0">(optional — auto-sizes system)</span>
          </h4>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between h-full">
              <Field
                label="Monthly Consumption (KWH)"
                value={inputs.monthlyConsumptionKwh}
                placeholder="40000"
                onChange={(value) => updateInput('monthlyConsumptionKwh', value)}
                helper="Your facility's total monthly kWh from the DISCOM bill. Leave blank to enter capacity directly."
                isBlueBorder={true}
              />
              <button
                type="button"
                onClick={handleAutoCalculate}
                className="mt-4 w-full rounded-xl border border-[#fde68a] bg-[#fffbeb] py-3 text-sm font-bold text-[#92400e] transition hover:bg-[#fef3c7]"
              >
                Auto-Calculate System Size
              </button>
            </div>
            
            <div className="flex flex-col justify-between h-full">
              <Field
                label="Monthly Electricity Bill (Rs.)"
                value={inputs.monthlyBillRs}
                placeholder="320000"
                onChange={(value) => updateInput('monthlyBillRs', value)}
                helper="Used to cross-check tariff and show bill coverage %. Leave blank if not known."
                isBlueBorder={true}
              />
              
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,.png,.jpg,.jpeg" />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#fde68a] bg-[#fffbeb] py-3 text-sm font-bold text-[#92400e] transition hover:bg-[#fef3c7] disabled:opacity-80"
              >
                <Upload size={16} className={isUploading ? "animate-pulse" : ""} /> 
                <span className="truncate">{isUploading ? 'Extracting Data...' : 'Upload Electricity Bill'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</div>}

      {!hasCalculated && (
        <div className="flex items-start sm:items-center gap-3 bg-slate-800 text-white p-4 rounded-xl shadow-md animate-pulse mt-6">
          <AlertCircle size={20} className="text-sky-400 shrink-0 mt-0.5 sm:mt-0" />
          <p className="text-xs sm:text-sm font-semibold">Viewing Sample Data (100 kW System). Upload your bill or calculate below to see actual ROI.</p>
        </div>
      )}

      {/* DASHBOARD DATA UI */}
      <div className="space-y-6">
        
        {/* SECTION 2: System, Tariff & O&M Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 mt-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm lg:col-span-8 flex flex-col justify-between">
            <div>
              <h4 className="mb-5 text-sm font-bold uppercase text-slate-800">SYSTEM & SITE</h4>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-start">
                
                <div className="flex flex-col h-full">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500 flex flex-col sm:flex-row sm:items-center gap-1">
                      SYSTEM CAPACITY: <span className="normal-case font-normal italic text-slate-400">auto-filled or manual</span>
                    </label>
                    <div className="mt-2 mb-3 flex w-full max-w-[120px] rounded-full border border-slate-200 bg-slate-100 p-1 shadow-inner">
                      <button 
                        onClick={() => setCapacityUnit('kW')} 
                        className={`flex-1 rounded-full py-1 text-xs font-bold transition-all ${capacityUnit === 'kW' ? 'bg-[#0f2a4a] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                      >kW</button>
                      <button 
                        onClick={() => setCapacityUnit('MW')} 
                        className={`flex-1 rounded-full py-1 text-xs font-bold transition-all ${capacityUnit === 'MW' ? 'bg-[#0f2a4a] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                      >MW</button>
                    </div>
                  </div>
                  <div>
                    <div className="relative">
                      <input type="number" value={displayCapacityValue} placeholder="100" onChange={(e) => handleCapacityInput(e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100 [&::-webkit-inner-spin-button]:opacity-100 [&::-webkit-inner-spin-button]:appearance-auto appearance-auto" />
                      <div className="absolute inset-y-0 right-8 flex items-center pointer-events-none text-slate-500 text-xs font-bold bg-white pl-1">{capacityUnit}</div>
                    </div>
                    <p className="mt-2 text-[9px] italic text-slate-500">Max: 500 kW per APERC</p>
                  </div>
                </div>

                <div className="flex flex-col h-full">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500 flex flex-col sm:flex-row sm:items-center gap-1">
                      COST PER KW (Rs.): <span className="normal-case font-normal italic text-slate-400">edit if you have a quote</span>
                    </label>
                  </div>
                  <div className="mt-2">
                    <div className="relative">
                      <input type="number" value={inputs.costPerKwRs} placeholder="45000" onChange={(e) => updateInput('costPerKwRs', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100 [&::-webkit-inner-spin-button]:opacity-100 [&::-webkit-inner-spin-button]:appearance-auto appearance-auto" />
                    </div>
                    <p className="mt-2 text-[9px] italic leading-tight text-slate-500">Market benchmark Apr 2024 ~₹45,000/kW. Includes panels, inverter, mounting, installation.</p>
                  </div>
                </div>

                <div className="flex flex-col h-full">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">PEAK SUN HOURS / DAY</label>
                  </div>
                  <div className="mt-2">
                    <div className="relative">
                      <input type="number" value={inputs.peakSunHours} placeholder="5.26" onChange={(e) => updateInput('peakSunHours', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100 [&::-webkit-inner-spin-button]:opacity-100 [&::-webkit-inner-spin-button]:appearance-auto appearance-auto" />
                    </div>
                    <p className="mt-2 text-[9px] italic leading-tight text-slate-500">Auto-fetched from NASA POWER API on state selection. Edit to use a site-specific value.</p>
                  </div>
                </div>

                <div className="col-span-1 md:col-span-3 my-2 h-[1px] bg-slate-100 hidden md:block"></div>

                <Field label="SELF CONSUMPTION (% OF GENERATION)" value={inputs.selfConsumptionPercent} placeholder="100" onChange={(v) => updateInput('selfConsumptionPercent', v)} helper="% of solar generated that is directly used on-site (not fed to grid). Remainder is exported." />
                
                <div className="flex flex-col h-full">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500">ELECTRICITY & TARIFF<br/><span className="font-bold text-slate-800">YOUR HT COMMERCIAL TARIFF (Rs. / KWH)</span></label>
                  </div>
                  <div className="mt-2">
                    <div className="relative">
                      <input type="number" value={inputs.tariffRs} placeholder="7.50" onChange={(e) => updateInput('tariffRs', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100 [&::-webkit-inner-spin-button]:opacity-100 [&::-webkit-inner-spin-button]:appearance-auto appearance-auto" />
                    </div>
                    <p className="mt-2 text-[9px] italic text-slate-500">⚠️ APERC commercial tariff — verify from DISCOM bill</p>
                  </div>
                </div>

                <div className="flex flex-col h-full">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold uppercase text-slate-500 hidden md:block"><br/>SURPLUS EXPORT CASH RATE (Rs./KWH)</label>
                    <label className="text-[10px] font-bold uppercase text-slate-500 md:hidden">SURPLUS EXPORT CASH RATE (Rs./KWH)</label>
                  </div>
                  <div className="mt-2">
                    <div className="relative">
                      <input type="number" value={inputs.exportRateRs} placeholder="0.00" onChange={(e) => updateInput('exportRateRs', e.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:border-[#0f2a4a] focus:ring-2 focus:ring-sky-100 [&::-webkit-inner-spin-button]:opacity-100 [&::-webkit-inner-spin-button]:appearance-auto appearance-auto" />
                    </div>
                    <p className="mt-2 text-[9px] italic leading-tight text-slate-500">Surplus at DISCOM FIT set by APERC — verify current year APERC order.</p>
                  </div>
                </div>
              </div>
            </div>
            <button onClick={handleSmartCalculate} className="w-full mt-8 md:mt-6 flex items-center justify-center gap-2 rounded-xl bg-[#0f2a4a] py-3.5 text-sm font-bold text-white transition hover:bg-[#1e3a8a] shadow-md">
              <Calculator size={18} /> Update Calculation
            </button>
          </div>

          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex flex-1 flex-col justify-center rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
              <h4 className="mb-4 text-sm font-bold uppercase text-slate-800">O&M</h4>
              <label className="mb-5 flex cursor-pointer items-center gap-3 text-xs font-bold text-slate-700">
                <div onClick={handleOMToggle} className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white transition ${includeOM ? 'bg-[#0f2a4a]' : 'bg-slate-300'}`}>
                  <Check size={14} />
                </div>
                INCLUDE ANNUAL O&M COST
              </label>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition-all" style={{ opacity: includeOM ? 1 : 0.5 }}>
                <Field label="O&M COST (% OF CAPEX PER YEAR)" value={inputs.oAndMPercent} placeholder="1" onChange={(v) => updateInput('oAndMPercent', v)} helper="Covers panel cleaning, AMC, inverter servicing. Minimum floor: 0.3%. Industry range: 0.5-1.5% per year." />
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-4 shadow-sm">
              <div className="rounded-full bg-[#dcfce7] p-3 shrink-0">
                <Leaf className="text-[#16a34a]" size={26} />
              </div>
              <p className="text-[10px] sm:text-xs leading-snug text-[#14532d]">
                <span className="font-bold">{displayMetrics.co2TonnesPerYear} tonnes/yr</span> CO₂ saved each year<br />
                <span className="font-bold text-sm">{displayMetrics.co2TonnesLifetime}</span> tonnes over <span className="font-bold">25 yrs = {displayMetrics.treesEquivalent.toLocaleString('en-IN')} trees</span> equiv.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 3: Quick Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1px] bg-slate-200 border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          {[
            ['Payback Period', `${displayMetrics.paybackYears} yrs`, 'Energy Savings - O&M', 'text-blue-100'],
            ['Year 1 Savings', formatLakhs(displayMetrics.yearOneSavings), `12.7% on total capex`, 'text-purple-100'],
            ['25-Year Savings', formatLakhs(displayMetrics.lifetimeSavings), 'Total lifetime benefit', 'text-orange-100'],
            ['Year 1 Generation', `${(displayMetrics.yearOneGenerationKwh / 1000).toFixed(1)} MWh/yr`, 'At 0.75 PR, no degradation', 'text-green-100'],
          ].map(([label, value, note, svgColor]) => (
            <div key={label} className="relative p-5 md:p-6 bg-white h-full">
              <p className="mb-1 text-[11px] font-bold uppercase text-slate-500">{label}</p>
              <div className="mb-1 flex items-center gap-2">
                <TrendingUp size={16} className="text-green-500 shrink-0" />
                <p className="text-lg md:text-xl font-extrabold text-slate-800">{value}</p>
              </div>
              <p className="mt-2 text-xs md:text-sm font-semibold text-slate-800">{note}</p>
              <svg className={`absolute right-4 top-6 h-8 w-16 ${svgColor}`} viewBox="0 0 100 30" fill="currentColor"><path d="M0 30 L0 15 Q15 5 30 15 T60 10 T100 20 L100 30 Z" /></svg>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3 text-center text-xs md:text-sm font-bold text-[#92400e] shadow-sm">
          Net Billing — self @₹{inputs.tariffRs || '7.50'}/kWh, surplus @₹{inputs.exportRateRs || '0.00'}/kWh cash
        </div>

        {/* SECTION 4: Charts */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Incentive Breakdown */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm xl:col-span-7">
            <h4 className="mb-1 text-sm font-bold text-slate-800">Year 1 Incentive Breakdown</h4>
            <p className="mb-6 text-[10px] italic text-slate-500">Energy savings + export credit breakdown</p>
            <div className="flex flex-col items-center justify-between gap-6 lg:flex-row">
              <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto">
                
                <div className="relative h-36 w-36 shrink-0">
                  <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                    <PieChart key={displayMetrics.grossCost + displayMetrics.yearOneSavings}>
                      <Pie
                        data={[
                          { name: 'Self-Consumed', value: selfConsumption, fill: '#0f2a4a' },
                          { name: 'Export Credit', value: exportShare, fill: '#8ba3b8' }
                        ]}
                        cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" stroke="none"
                        isAnimationActive={true} animationDuration={1000} animationEasing="ease-out"
                      />
                      <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }} itemStyle={{ color: '#0f2a4a', fontWeight: 'bold' }} formatter={(value: any) => value ? [`${Math.round(Number(value))}%`, 'Share'] : ['', '']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3 w-full sm:w-auto flex flex-row sm:flex-col justify-center gap-4 sm:gap-0">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 shrink-0 rounded-sm bg-[#8ba3b8]"></div>
                    <p className="text-[10px] font-semibold italic leading-tight text-slate-600">Export Credit<br className="hidden sm:block" />(Tier 2)</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 shrink-0 rounded-sm bg-[#0f2a4a]"></div>
                    <p className="text-[10px] font-bold leading-tight text-slate-800">Self-Consumed<br className="hidden sm:block" />(Tier 1)</p>
                  </div>
                </div>
              </div>
              
              <div className="w-full lg:flex-1 rounded-xl border border-slate-100 bg-slate-50 p-1">
                {[
                  ['Energy Savings (self-consumed)', formatLakhs(displayMetrics.selfConsumedSavings)],
                  ['Export / Metering Credit', formatLakhs(displayMetrics.exportCredit)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between border-b border-slate-200 p-3 text-[10px] font-semibold text-slate-700">
                    <span>{label}</span><span>{value}</span>
                  </div>
                ))}
                <div className="flex justify-between p-3 pt-6 text-[10px] font-bold text-slate-800">
                  <span>Total CAPEX</span><span>{formatLakhs(displayMetrics.grossCost)}</span>
                </div>
                <div className="flex justify-between p-3 text-[10px] font-bold text-slate-800">
                  <span>O&M p.a. (deducted)</span><span className="text-red-500">-{formatLakhs(displayMetrics.oAndMYearOne)}</span>
                </div>
                <div className="mt-2 flex justify-between rounded-lg bg-blue-50/50 p-3 text-[10px] font-bold text-[#0f2a4a]">
                  <span>Year 1 Combined Benefit</span><span>{formatLakhs(displayMetrics.yearOneSavings)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Generation Mix */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm xl:col-span-5">
            <h4 className="mb-1 text-sm font-bold text-slate-800">Generation Mix</h4>
            <p className="mb-6 text-[10px] italic text-slate-500">Self-consumed vs exported</p>
            <div className="flex flex-col sm:flex-row flex-1 items-center justify-center gap-6 md:gap-8">
              
              <div className="relative h-36 w-36 shrink-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                  <PieChart key={selfConsumption + exportShare + displayMetrics.systemSizeKw}>
                    <Pie
                      data={[
                        { name: 'Self-Consumed', value: selfConsumption, fill: '#0f2a4a' },
                        { name: 'Exported', value: exportShare, fill: '#8ba3b8' }
                      ]}
                      cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" stroke="none"
                      isAnimationActive={true} animationDuration={1000} animationEasing="ease-out"
                    />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '11px' }} itemStyle={{ color: '#0f2a4a', fontWeight: 'bold' }} formatter={(value: any) => value ? [`${Math.round(Number(value))}%`, 'Mix'] : ['', '']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="flex flex-row sm:flex-col gap-4 sm:gap-4 w-full sm:w-auto justify-center">
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="h-4 w-4 shrink-0 rounded-sm bg-[#8ba3b8]"></div>
                  <p className="text-[10px] md:text-xs font-semibold text-slate-600">Exported</p>
                </div>
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="h-4 w-4 shrink-0 rounded-sm bg-[#0f2a4a]"></div>
                  <p className="text-[10px] md:text-xs font-bold text-slate-800">Self-Consumed</p>
                </div>
              </div>
            </div>
          </div>

          {/* Animated Bar Chart */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 md:p-6 shadow-sm xl:col-span-12 w-full overflow-hidden">
            <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-start">
              <div>
                <h4 className="mb-1 text-base font-bold text-slate-800">25-Year Cash Flow Projection</h4>
                <p className="text-xs italic text-slate-500">4% tariff escalation + 0.6%/yr panel degradation</p>
              </div>
              <div className="flex self-start rounded-full bg-slate-100 p-1 shadow-inner w-full md:w-auto">
                <button onClick={() => setChartView('annual')} className={`flex-1 md:flex-none rounded-full px-3 md:px-5 py-1.5 text-xs md:text-sm font-bold shadow-sm transition-colors ${chartView === 'annual' ? 'bg-white text-slate-800' : 'text-slate-500 hover:text-slate-800'}`}>Annual</button>
                <button onClick={() => setChartView('cumulative')} className={`flex-1 md:flex-none rounded-full px-3 md:px-5 py-1.5 text-xs md:text-sm font-bold shadow-sm transition-colors ${chartView === 'cumulative' ? 'bg-[#fde68a] text-[#92400e]' : 'text-slate-500 hover:text-slate-800'}`}>Cumulative</button>
              </div>
            </div>
            
            <div className="mt-4 h-64 md:h-72 min-h-[250px] w-full -ml-4 md:ml-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={1}>
                <BarChart data={displayMetrics.cashFlow} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                  <XAxis dataKey="year" axisLine={{ stroke: '#e2e8f0' }} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} interval="preserveStartEnd" minTickGap={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(val) => chartView === 'annual' ? `₹${Math.round(val / 1000)}k` : `₹${Math.round(val / 100000)}L`} width={45} />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} formatter={(value: any) => value ? [formatLakhs(Number(value)), chartView === 'annual' ? 'Annual Savings' : 'Cumulative Savings'] : ['', '']} />
                  <Bar dataKey={chartView === 'annual' ? 'annualSavings' : 'cumulativeSavings'} radius={[3, 3, 0, 0]} isAnimationActive={true} animationDuration={1000} animationEasing="ease-out">
                    {displayMetrics.cashFlow.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.isPayback ? '#8ba3b8' : '#0f2a4a'} className="transition-opacity duration-300 hover:opacity-80 cursor-pointer" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center gap-4 md:gap-6 mt-4 ml-2 md:ml-10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 md:w-3 md:h-3 bg-[#8ba3b8] shrink-0 rounded-sm"></div>
                <span className="text-[9px] md:text-[10px] text-slate-500 font-semibold">Payback Point</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 md:w-3 md:h-3 bg-[#0f2a4a] shrink-0 rounded-sm"></div>
                <span className="text-[9px] md:text-[10px] text-slate-500 font-semibold">{chartView === 'annual' ? 'Annual Savings (Rs.)' : 'Cumulative Savings (Rs.)'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 5: 10-Year Table (Blue Border) */}
        <div className="rounded-2xl border-[1.5px] border-[#38bdf8] bg-white p-4 md:p-6 shadow-sm mt-4 w-full overflow-hidden">
          <h4 className="mb-1 text-sm font-bold text-[#0f2a4a]">Year-by-Year Projection (First 10 Years)</h4>
          <p className="mb-4 md:mb-6 text-[10px] font-semibold text-slate-500">▲ Highlighted row = payback year (Scroll right to see more →)</p>
          
          <div className="w-full overflow-x-auto pb-2">
            <table className="w-full min-w-[700px] border-collapse text-left">
              <thead>
                <tr className="bg-[#0f2a4a] text-xs tracking-wide text-white">
                  <th className="rounded-tl-xl p-3 md:p-4 font-bold whitespace-nowrap">Yr</th>
                  <th className="p-3 md:p-4 font-bold whitespace-nowrap">Gen (MWh)</th>
                  <th className="p-3 md:p-4 font-bold whitespace-nowrap">Tier 1 (Self)</th>
                  <th className="p-3 md:p-4 font-bold whitespace-nowrap">Tier 2 (Export)</th>
                  <th className="p-3 md:p-4 font-bold whitespace-nowrap">O&M</th>
                  <th className="p-3 md:p-4 font-bold whitespace-nowrap">Year Net</th>
                  <th className="rounded-tr-xl p-3 md:p-4 font-bold whitespace-nowrap">Cumulative</th>
                </tr>
              </thead>
              <tbody className="text-xs font-semibold text-slate-700">
                {displayMetrics.cashFlow.slice(0, 10).map((row) => {
                  const reachedPayback = row.yearNumber === Math.ceil(displayMetrics.paybackYears);
                  return (
                    <tr key={row.year} className={reachedPayback ? 'border-b border-blue-100 bg-[#eff6ff]' : 'border-b border-slate-100 hover:bg-slate-50'}>
                      <td className={`p-3 md:p-4 ${reachedPayback ? 'font-bold text-[#0f2a4a]' : ''}`}>{row.yearNumber}</td>
                      <td className={`p-3 md:p-4 ${reachedPayback ? 'font-bold text-[#0f2a4a]' : ''}`}>{(row.generationKwh / 1000).toFixed(1)}</td>
                      <td className={`p-3 md:p-4 ${reachedPayback ? 'font-bold text-[#0f2a4a]' : 'text-slate-500'}`}>{formatLakhs(row.annualSavings)}</td>
                      <td className={`p-3 md:p-4 ${reachedPayback ? 'font-bold text-[#0f2a4a]' : 'text-slate-500'}`}>₹0.00L</td>
                      <td className={`p-3 md:p-4 ${reachedPayback ? 'font-bold' : ''} text-red-500`}>-{formatLakhs(row.oAndM)}</td>
                      <td className="p-3 md:p-4 font-bold text-slate-800 whitespace-nowrap">{formatLakhs(row.annualSavings - row.oAndM)}</td>
                      <td className={`flex items-center gap-2 p-3 md:p-4 font-bold whitespace-nowrap ${reachedPayback ? 'text-blue-600' : 'text-slate-500'}`}>
                        {formatLakhs(row.cumulativeSavings)}
                        {reachedPayback ? <Check size={14} className="text-blue-600 shrink-0"/> : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 6: System Information (Blue Border) */}
        <div className="mt-6 rounded-2xl border-[1.5px] border-[#38bdf8] bg-white p-4 md:p-6 shadow-sm">
          <h4 className="mb-1 text-base font-bold text-[#0f2a4a]">System Information</h4>
          <p className="mb-4 text-[10px] italic text-slate-500">Technical specifications & assumptions</p>
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {[
              ['System Life', '25 years (MNRE standard)', Wrench],
              ['CO₂ Factor', '0.706 kg/kWh - India CEA grid emission factor', Leaf],
              ['Performance Ratio', '0.75 (MNRE benchmark)', TrendingUp],
              ['Panel Degradation', '0.6%/year', Settings],
              ['Tariff Escalation', '4%/year (conservative)', Settings],
              ['Solar Data', 'NASA POWER API (power.larc.nasa.gov) - same as residential', Info],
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