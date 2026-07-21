import React, { useState } from 'react';
import { Buyer } from '../types';
import { Search, Globe, Filter, Star, Plus, Phone, Mail, Award, Download, ArrowUpRight } from 'lucide-react';

interface Props {
  buyers: Buyer[];
  onAddDeal: (buyerId: string, buyerName: string, dealName: string, value: number, commissionRate: number) => void;
}

export default function BuyersDatabase({ buyers, onAddDeal }: Props) {
  const [search, setSearch] = useState('');
  const [productFilter, setProductFilter] = useState('All');
  const [countryFilter, setCountryFilter] = useState('All');
  const [selectedBuyerForDeal, setSelectedBuyerForDeal] = useState<Buyer | null>(null);

  // New Deal State
  const [dealName, setDealName] = useState('');
  const [contractValue, setContractValue] = useState(150000);
  const [commissionRate, setCommissionRate] = useState(2.0);

  // Lists of available commodities & countries in current buyer set
  const commodities = ["All", ...Array.from(new Set(buyers.flatMap(b => b.productInterests)))];
  const countries = ["All", ...Array.from(new Set(buyers.map(b => b.country)))];

  const filteredBuyers = buyers.filter(b => {
    const matchesSearch = b.companyName.toLowerCase().includes(search.toLowerCase()) || 
                          b.contactPerson.toLowerCase().includes(search.toLowerCase()) ||
                          b.country.toLowerCase().includes(search.toLowerCase());
    
    const matchesProduct = productFilter === 'All' || b.productInterests.includes(productFilter);
    const matchesCountry = countryFilter === 'All' || b.country === countryFilter;

    return matchesSearch && matchesProduct && matchesCountry;
  });

  const triggerCsvExport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Company Name,Country,Website,Product Interests,Contact Person,Position,Email,Phone,Lead Score,Verification Status\n";
    
    filteredBuyers.forEach(b => {
      const row = [
        `"${b.companyName}"`,
        `"${b.country}"`,
        `"${b.website}"`,
        `"${b.productInterests.join('; ')}"`,
        `"${b.contactPerson}"`,
        `"${b.position}"`,
        `"${b.email}"`,
        `"${b.phone}"`,
        b.leadScore,
        b.verificationStatus
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `East_Africa_Agri_Buyers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBuyerForDeal) return;
    onAddDeal(selectedBuyerForDeal.id, selectedBuyerForDeal.companyName, dealName, contractValue, commissionRate);
    setSelectedBuyerForDeal(null);
    setDealName('');
  };

  return (
    <div className="space-y-6" id="buyers-database">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans">Global Importers Intelligence Directory</h1>
          <p className="text-slate-500 text-xs mt-1">
            Vetted bulk commodities purchasing representatives, shipping logs history, and validated email profiles.
          </p>
        </div>
        <button 
          onClick={triggerCsvExport}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-700 hover:text-slate-900 hover:border-slate-300 shadow-sm transition"
        >
          <Download className="h-4 w-4 text-slate-500" /> Export CSV Data
        </button>
      </div>

      {/* Dynamic Search & Filters */}
      <div className="bg-white p-4 border border-slate-200 rounded-xl shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search importer company, contact name, or destination..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-emerald-500 focus:bg-white transition font-sans"
          />
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {/* Product Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs">
            <Filter className="h-3 w-3 text-slate-400" />
            <select 
              value={productFilter} 
              onChange={(e) => setProductFilter(e.target.value)}
              className="bg-transparent border-none text-slate-700 focus:outline-none font-sans"
            >
              <option value="All">All Commodities</option>
              {commodities.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Country Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs">
            <Globe className="h-3 w-3 text-slate-400" />
            <select 
              value={countryFilter} 
              onChange={(e) => setCountryFilter(e.target.value)}
              className="bg-transparent border-none text-slate-700 focus:outline-none font-sans"
            >
              <option value="All">All Buying Hubs</option>
              {countries.filter(c => c !== 'All').map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Buyer Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredBuyers.length > 0 ? (
          filteredBuyers.map(buyer => (
            <div 
              key={buyer.id} 
              className="bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-400 hover:shadow shadow-sm transition space-y-4 relative overflow-hidden"
            >
              {/* Lead Score Indicator */}
              <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2 py-1 bg-emerald-50 border border-emerald-100 rounded-lg">
                <Star className="h-3.5 w-3.5 text-emerald-600 fill-emerald-600" />
                <span className="text-xs font-mono font-bold text-emerald-800">{buyer.leadScore}</span>
              </div>

              {/* Title & Hub info */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900 tracking-tight text-base leading-tight font-sans">
                    {buyer.companyName}
                  </h3>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider border ${
                    buyer.verificationStatus === 'premium' 
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {buyer.verificationStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                  <Globe className="h-3 w-3 text-slate-400" /> {buyer.country} • sourcing from {buyer.importRegions.join(', ')}
                </p>
              </div>

              {/* Product Interests Tags */}
              <div className="flex flex-wrap gap-1.5">
                {buyer.productInterests.map(interest => (
                  <span 
                    key={interest} 
                    className="px-2.5 py-0.5 bg-slate-50 border border-slate-200/60 rounded text-xs text-slate-600 font-medium"
                  >
                    {interest}
                  </span>
                ))}
              </div>

              {/* Shipping Logs History Summary */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600 leading-relaxed font-mono">
                <div className="font-bold text-[10px] uppercase text-slate-400 mb-1">IMPORT HISTORY NOTES:</div>
                {buyer.importHistorySummary}
              </div>

              {/* Contact Information & CRM Link */}
              <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 gap-4 text-xs text-slate-500 font-mono">
                <div className="space-y-1">
                  <div className="text-slate-900 font-sans font-semibold">{buyer.contactPerson} ({buyer.position})</div>
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1"><Mail className="h-3 w-3 text-slate-400" /> {buyer.email}</span>
                    <span className="flex items-center gap-1"><Phone className="h-3 w-3 text-slate-400" /> {buyer.phone}</span>
                  </div>
                </div>
                
                <button 
                  onClick={() => setSelectedBuyerForDeal(buyer)}
                  className="flex items-center gap-1 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition cursor-pointer text-xs font-sans shadow-sm"
                >
                  <Plus className="h-3.5 w-3.5" /> Log Deal
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="lg:col-span-2 text-center py-12 text-slate-400 text-sm">
            No real data available matching the filter rules.
          </div>
        )}
      </div>

      {/* Log Deal Modal / Popup Contextual Form */}
      {selectedBuyerForDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl text-slate-800">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 font-sans">Log CRM Deal: {selectedBuyerForDeal.companyName}</h3>
              <button 
                onClick={() => setSelectedBuyerForDeal(null)} 
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Cancel
              </button>
            </div>
            
            <form onSubmit={handleCreateDeal} className="space-y-3.5 text-xs text-slate-600 font-mono">
              <div className="space-y-1.5">
                <label className="text-slate-700 font-bold font-sans">Deal Title / Commodity description</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. 50 Tons Arabica Shipment"
                  value={dealName}
                  onChange={(e) => setDealName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-950 text-xs font-sans focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-slate-700 font-bold font-sans">Contract Value (USD)</label>
                  <input 
                    type="number"
                    required
                    value={contractValue}
                    onChange={(e) => setContractValue(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-950 text-xs focus:outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-700 font-bold font-sans">Commission Rate (%)</label>
                  <input 
                    type="number"
                    step="0.1"
                    required
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-950 text-xs focus:outline-none focus:border-emerald-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-100 text-[11px] text-emerald-800 leading-relaxed font-sans">
                Platform introduction commission estimated at <strong className="font-bold">${(contractValue * (commissionRate / 100)).toLocaleString()} USD</strong> upon successful delivery certification.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setSelectedBuyerForDeal(null)}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-sans font-semibold cursor-pointer"
                >
                  Close
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg font-sans cursor-pointer"
                >
                  Create Deal Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
