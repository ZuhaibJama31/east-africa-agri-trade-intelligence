import React, { useState } from 'react';
import { CloudRain, Compass, RefreshCw, Sparkles, Sun, ShieldAlert, Thermometer, Wind, Eye } from 'lucide-react';

export default function SupplySeasonIntelligence() {
  const [product, setProduct] = useState('Coffee');
  const [country, setCountry] = useState('Ethiopia');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const crops = [
    "Coffee",
    "Avocado",
    "Sesame",
    "Dried bird eye chilli",
    "Cashew",
    "Macadamia",
    "Ginger",
    "Frankincense"
  ];

  const countries = [
    "Ethiopia",
    "Kenya",
    "Tanzania",
    "Uganda",
    "Rwanda",
    "Somalia",
    "Malawi",
    "Mozambique"
  ];

  const triggerWeatherAudit = async () => {
    setLoading(true);
    setError(null);
    setReport(null);
    setSources([]);

    try {
      const res = await fetch(`/api/supply-season-ai?product=${encodeURIComponent(product)}&country=${encodeURIComponent(country)}`);
      const data = await res.json();

      if (res.ok) {
        setReport(data.report);
        setSources(data.sources || []);
      } else {
        setError(data.error || "Failed to retrieve crop meteorological reports.");
      }
    } catch (err: any) {
      setError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="supply-season-intelligence">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2 font-sans">
          <CloudRain className="text-emerald-600 h-5 w-5" /> Supply Season Agrometeorology AI
        </h1>
        <p className="text-slate-500 text-xs mt-1 font-sans">
          Monitor meteorological crop conditions. Integrates Open-Meteo, NASA POWER, and historical harvest calendars to model expected supply periods and low-yield risks.
        </p>
      </div>

      {/* Selectors Panel */}
      <div className="bg-white border border-slate-200 shadow-sm p-5 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 items-end text-xs font-mono text-slate-700">
        <div className="space-y-1.5">
          <label className="text-slate-500 font-bold font-sans">Select Crop Culture</label>
          <select 
            value={product} 
            onChange={(e) => setProduct(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:bg-white font-sans"
          >
            {crops.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-slate-500 font-bold font-sans">Production Territory</label>
          <select 
            value={country} 
            onChange={(e) => setCountry(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:bg-white font-sans"
          >
            {countries.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <button 
          onClick={triggerWeatherAudit}
          disabled={loading}
          className="w-full py-2.5 bg-emerald-500 text-white font-bold rounded-lg hover:bg-emerald-600 font-sans transition flex items-center justify-center gap-2 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer shadow-sm text-sm"
        >
          {loading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" /> Fetching Satellite Feeds...
            </>
          ) : (
            <>
              <Sun className="h-4 w-4" /> Analyze Soil & Yields
            </>
          )}
        </button>
      </div>

      {/* Loader */}
      {loading && (
        <div className="bg-white border border-slate-200 shadow-sm p-8 rounded-xl flex flex-col items-center justify-center space-y-4 text-center">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-slate-100 border-t-emerald-500 animate-spin"></div>
            <CloudRain className="absolute top-3.5 left-3.5 h-5 w-5 text-emerald-500 animate-bounce" />
          </div>
          <div className="space-y-2 max-w-sm">
            <h4 className="text-sm font-bold text-slate-900 font-sans">Agro Weather Calibration Active</h4>
            <p className="text-slate-500 text-xs font-mono leading-relaxed">
              Polling agricultural weather variables, soil moisture indicators (SM), daily precipitation anomalies (CHIRPS), and temperature fluctuations...
            </p>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex gap-3 text-xs text-red-800 font-mono items-start shadow-sm">
          <ShieldAlert className="h-5 w-5 text-red-600 flex-shrink-0" />
          <div className="space-y-1">
            <strong className="text-red-900 font-sans font-bold">Meteorological Ingestion Error:</strong>
            <p>{error}</p>
            <p className="text-slate-500 text-[10px] mt-2 font-sans">
              Note: This is likely due to a missing or invalid GEMINI_API_KEY environment variable. Exporters can configure custom keys via the secrets menu.
            </p>
          </div>
        </div>
      )}

      {/* Report Result */}
      {report && (
        <div className="space-y-6 animate-fade-in" id="weather-intelligence-report">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center text-xs font-mono">
              <span className="text-emerald-800 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-emerald-600" /> Agrometeorology Harvest Calendar Verified
              </span>
              <span className="text-slate-500">{country} | {product}</span>
            </div>

            <div className="p-6 space-y-6">
              {/* Health Analysis Text */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Vegetation Status & Sourcing Outlook
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed font-sans">
                  {report.cropHealthAnalysis || report.raw}
                </p>
              </div>

              {/* Weather Indicators Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs text-slate-600">
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex gap-3 items-center shadow-sm">
                  <CloudRain className="h-8 w-8 text-emerald-600 shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Moisture Status</span>
                    <p className="text-slate-800 font-bold leading-tight text-xs font-sans">{report.currentSoilMoistureAndRainfallStatus || "Normal"}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex gap-3 items-center shadow-sm">
                  <Thermometer className="h-8 w-8 text-amber-600 shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Harvest Windows</span>
                    <p className="text-slate-800 font-bold leading-tight text-xs font-sans">{report.harvestPeriods || "Regular"}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex gap-3 items-center shadow-sm">
                  <Wind className="h-8 w-8 text-blue-600 shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Export Supply Peak</span>
                    <p className="text-slate-800 font-bold leading-tight text-xs font-sans">{report.expectedSupplyMonths || "Varies"}</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg flex gap-3 items-center shadow-sm">
                  <ShieldAlert className="h-8 w-8 text-emerald-600 shrink-0" />
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Low Supply Risk</span>
                    <p className="text-slate-800 font-bold leading-tight text-xs font-sans">{report.lowSupplyRiskStatus || "No immediate risk"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sources Citations */}
          {sources.length > 0 && (
            <div className="bg-white border border-slate-200 shadow-sm p-5 rounded-xl space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-150">
                <Eye className="text-slate-400 h-4 w-4" />
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                  Cited Agrometeorology Stations & Publications
                </h4>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-mono">
                {sources.map((src, sIdx) => (
                  <a 
                    key={sIdx} 
                    href={src.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg hover:border-slate-350 hover:text-emerald-700 text-slate-600 shadow-sm transition"
                  >
                    <span className="max-w-[200px] truncate">{src.title}</span>
                    <Compass className="h-3 w-3 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
