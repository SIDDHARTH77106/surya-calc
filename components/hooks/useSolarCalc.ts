'use client';

import { useMemo, useState } from 'react';

export type SolarSegment = 'residential' | 'commercial';

export type SolarInputs = {
  state: string;
  systemSizeKw: string;
  monthlyConsumptionKwh: string;
  monthlyBillRs: string;
  costPerKwRs: string;
  peakSunHours: string;
  selfConsumptionPercent: string;
  tariffRs: string;
  exportRateRs: string;
  oAndMPercent: string;
};

export type CashFlowRow = {
  year: string;
  yearNumber: number;
  generationKwh: number;
  annualSavings: number;
  cumulativeSavings: number;
  oAndM: number;
  isPayback: boolean;
};

export type SolarMetrics = {
  systemSizeKw: number;
  grossCost: number;
  centralSubsidy: number;
  stateSubsidy: number;
  totalSubsidy: number;
  netCost: number;
  yearOneGenerationKwh: number;
  yearOneSavings: number;
  monthlySavings: number;
  lifetimeSavings: number;
  paybackYears: number;
  coveragePercent: number;
  roiPercent: number;
  co2TonnesPerYear: number;
  co2TonnesLifetime: number;
  treesEquivalent: number;
  selfConsumedSavings: number;
  exportCredit: number;
  oAndMYearOne: number;
  cashFlow: CashFlowRow[];
};

const DEFAULTS = {
  residential: {
    costPerKwRs: 57000,
    peakSunHours: 5.2,
    tariffRs: 7.5,
    exportRateRs: 0,
    selfConsumptionPercent: 95,
    oAndMPercent: 0,
    tariffEscalation: 0.05,
  },
  commercial: {
    costPerKwRs: 45000,
    peakSunHours: 5.2,
    tariffRs: 7.5,
    exportRateRs: 0,
    selfConsumptionPercent: 80,
    oAndMPercent: 1,
    tariffEscalation: 0.04,
  },
} satisfies Record<SolarSegment, Record<string, number>>;

const PERFORMANCE_RATIO = 0.75;
const PANEL_DEGRADATION = 0.006;
const CO2_KG_PER_KWH = 0.706;
const TREE_TONNES_25Y = 0.0214;
const SYSTEM_LIFE_YEARS = 25;

const emptyInputs: SolarInputs = {
  state: '',
  systemSizeKw: '',
  monthlyConsumptionKwh: '',
  monthlyBillRs: '',
  costPerKwRs: '',
  peakSunHours: '',
  selfConsumptionPercent: '',
  tariffRs: '',
  exportRateRs: '',
  oAndMPercent: '',
};

function toNumber(value: string): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function positiveOrDefault(value: string, fallback: number): number {
  return toNumber(value) ?? fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function calculateCentralSubsidy(systemSizeKw: number): number {
  const eligibleKw = Math.min(systemSizeKw, 3);
  const firstTwoKw = Math.min(eligibleKw, 2) * 30000;
  const thirdKw = Math.max(eligibleKw - 2, 0) * 18000;
  return Math.round(firstTwoKw + thirdKw);
}

function buildMetrics(segment: SolarSegment, inputs: SolarInputs): SolarMetrics | null {
  const defaults = DEFAULTS[segment];
  const consumption = toNumber(inputs.monthlyConsumptionKwh);
  const enteredSystemSize = toNumber(inputs.systemSizeKw);
  const systemSizeKw = enteredSystemSize ?? (consumption ? consumption / 120 : null);

  if (!systemSizeKw) {
    return null;
  }

  const costPerKw = positiveOrDefault(inputs.costPerKwRs, defaults.costPerKwRs);
  const peakSunHours = positiveOrDefault(inputs.peakSunHours, defaults.peakSunHours);
  const selfConsumptionPercent = clamp(
    positiveOrDefault(inputs.selfConsumptionPercent, defaults.selfConsumptionPercent),
    0,
    100,
  );
  const tariff = positiveOrDefault(inputs.tariffRs, defaults.tariffRs);
  const exportRate = Math.max(Number(inputs.exportRateRs || defaults.exportRateRs), 0);
  const oAndMPercent = clamp(positiveOrDefault(inputs.oAndMPercent, defaults.oAndMPercent), 0, 5);

  const baseCost = systemSizeKw * costPerKw;
  const grossCost = segment === 'commercial' ? baseCost * 1.05 : baseCost;
  const centralSubsidy = segment === 'residential' ? calculateCentralSubsidy(systemSizeKw) : 0;
  const stateSubsidy = 0;
  const totalSubsidy = centralSubsidy + stateSubsidy;
  const netCost = Math.max(grossCost - totalSubsidy, 0);
  const yearOneGenerationKwh = systemSizeKw * peakSunHours * 365 * PERFORMANCE_RATIO;
  const selfUseRatio = selfConsumptionPercent / 100;
  const oAndMYearOne = grossCost * (oAndMPercent / 100);

  let cumulativeSavings = 0;
  let paybackYears = SYSTEM_LIFE_YEARS;

  const cashFlow = Array.from({ length: SYSTEM_LIFE_YEARS }, (_, index) => {
    const yearNumber = index + 1;
    const generationKwh = yearOneGenerationKwh * (1 - PANEL_DEGRADATION) ** index;
    const escalatedTariff = tariff * (1 + defaults.tariffEscalation) ** index;
    const selfConsumedSavings = generationKwh * selfUseRatio * escalatedTariff;
    const exportCredit = generationKwh * (1 - selfUseRatio) * exportRate;
    const oAndM = oAndMYearOne * (1 + defaults.tariffEscalation) ** index;
    const annualSavings = Math.max(selfConsumedSavings + exportCredit - oAndM, 0);

    cumulativeSavings += annualSavings;

    if (cumulativeSavings >= netCost && paybackYears === SYSTEM_LIFE_YEARS) {
      paybackYears = yearNumber;
    }

    return {
      year: `Y${yearNumber}`,
      yearNumber,
      generationKwh,
      annualSavings,
      cumulativeSavings,
      oAndM,
      isPayback: cumulativeSavings <= netCost,
    };
  });

  const firstYear = cashFlow[0];
  const monthlyBill = toNumber(inputs.monthlyBillRs);
  const estimatedConsumption = consumption ?? (monthlyBill ? monthlyBill / tariff : null);
  const annualConsumption = estimatedConsumption ? estimatedConsumption * 12 : yearOneGenerationKwh;
  const co2TonnesPerYear = (yearOneGenerationKwh * CO2_KG_PER_KWH) / 1000;
  const co2TonnesLifetime = co2TonnesPerYear * SYSTEM_LIFE_YEARS;
  const lifetimeSavings = cashFlow[SYSTEM_LIFE_YEARS - 1]?.cumulativeSavings ?? 0;

  return {
    systemSizeKw: round(systemSizeKw, 2),
    grossCost: Math.round(grossCost),
    centralSubsidy,
    stateSubsidy,
    totalSubsidy,
    netCost: Math.round(netCost),
    yearOneGenerationKwh: Math.round(yearOneGenerationKwh),
    yearOneSavings: Math.round(firstYear.annualSavings),
    monthlySavings: Math.round(firstYear.annualSavings / 12),
    lifetimeSavings: Math.round(lifetimeSavings),
    paybackYears,
    coveragePercent: Math.round(clamp((yearOneGenerationKwh / annualConsumption) * 100, 0, 100)),
    roiPercent: Math.round(netCost > 0 ? ((lifetimeSavings - netCost) / netCost) * 100 : 0),
    co2TonnesPerYear: round(co2TonnesPerYear, 1),
    co2TonnesLifetime: round(co2TonnesLifetime, 1),
    treesEquivalent: Math.round(co2TonnesLifetime / TREE_TONNES_25Y),
    selfConsumedSavings: Math.round(yearOneGenerationKwh * selfUseRatio * tariff),
    exportCredit: Math.round(yearOneGenerationKwh * (1 - selfUseRatio) * exportRate),
    oAndMYearOne: Math.round(oAndMYearOne),
    cashFlow,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatLakhs(value: number): string {
  return `₹${(value / 100000).toFixed(1)}L`;
}

export function useSolarCalc(segment: SolarSegment) {
  const [inputs, setInputs] = useState<SolarInputs>(emptyInputs);
  const [hasCalculated, setHasCalculated] = useState(false);
  const [metrics, setMetrics] = useState<SolarMetrics | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manualSystemSize, setManualSystemSize] = useState(false);

  const defaults = useMemo(() => DEFAULTS[segment], [segment]);

  function updateInput(field: keyof SolarInputs, value: string) {
    setInputs((current) => {
      const next = { ...current, [field]: value };

      if (field === 'systemSizeKw') {
        setManualSystemSize(value.trim().length > 0);
      }

      if (field === 'monthlyConsumptionKwh' && !manualSystemSize) {
        const consumption = toNumber(value);
        next.systemSizeKw = consumption ? round(consumption / 120, 2).toString() : '';
      }

      return next;
    });
    setHasCalculated(false);
    setError(null);
  }

  function calculate() {
    const nextMetrics = buildMetrics(segment, inputs);

    if (!nextMetrics) {
      setError('Enter either System Size or Monthly Consumption to calculate ROI.');
      setHasCalculated(false);
      return;
    }

    setMetrics(nextMetrics);
    setHasCalculated(true);
    setError(null);
  }

  return {
    inputs,
    defaults,
    metrics,
    hasCalculated,
    error,
    updateInput,
    calculate,
  };
}
