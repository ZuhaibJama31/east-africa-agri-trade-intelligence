import React, { useState } from 'react';
import { Exporter } from '../types';
import { Award, CheckCircle2, Shield, Plus, Building2, MapPin, Mail, Phone, UploadCloud, Eye } from 'lucide-react';

interface Props {
  exporters: Exporter[];
  onAddExporter: (formData: any) => void;
  onApproveExporter: (id: string) => void;
}

export default function ExportersDatabase({ exporters, onAddExporter, onApproveExporter }: Props) {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showRegForm, setShowRegForm] = useState(false);

  // Exporter Registration Form State
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('Tanzania');
  const [capacity, setCapacity] = useState(1200);
  const [processingPlant, setProcessingPlant] = useState(false);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [warehouses, setWarehouses] = useState('');
  
  // Crop Interests
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const cropsList = ["Dried bird eye chilli", "Avocado", "Sesame", "Coffee", "Cashew", "Macadamia", "Ginger", "Frankincense"];

  // Certifications
  const [selectedCerts, setSelectedCerts] = useState<string[]>([]);
  const certsList = ["GlobalGAP", "Organic", "ISO 22000", "Fairtrade", "HACCP"];

  const handleProductToggle = (prod: string) => {
    setSelectedProducts(prev => 
      prev.includes(prod) ? prev.filter(p => p !== prod) : [...prev, prod]
    );
  };

  const handleCertToggle = (cert: string) => {
    setSelectedCerts(prev => 
      prev.includes(cert) ? prev.filter(c => c !== cert) : [...prev, cert]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      companyName,
      country,
      productsOffered: selectedProducts,
      annualCapacityTons: capacity,
      warehouseLocations: warehouses.split(',').map(s => s.trim()).filter(Boolean),
      hasProcessingPlant: processingPlant,
      certifications: selectedCerts,
      contactPhone: phone,
      contactEmail: email,
      verificationDocuments: ["Business_Registration_Doc.pdf"]
    };
    onAddExporter(data);
    
    // Reset Form
    setCompanyName('');
    setWarehouses('');
    setPhone('');
    setEmail('');
    setSelectedProducts([]);
    setSelectedCerts([]);
    setShowRegForm(false);
  };

  return (
    <div className="space-y-6" id="exporters-database">
      {/* Tab Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans">East Africa Exporters Registry</h1>
          <p className="text-slate-500 text-xs mt-1">
            Browse registered producer cooperatives, inspect trade-ready capacity, or list your company as a verified exporter.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Admin Mode Toggle */}
          <button 
            onClick={() => setIsAdminMode(!isAdminMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-lg text-xs font-mono transition cursor-pointer shadow-sm ${
              isAdminMode 
                ? 'bg-amber-50 border-amber-300 text-amber-800 font-bold' 
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="h-3.5 w-3.5 text-amber-600" /> {isAdminMode ? "Admin Active" : "Admin Dashboard"}
          </button>

          <button 
            onClick={() => setShowRegForm(!showRegForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 text-white font-bold rounded-lg text-xs hover:bg-emerald-600 shadow-sm transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> List My Company
          </button>
        </div>
      </div>

      {/* Register Exporter Form Panel */}
      {showRegForm && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 shadow-xl p-6 rounded-xl space-y-4 text-xs text-slate-600 font-mono">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight font-sans">Exporter Verification Form</h3>
            <p className="text-[11px] text-slate-400 mt-1">Fill out the legal registry form. Documents are audited by administrators prior to badging.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold font-sans">Company Name</label>
              <input 
                type="text" required placeholder="e.g. Serengeti Chilli Cooperatives"
                value={companyName} onChange={e => setCompanyName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 font-sans focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold font-sans">Export Country Location</label>
              <select 
                value={country} onChange={e => setCountry(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none font-sans focus:bg-white"
              >
                <option value="Tanzania">Tanzania</option>
                <option value="Kenya">Kenya</option>
                <option value="Uganda">Uganda</option>
                <option value="Ethiopia">Ethiopia</option>
                <option value="Rwanda">Rwanda</option>
                <option value="Somalia">Somalia</option>
                <option value="Malawi">Malawi</option>
                <option value="Mozambique">Mozambique</option>
              </select>
            </div>
          </div>

          {/* Commodities checkboxes */}
          <div className="space-y-2">
            <label className="text-slate-700 font-bold font-sans block">Sourced Commodities</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-3 border border-slate-200 rounded-lg">
              {cropsList.map(crop => (
                <label key={crop} className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-900">
                  <input 
                    type="checkbox" checked={selectedProducts.includes(crop)}
                    onChange={() => handleProductToggle(crop)}
                    className="accent-emerald-500"
                  />
                  <span>{crop}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Technical and Capacity Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold font-sans">Annual Supply Capacity (Tons)</label>
              <input 
                type="number" required value={capacity} onChange={e => setCapacity(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold font-sans block">Processing Facility Available</label>
              <label className="flex items-center gap-2 mt-3 cursor-pointer">
                <input 
                  type="checkbox" checked={processingPlant} onChange={e => setProcessingPlant(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span className="text-slate-700 font-sans">Yes, we process locally</span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold font-sans">Warehouse Clusters (comma sep)</label>
              <input 
                type="text" placeholder="e.g. Moshi, Dar Es Salaam Port"
                value={warehouses} onChange={e => setWarehouses(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 font-sans focus:outline-none"
              />
            </div>
          </div>

          {/* Certifications checkboxes */}
          <div className="space-y-2">
            <label className="text-slate-700 font-bold font-sans block">Food Safety & Quality Certifications</label>
            <div className="flex flex-wrap gap-3 bg-slate-50 p-3 border border-slate-200 rounded-lg">
              {certsList.map(cert => (
                <label key={cert} className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-slate-900">
                  <input 
                    type="checkbox" checked={selectedCerts.includes(cert)}
                    onChange={() => handleCertToggle(cert)}
                    className="accent-emerald-500"
                  />
                  <span>{cert}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Contacts and Upload */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold font-sans">Direct Office Phone</label>
              <input 
                type="text" required placeholder="+255 78..."
                value={phone} onChange={e => setPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 font-sans focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-slate-700 font-bold font-sans">Procurement / Sales Email</label>
              <input 
                type="email" required placeholder="exports@Serengeti.co.tz"
                value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-900 font-sans focus:outline-none"
              />
            </div>
          </div>

          {/* Doc Upload Prompt */}
          <div className="p-4 border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 transition rounded-lg flex flex-col items-center justify-center text-center space-y-2">
            <UploadCloud className="h-6 w-6 text-slate-400" />
            <div>
              <span className="text-slate-700 font-bold font-sans">Upload Business License / Organic certificates</span>
              <p className="text-[10px] text-slate-400 mt-1">PDF or image format, max 10MB limit</p>
            </div>
          </div>

          {/* Submission buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <button 
              type="button" onClick={() => setShowRegForm(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-sans font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-5 py-2 bg-emerald-500 text-white font-bold rounded-lg hover:bg-emerald-600 font-sans cursor-pointer shadow-sm"
            >
              Submit Registry Application
            </button>
          </div>
        </form>
      )}

      {/* Admin Verification Review Table */}
      {isAdminMode && (
        <div className="bg-white border border-amber-200 shadow-sm rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Shield className="text-amber-600 h-5 w-5" />
              <h3 className="text-sm font-bold text-slate-900 font-sans">Pending Exporter Approvals (Audit Flow)</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Security Clearance</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 bg-slate-50">
                  <th className="p-2.5">Company Name</th>
                  <th className="p-2.5">Country</th>
                  <th className="p-2.5">Sourced Crops</th>
                  <th className="p-2.5">Annual Capacity</th>
                  <th className="p-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {exporters.filter(e => !e.isApprovedByAdmin).length > 0 ? (
                  exporters.filter(e => !e.isApprovedByAdmin).map(exp => (
                    <tr key={exp.id} className="border-b border-slate-100 text-slate-700 hover:bg-slate-50 transition">
                      <td className="p-2.5 font-semibold text-slate-900 font-sans">{exp.companyName}</td>
                      <td className="p-2.5">{exp.country}</td>
                      <td className="p-2.5">{exp.productsOffered.join(', ')}</td>
                      <td className="p-2.5">{exp.annualCapacityTons} Tons</td>
                      <td className="p-2.5 text-right">
                        <button 
                          onClick={() => onApproveExporter(exp.id)}
                          className="px-3 py-1.5 bg-amber-500 text-white font-bold text-[10px] rounded-lg hover:bg-amber-600 transition cursor-pointer shadow-sm"
                        >
                          Approve & Badge
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-slate-400 font-sans">
                      No pending approvals in audit queue. All records are verified.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Primary Exporter Cards Display */}
      <div className="space-y-4">
        {exporters.map(exp => (
          <div key={exp.id} className="bg-white border border-slate-200 shadow-sm p-5 rounded-xl space-y-4 hover:border-slate-300 transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 tracking-tight font-sans">{exp.companyName}</h3>
                  {exp.verificationBadge ? (
                    <span className="flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 rounded-lg text-[9px] font-mono font-bold text-emerald-800 uppercase">
                      <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Verified Exporter
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-amber-50 border border-amber-200 rounded-lg text-[9px] font-mono font-bold text-amber-800 uppercase">
                      Pending Audit
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 font-mono">
                  Origin: <strong className="text-slate-800 font-sans">{exp.country}</strong> | Capacity: <strong className="text-slate-800 font-sans">{exp.annualCapacityTons.toLocaleString()} Tons/Yr</strong>
                </p>
              </div>

              {/* Product Sourced Badges */}
              <div className="flex flex-wrap gap-1">
                {exp.productsOffered.map(prod => (
                  <span key={prod} className="px-2.5 py-0.5 bg-slate-50 border border-slate-150 rounded text-[10px] font-medium text-slate-600">
                    {prod}
                  </span>
                ))}
              </div>
            </div>

            {/* Technical Detail Lines */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs font-mono text-slate-600">
              <div className="space-y-1">
                <span className="text-slate-400 uppercase text-[9px] font-bold">Warehouse Network:</span>
                <p className="text-slate-800 font-sans font-medium">{exp.warehouseLocations.join(', ') || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 uppercase text-[9px] font-bold">Quality Certs:</span>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {exp.certifications.map(c => (
                    <span key={c} className="px-1.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded text-[9px] font-bold">
                      {c}
                    </span>
                  )) || 'None'}
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-slate-400 uppercase text-[9px] font-bold">Processing Ability:</span>
                <p className="text-slate-800 font-sans font-medium">{exp.hasProcessingPlant ? 'Local Processing Plant Operational' : 'Raw Crop Exporting Cooperative'}</p>
              </div>
            </div>

            {/* Contacts line */}
            <div className="flex justify-between items-center text-xs text-slate-500 font-mono pt-2 border-t border-slate-100">
              <span className="flex items-center gap-1">
                <Mail className="h-3.5 w-3.5 text-slate-400" /> {exp.contactEmail}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="h-3.5 w-3.5 text-slate-400" /> {exp.contactPhone}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
