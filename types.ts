
export interface Profile {
  id: string;
  name: string;
  createdDate: string;
}

export interface RawDataRow {
  [key: number]: any;
}

export interface ProcessedRow {
  country: string;
  countryCode: string;
  
  // AdSense Data
  pageViews: number;
  pageCTR: number;
  cpcIdr: number;
  estimatedIdr: number;
  
  // FB Data
  spending: number;
  clicks: number;
  cpcFb: number;
  
  // Calculated
  roas: number;
  
  // History Comparisons (Previous 1)
  prev1_pageCTR: number;
  prev1_cpcIdr: number;
  prev1_estimated: number;
  prev1_roas: number;
  prev1_spending: number;
  prev1_cpcFb: number;

  // History Comparisons (Previous 2)
  prev2_pageCTR: number;
  prev2_cpcIdr: number;
  prev2_estimated: number;
  prev2_roas: number;
  prev2_spending: number;
  prev2_cpcFb: number;

  // Statuses
  ctrStatus: 'Naik' | 'Turun' | 'Sama';
  cpcIdrStatus: 'Naik' | 'Turun' | 'Sama';
  roasStatus: 'Naik' | 'Turun' | 'Sama';
  cpcFbStatus: 'Naik' | 'Turun' | 'Sama';
  
  actionLabel: string;
}

export interface HistoryRecord {
  date: string;     // YYYY-MM-DD
  timestamp: number; 
  rows: ProcessedRow[];
}

export interface DashboardStats {
  totalCountries: number;
  totalRevenue: number;
  totalSpending: number;
  avgROAS: number;
  prevAvgROAS: number;
  roasStatus: 'Naik' | 'Turun' | 'Sama';
}
