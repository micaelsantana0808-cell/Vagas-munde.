export type AdminSectionKey =
  | 'dashboard'
  | 'pending-jobs'
  | 'workers'
  | 'companies'
  | 'jobs'
  | 'reports'
  | 'blocked'
  | 'monetization'
  | 'sponsored'
  | 'ad-slots'
  | 'growth'
  | 'logs'
  | 'settings';

export type JobModerationStatus = 'pending' | 'approved' | 'rejected' | 'closed' | 'paused';
export type AccountStatus = 'active' | 'blocked';
export type ReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';

export interface AdminUserDoc {
  uid: string;
  email: string;
  name?: string;
  role: 'owner' | 'admin';
  createdAt: string;
}

export interface ManagedWorker {
  id: string;
  name: string;
  email: string;
  phone?: string;
  city: string;
  state?: string;
  neighborhood?: string;
  desiredRole?: string;
  experienceLevel?: 'sem-experiencia' | 'iniciante' | 'experiente';
  status: AccountStatus;
  blockReason?: string;
  createdAt: string;
}

export interface ManagedCompany {
  id: string;
  ownerUid?: string;
  name: string;
  cnpj?: string;
  sector?: string;
  city: string;
  state?: string;
  neighborhood?: string;
  whatsapp: string;
  email: string;
  description?: string;
  status: AccountStatus;
  blockReason?: string;
  createdAt: string;
}

export interface ManagedJob {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  category: string;
  city: string;
  state?: string;
  neighborhood: string;
  salary?: string;
  contractType?: string;
  workModel?: string;
  schedule?: string;
  noExperience?: boolean;
  whatsapp?: string;
  description?: string;
  requirements?: string[];
  benefits?: string[];
  status: JobModerationStatus;
  isDemo?: boolean;
  lastConfirmedAt?: string;
  rejectionReason?: string;
  sponsored?: boolean;
  sponsorTier?: string;
  sponsorExpiresAt?: string;
  sponsorAmountCents?: number;
  whatsappClicks?: number;
  views?: number;
  publishedAt: string;
}

export interface JobReport {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName?: string;
  reason: string;
  details?: string;
  reporterContact?: string;
  status: ReportStatus;
  adminNote?: string;
  createdAt: string;
}

export interface AdSlot {
  id: string;
  name: string;
  placement: 'home_top' | 'home_feed' | 'job_detail' | 'categories';
  format?: 'banner' | 'native' | 'interstitial' | 'inline';
  adUnitId?: string;
  enabled: boolean;
  impressions: number;
  clicks: number;
  revenueCents: number;
  updatedAt?: string;
}

export interface RevenueEntry {
  id: string;
  date: string;
  source: 'admob' | 'sponsored_job' | 'direct_banner';
  description?: string;
  impressions?: number;
  clicks?: number;
  amountCents: number;
  createdBy?: string;
  createdAt: string;
}

export interface DailyMetric {
  date: string;
  visits: number;
  whatsappClicks: number;
  applications?: number;
  adImpressions?: number;
  adClicks?: number;
  revenueCents?: number;
}

export interface AdminLog {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: string;
  targetType?: string;
  targetId?: string;
  summary: string;
  createdAt: string;
}

export interface AppSettings {
  appName: string;
  contactEmail?: string;
  maintenanceMode: boolean;
  requireJobApproval: boolean;
  allowNewWorkers?: boolean;
  allowNewCompanies?: boolean;
  admobEnabled: boolean;
  admobAppId?: string;
  admobBannerId?: string;
  admobInterstitialId?: string;
  sponsoredDailyPriceCents?: number;
  updatedAt?: string;
}

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
