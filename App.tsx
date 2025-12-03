
import React, { useState, useEffect, useRef } from 'react';
import { Profile, ProcessedRow, HistoryRecord, DashboardStats } from './types';

// Declare global variable for SheetJS loaded via CDN in index.html
declare global {
  interface Window {
    XLSX: any;
  }
}

// --- CONSTANTS & MAPS ---

const COUNTRY_CODE_MAP: Record<string, string> = {
  'Afghanistan': 'AF', 'Armenia': 'AM', 'Azerbaijan': 'AZ', 'Bahrain': 'BH',
  'Bangladesh': 'BD', 'Bhutan': 'BT', 'Brunei': 'BN', 'Cambodia': 'KH', 'Kamboja': 'KH',
  'China': 'CN', 'Tiongkok': 'CN', 'Georgia': 'GE', 'Hong Kong': 'HK',
  'India': 'IN', 'Indonesia': 'ID', 'Iran': 'IR', 'Iraq': 'IQ',
  'Israel': 'IL', 'Japan': 'JP', 'Jepang': 'JP', 'Jordan': 'JO',
  'Kazakhstan': 'KZ', 'Kuwait': 'KW', 'Kyrgyzstan': 'KG', 'Laos': 'LA',
  'Lebanon': 'LB', 'Macau': 'MO', 'Malaysia': 'MY',
  'Maldives': 'MV', 'Mongolia': 'MN', 'Myanmar': 'MM', 'Nepal': 'NP',
  'North Korea': 'KP', 'Oman': 'OM', 'Pakistan': 'PK',
  'Palestine': 'PS', 'Philippines': 'PH', 'Filipina': 'PH',
  'Qatar': 'QA', 'Saudi Arabia': 'SA', 'Arab Saudi': 'SA',
  'Singapore': 'SG', 'Singapura': 'SG', 'South Korea': 'KR', 'Korea Selatan': 'KR',
  'Sri Lanka': 'LK', 'Syria': 'SY', 'Taiwan': 'TW',
  'Tajikistan': 'TJ', 'Thailand': 'TH', 'Timor-Leste': 'TL',
  'Turkey': 'TR', 'Turki': 'TR', 'Turkmenistan': 'TM',
  'United Arab Emirates': 'AE', 'Uni Emirat Arab': 'AE', 'UAE': 'AE',
  'Uzbekistan': 'UZ', 'Vietnam': 'VN', 'Yemen': 'YE',
  'Albania': 'AL', 'Andorra': 'AD', 'Austria': 'AT', 'Belarus': 'BY',
  'Belgium': 'BE', 'Bosnia and Herzegovina': 'BA', 'Bulgaria': 'BG', 'Croatia': 'HR',
  'Cyprus': 'CY', 'Czech Republic': 'CZ', 'Denmark': 'DK', 'Estonia': 'EE',
  'Finland': 'FI', 'France': 'FR', 'Germany': 'DE', 'Greece': 'GR',
  'Hungary': 'HU', 'Iceland': 'IS', 'Ireland': 'IE', 'Italy': 'IT',
  'Kosovo': 'XK', 'Latvia': 'LV', 'Liechtenstein': 'LI', 'Lithuania': 'LT',
  'Luxembourg': 'LU', 'Malta': 'MT', 'Moldova': 'MD', 'Monaco': 'MC',
  'Montenegro': 'ME', 'Netherlands': 'NL', 'Belanda': 'NL', 'North Macedonia': 'MK',
  'Norway': 'NO', 'Poland': 'PL', 'Portugal': 'PT', 'Romania': 'RO',
  'Russia': 'RU', 'San Marino': 'SM', 'Serbia': 'RS', 'Slovakia': 'SK',
  'Slovenia': 'SI', 'Spain': 'ES', 'Sweden': 'SE', 'Switzerland': 'CH',
  'Ukraine': 'UA', 'United Kingdom': 'GB', 'Inggris Raya': 'GB', 'UK': 'GB',
  'Vatican': 'VA', 'Algeria': 'DZ', 'Angola': 'AO', 'Benin': 'BJ',
  'Botswana': 'BW', 'Burkina Faso': 'BF', 'Burundi': 'BI', 'Cameroon': 'CM',
  'Cape Verde': 'CV', 'Central African Republic': 'CF', 'Chad': 'TD', 'Comoros': 'KM',
  'Congo': 'CG', 'DR Congo': 'CD', 'Djibouti': 'DJ', 'Egypt': 'EG',
  'Equatorial Guinea': 'GQ', 'Eritrea': 'ER', 'Eswatini': 'SZ', 'Ethiopia': 'ET',
  'Gabon': 'GA', 'Gambia': 'GM', 'Ghana': 'GH', 'Guinea': 'GN',
  'Guinea-Bissau': 'GW', 'Ivory Coast': 'CI', 'Kenya': 'KE', 'Lesotho': 'LS',
  'Liberia': 'LR', 'Libya': 'LY', 'Madagascar': 'MG', 'Malawi': 'MW',
  'Mali': 'ML', 'Mauritania': 'MR', 'Mauritius': 'MU', 'Morocco': 'MA',
  'Mozambique': 'MZ', 'Namibia': 'NA', 'Niger': 'NE', 'Nigeria': 'NG',
  'Rwanda': 'RW', 'Sao Tome and Principe': 'ST', 'Senegal': 'SN', 'Seychelles': 'SC',
  'Sierra Leone': 'SL', 'Somalia': 'SO', 'South Africa': 'ZA', 'South Sudan': 'SS',
  'Sudan': 'SD', 'Tanzania': 'TZ', 'Togo': 'TG', 'Tunisia': 'TN',
  'Uganda': 'UG', 'Zambia': 'ZM', 'Zimbabwe': 'ZW',
  'Antigua and Barbuda': 'AG', 'Argentina': 'AR', 'Bahamas': 'BS',
  'Barbados': 'BB', 'Belize': 'BZ', 'Bolivia': 'BO', 'Brazil': 'BR',
  'Canada': 'CA', 'Chile': 'CL', 'Colombia': 'CO', 'Costa Rica': 'CR',
  'Cuba': 'CU', 'Dominica': 'DM', 'Dominican Republic': 'DO', 'Ecuador': 'EC',
  'El Salvador': 'SV', 'Grenada': 'GD', 'Guatemala': 'GT', 'Guyana': 'GY',
  'Haiti': 'HT', 'Honduras': 'HN', 'Jamaica': 'JM', 'Mexico': 'MX',
  'Nicaragua': 'NI', 'Panama': 'PA', 'Paraguay': 'PY', 'Peru': 'PE',
  'Suriname': 'SR', 'Saint Kitts and Nevis': 'KN', 'Saint Lucia': 'LC',
  'Saint Vincent and the Grenadines': 'VC', 'Trinidad and Tobago': 'TT',
  'United States': 'US', 'USA': 'US', 'Amerika Serikat': 'US', 'Uruguay': 'UY',
  'Venezuela': 'VE', 'Australia': 'AU', 'Fiji': 'FJ', 'Kiribati': 'KI',
  'Marshall Islands': 'MH', 'Micronesia': 'FM', 'Nauru': 'NR', 'New Zealand': 'NZ',
  'Palau': 'PW', 'Papua New Guinea': 'PG', 'Samoa': 'WS', 'Solomon Islands': 'SB',
  'Tonga': 'TO', 'Tuvalu': 'TV', 'Vanuatu': 'VU'
};

const TIMEZONE_MAP: Record<string, string> = {
  'Indonesia': 'Asia/Jakarta', 'United States': 'America/New_York', 'USA': 'America/New_York',
  'United Kingdom': 'Europe/London', 'Germany': 'Europe/Berlin', 'France': 'Europe/Paris',
  'Brazil': 'America/Sao_Paulo', 'India': 'Asia/Kolkata', 'Japan': 'Asia/Tokyo',
  'Australia': 'Australia/Sydney', 'Canada': 'America/Toronto', 'Russia': 'Europe/Moscow',
  'China': 'Asia/Shanghai', 'Singapore': 'Asia/Singapore', 'Malaysia': 'Asia/Kuala_Lumpur',
  'Thailand': 'Asia/Bangkok', 'Vietnam': 'Asia/Ho_Chi_Minh', 'Philippines': 'Asia/Manila',
  'South Korea': 'Asia/Seoul', 'Italy': 'Europe/Rome', 'Spain': 'Europe/Madrid',
  'Netherlands': 'Europe/Amsterdam', 'Switzerland': 'Europe/Zurich', 'Sweden': 'Europe/Stockholm',
  'Norway': 'Europe/Oslo', 'Denmark': 'Europe/Copenhagen', 'Belgium': 'Europe/Brussels',
  'Austria': 'Europe/Vienna', 'Poland': 'Europe/Warsaw', 'Turkey': 'Europe/Istanbul',
  'Saudi Arabia': 'Asia/Riyadh', 'UAE': 'Asia/Dubai', 'Egypt': 'Africa/Cairo',
  'South Africa': 'Africa/Johannesburg', 'Nigeria': 'Africa/Lagos', 'Kenya': 'Africa/Nairobi',
  'Argentina': 'America/Argentina/Buenos_Aires', 'Mexico': 'America/Mexico_City',
  'Colombia': 'America/Bogota', 'Chile': 'America/Santiago', 'Peru': 'America/Lima'
};

// --- HELPER FUNCTIONS ---

const formatCurrency = (val: number) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(val);
const formatDecimal = (val: number) => val.toFixed(2);
const formatPercent = (val: number) => (val * 100).toFixed(2) + '%';
const getCountryCode = (name: string) => COUNTRY_CODE_MAP[name] || name.substring(0, 2).toUpperCase();
const getTimezone = (country: string) => TIMEZONE_MAP[country] || 'UTC';

const getComparisonStatus = (current: number, previous: number, threshold: number): 'Naik' | 'Turun' | 'Sama' => {
  if (!previous) return 'Sama';
  const diff = current - previous;
  if (Math.abs(diff) < threshold) return 'Sama';
  return diff > 0 ? 'Naik' : 'Turun';
};

const getRowColorClass = (roas: number) => {
  if (roas >= 1.7) return 'bg-green-100 border-l-4 border-green-500';
  if (roas >= 1.5) return 'bg-yellow-100 border-l-4 border-yellow-500';
  if (roas > 0) return 'bg-red-100 border-l-4 border-red-500';
  return 'bg-white border-l-4 border-transparent';
};

// --- COMPONENTS ---

const StatusBadge = ({ status }: { status: 'Naik' | 'Turun' | 'Sama' }) => {
  const colors = {
    'Naik': 'bg-green-100 text-green-800 border-green-200',
    'Turun': 'bg-red-100 text-red-800 border-red-200',
    'Sama': 'bg-gray-100 text-gray-800 border-gray-200'
  };
  return <span className={`text-[10px] px-1.5 py-0.5 rounded border ${colors[status]} uppercase font-bold tracking-wider`}>{status}</span>;
};

const ComparisonCell = ({ current, prev, type, status }: { current: number, prev: number, type: 'currency' | 'percent' | 'decimal', status: 'Naik' | 'Turun' | 'Sama' }) => {
  const format = type === 'currency' ? formatCurrency : type === 'percent' ? formatPercent : formatDecimal;
  
  return (
    <div className="flex flex-col items-center justify-center text-xs">
      <div className="font-semibold text-gray-900 text-sm">{format(current)}</div>
      {prev > 0 && (
        <div className="flex items-center gap-1 mt-0.5 opacity-75">
          <span className="text-[10px] text-gray-500">{format(prev)}</span>
          <span className="text-[10px]">➡️</span>
          <StatusBadge status={status} />
        </div>
      )}
    </div>
  );
};

const HistoryChain = ({ prev2, prev1, current, type }: { prev2: number, prev1: number, current: number, type: 'currency' | 'percent' | 'decimal' }) => {
  const format = type === 'currency' ? formatCurrency : type === 'percent' ? formatPercent : formatDecimal;
  
  const getColor = (curr: number, pre: number) => {
    if (!curr || !pre) return 'text-gray-600 bg-gray-50';
    if (curr > pre) return 'text-green-700 bg-green-50 border-green-200';
    if (curr < pre) return 'text-red-700 bg-red-50 border-red-200';
    return 'text-gray-600 bg-gray-50';
  };

  return (
    <div className="flex items-center justify-center gap-1 text-[11px]">
      <span className="px-1.5 py-0.5 rounded border bg-gray-50 text-gray-500">{prev2 ? format(prev2) : '-'}</span>
      <span className="text-gray-400">→</span>
      <span className={`px-1.5 py-0.5 rounded border ${getColor(prev1, prev2)}`}>{prev1 ? format(prev1) : '-'}</span>
      <span className="text-gray-400">→</span>
      <span className={`px-1.5 py-0.5 rounded border ${getColor(current, prev1)}`}>{current ? format(current) : '-'}</span>
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  // State
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string>('');
  const [adsFile, setAdsFile] = useState<any[] | null>(null);
  const [fbFile, setFbFile] = useState<any[] | null>(null);
  const [dashboardData, setDashboardData] = useState<ProcessedRow[]>([]);
  const [historyDates, setHistoryDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('today');
  const [stats, setStats] = useState<DashboardStats>({
    totalCountries: 0, totalRevenue: 0, totalSpending: 0,
    avgROAS: 0, prevAvgROAS: 0, roasStatus: 'Sama'
  });
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [countryTimes, setCountryTimes] = useState<Record<string, string>>({});

  // Refs for file inputs
  const adsInputRef = useRef<HTMLInputElement>(null);
  const fbInputRef = useRef<HTMLInputElement>(null);

  // Initial Load
  useEffect(() => {
    const savedProfiles = localStorage.getItem('fbads_profiles');
    if (savedProfiles) {
      try {
        const parsed = JSON.parse(savedProfiles);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProfiles(parsed);
          // Set to first profile if current is empty or not in list
          setCurrentProfileId(prev => {
             // If we already have a selection that exists in the parsed list, keep it
             const exists = parsed.find((p: any) => p.id === prev);
             return exists ? prev : parsed[0].id;
          });
        } else {
          // Fallback if array is empty
          throw new Error("Invalid profiles data");
        }
      } catch (e) {
        // Corrupted data or empty: reset to default
        const defaultProfile = { id: 'default', name: 'Default', createdDate: new Date().toISOString() };
        setProfiles([defaultProfile]);
        setCurrentProfileId('default');
        localStorage.setItem('fbads_profiles', JSON.stringify([defaultProfile]));
      }
    } else {
      // No saved data
      const defaultProfile = { id: 'default', name: 'Default', createdDate: new Date().toISOString() };
      setProfiles([defaultProfile]);
      setCurrentProfileId('default');
      localStorage.setItem('fbads_profiles', JSON.stringify([defaultProfile]));
    }
  }, []);

  // Load Data when Profile Changes
  useEffect(() => {
    if (!currentProfileId) return;
    
    // Clear current view
    setAdsFile(null);
    setFbFile(null);
    setDashboardData([]);
    setSelectedDate('today');

    // Load history dates
    const historyKey = `fbads_history_${currentProfileId}`;
    const savedHistory = localStorage.getItem(historyKey);
    if (savedHistory) {
      const history: HistoryRecord[] = JSON.parse(savedHistory);
      const dates = history.map(h => h.date).sort().reverse();
      setHistoryDates(dates);
    } else {
      setHistoryDates([]);
    }
    
    // Attempt to load 'latest' data if persisted
    const latestData = localStorage.getItem(`fbads_data_${currentProfileId}`);
    if (latestData) {
      try {
        const data = JSON.parse(latestData);
        setDashboardData(data);
        calculateStats(data);
      } catch (e) {
        // Ignore parsing error
      }
    }
  }, [currentProfileId]);

  // Clock Ticker
  useEffect(() => {
    const updateTimes = () => {
      if (dashboardData.length === 0) return;
      const times: Record<string, string> = {};
      dashboardData.forEach(row => {
        const tz = getTimezone(row.country);
        try {
          times[row.country] = new Date().toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
        } catch (e) {
          times[row.country] = '--:--';
        }
      });
      setCountryTimes(times);
    };

    updateTimes();
    const interval = setInterval(updateTimes, 60000);
    return () => clearInterval(interval);
  }, [dashboardData]);

  // Actions
  const handleAddProfile = () => {
    if (!newProfileName.trim()) return;
    const newProfile = {
      id: Date.now().toString(),
      name: newProfileName,
      createdDate: new Date().toISOString()
    };
    const updated = [...profiles, newProfile];
    setProfiles(updated);
    localStorage.setItem('fbads_profiles', JSON.stringify(updated));
    setCurrentProfileId(newProfile.id);
    setNewProfileName('');
    setShowAddProfile(false);
  };

  const handleDeleteProfile = () => {
    const targetId = currentProfileId;
    
    // 1. Validation: Prevent deleting default or empty selection
    if (!targetId || targetId === 'default') {
      alert("Profile Default tidak dapat dihapus.");
      return;
    }
    
    // 2. Confirmation
    if (!window.confirm("Apakah anda yakin ingin menghapus profile ini?\n\nSemua data history akan hilang permanen.")) {
      return;
    }
    
    try {
      // 3. Functional state update to ensure we filter from the latest state
      setProfiles(prevProfiles => {
        // Use String() conversion to prevent type mismatch errors (number vs string IDs)
        const updatedProfiles = prevProfiles.filter(p => String(p.id) !== String(targetId));
        
        // Safety check: ensure at least default exists
        if (updatedProfiles.length === 0) {
           updatedProfiles.push({ id: 'default', name: 'Default', createdDate: new Date().toISOString() });
        }
        
        // 4. Update LocalStorage
        localStorage.setItem('fbads_profiles', JSON.stringify(updatedProfiles));
        
        // 5. Cleanup Storage for deleted profile
        localStorage.removeItem(`fbads_history_${targetId}`);
        localStorage.removeItem(`fbads_data_${targetId}`);

        // 6. Calculate Next ID inside the update to be atomic
        // Prefer 'default' if it exists, otherwise the first available
        const defaultProf = updatedProfiles.find(p => p.id === 'default');
        const nextId = defaultProf ? defaultProf.id : updatedProfiles[0].id;
        
        // Update selection state immediately
        setCurrentProfileId(String(nextId));
        
        return updatedProfiles;
      });

    } catch (e) {
      console.error("Delete failed", e);
      alert("Terjadi kesalahan saat menghapus profile.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'ads' | 'fb') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = window.XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = window.XLSX.utils.sheet_to_json(ws, { header: 1 }); // Array of arrays
        
        if (type === 'ads') setAdsFile(data);
        else setFbFile(data);
      } catch (e) {
        alert("Error reading file. Please make sure it is a valid Excel or CSV file.");
      }
      setLoading(false);
    };
    reader.readAsBinaryString(file);
  };

  const processData = () => {
    if (!adsFile || !fbFile) {
      alert("Silakan upload file Ads dan FB terlebih dahulu.");
      return;
    }
    setLoading(true);

    const fbMap: Record<string, { spending: number, clicks: number, cpc: number }> = {};
    // Skip header row
    for (let i = 1; i < fbFile.length; i++) {
      const row = fbFile[i];
      if (!row || row.length === 0) continue;
      const countryCodeRaw = row[0] ? String(row[0]).trim().toUpperCase() : '';
      if (!countryCodeRaw) continue;
      
      fbMap[countryCodeRaw] = {
        spending: parseFloat(row[1]) || 0,
        clicks: parseFloat(row[2]) || 0,
        cpc: parseFloat(row[3]) || 0
      };
    }

    const adsMap: Record<string, { country: string, views: number, ctr: number, cpc: number, estimated: number }> = {};
    for (let i = 1; i < adsFile.length; i++) {
      const row = adsFile[i];
      if (!row || row.length === 0) continue;
      const countryName = row[0];
      if (!countryName) continue;
      
      const code = getCountryCode(countryName);
      adsMap[code] = {
        country: countryName,
        views: parseFloat(row[1]) || 0,
        ctr: parseFloat(row[2]) || 0,
        cpc: parseFloat(row[3]) || 0,
        estimated: parseFloat(row[4]) || 0
      };
    }

    // Load History for comparison
    const historyKey = `fbads_history_${currentProfileId}`;
    const savedHistoryStr = localStorage.getItem(historyKey);
    let history: HistoryRecord[] = savedHistoryStr ? JSON.parse(savedHistoryStr) : [];
    
    // Sort history by date descending
    history.sort((a, b) => b.timestamp - a.timestamp);
    
    const prev1Data = history[0]?.rows || [];
    const prev2Data = history[1]?.rows || [];

    const prev1Map: Record<string, ProcessedRow> = {};
    prev1Data.forEach(r => prev1Map[r.countryCode] = r);
    
    const prev2Map: Record<string, ProcessedRow> = {};
    prev2Data.forEach(r => prev2Map[r.countryCode] = r);

    // Combine Data
    const results: ProcessedRow[] = [];
    
    Object.keys(fbMap).forEach(code => {
      const fb = fbMap[code];
      const ads = adsMap[code];
      
      // If we have matching Ads data for this FB country
      if (ads) {
        const roas = fb.spending > 0 ? ads.estimated / fb.spending : 0;
        
        // Comparisons
        const p1 = prev1Map[code] || ({} as Partial<ProcessedRow>);
        const p2 = prev2Map[code] || ({} as Partial<ProcessedRow>);

        const ctrStatus = getComparisonStatus(ads.ctr, p1.pageCTR || 0, 0.001);
        const cpcIdrStatus = getComparisonStatus(ads.cpc, p1.cpcIdr || 0, 1);
        const roasStatus = getComparisonStatus(roas, p1.roas || 0, 0.01);
        const cpcFbStatus = getComparisonStatus(fb.cpc, p1.cpcFb || 0, 1);
        
        // Action Label
        let actionLabel = '';
        if (roasStatus === 'Naik' && roas >= 1.7) actionLabel = 'Up Budget';
        else if (roas < 1.5 || (roasStatus === 'Turun' && roas < 1.5)) actionLabel = 'Off Iklan';

        results.push({
          country: ads.country,
          countryCode: code,
          pageViews: ads.views,
          pageCTR: ads.ctr,
          cpcIdr: ads.cpc,
          estimatedIdr: ads.estimated,
          spending: fb.spending,
          clicks: fb.clicks,
          cpcFb: fb.cpc,
          roas,
          
          prev1_pageCTR: p1.pageCTR || 0,
          prev1_cpcIdr: p1.cpcIdr || 0,
          prev1_estimated: p1.estimatedIdr || 0,
          prev1_roas: p1.roas || 0,
          prev1_spending: p1.spending || 0,
          prev1_cpcFb: p1.cpcFb || 0,

          prev2_pageCTR: p2.pageCTR || 0,
          prev2_cpcIdr: p2.cpcIdr || 0,
          prev2_estimated: p2.estimatedIdr || 0,
          prev2_roas: p2.roas || 0,
          prev2_spending: p2.spending || 0,
          prev2_cpcFb: p2.cpcFb || 0,

          ctrStatus,
          cpcIdrStatus,
          roasStatus,
          cpcFbStatus,
          actionLabel
        });
      }
    });

    // Sort A-Z by Country Name
    results.sort((a, b) => a.country.localeCompare(b.country));

    // Save current data
    setDashboardData(results);
    localStorage.setItem(`fbads_data_${currentProfileId}`, JSON.stringify(results));
    calculateStats(results, history);

    // Save to History (if not exists for today)
    const todayStr = new Date().toISOString().split('T')[0];
    const existingIndex = history.findIndex(h => h.date === todayStr);
    
    const newRecord: HistoryRecord = {
      date: todayStr,
      timestamp: Date.now(),
      rows: results
    };

    let newHistory = [...history];
    if (existingIndex >= 0) {
      // Update today
      newHistory[existingIndex] = newRecord;
    } else {
      // Add new
      newHistory = [newRecord, ...history];
    }
    
    // Keep last 30 days
    if (newHistory.length > 30) newHistory = newHistory.slice(0, 30);
    
    localStorage.setItem(historyKey, JSON.stringify(newHistory));
    setHistoryDates(newHistory.map(h => h.date));
    
    setLoading(false);
  };

  const calculateStats = (data: ProcessedRow[], history: HistoryRecord[] = []) => {
    let revenue = 0;
    let spending = 0;
    
    data.forEach(r => {
      revenue += r.estimatedIdr;
      spending += r.spending;
    });

    const avgROAS = spending > 0 ? parseFloat((revenue / spending).toFixed(2)) : 0;
    
    // Previous ROAS from history
    let prevAvg = 0;
    if (history.length > 0) {
      let pRev = 0, pSpend = 0;
      data.forEach(r => {
        pRev += r.prev1_estimated;
        pSpend += r.prev1_spending;
      });
      prevAvg = pSpend > 0 ? parseFloat((pRev / pSpend).toFixed(2)) : 0;
    }

    let status: 'Sama' | 'Naik' | 'Turun' = 'Sama';
    if (Math.abs(avgROAS - prevAvg) >= 0.01) {
      status = avgROAS > prevAvg ? 'Naik' : 'Turun';
    }

    setStats({
      totalCountries: data.length,
      totalRevenue: revenue,
      totalSpending: spending,
      avgROAS,
      prevAvgROAS: prevAvg,
      roasStatus: status
    });
  };

  const handleDateFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const date = e.target.value;
    setSelectedDate(date);
    
    if (date === 'today') {
      const current = localStorage.getItem(`fbads_data_${currentProfileId}`);
      if (current) {
        const d = JSON.parse(current);
        setDashboardData(d);
        calculateStats(d);
      }
    } else {
      const historyKey = `fbads_history_${currentProfileId}`;
      const history: HistoryRecord[] = JSON.parse(localStorage.getItem(historyKey) || '[]');
      const record = history.find(h => h.date === date);
      if (record) {
        setDashboardData(record.rows);
        calculateStats(record.rows); 
      }
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-6 bg-gray-50 text-gray-800">
      <div className="max-w-[1900px] mx-auto space-y-6">
        
        {/* HEADER */}
        <header className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h1 className="text-2xl font-bold text-blue-600 mb-2">📊 FB Ads to AdSense Dashboard</h1>
          <p className="text-gray-500 text-sm">Multi-Profile • Client-Side Processing • Local History</p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium">
            <span className="bg-green-100 text-green-700 px-2 py-1 rounded border border-green-200">🟢 ROAS ≥ 1.7</span>
            <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded border border-yellow-200">🟡 1.5 - 1.69</span>
            <span className="bg-red-100 text-red-700 px-2 py-1 rounded border border-red-200">🔴 &lt; 1.5</span>
          </div>
        </header>

        {/* PROFILE & STATS */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Controls */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Active Profile</label>
              <div className="flex gap-2 mb-3">
                <select 
                  value={currentProfileId} 
                  onChange={(e) => setCurrentProfileId(e.target.value)}
                  className="flex-1 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"
                >
                  {profiles.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <button onClick={() => setShowAddProfile(true)} className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">+</button>
              </div>
              
              {showAddProfile && (
                <div className="mb-3 p-3 bg-blue-50 rounded-lg animate-in fade-in slide-in-from-top-2">
                  <input 
                    type="text" 
                    placeholder="Profile Name" 
                    className="w-full text-sm p-2 rounded border border-blue-200 mb-2"
                    value={newProfileName}
                    onChange={(e) => setNewProfileName(e.target.value)}
                  />
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => setShowAddProfile(false)} className="text-xs text-gray-500 hover:text-gray-700">Cancel</button>
                    <button onClick={handleAddProfile} className="text-xs bg-blue-600 text-white px-3 py-1 rounded">Save</button>
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mt-4">
                 <button 
                   onClick={handleDeleteProfile} 
                   disabled={currentProfileId === 'default'}
                   className={`text-xs flex items-center gap-1 ${
                     currentProfileId === 'default' 
                       ? 'text-gray-300 cursor-not-allowed' 
                       : 'text-red-500 hover:text-red-700'
                   }`}
                 >
                   🗑️ Hapus Profile
                 </button>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
               <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Date Filter</label>
               <select 
                  value={selectedDate} 
                  onChange={handleDateFilterChange}
                  className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg p-2.5"
                >
                  <option value="today">Today (Latest)</option>
                  {historyDates.map(date => (
                    <option key={date} value={date}>{date}</option>
                  ))}
                </select>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Total Countries</h3>
              <div className="text-2xl font-bold text-gray-800 mt-1">{stats.totalCountries}</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Total Revenue</h3>
              <div className="text-2xl font-bold text-green-600 mt-1">Rp {formatCurrency(stats.totalRevenue)}</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Total Spending</h3>
              <div className="text-2xl font-bold text-blue-600 mt-1">Rp {formatCurrency(stats.totalSpending)}</div>
            </div>
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between relative overflow-hidden">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wide">Avg ROAS</h3>
              <div className="flex items-end gap-2 mt-1">
                <span className="text-3xl font-bold text-gray-800">{stats.avgROAS.toFixed(2)}</span>
                {stats.prevAvgROAS > 0 && (
                   <div className="flex flex-col text-[10px] font-medium mb-1">
                     <span className="text-gray-400">Prev: {stats.prevAvgROAS}</span>
                     <span className={`${stats.roasStatus === 'Naik' ? 'text-green-500' : stats.roasStatus === 'Turun' ? 'text-red-500' : 'text-gray-500'}`}>
                       {stats.roasStatus === 'Naik' ? '▲' : stats.roasStatus === 'Turun' ? '▼' : '−'} {stats.roasStatus}
                     </span>
                   </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* UPLOAD SECTION (Only visible on Today view) */}
        {selectedDate === 'today' && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-sm font-bold text-gray-700 uppercase mb-4">📂 Upload New Data</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Ads Report (Excel/CSV)</label>
                <div className="flex gap-2">
                   <input 
                      type="file" 
                      ref={adsInputRef}
                      accept=".csv, .xlsx, .xls"
                      onChange={(e) => handleFileUpload(e, 'ads')}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                </div>
                {adsFile && <span className="text-[10px] text-green-600 font-medium mt-1 block">✓ Loaded {adsFile.length} rows</span>}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">FB Ads Report (Excel/CSV)</label>
                <div className="flex gap-2">
                   <input 
                      type="file" 
                      ref={fbInputRef}
                      accept=".csv, .xlsx, .xls"
                      onChange={(e) => handleFileUpload(e, 'fb')}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                </div>
                {fbFile && <span className="text-[10px] text-green-600 font-medium mt-1 block">✓ Loaded {fbFile.length} rows</span>}
              </div>

              <button 
                onClick={processData}
                disabled={loading || !adsFile || !fbFile}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg shadow-sm transition-colors flex justify-center items-center gap-2"
              >
                {loading ? 'Processing...' : '⚡ Calculate & Update Dashboard'}
              </button>
            </div>
          </div>
        )}

        {/* MAIN TABLE */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-center">
             <h2 className="font-semibold text-sm tracking-wide">
               📊 {selectedDate === 'today' ? 'Latest Dashboard Result' : `Archive: ${selectedDate}`}
             </h2>
             <span className="text-xs bg-white/20 px-2 py-1 rounded">
               {dashboardData.length} Rows
             </span>
          </div>
          
          <div className="overflow-x-auto scrollbar-thin max-h-[800px]">
            <table className="w-full text-sm border-collapse">
              <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="p-3 border-b text-left">Country</th>
                  <th className="p-3 border-b text-center w-24">Page CTR</th>
                  <th className="p-3 border-b text-center w-24">Page View</th>
                  <th className="p-3 border-b text-center w-32">AdSense CPC</th>
                  <th className="p-3 border-b text-right w-32">Estimated</th>
                  <th className="p-3 border-b text-center w-24 bg-blue-50/50">ROAS</th>
                  <th className="p-3 border-b text-right w-32">Spending</th>
                  <th className="p-3 border-b text-center w-24">Clicks</th>
                  <th className="p-3 border-b text-center w-32">FB CPC</th>
                  <th className="p-3 border-b text-center w-16">Code</th>
                </tr>
              </thead>
              <tbody>
                {dashboardData.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-gray-400">
                      No data available. Upload files to generate dashboard.
                    </td>
                  </tr>
                ) : (
                  dashboardData.map((row, idx) => (
                    <tr key={idx} className={`hover:bg-gray-50 transition-colors border-b last:border-0 ${getRowColorClass(row.roas)}`}>
                      <td className="p-3">
                        <div className="font-medium text-gray-900">{row.country}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-mono">
                            {countryTimes[row.country] || '--:--'}
                          </span>
                          {row.actionLabel && (
                            <span className={`text-[9px] px-1.5 py-0.5 rounded text-white font-bold uppercase ${
                              row.actionLabel === 'Up Budget' ? 'bg-green-500' : 'bg-red-500'
                            }`}>
                              {row.actionLabel}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <ComparisonCell current={row.pageCTR} prev={row.prev1_pageCTR} type="percent" status={row.ctrStatus} />
                      </td>
                      <td className="p-3 text-center text-gray-600 font-mono text-xs">
                        {formatCurrency(row.pageViews)}
                      </td>
                      <td className="p-3 text-center">
                        <ComparisonCell current={row.cpcIdr} prev={row.prev1_cpcIdr} type="currency" status={row.cpcIdrStatus} />
                      </td>
                      <td className="p-3 text-right font-medium text-green-700">
                         <div className="text-xs text-gray-400 mb-0.5">Rp</div>
                         {formatCurrency(row.estimatedIdr)}
                      </td>
                      <td className="p-3 text-center bg-blue-50/30">
                        <ComparisonCell current={row.roas} prev={row.prev1_roas} type="decimal" status={row.roasStatus} />
                      </td>
                      <td className="p-3 text-right font-medium text-blue-700">
                         <div className="text-xs text-gray-400 mb-0.5">Rp</div>
                         {formatCurrency(row.spending)}
                      </td>
                      <td className="p-3 text-center text-gray-600 font-mono text-xs">
                        {formatCurrency(row.clicks)}
                      </td>
                      <td className="p-3 text-center">
                        <ComparisonCell current={row.cpcFb} prev={row.prev1_cpcFb} type="currency" status={row.cpcFbStatus} />
                      </td>
                      <td className="p-3 text-center text-xs text-gray-400 font-mono">
                        {row.countryCode}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3-LEVEL HISTORY TABLE */}
        {dashboardData.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-4 bg-gray-800 text-white">
               <h2 className="font-semibold text-sm tracking-wide">
                 ⏮️ 3-Level History (Prev 2 → Prev 1 → Current)
               </h2>
             </div>
             <div className="overflow-x-auto scrollbar-thin max-h-[600px]">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-gray-50 text-gray-500 text-xs font-bold uppercase sticky top-0 z-10">
                  <tr>
                    <th className="p-3 border-b text-left">Country</th>
                    <th className="p-3 border-b text-center">Page CTR History</th>
                    <th className="p-3 border-b text-center">CPC (AdSense) History</th>
                    <th className="p-3 border-b text-center">ROAS History</th>
                    <th className="p-3 border-b text-center">CPC (FB) History</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {dashboardData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="p-3 font-medium text-gray-700">{row.country}</td>
                      <td className="p-3"><HistoryChain prev2={row.prev2_pageCTR} prev1={row.prev1_pageCTR} current={row.pageCTR} type="percent" /></td>
                      <td className="p-3"><HistoryChain prev2={row.prev2_cpcIdr} prev1={row.prev1_cpcIdr} current={row.cpcIdr} type="currency" /></td>
                      <td className="p-3"><HistoryChain prev2={row.prev2_roas} prev1={row.prev1_roas} current={row.roas} type="decimal" /></td>
                      <td className="p-3"><HistoryChain prev2={row.prev2_cpcFb} prev1={row.prev1_cpcFb} current={row.cpcFb} type="currency" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
             </div>
          </div>
        )}

      </div>
    </div>
  );
}
