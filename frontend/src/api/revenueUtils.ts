import { RevenueShareRule, RevenueServiceScope, RevenueStakeholderType, SponsorScheme, SponsorSchemeCategory } from '../types';

export const SCHEME_CATEGORY_META: Record<
  SponsorSchemeCategory,
  { label: string; badgeClass: string }
> = {
  GovtScheme: {
    label: 'Govt Scheme',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200'
  },
  NGOScheme: {
    label: 'NGO Scheme',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  CorporateCSR: {
    label: 'Corporate CSR',
    badgeClass: 'bg-blue-50 text-[#1672B9] border-blue-200'
  },
  InsuranceGrant: {
    label: 'Insurance Grant',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  ClinicCharity: {
    label: 'Clinic Charity',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200'
  }
};

export function calculateSchemeCoverage(scheme: SponsorScheme, grossTariffInr: number) {
  const gross = Math.max(0, Number(grossTariffInr) || 0);
  const rawSubsidy = (gross * Math.min(100, Math.max(0, Number(scheme.patientSubsidyPercent) || 0))) / 100;
  const cappedSubsidy = scheme.maxCoverageCapInr > 0 ? Math.min(rawSubsidy, scheme.maxCoverageCapInr) : rawSubsidy;
  const patientSubsidyAmount = Math.round(cappedSubsidy * 100) / 100;
  const patientPayableAmount = Math.max(0, Math.round((gross - patientSubsidyAmount) * 100) / 100);

  const rawSponsorPayment = (gross * Math.min(100, Math.max(0, Number(scheme.sponsorPaymentPercent) || 0))) / 100;
  const cappedSponsorPayment = scheme.maxCoverageCapInr > 0 ? Math.min(rawSponsorPayment, scheme.maxCoverageCapInr) : rawSponsorPayment;
  const sponsorCoveredAmount = Math.round(cappedSponsorPayment * 100) / 100;

  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    gross,
    patientSubsidyAmount,
    patientPayableAmount,
    sponsorCoveredAmount,
    doctorPayout: round2((sponsorCoveredAmount * (scheme.doctorSharePercent || 0)) / 100),
    hospitalPayout: round2((sponsorCoveredAmount * (scheme.hospitalSharePercent || 0)) / 100),
    diagnosticCentrePayout: round2((sponsorCoveredAmount * (scheme.diagnosticCentreSharePercent || 0)) / 100),
    platformFeePayout: round2((sponsorCoveredAmount * (scheme.platformFeePercent || 0)) / 100)
  };
}

export const STAKEHOLDER_META: Record<
  RevenueStakeholderType,
  { label: string; badgeClass: string; cardAccent: string }
> = {
  Doctor: {
    label: 'Doctor / Clinician',
    badgeClass: 'bg-blue-50 text-[#1672B9] border-blue-200',
    cardAccent: 'border-l-[#1672B9]'
  },
  Hospital: {
    label: 'Hospital / Clinic',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    cardAccent: 'border-l-indigo-600'
  },
  DiagnosticCentre: {
    label: 'Diagnostic Centre (Tests)',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    cardAccent: 'border-l-amber-500'
  },
  PlatformFee: {
    label: 'Platform Fee',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    cardAccent: 'border-l-[#09234B]'
  },
  Other: {
    label: 'Other / Referral Partner',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    cardAccent: 'border-l-purple-600'
  }
};

export const SCOPE_LABELS: Record<RevenueServiceScope, string> = {
  Consultation: 'Consultations Only',
  DiagnosticTest: 'Diagnostic Tests Only',
  Therapy: 'Therapy / CBT Only',
  All: 'All Clinical Revenues'
};

export interface RevenueSplitLineItem {
  rule: RevenueShareRule;
  applicableBase: number;
  calculatedPayout: number;
}

export interface RevenueBreakdownSummary {
  grossTotal: number;
  consultationGross: number;
  diagnosticTestGross: number;
  therapyGross: number;
  totalAllocated: number;
  netClinicRetained: number;
  lineItems: RevenueSplitLineItem[];
  byStakeholder: Record<RevenueStakeholderType, number>;
}

export function calculateRevenueBreakdown(
  rules: RevenueShareRule[],
  inputs: {
    consultationGross: number;
    diagnosticTestGross: number;
    therapyGross?: number;
    consultationCount?: number;
    diagnosticTestCount?: number;
    therapyCount?: number;
  }
): RevenueBreakdownSummary {
  const consultationGross = Math.round(Math.max(0, Number(inputs.consultationGross) || 0) * 100) / 100;
  const diagnosticTestGross = Math.round(Math.max(0, Number(inputs.diagnosticTestGross) || 0) * 100) / 100;
  const therapyGross = Math.round(Math.max(0, Number(inputs.therapyGross) || 0) * 100) / 100;
  const grossTotal = Math.round((consultationGross + diagnosticTestGross + therapyGross) * 100) / 100;

  const consultationCount = inputs.consultationCount ?? (consultationGross > 0 ? 1 : 0);
  const diagnosticTestCount = inputs.diagnosticTestCount ?? (diagnosticTestGross > 0 ? 1 : 0);
  const therapyCount = inputs.therapyCount ?? (therapyGross > 0 ? 1 : 0);
  const totalTxCount = Math.max(consultationCount, diagnosticTestCount, therapyCount);

  const byStakeholder: Record<RevenueStakeholderType, number> = {
    Doctor: 0,
    Hospital: 0,
    DiagnosticCentre: 0,
    PlatformFee: 0,
    Other: 0
  };

  const activeRules = (rules || []).filter((r) => r.isActive);
  const lineItems: RevenueSplitLineItem[] = activeRules.map((rule) => {
    let applicableBase = 0;
    let txCountForScope = 0;

    if (rule.serviceScope === 'Consultation') {
      applicableBase = consultationGross;
      txCountForScope = consultationCount;
    } else if (rule.serviceScope === 'DiagnosticTest') {
      applicableBase = diagnosticTestGross;
      txCountForScope = diagnosticTestCount;
    } else if (rule.serviceScope === 'Therapy') {
      applicableBase = therapyGross;
      txCountForScope = therapyCount;
    } else {
      applicableBase = grossTotal;
      txCountForScope = totalTxCount;
    }

    const payout =
      rule.allocationType === 'FixedAmount'
        ? Math.min(applicableBase, rule.shareValue * txCountForScope)
        : (applicableBase * rule.shareValue) / 100;

    const roundedPayout = Math.round(payout * 100) / 100;
    const key: RevenueStakeholderType = byStakeholder[rule.stakeholderType] !== undefined ? rule.stakeholderType : 'Other';
    byStakeholder[key] = Math.round((byStakeholder[key] + roundedPayout) * 100) / 100;

    return {
      rule,
      applicableBase,
      calculatedPayout: roundedPayout
    };
  });

  const totalAllocated = Math.round(lineItems.reduce((sum, li) => sum + li.calculatedPayout, 0) * 100) / 100;
  const netClinicRetained = Math.round((grossTotal - totalAllocated) * 100) / 100;

  return {
    grossTotal,
    consultationGross,
    diagnosticTestGross,
    therapyGross,
    totalAllocated,
    netClinicRetained,
    lineItems,
    byStakeholder
  };
}
