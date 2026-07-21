import React, { useState } from 'react';
import { CRMDeal, CRMActivity } from '../types';
import { Briefcase, DollarSign, Calendar, Plus, Mail, Phone, MessageSquare, ListTodo, ChevronRight, ChevronLeft, ShieldAlert } from 'lucide-react';

interface Props {
  deals: CRMDeal[];
  activities: CRMActivity[];
  onUpdateStage: (dealId: string, newStage: CRMDeal['stage']) => void;
  onAddActivity: (dealId: string, type: CRMActivity['activityType'], desc: string) => void;
}

export default function CRMPipeline({ deals, activities, onUpdateStage, onAddActivity }: Props) {
  const [selectedDealId, setSelectedDealId] = useState<string | null>(deals[0]?.id || null);
  const [newActivityType, setNewActivityType] = useState<CRMActivity['activityType']>('note');
  const [newActivityDesc, setNewActivityDesc] = useState('');

  // Pipeline Stages
  const stages: { key: CRMDeal['stage']; label: string; color: string }[] = [
    { key: 'new_lead', label: 'New Lead', color: 'border-blue-500/30 text-blue-400 bg-blue-500/5' },
    { key: 'contacted', label: 'Contacted', color: 'border-purple-500/30 text-purple-400 bg-purple-500/5' },
    { key: 'negotiating', label: 'Negotiating', color: 'border-amber-500/30 text-amber-400 bg-amber-500/5' },
    { key: 'contract_sent', label: 'Contract Sent', color: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/5' },
    { key: 'won', label: 'Won (Deal Closed)', color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' },
    { key: 'lost', label: 'Lost', color: 'border-red-500/30 text-red-400 bg-red-500/5' }
  ];

  const handleStageShift = (dealId: string, currentStage: CRMDeal['stage'], direction: 'forward' | 'backward') => {
    const currentIndex = stages.findIndex(s => s.key === currentStage);
    let nextIndex = currentIndex;
    
    if (direction === 'forward' && currentIndex < stages.length - 1) {
      nextIndex += 1;
    } else if (direction === 'backward' && currentIndex > 0) {
      nextIndex -= 1;
    }

    if (nextIndex !== currentIndex) {
      onUpdateStage(dealId, stages[nextIndex].key);
    }
  };

  const handleLogActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDealId || !newActivityDesc.trim()) return;
    onAddActivity(selectedDealId, newActivityType, newActivityDesc);
    setNewActivityDesc('');
  };

  const activeDeal = deals.find(d => d.id === selectedDealId);
  const dealActivities = activities.filter(a => a.dealId === selectedDealId);

  // Summarize Pipeline Value
  const pipelineValue = deals.reduce((sum, d) => sum + d.contractValueUsd, 0);
  const earnedCommission = deals.filter(d => d.stage === 'won').reduce((sum, d) => sum + d.commissionEarnedUsd, 0);

  return (
    <div className="space-y-6" id="crm-pipeline">
      {/* Tab Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-5 gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans">Deal CRM & Commission Tracker</h1>
          <p className="text-slate-500 text-xs mt-1 font-sans">
            Manage conversations with global buyers, track agricultural deal progression, and monitor pending brokerage commissions.
          </p>
        </div>
        
        {/* KPI Summaries inside CRM */}
        <div className="flex gap-4 font-mono text-xs">
          <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm">
            <span className="text-slate-400 text-[10px] block uppercase font-bold font-sans">Pipeline Value</span>
            <strong className="text-slate-900 text-sm font-bold font-sans">${pipelineValue.toLocaleString()} USD</strong>
          </div>
          <div className="bg-white border border-slate-200 p-3.5 rounded-xl shadow-sm">
            <span className="text-slate-400 text-[10px] block uppercase font-bold font-sans">Commissions Secured</span>
            <strong className="text-emerald-700 text-sm font-bold font-sans">${earnedCommission.toLocaleString()} USD</strong>
          </div>
        </div>
      </div>

      {/* Kanban Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 overflow-x-auto pb-4">
        {stages.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage.key);
          
          return (
            <div key={stage.key} className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex flex-col justify-between min-w-[180px] h-full space-y-3 shadow-sm">
              <div>
                <div className={`px-2.5 py-1 border rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider text-center ${stage.color}`}>
                  {stage.label} ({stageDeals.length})
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {stageDeals.map(deal => (
                    <div 
                      key={deal.id}
                      onClick={() => setSelectedDealId(deal.id)}
                      className={`p-3 rounded-xl border text-xs font-mono cursor-pointer transition relative group shadow-sm ${
                        selectedDealId === deal.id 
                          ? 'bg-emerald-50 border-emerald-300 text-slate-900 font-semibold shadow-md' 
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-350'
                      }`}
                    >
                      <span className="text-[10px] text-slate-400 font-bold block uppercase truncate font-sans">{deal.buyerName}</span>
                      <p className="font-sans font-bold text-slate-800 mt-1 line-clamp-2 leading-tight">{deal.dealName}</p>
                      
                      <div className="flex justify-between items-center mt-3 text-[10px] text-slate-500 font-sans border-t border-slate-100 pt-2">
                        <span>${deal.contractValueUsd.toLocaleString()}</span>
                        <span className="text-emerald-700 font-mono font-bold">2.5%</span>
                      </div>

                      {/* Manual Drag Stage Shift buttons */}
                      <div className="flex justify-between items-center mt-2.5 pt-1.5 border-t border-slate-100">
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleStageShift(deal.id, deal.stage, 'backward'); }}
                          className="p-1 hover:bg-slate-100 hover:text-slate-900 rounded-lg text-slate-400 transition cursor-pointer"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleStageShift(deal.id, deal.stage, 'forward'); }}
                          className="p-1 hover:bg-slate-100 hover:text-slate-900 rounded-lg text-slate-400 transition cursor-pointer"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Deal Interaction / Logging Section */}
      {activeDeal ? (
        <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-6 shadow-sm">
          {/* Timeline and Details Column */}
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">ACTIVE DEAL AUDIT</span>
              <h3 className="text-base font-bold text-slate-900 font-sans">{activeDeal.dealName}</h3>
              <p className="text-xs text-slate-600 font-sans">
                Buyer: <strong className="text-slate-800">{activeDeal.buyerName}</strong> | Contract: <strong className="text-emerald-700">${activeDeal.contractValueUsd.toLocaleString()} USD</strong>
              </p>
            </div>

            {/* Interaction Logs Timeline */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 font-mono uppercase tracking-wider border-b border-slate-100 pb-1.5">
                Activity Logs
              </h4>
              
              <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-2 text-xs font-mono text-slate-600">
                {dealActivities.length > 0 ? (
                  dealActivities.map(act => (
                    <div key={act.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                        <span className="uppercase font-bold text-emerald-700 font-sans">{act.activityType}</span>
                        <span>{new Date(act.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-slate-700 font-sans leading-relaxed">{act.description}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-400 italic font-sans">No notes logged for this negotiation yet.</p>
                )}
              </div>
            </div>
          </div>

          {/* New Log Creator Form */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 h-full space-y-4 shadow-sm">
            <div className="border-b border-slate-100 pb-2">
              <h4 className="text-xs font-bold font-sans text-slate-500 uppercase tracking-wider">Log Negotiation Activity</h4>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">Input call summary notes, sample dispatches, or price agreements.</p>
            </div>

            <form onSubmit={handleLogActivity} className="space-y-3.5 text-xs font-mono text-slate-600">
              <div className="space-y-1.5">
                <label className="text-slate-700 font-sans font-semibold block">Activity Channel</label>
                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { key: 'note', label: 'Note', icon: MessageSquare },
                    { key: 'email', label: 'Email', icon: Mail },
                    { key: 'call', label: 'Call', icon: Phone },
                    { key: 'task', label: 'Task', icon: ListTodo }
                  ].map(channel => {
                    const Icon = channel.icon;
                    return (
                      <button
                        key={channel.key}
                        type="button"
                        onClick={() => setNewActivityType(channel.key as CRMActivity['activityType'])}
                        className={`py-2 px-1.5 border rounded-lg flex flex-col items-center justify-center gap-1.5 transition cursor-pointer shadow-sm ${
                          newActivityType === channel.key
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-800 font-bold'
                            : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-350'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="text-[9px] uppercase font-bold">{channel.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-700 font-sans font-semibold">Detailed Description</label>
                <textarea
                  required
                  placeholder="Summarize the core conversation points, shipping terms cif/fob, and next steps..."
                  value={newActivityDesc}
                  onChange={(e) => setNewActivityDesc(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2.5 text-slate-800 font-sans text-xs focus:outline-none focus:border-emerald-500 h-[80px] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-emerald-500 text-white font-bold font-sans rounded-lg hover:bg-emerald-600 shadow-sm transition cursor-pointer"
              >
                Save Timeline Log
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-400 bg-white border border-slate-200 rounded-xl text-sm font-sans shadow-sm">
          To manage B2B deal pipelines, first select or save a lead from the Importers Directory.
        </div>
      )}
    </div>
  );
}
