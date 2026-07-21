import React, { useState } from 'react';
import { Search, Compass, RefreshCw, ExternalLink, Sparkles, TrendingUp, ShieldAlert, BookOpen } from 'lucide-react';

export default function MarketIntelligence() {
  const [product, setProduct] = useState('Dried bird eye chilli');
  const [country, setCountry] = useState('Tanzania');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const commodities = [
    "Dried bird eye chilli",
    "Avocado",
    "Sesame",
    "Coffee",
    "Cashew",
    "Macadamia",
    "Ginger",
    "Frankincense"
  ];

  const countries = [
    "Tanzania",
    "Kenya",
    "Uganda",
    "Ethiopia",
    "Rwanda",
    "Somalia",
    "Malawi",
    "Mozambique"
  ];

  const triggerAnalysis = async () => {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    setSources([]);

    try {
      const res = await fetch(`/api/market-opportunity-ai?product=${encodeURIComponent(product)}&country=${encodeURIComponent(country)}`);
      const data = await res.json();

      if (res.ok) {
        setAnalysis(data.report);
        setSources(data.sources || []);
      } else {
        setError(data.error || "Failed to retrieve grounded trade analysis.");
      }
    } catch (err: any) {
      setError(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="market-intelligence-ai">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2 font-sans">
          <Sparkles className="text-emerald-600 h-5 w-5 animate-pulse" /> Market Opportunity AI Audit
        </h1>
        <p className="text-slate-500 text-xs mt-1 font-sans">
          Perform a search-grounded Gemini AI trade audit. Analyzes international import demand, physical export levels, tariffs, and current market values using live web search.
        </p>
      </div>

      {/* Selectors Panel */}
      <div className="bg-white border border-slate-200 shadow-sm p-5 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 items-end text-xs font-mono text-slate-700">
        <div className="space-y-1.5">
          <label className="text-slate-500 font-bold font-sans">Target Agricultural Commodity</label>
          <select 
            value={product} 
            onChange={(e) => setProduct(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:bg-white font-sans"
          >
            {commodities.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-slate-500 font-bold font-sans">Origin East African Country</label>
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
          onClick={triggerAnalysis}
          disabled={loading}
          className="w-full py-2.5 bg-emerald-500 text-white font-bold rounded-lg hover:bg-emerald-600 font-sans transition flex items-center justify-center gap-2 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed cursor-pointer shadow-sm text-sm"
        >
          {loading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" /> Gathering Live Web Context...
            </>
          ) : (
            <>
              <Compass className="h-4 w-4" /> Generate Audit Report
            </>
          )}
        </button>
      </div>

      {/* Loader State */}
      {loading && (
        <div className="bg-white border border-slate-200 shadow-sm p-8 rounded-xl flex flex-col items-center justify-center space-y-4 text-center">
          <div className="relative">
            <div className="w-12 h-12 rounded-full border-4 border-slate-100 border-t-emerald-500 animate-spin"></div>
            <Sparkles className="absolute top-3.5 left-3.5 h-5 w-5 text-emerald-500" />
          </div>
          <div className="space-y-2 max-w-sm">
            <h4 className="text-sm font-bold text-slate-900 font-sans">Gemini Search Grounding Active</h4>
            <p className="text-slate-500 text-xs font-mono leading-relaxed">
              Querying trade datasets, regional customs records, European import price benchmarks, and phytosanitary tariff frameworks in real-time...
            </p>
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex gap-3 text-xs text-red-800 font-mono items-start shadow-sm">
          <ShieldAlert className="h-5 w-5 text-red-600 flex-shrink-0" />
          <div className="space-y-1">
            <strong className="text-red-900 font-sans font-bold">AI Sourcing Error:</strong>
            <p>{error}</p>
            <p className="text-slate-500 text-[10px] mt-2 font-sans">
              Note: This is likely due to a missing or invalid GEMINI_API_KEY environment variable. Exporters can configure custom keys via the secrets menu.
            </p>
          </div>
        </div>
      )}

      {/* AI Analysis Result */}
      {analysis && (
        <div className="space-y-6 animate-fade-in" id="intelligence-results">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center text-xs font-mono">
              <span className="text-emerald-800 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-emerald-600" /> B2B Trade Intelligence Audit Completed
              </span>
              <span className="text-slate-500">{country} &gt; {product}</span>
            </div>

            <div className="p-6 space-y-6">
              {/* Analysis Text Paragraph */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Analytical Summary & Market Status
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed font-sans">
                  {analysis.analysisParagraph || analysis.raw}
                </p>
              </div>

              {/* Data Blocks Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs text-slate-600">
                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-2 shadow-sm">
                  <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Benchmark Pricing</span>
                  <p className="text-slate-900 text-sm font-bold font-sans">{analysis.currentGlobalPriceRange || "N/A"}</p>
                </div>

                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-2 shadow-sm">
                  <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Trade Barriers & Duties</span>
                  <p className="text-slate-800 text-xs leading-relaxed font-sans font-medium">{analysis.importTariffsAndBarriers || "N/A"}</p>
                </div>

                <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-2 shadow-sm">
                  <span className="text-slate-400 uppercase tracking-wider text-[10px] font-bold">Sourcing Demand Trend</span>
                  <p className="text-slate-800 text-xs leading-relaxed font-sans font-medium">{analysis.demandTrend || "N/A"}</p>
                </div>
              </div>

              {/* Recommended Actions */}
              {analysis.recommendedActions && (
                <div className="space-y-3 bg-emerald-50/50 p-5 rounded-lg border border-emerald-100 font-sans">
                  <h4 className="text-sm font-bold text-emerald-950 tracking-tight flex items-center gap-2 uppercase tracking-wider text-xs">
                    <TrendingUp className="h-4 w-4 text-emerald-600" /> Strategic Sourcing Recommendations
                  </h4>
                  <ul className="space-y-2.5 text-xs text-slate-700">
                    {analysis.recommendedActions.map((action: string, idx: number) => (
                      <li key={idx} className="flex gap-2 items-start leading-relaxed">
                        <span className="font-mono text-emerald-600 font-bold">{idx + 1}.</span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Sourcing Citations / Grounding Source links */}
          {sources.length > 0 && (
            <div className="bg-white border border-slate-200 shadow-sm p-5 rounded-xl space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-150">
                <BookOpen className="text-slate-400 h-4 w-4" />
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">
                  Cited Trade Intelligence Sources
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
                    <ExternalLink className="h-3 w-3 text-slate-400" />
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
