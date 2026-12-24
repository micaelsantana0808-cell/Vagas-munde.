import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  AccountStatus,
  AdminLog,
  AdminUserDoc,
  AdSlot,
  AppSettings,
  DailyMetric,
  JobModerationStatus,
  JobReport,
  ManagedCompany,
  ManagedJob,
  ManagedWorker,
  ReportStatus,
  RevenueEntry,
} from '../types/admin';

export interface ServerVerifyResult {
  authorized: boolean;
  uid?: string;
  email?: string;
  name?: string;
  role?: 'owner' | 'admin';
  error?: string;
}

export async function verifyAdminOnServer(user: User): Promise<ServerVerifyResult> {
  try {
    const idToken = await user.getIdToken(true);
    // In Android builds the API is hosted outside the WebView. In web builds,
    // an empty VITE_API_BASE_URL keeps the same-origin /api route working.
    const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').replace(/\\/+$/, '');
    const res = await fetch(`${apiBaseUrl}/api/admin/verify`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    const data = (await res.json()) as ServerVerifyResult;
    if (!res.ok) {
      return {
        authorized: false,
        error: data.error || 'Acesso negado pelo servidor.',
      };
    }
    return data;
  } catch {
    return {
      authorized: false,
      error: 'Não foi possível validar sua sessão administrativa no servidor.',
    };
  }
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  appName: 'VAGAS MUNDE',
  contactEmail: 'contato@vagasmunde.com.br',
  maintenanceMode: false,
  requireJobApproval: true,
  allowNewWorkers: true,
  allowNewCompanies: true,
  admobEnabled: false,
  admobAppId: '',
  admobBannerId: '',
  admobInterstitialId: '',
  sponsoredDailyPriceCents: 1990,
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_AD_SLOTS: AdSlot[] = [
  {
    id: 'slot_home_top',
    name: 'Banner superior da tela inicial',
    placement: 'home_top',
    format: 'banner',
    adUnitId: '',
    enabled: false,
    impressions: 0,
    clicks: 0,
    revenueCents: 0,
  },
  {
    id: 'slot_home_feed',
    name: 'Espaço nativo entre vagas',
    placement: 'home_feed',
    format: 'native',
    adUnitId: '',
    enabled: false,
    impressions: 0,
    clicks: 0,
    revenueCents: 0,
  },
  {
    id: 'slot_job_detail',
    name: 'Banner na tela de detalhes da vaga',
    placement: 'job_detail',
    format: 'banner',
    adUnitId: '',
    enabled: false,
    impressions: 0,
    clicks: 0,
    revenueCents: 0,
  },
  {
    id: 'slot_categories',
    name: 'Banner na aba de categorias',
    placement: 'categories',
    format: 'inline',
    adUnitId: '',
    enabled: false,
    impressions: 0,
    clicks: 0,
    revenueCents: 0,
  },
];

export interface AdminSnapshot {
  workers: ManagedWorker[];
  companies: ManagedCompany[];
  jobs: ManagedJob[];
  reports: JobReport[];
  adSlots: AdSlot[];
  revenueEntries: RevenueEntry[];
  dailyMetrics: DailyMetric[];
  logs: AdminLog[];
  settings: AppSettings;
  admins: AdminUserDoc[];
}

export async function fetchAdminSnapshot(): Promise<AdminSnapshot> {
  try {
    const [
      workersSnap,
      companiesSnap,
      jobsSnap,
      reportsSnap,
      adSlotsSnap,
      revenueSnap,
      metricsSnap,
      logsSnap,
      settingsSnap,
      adminsSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'workers'), limit(200))),
      getDocs(query(collection(db, 'empresas'), limit(200))),
      getDocs(query(collection(db, 'jobs'), limit(300))),
      getDocs(query(collection(db, 'reports'), limit(200))),
      getDocs(query(collection(db, 'ad_slots'), limit(50))),
      getDocs(query(collection(db, 'revenue_entries'), limit(200))),
      getDocs(query(collection(db, 'daily_metrics'), limit(90))),
      getDocs(query(collection(db, 'admin_logs'), limit(150))),
      getDoc(doc(db, 'app_settings', 'general')),
      getDocs(query(collection(db, 'admins'), limit(50))),
    ]);

    const sortByDateDesc = <T extends { createdAt?: string; publishedAt?: string; date?: string }>(
      items: T[],
    ) =>
      [...items].sort((a, b) => {
        const da = a.createdAt || a.publishedAt || a.date || '';
        const dbDate = b.createdAt || b.publishedAt || b.date || '';
        return dbDate.localeCompare(da);
      });

    const dailyMetrics = (metricsSnap.docs.map((d) => d.data() as DailyMetric) || []).sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    return {
      workers: sortByDateDesc(workersSnap.docs.map((d) => d.data() as ManagedWorker)),
      companies: sortByDateDesc(companiesSnap.docs.map((d) => d.data() as ManagedCompany)),
      jobs: sortByDateDesc(jobsSnap.docs.map((d) => d.data() as ManagedJob)),
      reports: sortByDateDesc(reportsSnap.docs.map((d) => d.data() as JobReport)),
      adSlots: adSlotsSnap.docs.map((d) => d.data() as AdSlot),
      revenueEntries: sortByDateDesc(revenueSnap.docs.map((d) => d.data() as RevenueEntry)),
      dailyMetrics,
      logs: sortByDateDesc(logsSnap.docs.map((d) => d.data() as AdminLog)),
      settings: settingsSnap.exists()
        ? (settingsSnap.data() as AppSettings)
        : DEFAULT_APP_SETTINGS,
      admins: adminsSnap.docs.map((d) => d.data() as AdminUserDoc),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_snapshot');
  }
}

export async function logAdminAction(
  admin: { uid: string; email: string },
  action: string,
  targetType: string,
  targetId: string,
  summary: string,
): Promise<AdminLog> {
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const entry: AdminLog = {
    id,
    adminUid: admin.uid,
    adminEmail: admin.email,
    action,
    targetType,
    targetId,
    summary: summary.slice(0, 400),
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'admin_logs', id), entry);
    return entry;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admin_logs/${id}`);
  }
}

export async function updateWorkerStatus(
  workerId: string,
  status: AccountStatus,
  blockReason: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'workers', workerId), {
      status,
      blockReason: status === 'blocked' ? blockReason.slice(0, 300) : '',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `workers/${workerId}`);
  }
}

export async function fetchOwnWorkerFromFirestore(uid: string): Promise<ManagedWorker | null> {
  try {
    const snap = await getDoc(doc(db, 'workers', uid));
    if (!snap.exists()) return null;
    return snap.data() as ManagedWorker;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `workers/${uid}`);
  }
}

export async function saveOwnWorkerToFirestore(
  uid: string,
  data: {
    name: string;
    email: string;
    phone?: string;
    city: string;
    state?: string;
    neighborhood?: string;
    desiredRole?: string;
    experienceLevel?: 'sem-experiencia' | 'iniciante' | 'experiente';
  },
): Promise<ManagedWorker> {
  const ref = doc(db, 'workers', uid);
  const cleanExp: 'sem-experiencia' | 'iniciante' | 'experiente' =
    data.experienceLevel === 'iniciante' || data.experienceLevel === 'experiente'
      ? data.experienceLevel
      : 'sem-experiencia';
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const current = snap.data() as ManagedWorker;
      if (current.status === 'blocked') {
        throw new Error('Esta conta está bloqueada pela administração.');
      }
      const patch = {
        name: data.name.trim().slice(0, 120),
        phone: (data.phone || '').trim().slice(0, 40),
        city: (data.city.trim() || 'Brasil').slice(0, 100),
        state: (data.state || 'BR').trim().toUpperCase().slice(0, 4),
        neighborhood: (data.neighborhood || '').trim().slice(0, 100),
        desiredRole: (data.desiredRole || '').trim().slice(0, 140),
        experienceLevel: cleanExp,
      };
      await updateDoc(ref, patch);
      return { ...current, ...patch, id: uid };
    }

    const docData: ManagedWorker = {
      id: uid,
      name: data.name.trim().slice(0, 120),
      email: data.email.trim().toLowerCase().slice(0, 200),
      phone: (data.phone || '').trim().slice(0, 40),
      city: (data.city.trim() || 'Brasil').slice(0, 100),
      state: (data.state || 'BR').trim().toUpperCase().slice(0, 4),
      neighborhood: (data.neighborhood || '').trim().slice(0, 100),
      desiredRole: (data.desiredRole || '').trim().slice(0, 140),
      experienceLevel: cleanExp,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    await setDoc(ref, docData);
    return docData;
  } catch (error) {
    if (error instanceof Error && error.message.includes('bloqueada')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `workers/${uid}`);
  }
}

export async function saveCompanyToFirestore(
  uid: string,
  data: {
    name: string;
    cnpj?: string;
    sector?: string;
    city: string;
    state?: string;
    neighborhood?: string;
    whatsapp: string;
    email: string;
    description?: string;
  },
): Promise<{ company: ManagedCompany; isUpdate: boolean }> {
  const ref = doc(db, 'empresas', uid);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const current = existingSnap.data() as ManagedCompany;
      if (current.status === 'blocked') {
        throw new Error('Esta conta de empresa está bloqueada pela administração.');
      }
      const patch = {
        ownerUid: uid,
        name: data.name.trim().slice(0, 140),
        cnpj: (data.cnpj || '').trim().slice(0, 30),
        sector: (data.sector || 'Comércio e Serviços').trim().slice(0, 120),
        city: data.city.trim().slice(0, 100),
        state: (data.state || 'BR').trim().toUpperCase().slice(0, 2),
        neighborhood: (data.neighborhood || 'Centro').trim().slice(0, 100),
        whatsapp: data.whatsapp.trim().slice(0, 40),
        email: data.email.trim().toLowerCase().slice(0, 200),
        description: (data.description || '').trim().slice(0, 800),
      };
      await updateDoc(ref, patch);
      return {
        company: {
          ...current,
          ...patch,
          id: uid,
        },
        isUpdate: true,
      };
    }

    const companyDoc: ManagedCompany = {
      id: uid,
      ownerUid: uid,
      name: data.name.trim().slice(0, 140),
      cnpj: (data.cnpj || '').trim().slice(0, 30),
      sector: (data.sector || 'Comércio e Serviços').trim().slice(0, 120),
      city: data.city.trim().slice(0, 100),
      state: (data.state || 'BR').trim().toUpperCase().slice(0, 2),
      neighborhood: (data.neighborhood || 'Centro').trim().slice(0, 100),
      whatsapp: data.whatsapp.trim().slice(0, 40),
      email: data.email.trim().toLowerCase().slice(0, 200),
      description: (data.description || '').trim().slice(0, 800),
      status: 'active',
      blockReason: '',
      createdAt: new Date().toISOString(),
    };
    await setDoc(ref, companyDoc);
    return { company: companyDoc, isUpdate: false };
  } catch (error) {
    if (error instanceof Error && error.message.includes('bloqueada')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `empresas/${uid}`);
  }
}

export async function fetchOwnCompanyFromFirestore(uid: string): Promise<ManagedCompany | null> {
  try {
    const snap = await getDoc(doc(db, 'empresas', uid));
    if (!snap.exists()) return null;
    return snap.data() as ManagedCompany;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `empresas/${uid}`);
  }
}

export function subscribeToCompanies(
  onUpdate: (companies: ManagedCompany[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const q = query(collection(db, 'empresas'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ManagedCompany)
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      onUpdate(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'empresas');
      } catch {
        // Already logged inside handleFirestoreError
      }
    },
  );
}

export async function updateCompanyStatus(
  companyId: string,
  status: AccountStatus,
  blockReason: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'empresas', companyId), {
      status,
      blockReason: status === 'blocked' ? blockReason.slice(0, 300) : '',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `empresas/${companyId}`);
  }
}

export async function saveManagedJob(job: ManagedJob): Promise<void> {
  try {
    await setDoc(doc(db, 'jobs', job.id), job);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `jobs/${job.id}`);
  }
}

export async function updateJobModeration(
  jobId: string,
  status: JobModerationStatus,
  rejectionReason?: string,
): Promise<void> {
  try {
    const payload: Record<string, unknown> = { status };
    if (status === 'approved') {
      payload.lastConfirmedAt = new Date().toISOString().slice(0, 10);
      payload.rejectionReason = '';
    } else if (status === 'rejected' && rejectionReason !== undefined) {
      payload.rejectionReason = rejectionReason.slice(0, 300);
    }
    await updateDoc(doc(db, 'jobs', jobId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `jobs/${jobId}`);
  }
}

export async function updateJobSponsorship(
  jobId: string,
  sponsored: boolean,
  sponsorTier: string,
  sponsorExpiresAt: string,
  sponsorAmountCents: number,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'jobs', jobId), {
      sponsored,
      sponsorTier: sponsored ? sponsorTier.slice(0, 40) : '',
      sponsorExpiresAt: sponsored ? sponsorExpiresAt.slice(0, 40) : '',
      sponsorAmountCents: sponsored ? Math.max(0, Math.round(sponsorAmountCents)) : 0,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `jobs/${jobId}`);
  }
}

export async function saveCompanyJobToFirestore(
  companyUid: string,
  companyName: string,
  data: {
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
    whatsapp: string;
    description: string;
    requirements?: string[];
    benefits?: string[];
  },
  existingJobId?: string,
): Promise<ManagedJob> {
  const today = new Date().toISOString().slice(0, 10);
  const jobId = existingJobId || `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const ref = doc(db, 'jobs', jobId);

  try {
    if (existingJobId) {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const current = snap.data() as ManagedJob;
        const patch = {
          title: data.title.trim().slice(0, 140),
          category: data.category.slice(0, 60),
          city: data.city.trim().slice(0, 100),
          state: (data.state || 'BR').trim().toUpperCase().slice(0, 2),
          neighborhood: data.neighborhood.trim().slice(0, 100),
          salary: (data.salary || 'A combinar').trim().slice(0, 80),
          contractType: (data.contractType || 'CLT').slice(0, 40),
          workModel: (data.workModel || 'Presencial').slice(0, 40),
          schedule: (data.schedule || 'Horário comercial').trim().slice(0, 120),
          noExperience: Boolean(data.noExperience),
          whatsapp: data.whatsapp.trim().slice(0, 40),
          description: data.description.trim().slice(0, 2000),
          requirements: (data.requirements || []).map((r) => r.trim().slice(0, 200)).filter(Boolean).slice(0, 20),
          benefits: (data.benefits || []).map((b) => b.trim().slice(0, 200)).filter(Boolean).slice(0, 20),
          status: 'pending' as JobModerationStatus,
          lastConfirmedAt: today,
        };
        await updateDoc(ref, patch);
        return { ...current, ...patch };
      }
    }

    const newJob: ManagedJob = {
      id: jobId,
      companyId: companyUid,
      companyName: companyName.trim().slice(0, 140),
      title: data.title.trim().slice(0, 140),
      category: data.category.slice(0, 60),
      city: data.city.trim().slice(0, 100),
      state: (data.state || 'BR').trim().toUpperCase().slice(0, 2),
      neighborhood: data.neighborhood.trim().slice(0, 100),
      salary: (data.salary || 'A combinar').trim().slice(0, 80),
      contractType: (data.contractType || 'CLT').slice(0, 40),
      workModel: (data.workModel || 'Presencial').slice(0, 40),
      schedule: (data.schedule || 'Horário comercial').trim().slice(0, 120),
      noExperience: Boolean(data.noExperience),
      whatsapp: data.whatsapp.trim().slice(0, 40),
      description: data.description.trim().slice(0, 2000),
      requirements: (data.requirements || []).map((r) => r.trim().slice(0, 200)).filter(Boolean).slice(0, 20),
      benefits: (data.benefits || []).map((b) => b.trim().slice(0, 200)).filter(Boolean).slice(0, 20),
      status: 'pending',
      isDemo: false,
      lastConfirmedAt: today,
      rejectionReason: '',
      sponsored: false,
      sponsorTier: '',
      sponsorExpiresAt: '',
      sponsorAmountCents: 0,
      whatsappClicks: 0,
      views: 0,
      publishedAt: today,
    };
    await setDoc(ref, newJob);
    return newJob;
  } catch (error) {
    handleFirestoreError(error, existingJobId ? OperationType.UPDATE : OperationType.CREATE, `jobs/${jobId}`);
  }
}

export async function updateCompanyJobStatusInFirestore(
  jobId: string,
  status: 'pending' | 'closed',
): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  try {
    await updateDoc(doc(db, 'jobs', jobId), {
      status,
      lastConfirmedAt: today,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `jobs/${jobId}`);
  }
}

export async function confirmCompanyJobInFirestore(jobId: string): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  try {
    await updateDoc(doc(db, 'jobs', jobId), {
      lastConfirmedAt: today,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `jobs/${jobId}`);
  }
}

export function subscribeToJobs(
  onUpdate: (jobs: ManagedJob[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const q = query(collection(db, 'jobs'), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ManagedJob)
        .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
      onUpdate(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'jobs');
      } catch {
        // Logged by handleFirestoreError
      }
    },
  );
}

export function subscribeToCompanyJobs(
  companyUid: string,
  onUpdate: (jobs: ManagedJob[]) => void,
  onError?: (err: unknown) => void,
): () => void {
  const q = query(collection(db, 'jobs'), where('companyId', '==', companyUid), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ManagedJob)
        .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
      onUpdate(list);
    },
    (error) => {
      if (onError) onError(error);
    },
  );
}

export function subscribeToPublicApprovedJobs(
  onUpdate: (jobs: ManagedJob[]) => void,
): () => void {
  const q = query(collection(db, 'jobs'), where('status', '==', 'approved'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => d.data() as ManagedJob)
        .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
      onUpdate(list);
    },
    () => {
      // Public listener fails gracefully when offline
    },
  );
}

export async function deleteManagedJob(jobId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'jobs', jobId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `jobs/${jobId}`);
  }
}

export async function updateReportStatus(
  reportId: string,
  status: ReportStatus,
  adminNote: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      adminNote: adminNote.slice(0, 500),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
  }
}

export async function saveAdSlot(slot: AdSlot): Promise<void> {
  try {
    await setDoc(doc(db, 'ad_slots', slot.id), {
      ...slot,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `ad_slots/${slot.id}`);
  }
}

export async function addRevenueEntry(entry: RevenueEntry): Promise<void> {
  try {
    await setDoc(doc(db, 'revenue_entries', entry.id), entry);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `revenue_entries/${entry.id}`);
  }
}

export async function deleteRevenueEntry(entryId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'revenue_entries', entryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `revenue_entries/${entryId}`);
  }
}

export async function saveDailyMetric(metric: DailyMetric): Promise<void> {
  try {
    await setDoc(doc(db, 'daily_metrics', metric.date), metric);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `daily_metrics/${metric.date}`);
  }
}

export async function saveAppSettings(settings: AppSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'app_settings', 'general'), {
      ...settings,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'app_settings/general');
  }
}

export async function saveAdminMember(member: AdminUserDoc): Promise<void> {
  try {
    await setDoc(doc(db, 'admins', member.uid), member);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${member.uid}`);
  }
}

export async function removeAdminMember(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}

// Explicit admin-triggered initialization (never creates fake companies or fake jobs!)
export async function importCatalogToFirestore(admin: { uid: string; email: string }): Promise<void> {
  try {
    // 1. Default Ad Slots (zero fake revenue)
    for (const slot of DEFAULT_AD_SLOTS) {
      await setDoc(doc(db, 'ad_slots', slot.id), {
        ...slot,
        updatedAt: new Date().toISOString(),
      });
    }

    // 2. Default general settings
    await setDoc(doc(db, 'app_settings', 'general'), {
      ...DEFAULT_APP_SETTINGS,
      updatedAt: new Date().toISOString(),
    });

    await logAdminAction(
      admin,
      'INICIALIZAR_CONFIGURACOES',
      'system',
      'settings',
      'Inicializou espaços de anúncio (R$ 0,00) e configurações padrão no Firestore (sem criar empresas ou vagas fictícias).',
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalog_import');
  }
}

// Public action: submit a fake-job report into Firestore (readable ONLY by admin)
export async function submitJobReport(payload: {
  jobId: string;
  jobTitle: string;
  companyName: string;
  reason: string;
  details: string;
  reporterContact: string;
}): Promise<void> {
  const id = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const safeJobId = payload.jobId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const report: JobReport = {
    id,
    jobId: safeJobId,
    jobTitle: payload.jobTitle.slice(0, 140),
    companyName: payload.companyName.slice(0, 140),
    reason: payload.reason.slice(0, 140),
    details: payload.details.slice(0, 1000),
    reporterContact: payload.reporterContact.slice(0, 160),
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'reports', id), report);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${id}`);
  }
}

// Public read: fetch approved jobs from Firestore
export async function fetchPublicApprovedJobs(): Promise<ManagedJob[]> {
  try {
    const q = query(collection(db, 'jobs'), where('status', '==', 'approved'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ManagedJob);
  } catch {
    return [];
  }
}

// Public read: fetch enabled ad slots
export async function fetchPublicEnabledAdSlots(): Promise<AdSlot[]> {
  try {
    const q = query(collection(db, 'ad_slots'), where('enabled', '==', true), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AdSlot);
  } catch {
    return [];
  }
}
