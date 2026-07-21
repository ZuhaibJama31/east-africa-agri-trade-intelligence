/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Buyer {
  id: string;
  companyName: string;
  country: string;
  website: string;
  productInterests: string[];
  importRegions: string[];
  contactPerson: string;
  position: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  importHistorySummary: string;
  estimatedAnnualVolumeTons: number;
  verificationStatus: 'unverified' | 'vetted' | 'premium';
  source: string;
  leadScore: number;
  lastActivity: string;
}

export interface Exporter {
  id: string;
  companyName: string;
  country: string;
  productsOffered: string[];
  annualCapacityTons: number;
  warehouseLocations: string[];
  hasProcessingPlant: boolean;
  certifications: string[];
  contactPhone: string;
  contactEmail: string;
  verificationBadge: boolean;
  verificationDocuments: string[]; // File names uploaded
  isApprovedByAdmin: boolean;
  createdAt: string;
}

export interface RFQ {
  id: string;
  buyerCompany: string;
  product: string;
  quantityTons: number;
  destinationCountry: string;
  deadline: string;
  contactPerson: string;
  status: 'active' | 'matching' | 'fulfilled' | 'closed';
  opportunityRank: 'high' | 'medium' | 'low';
  opportunityScore: number;
  specifications?: string;
}

export interface CRMDeal {
  id: string;
  buyerId: string;
  buyerName: string;
  dealName: string;
  stage: 'new_lead' | 'contacted' | 'negotiating' | 'contract_sent' | 'won' | 'lost';
  contractValueUsd: number;
  commissionRatePercentage: number;
  commissionEarnedUsd: number;
  lastInteractionAt: string;
  createdAt: string;
}

export interface CRMActivity {
  id: string;
  dealId: string;
  activityType: 'note' | 'email' | 'call' | 'task';
  description: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface TradeVolumeRecord {
  year: number;
  month?: string;
  importVolumeTons: number;
  exportVolumeTons: number;
  averagePricePerTonUsd: number;
}

export interface WeatherTelemetry {
  region: string;
  country: string;
  soilMoisturePercent: number;
  temperatureCelsius: number;
  rainfallAnomalyMm: number;
  vegetationIndexNndvi: number;
  estimatedHarvestMonth: string;
  lowSupplyRisk: boolean;
}

export interface AuditLog {
  id: string;
  userEmail: string;
  actionPerformed: string;
  targetTable: string;
  timestamp: string;
}

export interface ScraperStatus {
  sourceName: string;
  lastRunAt: string;
  status: 'success' | 'failed' | 'rate_limited';
  recordsSynced: number;
}
