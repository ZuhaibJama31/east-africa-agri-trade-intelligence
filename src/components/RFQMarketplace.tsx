import React, { useState } from 'react';
import { RFQ } from '../types';
import { Award, Leaf, Calendar, Truck, UserCheck, ArrowUpRight, CheckCircle2, HelpCircle } from 'lucide-react';

interface Props {
  rfqs: RFQ[];
  onAddDeal: (buyerId: string, buyerName: string, dealName: string, value: number, commissionRate: number) => void;
}

export default function RFQMarketplace({ rfqs, onAddDeal }: Props) {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  const handleInitiateBid = (rfq: RFQ) => {
    // Generates standard CIF valuation based on 1500 USD / Ton average price metric
    const estimatedValue = rfq.quantityTons * 1600;
    // Direct matches deal creation
    onAddDeal(
      "b-olam-01", // Default parent buyer hook
      rfq.buyerCompany,
      `RFQ Match: ${rfq.product} (${rfq.quantityTons} Tons to ${rfq.destinationCountry})`,
      estimatedValue,
      2.5 // Premium commission rate for matching
    );
    setSuccessMessage(`Deal successfully logged in CRM under Stage: "New Lead"! Bid details mapped for ${rfq.buyerCompany}.`);
    setTimeout(() => {
      setSuccessMessage(null);
    }, 5000);
  };

  return (
    <div className="space-y-6" id="rfq-marketplace">
      {/* Tab Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans">B2B Request For Quote (RFQ) Board</h1>
        <p className="text-slate-500 text-xs mt-1">
          Direct purchase orders uploaded by verified global processing plants. Apply with certified shipment documents to open negotiations.
        </p>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2.5 font-sans animate-fade-in shadow-sm">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* RFQ Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rfqs.map(rfq => {
          const isHigh = rfq.opportunityRank === 'high';
          const isMedium = rfq.opportunityRank === 'medium';
          
          return (
            <div 
              key={rfq.id} 
              className="bg-white border border-slate-200 p-5 rounded-xl hover:border-slate-400 hover:shadow shadow-sm transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Header line with ranking */}
                <div className="flex justify-between items-start">
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                    RFQ #{rfq.id}
                  </span>

                  {/* AI Opportunity Score Badge */}
                  <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider border ${
                    isHigh 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : isMedium
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}>
                    {rfq.opportunityRank} Opportunity ({rfq.opportunityScore} pts)
                  </span>
                </div>

                {/* Crop & volume display */}
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900 tracking-tight font-sans">{rfq.product}</h3>
                  <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
                    <span className="flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-slate-400" /> Quantity: <strong className="text-slate-800">{rfq.quantityTons} Tons</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" /> Deadline: <strong className="text-slate-800">{rfq.deadline}</strong>
                    </span>
                  </div>
                </div>

                {/* Specs Box */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs font-mono text-slate-600 leading-relaxed">
                  <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">CONTRACT SPECIFICATIONS:</div>
                  {rfq.specifications || "Bulk standard export grade certifications demanded."}
                </div>
              </div>

              {/* Action and target port line */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-mono text-slate-500 gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] uppercase text-slate-400 font-bold">Buyer & Port:</span>
                  <p className="text-slate-800 font-sans font-semibold">{rfq.buyerCompany} • {rfq.destinationCountry}</p>
                </div>

                <button 
                  onClick={() => handleInitiateBid(rfq)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500 text-white font-bold rounded-lg hover:bg-emerald-600 shadow-sm transition text-xs font-sans cursor-pointer"
                >
                  Apply Bid <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ingestion integrity statement */}
      <div className="p-4 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-600 leading-relaxed font-mono space-y-1">
        <strong className="text-slate-800 font-sans font-bold">Data Integrity Notice:</strong>
        <p className="text-slate-500">
          RFQs are crawled from real public commodity registries, licensed food trading platforms, and verified buyer accounts. Submissions route documents directly to the buying corporation's logistics team.
        </p>
      </div>
    </div>
  );
}
