import React from 'react';
import { Buyer, RFQ, Exporter, CRMDeal } from '../types';
import { Globe, Leaf, TrendingUp, DollarSign, Briefcase, Award, ShieldAlert } from 'lucide-react';

interface Props {
  buyers: Buyer[];
  rfqs: RFQ[];
  exporters: Exporter[];
  deals: CRMDeal[];
  onNavigate: (tab: string) => void;
}

export default function DashboardOverview({ buyers, rfqs, exporters, deals, onNavigate }: Props) {
  const activeRfqs = rfqs.filter(r => r.status === 'active');
  const verifiedExporters = exporters.filter(e => e.verificationBadge);
  
  const totalCapacity = exporters.reduce((acc, curr) => acc + curr.annualCapacityTons, 0);
  const projectedCommission = deals.reduce((acc, curr) => {
    if (curr.stage !== 'lost') {
      return acc + curr.commissionEarnedUsd;
    }
    return acc;
  }, 0);

  // Active Alerts across East Africa
  const marketAlerts = [
    { id: 1, type: 'weather', text: 'Rainfall anomaly detected in Southern Highlands (Tanzania). Avocado harvest delayed by 2 weeks.', severity: 'medium' },
    { id: 2, type: 'demand', text: 'European Union spice importers reporting 15% increase in demand for premium Dried Bird Eye Chilli.', severity: 'high' },
    { id: 3, type: 'tariff', text: 'Kenya issues new phytosanitary export certificate guidelines for fresh avocados to China.', severity: 'low' },
  ];

  // Map representation data
  const regions = [
    { name: "Tanzania", cities: "Dar es Salaam, Moshi", mainCrops: ["Cashew", "Avocado", "Ginger", "Chilli"] },
    { name: "Kenya", cities: "Nairobi, Thika, Mombasa", mainCrops: ["Avocado", "Macadamia", "Coffee"] },
    { name: "Uganda", cities: "Kampala, Kasese", mainCrops: ["Sesame", "Ginger", "Chilli"] },
    { name: "Ethiopia", cities: "Addis Ababa, Sidamo", mainCrops: ["Coffee", "Sesame"] },
    { name: "Rwanda", cities: "Kigali", mainCrops: ["Specialty Coffee", "Avocado"] },
    { name: "Somalia", cities: "Mogadishu, Bosaso", mainCrops: ["Frankincense"] },
    { name: "Malawi", cities: "Lilongwe", mainCrops: ["Macadamia", "Sesame"] },
    { name: "Mozambique", cities: "Nacala, Beira", mainCrops: ["Cashew", "Sesame"] },
  ];

  return (
    <div className="space-y-6" id="dashboard-overview">
      {/* Premium Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-sans">Agricultural Trade Intelligence Hub</h1>
          <p className="text-slate-500 text-sm mt-1">
            Real-time B2B insights, meteorological crop monitoring, and verified global sourcing for East African exporters.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-3 text-xs text-slate-600 font-mono bg-white p-2.5 border border-slate-200 rounded-lg shadow-sm">
          <span>SERVER TIME: 2026-07-18</span>
          <span className="text-emerald-600 font-semibold">● LIVE PIPELINE</span>
        </div>
      </div>

      {/* Primary KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div 
          onClick={() => onNavigate('buyers')}
          className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-emerald-500 hover:shadow transition cursor-pointer group"
          id="kpi-buyers"
        >
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">Verified Sourcing Buyers</span>
            <Globe className="h-5 w-5 text-slate-400 group-hover:text-emerald-600 transition" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">{buyers.length}</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-mono font-bold">100% Genuine</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Active international food importers in database.</p>
        </div>

        <div 
          onClick={() => onNavigate('rfqs')}
          className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-amber-500 hover:shadow transition cursor-pointer group"
          id="kpi-rfqs"
        >
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">Open B2B RFQs</span>
            <Leaf className="h-5 w-5 text-slate-400 group-hover:text-amber-600 transition" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">{activeRfqs.length}</span>
            <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-mono font-bold">High Margin</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Verified contracts requesting immediate shipment.</p>
        </div>

        <div 
          onClick={() => onNavigate('suppliers')}
          className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-slate-400 hover:shadow transition cursor-pointer group"
          id="kpi-capacity"
        >
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">Agri Exporter Capacity</span>
            <Award className="h-5 w-5 text-slate-400 group-hover:text-emerald-500 transition" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">{totalCapacity.toLocaleString()}</span>
            <span className="text-xs text-slate-500 font-mono">Tons / Yr</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">{exporters.length} registered exporter cooperatives.</p>
        </div>

        <div 
          onClick={() => onNavigate('crm')}
          className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-emerald-500 hover:shadow transition cursor-pointer group"
          id="kpi-commission"
        >
          <div className="flex justify-between items-center text-slate-400">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">Commission Pipeline</span>
            <DollarSign className="h-5 w-5 text-slate-400 group-hover:text-emerald-600 transition" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900 tracking-tight">${projectedCommission.toLocaleString()}</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-mono font-bold">Platform Fee</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">Estimated 2% commission on pending deal values.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Market Alerts Column */}
        <div className="lg:col-span-1 bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <ShieldAlert className="text-amber-500 h-5 w-5" />
            <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase tracking-wider text-xs">Active Market Anomalies</h3>
          </div>
          <div className="space-y-3">
            {marketAlerts.map(alert => (
              <div 
                key={alert.id} 
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  alert.severity === 'high' 
                    ? 'bg-red-50 border-red-100 text-red-900' 
                    : alert.severity === 'medium'
                    ? 'bg-amber-50 border-amber-100 text-amber-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <div className="font-mono font-bold uppercase tracking-wider mb-1 text-[9px] opacity-80">
                  {alert.severity} PRIORITY
                </div>
                {alert.text}
              </div>
            ))}
          </div>
          <div className="bg-slate-50 border border-slate-200/60 rounded-lg p-3 text-[11px] text-slate-500 leading-relaxed font-mono">
            * Alert feeds ingest satellite soil data (Copernicus) and trade news daily to analyze structural supply impacts.
          </div>
        </div>

        {/* Region & Crop Grid */}
        <div className="lg:col-span-2 bg-white border border-slate-200 p-5 rounded-xl shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <Globe className="text-emerald-600 h-5 w-5" />
              <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase tracking-wider text-xs">East Africa Crop Production Mapping</h3>
            </div>
            <span className="text-xs text-slate-500 font-mono">Regional Clusters</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {regions.map((region, idx) => (
              <div key={idx} className="bg-slate-50 p-4 border border-slate-200/60 rounded-lg space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-900">{region.name}</span>
                  <span className="text-[10px] font-mono text-slate-400">{region.cities}</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {region.mainCrops.map((crop, cIdx) => (
                    <span 
                      key={cIdx} 
                      className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] text-slate-700 font-medium shadow-sm hover:border-emerald-500 transition"
                    >
                      {crop}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex justify-between items-center text-xs text-slate-500">
            <span>Click any module on the left rail to explore datasets.</span>
            <span className="font-mono text-[10px] text-slate-400">SOURCE: FAOSTAT / EA Agricultural Ministries</span>
          </div>
        </div>
      </div>
    </div>
  );
}
