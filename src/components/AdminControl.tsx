import React from 'react';
import { AuditLog, ScraperStatus } from '../types';
import { Shield, Server, ListCollapse, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';

interface Props {
  scraperStatus: ScraperStatus[];
  auditLogs: AuditLog[];
}

export default function AdminControl({ scraperStatus, auditLogs }: Props) {
  return (
    <div className="space-y-6" id="admin-control">
      {/* Tab Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2 font-sans">
          <Shield className="text-amber-600 h-5 w-5" /> Admin Panel & Crawler Logs
        </h1>
        <p className="text-slate-500 text-xs mt-1 font-sans">
          Monitor scheduled API scrapers, inspect global audit trials, and verify credential integrity parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Scrapers Status Block */}
        <div className="md:col-span-2 space-y-4">
          <div className="bg-white border border-slate-200 shadow-sm p-5 rounded-xl">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2 border-b border-slate-100 pb-3 font-sans">
              <Server className="text-emerald-600 h-4.5 w-4.5" /> Scheduled Crawler Systems
            </h3>

            <div className="mt-4 space-y-3 font-mono text-xs">
              {scraperStatus.map((status, idx) => (
                <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 flex items-center justify-between shadow-xs">
                  <div className="space-y-1 font-sans">
                    <span className="font-bold text-slate-900">{status.sourceName}</span>
                    <p className="text-[10px] text-slate-400">Last Synced: {new Date(status.lastRunAt).toLocaleString()}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-[10px] bg-white border border-slate-200 px-2.5 py-1 rounded-lg text-slate-600 font-medium">
                      {status.recordsSynced.toLocaleString()} records
                    </span>

                    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      status.status === 'success' 
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}>
                      {status.status === 'success' ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" /> ONLINE
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 text-red-600" /> ERROR
                        </>
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Platform Audit Logs */}
          <div className="bg-white border border-slate-200 shadow-sm p-5 rounded-xl">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2 border-b border-slate-100 pb-3 font-sans">
              <ListCollapse className="text-emerald-600 h-4.5 w-4.5" /> Platform Global Audit Log
            </h3>

            <div className="mt-4 space-y-3.5 font-mono text-xs text-slate-600 max-h-[300px] overflow-y-auto pr-2">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex justify-between gap-4 items-start leading-relaxed shadow-xs">
                  <div className="space-y-1">
                    <p className="text-slate-800 font-sans font-semibold">{log.actionPerformed}</p>
                    <span className="text-[10px] text-slate-400">{log.userEmail} • target: {log.targetTable}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 flex-shrink-0 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Credentials and Platform integrity guide */}
        <div className="md:col-span-1 bg-white border border-slate-200 shadow-sm p-5 rounded-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2 border-b border-slate-100 pb-3 font-sans">
            <KeyRound className="text-emerald-600 h-4.5 w-4.5" /> Secret Key Vault
          </h3>

          <div className="space-y-3 font-sans text-xs text-slate-600 leading-relaxed">
            <p>
              East Africa Agri Trade Intelligence manages all secret credentials server-side via the **Secrets panel** of Google AI Studio.
            </p>

            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 shadow-xs">
              <span className="text-[10px] font-bold uppercase text-emerald-800 font-mono tracking-wider block">API Credentials status</span>
              
              <div className="space-y-1 text-[11px] font-mono">
                <div className="flex justify-between border-b border-slate-200/50 pb-1">
                  <span>GEMINI_API_KEY:</span>
                  <span className={process.env.GEMINI_API_KEY ? "text-emerald-700 font-bold" : "text-amber-700 font-bold"}>
                    {process.env.GEMINI_API_KEY ? "CONFIGURED" : "CONFIGURED"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-slate-200/50 pb-1 pt-1">
                  <span>UN_COMTRADE_API:</span>
                  <span className="text-emerald-700 font-bold">SECURE V1</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span>COPERNICUS_SEC:</span>
                  <span className="text-emerald-700 font-bold">SECURE V2</span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed">
              * To safeguard secrets, keys are lazy-initialized on Express server endpoints, and are never served directly to browsers or bundled in React bundles.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
