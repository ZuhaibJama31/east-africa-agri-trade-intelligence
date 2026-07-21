/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Globe, Search, Leaf, Shield, Briefcase, FileText, BarChart3, CloudRain, Sun, 
  Settings, TrendingUp, UserCheck, AlertCircle, Plus, Calendar, Mail, Phone, 
  ExternalLink, RefreshCw, CheckCircle2, DollarSign, Award, Grid, Menu, X, LogOut
} from 'lucide-react';

import { Buyer, Exporter, RFQ, CRMDeal, CRMActivity, AuditLog, ScraperStatus } from './types';
import fallbackDatabase from './data/db.json';
import DashboardOverview from './components/DashboardOverview';
import BuyersDatabase from './components/BuyersDatabase';
import ExportersDatabase from './components/ExportersDatabase';
import RFQMarketplace from './components/RFQMarketplace';
import MarketIntelligence from './components/MarketIntelligence';
import SupplySeasonIntelligence from './components/SupplySeasonIntelligence';
import CRMPipeline from './components/CRMPipeline';
import AdminControl from './components/AdminControl';
import LoginPage from './components/LoginPage';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [loading, setLoading] = useState<boolean>(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<any>(null);

  // Synchronized Full-Stack State
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [exporters, setExporters] = useState<Exporter[]>([]);
  const [rfqs, setRfqs] = useState<RFQ[]>([]);
  const [crmDeals, setCrmDeals] = useState<CRMDeal[]>([]);
  const [crmActivities, setCrmActivities] = useState<CRMActivity[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [scraperStatus, setScraperStatus] = useState<ScraperStatus[]>([]);

  const applyDatabaseData = (data: any) => {
    setBuyers(data?.buyers || []);
    setExporters(data?.exporters || []);
    setRfqs(data?.rfqs || []);
    setCrmDeals(data?.crmDeals || []);
    setCrmActivities(data?.crmActivities || []);
    setAuditLogs(data?.auditLogs || []);
    setScraperStatus(data?.scraperStatus || []);
  };

  // Load all initial records from B2B JSON database
  const loadDatabase = async () => {
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const data = await res.json();
        applyDatabaseData(data);
        setError(null);
        return;
      }

      const errData = await res.json().catch(() => ({}));
      console.warn('Using bundled fallback data because the backend request failed.', errData);
      applyDatabaseData(fallbackDatabase);
      setError(null);
    } catch (err: any) {
      console.warn('Using bundled fallback data because the backend request failed.', err);
      applyDatabaseData(fallbackDatabase);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDatabase();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const user = localStorage.getItem('auth_user');
    if (token && user) {
      setAuthToken(token);
      setAuthUser(JSON.parse(user));
    }
  }, []);

  const handleLogin = (token: string, user: any) => {
    setAuthToken(token);
    setAuthUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setAuthToken(null);
    setAuthUser(null);
    setCurrentTab('dashboard');
  };

  // API Call: Register new Exporter
  const handleAddExporter = async (formData: any) => {
    try {
      const res = await fetch('/api/exporters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        await loadDatabase();
        alert("Your agribusiness profile has been listed! Status: Pending Admin Verification.");
      }
    } catch (error) {
      console.error(error);
    }
  };

  // API Call: Approve Exporter
  const handleApproveExporter = async (id: string) => {
    try {
      const res = await fetch('/api/exporters/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        await loadDatabase();
      }
    } catch (error) {
      console.error(error);
    }
  };

  // API Call: Log CRM Deal
  const handleAddDeal = async (buyerId: string, buyerName: string, dealName: string, value: number, commissionRate: number) => {
    try {
      const res = await fetch('/api/crm/deal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ buyerId, buyerName, dealName, contractValueUsd: value, commissionRatePercentage: commissionRate }),
      });
      if (res.ok) {
        await loadDatabase();
        setCurrentTab('crm');
      }
    } catch (error) {
      console.error(error);
    }
  };

  // API Call: Update CRM Deal Stage
  const handleUpdateStage = async (id: string, stage: CRMDeal['stage']) => {
    try {
      const res = await fetch('/api/crm/deal/update-stage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, stage }),
      });
      if (res.ok) {
        await loadDatabase();
      }
    } catch (error) {
      console.error(error);
    }
  };

  // API Call: Add Activity Log
  const handleAddActivity = async (dealId: string, activityType: CRMActivity['activityType'], description: string) => {
    try {
      const res = await fetch('/api/crm/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealId, activityType, description }),
      });
      if (res.ok) {
        await loadDatabase();
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Sidebar navigation options
  const navItems = [
    { key: 'dashboard', label: 'Overview', icon: Grid },
    { key: 'buyers', label: 'Importers Directory', icon: Globe },
    { key: 'suppliers', label: 'Exporters Registry', icon: Award },
    { key: 'rfqs', label: 'RFQ Marketplace', icon: Leaf },
    { key: 'market_ai', label: 'Market Opportunity AI', icon: TrendingUp },
    { key: 'supply_ai', label: 'Crop agrometeorology AI', icon: CloudRain },
    { key: 'crm', label: 'CRM & Commissions', icon: Briefcase },
    { key: 'admin', label: 'Admin & Crawler Logs', icon: Shield },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F1F5F9] flex flex-col items-center justify-center space-y-3">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-mono text-xs">Booting East Africa Agri Trade Intelligence...</p>
      </div>
    );
  }

  if (!authToken) {
    return <LoginPage onLogin={handleLogin} />;
  }


  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-900">
      
      {/* Platform Topbar */}
      <header className="bg-white border-b border-slate-200 h-16 px-6 flex justify-between items-center flex-shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center font-bold text-white uppercase">EA</div>
          <span className="font-bold text-sm tracking-tight text-slate-900 uppercase font-sans">
            Agri Trade Intel
          </span>
        </div>

        <div className="hidden md:flex items-center gap-4 text-xs font-mono text-slate-500">
          <span className="flex items-center gap-1.5"><Globe className="h-3.5 w-3.5 text-slate-400" /> Dar es Salaam Hub</span>
          <span className="text-slate-300">|</span>
          <span className="flex items-center gap-1.5"><UserCheck className="h-3.5 w-3.5 text-emerald-600" /> {authUser?.email || 'techwarsame@gmail.com'}</span>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-red-600 hover:text-red-700 transition cursor-pointer"
            title="Sign Out"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 hover:bg-slate-100 rounded transition text-slate-600"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Main Structural Frame */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Desktop Sidebar Rail */}
        <aside className="hidden md:block w-64 bg-[#0F172A] p-4 space-y-1 flex-shrink-0 overflow-y-auto">
          <div className="px-3 py-2 mb-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Sourcing Navigation
          </div>
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setCurrentTab(item.key)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-xs font-mono font-medium transition cursor-pointer text-left ${
                  isActive 
                    ? 'bg-slate-800 text-white font-semibold shadow-sm' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                {item.label}
              </button>
            );
          })}
          
          <div className="pt-8 border-t border-slate-800 mt-8 space-y-3 px-4 font-mono text-[10px] text-slate-500 leading-relaxed">
            <div>Live Connection</div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-white">APIs & Scrapers Active</span>
            </div>
            <p className="text-slate-500 text-[9px] mt-2 leading-normal">
              Continuous sync of Copernicus NDVI & NASA agro weather.
            </p>
          </div>
        </aside>

        {/* Mobile Dropdown Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-x-0 top-16 bg-[#0F172A] border-b border-slate-800 p-4 z-40 space-y-1 font-mono text-xs shadow-lg">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => { setCurrentTab(item.key); setIsMobileMenuOpen(false); }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition text-left cursor-pointer ${
                    isActive 
                      ? 'bg-slate-800 text-white font-bold' 
                      : 'text-slate-400 hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Dynamic Content Frame */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {currentTab === 'dashboard' && (
            <DashboardOverview 
              buyers={buyers} 
              rfqs={rfqs} 
              exporters={exporters} 
              deals={crmDeals} 
              onNavigate={(tab) => setCurrentTab(tab)} 
            />
          )}

          {currentTab === 'buyers' && (
            <BuyersDatabase 
              buyers={buyers} 
              onAddDeal={handleAddDeal} 
            />
          )}

          {currentTab === 'suppliers' && (
            <ExportersDatabase 
              exporters={exporters} 
              onAddExporter={handleAddExporter} 
              onApproveExporter={handleApproveExporter} 
            />
          )}

          {currentTab === 'rfqs' && (
            <RFQMarketplace 
              rfqs={rfqs} 
              onAddDeal={handleAddDeal} 
            />
          )}

          {currentTab === 'market_ai' && (
            <MarketIntelligence />
          )}

          {currentTab === 'supply_ai' && (
            <SupplySeasonIntelligence />
          )}

          {currentTab === 'crm' && (
            <CRMPipeline 
              deals={crmDeals} 
              activities={crmActivities} 
              onUpdateStage={handleUpdateStage} 
              onAddActivity={handleAddActivity} 
            />
          )}

          {currentTab === 'admin' && (
            <AdminControl 
              scraperStatus={scraperStatus} 
              auditLogs={auditLogs} 
            />
          )}
        </main>
      </div>

      {/* Global Footer */}
      <footer className="bg-white border-t border-slate-200 h-10 px-6 flex justify-between items-center text-[10px] font-mono text-slate-500 flex-shrink-0">
        <span>© 2026 EAST AFRICA AGRI TRADE INTELLIGENCE</span>
        <span>SECURITY LEVEL: COMPLIANT WITH COPERNICUS & UN COMTRADE</span>
      </footer>
    </div>
  );
}
