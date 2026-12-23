import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ApplicationRecord,
  AuthSession,
  CategoryId,
  CompanyAccount,
  Job,
  RouteKey,
  WorkerAccount,
} from '../types';
import {
  getCategoryLabel,
  INITIAL_COMPANIES,
  INITIAL_JOBS,
  INITIAL_WORKERS,
  normalizeText,
} from '../data/seedData';
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithPopup,
  signOut,
  updatePassword,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  confirmCompanyJobInFirestore,
  deleteManagedJob,
  fetchOwnCompanyFromFirestore,
  fetchOwnWorkerFromFirestore,
  saveCompanyJobToFirestore,
  saveCompanyToFirestore,
  saveOwnWorkerToFirestore,
  subscribeToCompanyJobs,
  subscribeToPublicApprovedJobs,
  updateCompanyJobStatusInFirestore,
} from '../lib/adminService';
import { ManagedJob } from '../types/admin';

const STORAGE_KEYS = {
  jobs: 'vagas_munde_jobs_v2',
  workers: 'vagas_munde_workers_v1',
  companies: 'vagas_munde_companies_v2',
  favorites: 'vagas_munde_favorites_v1',
  applications: 'vagas_munde_applications_v1',
  session: 'vagas_munde_session_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

interface SearchFilters {
  query: string;
  city: string;
  neighborhood: string;
  category: CategoryId;
  onlyNoExperience: boolean;
}

interface ToastMessage {
  id: number;
  text: string;
}

interface AppContextValue {
  route: RouteKey;
  previousRoute: RouteKey;
  selectedJobId: string | null;
  editingJobId: string | null;
  navigate: (next: RouteKey, options?: { jobId?: string | null; editJobId?: string | null }) => void;
  goBack: () => void;

  filters: SearchFilters;
  updateFilters: (partial: Partial<SearchFilters>) => void;
  resetFilters: () => void;

  jobs: Job[];
  activeJobs: Job[];
  verifiedJobs: Job[];
  demoJobs: Job[];
  filteredJobs: Job[];
  filteredDemoJobs: Job[];
  selectedJob: Job | null;
  editingJob: Job | null;

  favorites: string[];
  toggleFavorite: (jobId: string) => void;
  clearFavorites: () => void;
  isFavorite: (jobId: string) => boolean;

  applications: ApplicationRecord[];
  recordWhatsAppApplication: (job: Job) => void;

  workers: WorkerAccount[];
  companies: CompanyAccount[];
  session: AuthSession | null;
  currentWorker: WorkerAccount | null;
  currentCompany: CompanyAccount | null;
  firebaseAuthInfo: {
    uid: string;
    email: string;
    displayName: string;
    providerIds: string[];
  } | null;

  registerWorker: (data: Omit<WorkerAccount, 'id' | 'createdAt'>) => { ok: boolean; error?: string };
  loginWorker: (email: string, password: string) => { ok: boolean; error?: string };
  updateWorkerProfile: (
    partial: Partial<Omit<WorkerAccount, 'id' | 'email' | 'password' | 'createdAt'>>,
  ) => Promise<{ ok: boolean; error?: string; syncedToCloud?: boolean }>;
  updateCompanyProfile: (
    partial: Partial<
      Pick<
        CompanyAccount,
        'name' | 'whatsapp' | 'city' | 'state' | 'neighborhood' | 'cnpj' | 'sector' | 'description'
      >
    >,
  ) => Promise<{ ok: boolean; error?: string }>;
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ ok: boolean; error?: string; isGoogleManaged?: boolean }>;
  sendPasswordReset: (email?: string) => Promise<{ ok: boolean; error?: string }>;

  registerCompany: (
    data: Omit<CompanyAccount, 'id' | 'createdAt'>,
  ) => Promise<{ ok: boolean; error?: string; isUpdate?: boolean }>;
  loginCompanyWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  loginCompany: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => Promise<void>;

  publishJob: (
    data: Omit<
      Job,
      | 'id'
      | 'companyId'
      | 'companyName'
      | 'publishedAt'
      | 'lastConfirmedAt'
      | 'status'
      | 'active'
      | 'isDemo'
      | 'whatsappClicks'
    >,
  ) => Promise<{ ok: boolean; error?: string; job?: Job }>;
  updateJob: (
    jobId: string,
    data: Partial<Omit<Job, 'id' | 'companyId' | 'publishedAt' | 'whatsappClicks'>>,
  ) => Promise<{ ok: boolean; error?: string }>;
  confirmJobAvailability: (jobId: string) => Promise<void>;
  closeJob: (jobId: string) => Promise<void>;
  reopenJobForApproval: (jobId: string) => Promise<void>;
  toggleJobActive: (jobId: string) => Promise<void>;
  deleteJob: (jobId: string) => Promise<void>;

  toast: ToastMessage | null;
  showToast: (text: string) => void;
}

const DEFAULT_FILTERS: SearchFilters = {
  query: '',
  city: '',
  neighborhood: '',
  category: 'todas',
  onlyNoExperience: false,
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RouteKey>('home');
  const [previousRoute, setPreviousRoute] = useState<RouteKey>('home');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);

  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [jobs, setJobs] = useState<Job[]>(() => readStorage<Job[]>(STORAGE_KEYS.jobs, INITIAL_JOBS));
  const [workers, setWorkers] = useState<WorkerAccount[]>(() =>
    readStorage<WorkerAccount[]>(STORAGE_KEYS.workers, INITIAL_WORKERS),
  );
  const [companies, setCompanies] = useState<CompanyAccount[]>(() =>
    readStorage<CompanyAccount[]>(STORAGE_KEYS.companies, INITIAL_COMPANIES),
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.favorites, []),
  );
  const [applications, setApplications] = useState<ApplicationRecord[]>(() =>
    readStorage<ApplicationRecord[]>(STORAGE_KEYS.applications, []),
  );
  const [session, setSession] = useState<AuthSession | null>(() =>
    readStorage<AuthSession | null>(STORAGE_KEYS.session, null),
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [firebaseUserUid, setFirebaseUserUid] = useState<string | null>(
    () => auth.currentUser?.uid ?? null,
  );
  const [firebaseAuthInfo, setFirebaseAuthInfo] = useState<AppContextValue['firebaseAuthInfo']>(
    () =>
      auth.currentUser
        ? {
            uid: auth.currentUser.uid,
            email: auth.currentUser.email || '',
            displayName: auth.currentUser.displayName || '',
            providerIds: auth.currentUser.providerData.map((p) => p.providerId),
          }
        : null,
  );

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUserUid(user?.uid ?? null);
      setFirebaseAuthInfo(
        user
          ? {
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName || '',
              providerIds: user.providerData.map((p) => p.providerId),
            }
          : null,
      );
    });
    return () => unsubAuth();
  }, []);

  // Load the signed-in user's own worker document from Firestore (strictly isolated to own UID).
  useEffect(() => {
    if (!firebaseUserUid || session?.role !== 'worker') return;
    let cancelled = false;
    fetchOwnWorkerFromFirestore(firebaseUserUid)
      .then((remote) => {
        if (cancelled || !remote) return;
        setWorkers((prev) => {
          const existing = prev.find((w) => w.id === remote.id);
          const merged: WorkerAccount = {
            id: remote.id,
            name: remote.name,
            email: remote.email,
            password: existing?.password || '',
            phone: remote.phone || '',
            city: remote.city || '',
            state: remote.state || 'BR',
            neighborhood: remote.neighborhood || '',
            desiredRole: remote.desiredRole || '',
            experienceLevel: remote.experienceLevel || 'sem-experiencia',
            bio: existing?.bio || '',
            skills: existing?.skills || [],
            availability: existing?.availability || 'Imediata',
            education: existing?.education || '',
            createdAt: remote.createdAt?.slice(0, 10) || new Date().toISOString().slice(0, 10),
          };
          return [merged, ...prev.filter((w) => w.id !== merged.id)];
        });
      })
      .catch(() => {
        // Offline or not yet created in Firestore — keep local state intact
      });
    return () => {
      cancelled = true;
    };
  }, [firebaseUserUid, session?.role]);

  const mapRemoteJob = (r: ManagedJob): Job => {
    const normalizedStatus: Job['status'] =
      r.status === 'approved' || r.status === 'rejected' || r.status === 'closed'
        ? r.status
        : 'pending';
    return {
      id: r.id,
      companyId: r.companyId,
      companyName: r.companyName,
      title: r.title,
      category: (r.category as Exclude<CategoryId, 'todas'>) || 'atendimento',
      city: r.city,
      state: r.state || 'BR',
      neighborhood: r.neighborhood,
      salary: r.salary || 'A combinar',
      contractType: (r.contractType as Job['contractType']) || 'CLT',
      workModel: (r.workModel as Job['workModel']) || 'Presencial',
      schedule: r.schedule || 'Horário comercial',
      noExperience: Boolean(r.noExperience),
      whatsapp: r.whatsapp || '',
      description: r.description || '',
      requirements: r.requirements || [],
      benefits: r.benefits || [],
      publishedAt: r.publishedAt,
      lastConfirmedAt: r.lastConfirmedAt || r.publishedAt,
      status: normalizedStatus,
      active: normalizedStatus === 'approved',
      isDemo: Boolean(r.isDemo),
      rejectionReason: r.rejectionReason,
      whatsappClicks: r.whatsappClicks || 0,
      sponsored: Boolean(r.sponsored),
    };
  };

  // Real-time sync of publicly approved jobs from Firestore.
  useEffect(() => {
    const unsubPublic = subscribeToPublicApprovedJobs((remoteJobs) => {
      setJobs((prev) => {
        const remoteMap = new Map(remoteJobs.map((r) => [r.id, mapRemoteJob(r)]));
        const activeCompanyUid = session?.role === 'company' ? (firebaseUserUid || session.userId) : null;
        // Keep local demo jobs and the active company's own jobs; replace/add approved remote jobs cleanly.
        const kept = prev.filter((j) => {
          if (j.isDemo) return true;
          if (remoteMap.has(j.id)) return false;
          if (activeCompanyUid && j.companyId === activeCompanyUid) return true;
          return false;
        });
        return [...Array.from(remoteMap.values()), ...kept];
      });
    });
    return () => {
      unsubPublic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.role, session?.userId, firebaseUserUid]);

  // Real-time sync of the authenticated company's own jobs (pending, approved, rejected, closed).
  useEffect(() => {
    if (session?.role !== 'company') return;
    const authUid = firebaseUserUid;
    if (!authUid) return;

    const unsubOwn = subscribeToCompanyJobs(authUid, (remoteOwnJobs) => {
      setJobs((prev) => {
        const ownMap = new Map(remoteOwnJobs.map((r) => [r.id, mapRemoteJob(r)]));
        const others = prev.filter((j) => j.companyId !== authUid && !ownMap.has(j.id));
        return [...Array.from(ownMap.values()), ...others];
      });
    });
    return () => {
      unsubOwn();
    };
  }, [session?.role, firebaseUserUid]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.jobs, jobs);
  }, [jobs]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.workers, workers);
  }, [workers]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.companies, companies);
  }, [companies]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.applications, applications);
  }, [applications]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.session, session);
  }, [session]);

  const showToast = (text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  };

  const navigate = (next: RouteKey, options?: { jobId?: string | null; editJobId?: string | null }) => {
    if (next !== route) {
      setPreviousRoute(route);
    }
    if (options && 'jobId' in options) {
      setSelectedJobId(options.jobId ?? null);
    }
    if (options && 'editJobId' in options) {
      setEditingJobId(options.editJobId ?? null);
    } else if (next !== 'publish-job') {
      setEditingJobId(null);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    const target = previousRoute === route ? 'home' : previousRoute;
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateFilters = (partial: Partial<SearchFilters>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const matchesFilters = (job: Job) => {
    const q = normalizeText(filters.query);
    const city = normalizeText(filters.city);
    const neighborhood = normalizeText(filters.neighborhood);

    if (filters.category !== 'todas' && job.category !== filters.category) return false;
    if (filters.onlyNoExperience && !job.noExperience) return false;
    if (city && !normalizeText(job.city).includes(city)) return false;
    if (neighborhood && !normalizeText(job.neighborhood).includes(neighborhood)) return false;
    if (q) {
      const categoryLabel = getCategoryLabel(job.category);
      const haystack = normalizeText(
        `${job.title} ${categoryLabel} ${job.companyName} ${job.description} ${job.requirements.join(' ')} ${job.city} ${job.neighborhood}`,
      );
      if (!haystack.includes(q)) return false;
    }
    return true;
  };

  // ONLY real, approved, non-demo jobs are presented as verified opportunities!
  const verifiedJobs = useMemo(
    () => jobs.filter((job) => job.status === 'approved' && !job.isDemo),
    [jobs],
  );

  // Demonstration examples kept strictly separated and labeled.
  const demoJobs = useMemo(() => jobs.filter((job) => job.isDemo), [jobs]);

  const activeJobs = verifiedJobs;

  const filteredJobs = useMemo(
    () => verifiedJobs.filter(matchesFilters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [verifiedJobs, filters],
  );

  const filteredDemoJobs = useMemo(
    () => demoJobs.filter(matchesFilters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [demoJobs, filters],
  );

  const selectedJob = useMemo(
    () => jobs.find((job) => job.id === selectedJobId) ?? null,
    [jobs, selectedJobId],
  );

  const editingJob = useMemo(
    () => jobs.find((job) => job.id === editingJobId) ?? null,
    [jobs, editingJobId],
  );

  const currentWorker = useMemo(() => {
    if (!session || session.role !== 'worker') return null;
    return workers.find((w) => w.id === session.userId) ?? null;
  }, [session, workers]);

  const currentCompany = useMemo(() => {
    if (!session || session.role !== 'company') return null;
    return companies.find((c) => c.id === session.userId) ?? null;
  }, [session, companies]);

  const toggleFavorite = (jobId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(jobId);
      if (exists) {
        showToast('Vaga removida dos favoritos.');
        return prev.filter((id) => id !== jobId);
      }
      showToast('Vaga salva nos seus favoritos.');
      return [jobId, ...prev];
    });
  };

  const clearFavorites = () => {
    setFavorites([]);
    showToast('Lista de favoritos limpa.');
  };

  const isFavorite = (jobId: string) => favorites.includes(jobId);

  const recordWhatsAppApplication = (job: Job) => {
    if (job.isDemo) return;
    setJobs((prev) =>
      prev.map((item) =>
        item.id === job.id ? { ...item, whatsappClicks: item.whatsappClicks + 1 } : item,
      ),
    );
    setApplications((prev) => {
      const withoutDup = prev.filter((a) => a.jobId !== job.id);
      const record: ApplicationRecord = {
        id: `app-${Date.now()}`,
        jobId: job.id,
        jobTitle: job.title,
        companyName: job.companyName,
        appliedAt: new Date().toISOString().slice(0, 10),
        workerId: currentWorker?.id,
      };
      return [record, ...withoutDup];
    });
    showToast(`Abrindo WhatsApp de ${job.companyName}.`);
  };

  const registerWorker = (data: Omit<WorkerAccount, 'id' | 'createdAt'>) => {
    const emailNorm = data.email.trim().toLowerCase();
    if (workers.some((w) => w.email.toLowerCase() === emailNorm)) {
      return { ok: false, error: 'Já existe uma conta de trabalhador com este e-mail.' };
    }
    const newWorker: WorkerAccount = {
      ...data,
      email: emailNorm,
      id: `worker-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setWorkers((prev) => [newWorker, ...prev]);
    setSession({ role: 'worker', userId: newWorker.id });
    showToast(`Bem-vindo(a), ${newWorker.name.split(' ')[0]}!`);
    return { ok: true };
  };

  const loginWorker = (email: string, password: string) => {
    const emailNorm = email.trim().toLowerCase();
    const found = workers.find(
      (w) => w.email.toLowerCase() === emailNorm && w.password === password,
    );
    if (!found) {
      return { ok: false, error: 'E-mail ou senha incorretos. Se for seu primeiro acesso, crie uma conta.' };
    }
    setSession({ role: 'worker', userId: found.id });
    showToast(`Olá novamente, ${found.name.split(' ')[0]}!`);
    return { ok: true };
  };

  const updateWorkerProfile = async (
    partial: Partial<Omit<WorkerAccount, 'id' | 'email' | 'password' | 'createdAt'>>,
  ): Promise<{ ok: boolean; error?: string; syncedToCloud?: boolean }> => {
    if (!currentWorker) {
      return { ok: false, error: 'Nenhuma conta de trabalhador conectada.' };
    }
    const updated: WorkerAccount = { ...currentWorker, ...partial };
    setWorkers((prev) => prev.map((w) => (w.id === currentWorker.id ? updated : w)));

    const activeUser = auth.currentUser;
    if (activeUser && activeUser.uid) {
      try {
        await saveOwnWorkerToFirestore(activeUser.uid, {
          name: updated.name,
          email: activeUser.email || updated.email,
          phone: updated.phone,
          city: updated.city || 'Brasil',
          state: updated.state || 'BR',
          neighborhood: updated.neighborhood || '',
          desiredRole: updated.desiredRole || '',
          experienceLevel: updated.experienceLevel,
        });
        showToast('Dados salvos na sua conta com segurança.');
        return { ok: true, syncedToCloud: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao sincronizar com o banco de dados.';
        return { ok: false, error: msg, syncedToCloud: false };
      }
    }

    showToast('Perfil atualizado neste dispositivo.');
    return { ok: true, syncedToCloud: false };
  };

  const updateCompanyProfile = async (
    partial: Partial<
      Pick<
        CompanyAccount,
        'name' | 'whatsapp' | 'city' | 'state' | 'neighborhood' | 'cnpj' | 'sector' | 'description'
      >
    >,
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!currentCompany) {
      return { ok: false, error: 'Nenhuma empresa conectada.' };
    }
    const updated: CompanyAccount = { ...currentCompany, ...partial };
    try {
      let user = auth.currentUser;
      if (!user) {
        return {
          ok: false,
          error: 'Entre novamente com sua conta Google na área Empresas para salvar alterações no servidor.',
        };
      }
      await saveCompanyToFirestore(user.uid, {
        name: updated.name,
        cnpj: updated.cnpj,
        sector: updated.sector,
        city: updated.city,
        state: updated.state,
        neighborhood: updated.neighborhood,
        whatsapp: updated.whatsapp,
        email: updated.email,
        description: updated.description,
      });
      setCompanies((prev) => prev.map((c) => (c.id === currentCompany.id ? updated : c)));
      showToast('Dados da empresa atualizados no banco de dados.');
      return { ok: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('bloqueada')) return { ok: false, error: msg };
      return { ok: false, error: 'Não foi possível atualizar os dados no Firebase Firestore.' };
    }
  };

  const changePassword = async (
    currentPassword: string,
    newPassword: string,
  ): Promise<{ ok: boolean; error?: string; isGoogleManaged?: boolean }> => {
    if (!newPassword || newPassword.length < 6) {
      return { ok: false, error: 'A nova senha deve ter pelo menos 6 caracteres.' };
    }

    const activeUser = auth.currentUser;
    if (activeUser) {
      const hasPasswordProvider = activeUser.providerData.some(
        (p) => p.providerId === 'password',
      );
      if (!hasPasswordProvider) {
        return {
          ok: false,
          isGoogleManaged: true,
          error: 'Sua conta está conectada pelo Google. A senha é gerenciada diretamente na sua Conta Google.',
        };
      }
      if (!currentPassword) {
        return { ok: false, error: 'Digite sua senha atual para confirmar a alteração.' };
      }
      if (!activeUser.email) {
        return { ok: false, error: 'Não foi possível identificar o e-mail desta conta.' };
      }
      try {
        const credential = EmailAuthProvider.credential(activeUser.email, currentPassword);
        await reauthenticateWithCredential(activeUser, credential);
        await updatePassword(activeUser, newPassword);
        showToast('Senha alterada com segurança.');
        return { ok: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('wrong-password') || msg.includes('invalid-credential')) {
          return { ok: false, error: 'Senha atual incorreta.' };
        }
        if (msg.includes('weak-password')) {
          return { ok: false, error: 'Escolha uma senha mais forte (mínimo 6 caracteres).' };
        }
        if (msg.includes('requires-recent-login')) {
          return { ok: false, error: 'Por segurança, saia e entre novamente antes de trocar sua senha.' };
        }
        return { ok: false, error: 'Não foi possível alterar sua senha agora. Tente novamente.' };
      }
    }

    if (currentWorker) {
      if (!currentPassword || currentWorker.password !== currentPassword) {
        return { ok: false, error: 'Senha atual incorreta.' };
      }
      setWorkers((prev) =>
        prev.map((w) => (w.id === currentWorker.id ? { ...w, password: newPassword } : w)),
      );
      showToast('Senha atualizada com sucesso.');
      return { ok: true };
    }

    return { ok: false, error: 'Entre na sua conta para alterar a senha.' };
  };

  const sendPasswordReset = async (
    emailOverride?: string,
  ): Promise<{ ok: boolean; error?: string }> => {
    const targetEmail = (
      emailOverride ||
      auth.currentUser?.email ||
      currentWorker?.email ||
      currentCompany?.email ||
      ''
    )
      .trim()
      .toLowerCase();
    if (!targetEmail) {
      return { ok: false, error: 'Informe um e-mail válido.' };
    }
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      showToast('Link de redefinição enviado para seu e-mail.');
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Não foi possível enviar o e-mail de redefinição. Contas Google alteram a senha direto pelo Google.',
      };
    }
  };

  const registerCompany = async (
    data: Omit<CompanyAccount, 'id' | 'createdAt'>,
  ): Promise<{ ok: boolean; error?: string; isUpdate?: boolean }> => {
    try {
      let user = auth.currentUser;
      if (!user) {
        const cred = await signInWithPopup(auth, googleProvider);
        user = cred.user;
      }

      if (!user || !user.uid) {
        return {
          ok: false,
          error: 'É necessário autenticar sua conta Google para salvar a empresa com segurança.',
        };
      }

      const emailNorm = data.email.trim().toLowerCase();
      const { company: saved, isUpdate } = await saveCompanyToFirestore(user.uid, {
        name: data.name,
        cnpj: data.cnpj,
        sector: data.sector,
        city: data.city,
        state: data.state,
        neighborhood: data.neighborhood,
        whatsapp: data.whatsapp,
        email: emailNorm,
        description: data.description,
      });

      const localCompany: CompanyAccount = {
        id: saved.id,
        ownerUid: user.uid,
        name: saved.name,
        cnpj: saved.cnpj || '',
        sector: saved.sector || 'Comércio e Serviços',
        city: saved.city,
        state: saved.state || 'BR',
        neighborhood: saved.neighborhood || 'Centro',
        whatsapp: saved.whatsapp,
        email: saved.email,
        password: data.password,
        description: saved.description || '',
        createdAt: saved.createdAt.slice(0, 10),
      };

      setCompanies((prev) => [localCompany, ...prev.filter((c) => c.id !== localCompany.id)]);
      setSession({ role: 'company', userId: localCompany.id });
      showToast(
        isUpdate
          ? `Dados da empresa ${localCompany.name} atualizados no banco de dados!`
          : `Empresa ${localCompany.name} cadastrada com sucesso no banco de dados!`,
      );
      return { ok: true, isUpdate };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('auth/popup-closed-by-user') || message.includes('auth/cancelled-popup-request')) {
        return {
          ok: false,
          error: 'Login com Google cancelado. Conclua o login para salvar sua empresa no banco de dados.',
        };
      }
      if (message.includes('auth/popup-blocked')) {
        return {
          ok: false,
          error: 'O navegador bloqueou a janela de login do Google. Permita pop-ups e tente novamente.',
        };
      }
      if (message.includes('bloqueada')) {
        return { ok: false, error: message };
      }
      if (message.toLowerCase().includes('permission') || message.toLowerCase().includes('insufficient')) {
        return {
          ok: false,
          error: 'Sem permissão no Firestore para gravar este cadastro. Verifique se está conectado com sua conta Google.',
        };
      }
      return {
        ok: false,
        error: 'Não foi possível salvar a empresa no Firebase Firestore. Tente novamente.',
      };
    }
  };

  const loginCompanyWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const user = cred.user;
      const remote = await fetchOwnCompanyFromFirestore(user.uid);
      if (!remote) {
        return {
          ok: false,
          error: 'Nenhuma empresa cadastrada para esta conta Google. Preencha a aba "Cadastrar empresa".',
        };
      }
      if (remote.status === 'blocked') {
        return {
          ok: false,
          error: remote.blockReason
            ? `Esta empresa está bloqueada: ${remote.blockReason}`
            : 'Esta empresa foi bloqueada pela administração.',
        };
      }

      const localCompany: CompanyAccount = {
        id: remote.id,
        ownerUid: user.uid,
        name: remote.name,
        cnpj: remote.cnpj || '',
        sector: remote.sector || 'Comércio e Serviços',
        city: remote.city,
        state: remote.state || 'BR',
        neighborhood: remote.neighborhood || 'Centro',
        whatsapp: remote.whatsapp,
        email: remote.email,
        password: '',
        description: remote.description || '',
        createdAt: remote.createdAt.slice(0, 10),
      };
      setCompanies((prev) => [localCompany, ...prev.filter((c) => c.id !== localCompany.id)]);
      setSession({ role: 'company', userId: localCompany.id });
      showToast(`Painel da empresa ${localCompany.name} aberto.`);
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.includes('auth/popup-closed-by-user') || message.includes('auth/cancelled-popup-request')) {
        return { ok: false, error: 'Login com Google cancelado.' };
      }
      if (message.includes('auth/popup-blocked')) {
        return { ok: false, error: 'Permita pop-ups no navegador para entrar com o Google.' };
      }
      return { ok: false, error: 'Erro ao consultar o cadastro da empresa no Firestore.' };
    }
  };

  const loginCompany = (email: string, password: string) => {
    const emailNorm = email.trim().toLowerCase();
    const found = companies.find(
      (c) => c.email.toLowerCase() === emailNorm && c.password === password,
    );
    if (!found) {
      return { ok: false, error: 'E-mail ou senha da empresa incorretos.' };
    }
    setSession({ role: 'company', userId: found.id });
    showToast(`Painel da empresa ${found.name} aberto.`);
    return { ok: true };
  };

  const logout = async () => {
    try {
      if (auth.currentUser) {
        await signOut(auth);
      }
    } catch {
      // Ignore sign-out network errors and clear local session anyway
    }
    setSession(null);
    showToast('Você saiu da sua conta.');
    navigate('home');
  };

  // Every newly published job MUST have a responsible company and enters Firestore with status "pending" (PENDENTE).
  const publishJob = async (
    data: Omit<
      Job,
      | 'id'
      | 'companyId'
      | 'companyName'
      | 'publishedAt'
      | 'lastConfirmedAt'
      | 'status'
      | 'active'
      | 'isDemo'
      | 'whatsappClicks'
    >,
  ): Promise<{ ok: boolean; error?: string; job?: Job }> => {
    if (!currentCompany || !currentCompany.name.trim()) {
      return { ok: false, error: 'Entre como empresa cadastrada antes de enviar uma vaga.' };
    }

    try {
      let user = auth.currentUser;
      if (!user) {
        const cred = await signInWithPopup(auth, googleProvider);
        user = cred.user;
      }

      const remoteCompany = await fetchOwnCompanyFromFirestore(user.uid);
      if (!remoteCompany) {
        return {
          ok: false,
          error:
            'Esta conta Google ainda não possui uma empresa cadastrada no Firestore. Cadastre sua empresa primeiro na aba Empresas.',
        };
      }
      if (remoteCompany.status === 'blocked') {
        return {
          ok: false,
          error: remoteCompany.blockReason
            ? `Esta empresa está bloqueada: ${remoteCompany.blockReason}`
            : 'Esta empresa está bloqueada pela administração e não pode publicar vagas.',
        };
      }

      const syncedCompany: CompanyAccount = {
        id: remoteCompany.id,
        ownerUid: user.uid,
        name: remoteCompany.name,
        cnpj: remoteCompany.cnpj || '',
        sector: remoteCompany.sector || 'Comércio e Serviços',
        city: remoteCompany.city,
        state: remoteCompany.state || 'BR',
        neighborhood: remoteCompany.neighborhood || 'Centro',
        whatsapp: remoteCompany.whatsapp,
        email: remoteCompany.email,
        password: currentCompany.password,
        description: remoteCompany.description || '',
        createdAt: remoteCompany.createdAt.slice(0, 10),
      };
      setCompanies((prev) => [syncedCompany, ...prev.filter((c) => c.id !== syncedCompany.id)]);
      if (session?.userId !== syncedCompany.id) {
        setSession({ role: 'company', userId: syncedCompany.id });
      }

      const saved = await saveCompanyJobToFirestore(user.uid, remoteCompany.name.trim(), data);
      const mapped = mapRemoteJob(saved);
      setJobs((prev) => [mapped, ...prev.filter((j) => j.id !== mapped.id)]);
      showToast('Vaga enviada para análise! Status: PENDENTE até aprovação.');
      return { ok: true, job: mapped };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('auth/popup-closed-by-user') || msg.includes('auth/cancelled-popup-request')) {
        return { ok: false, error: 'Login com Google cancelado. Autentique-se para enviar a vaga.' };
      }
      if (msg.includes('auth/popup-blocked')) {
        return { ok: false, error: 'O navegador bloqueou o pop-up do Google. Permita pop-ups e tente novamente.' };
      }
      if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
        return {
          ok: false,
          error: 'Sem permissão no Firestore. Verifique se sua empresa está ativa e conectada com Google.',
        };
      }
      return { ok: false, error: 'Erro ao salvar a vaga no Firebase Firestore. Tente novamente.' };
    }
  };

  const updateJob = async (
    jobId: string,
    data: Partial<Omit<Job, 'id' | 'companyId' | 'publishedAt' | 'whatsappClicks'>>,
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!currentCompany) {
      return { ok: false, error: 'Entre como empresa para editar a vaga.' };
    }
    const existing = jobs.find((j) => j.id === jobId);
    try {
      let user = auth.currentUser;
      if (!user) {
        const cred = await signInWithPopup(auth, googleProvider);
        user = cred.user;
      }

      if (existing && existing.companyId !== user.uid) {
        return {
          ok: false,
          error: 'Conecte-se com a mesma conta Google usada para cadastrar esta vaga.',
        };
      }

      const remoteCompany = await fetchOwnCompanyFromFirestore(user.uid);
      const companyName = remoteCompany?.name?.trim() || currentCompany.name.trim();

      const saved = await saveCompanyJobToFirestore(
        user.uid,
        companyName,
        {
          title: data.title ?? existing?.title ?? '',
          category: data.category ?? existing?.category ?? 'atendimento',
          city: data.city ?? existing?.city ?? currentCompany.city,
          state: data.state ?? existing?.state ?? currentCompany.state,
          neighborhood: data.neighborhood ?? existing?.neighborhood ?? currentCompany.neighborhood,
          salary: data.salary ?? existing?.salary ?? 'A combinar',
          contractType: data.contractType ?? existing?.contractType ?? 'CLT',
          workModel: data.workModel ?? existing?.workModel ?? 'Presencial',
          schedule: data.schedule ?? existing?.schedule ?? 'Horário comercial',
          noExperience: data.noExperience ?? existing?.noExperience ?? false,
          whatsapp: data.whatsapp ?? existing?.whatsapp ?? currentCompany.whatsapp,
          description: data.description ?? existing?.description ?? '',
          requirements: data.requirements ?? existing?.requirements ?? [],
          benefits: data.benefits ?? existing?.benefits ?? [],
        },
        jobId,
      );
      const mapped = mapRemoteJob(saved);
      setJobs((prev) => [mapped, ...prev.filter((j) => j.id !== mapped.id)]);
      showToast('Vaga atualizada e reenviada como PENDENTE para aprovação.');
      return { ok: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('auth/popup-closed-by-user') || msg.includes('auth/cancelled-popup-request')) {
        return { ok: false, error: 'Login com Google cancelado.' };
      }
      return { ok: false, error: 'Erro ao atualizar a vaga no Firebase Firestore.' };
    }
  };

  const confirmJobAvailability = async (jobId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      await confirmCompanyJobInFirestore(jobId);
      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId ? { ...job, lastConfirmedAt: today } : job,
        ),
      );
      showToast('Disponibilidade da vaga confirmada no Firestore.');
    } catch {
      showToast('Não foi possível confirmar a vaga no Firestore agora.');
    }
  };

  const closeJob = async (jobId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      await updateCompanyJobStatusInFirestore(jobId, 'closed');
      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId
            ? { ...job, status: 'closed', active: false, lastConfirmedAt: today }
            : job,
        ),
      );
      showToast('Vaga encerrada e atualizada no Firestore.');
    } catch {
      showToast('Não foi possível encerrar a vaga no Firestore agora.');
    }
  };

  const reopenJobForApproval = async (jobId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    try {
      await updateCompanyJobStatusInFirestore(jobId, 'pending');
      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId
            ? { ...job, status: 'pending', active: false, lastConfirmedAt: today }
            : job,
        ),
      );
      showToast('Vaga reenviada como PENDENTE para aprovação.');
    } catch {
      showToast('Não foi possível reenviar a vaga para aprovação.');
    }
  };

  const toggleJobActive = async (jobId: string) => {
    const target = jobs.find((j) => j.id === jobId);
    if (!target) return;
    if (target.status === 'closed') {
      await reopenJobForApproval(jobId);
    } else {
      await closeJob(jobId);
    }
  };

  const deleteJob = async (jobId: string) => {
    try {
      await deleteManagedJob(jobId);
      setJobs((prev) => prev.filter((job) => job.id !== jobId));
      setFavorites((prev) => prev.filter((id) => id !== jobId));
      showToast('Vaga excluída do Firestore.');
    } catch {
      showToast('Não foi possível excluir a vaga do Firestore.');
    }
  };

  const value: AppContextValue = {
    route,
    previousRoute,
    selectedJobId,
    editingJobId,
    navigate,
    goBack,
    filters,
    updateFilters,
    resetFilters,
    jobs,
    activeJobs,
    verifiedJobs,
    demoJobs,
    filteredJobs,
    filteredDemoJobs,
    selectedJob,
    editingJob,
    favorites,
    toggleFavorite,
    clearFavorites,
    isFavorite,
    applications,
    recordWhatsAppApplication,
    workers,
    companies,
    session,
    currentWorker,
    currentCompany,
    firebaseAuthInfo,
    registerWorker,
    loginWorker,
    updateWorkerProfile,
    updateCompanyProfile,
    changePassword,
    sendPasswordReset,
    registerCompany,
    loginCompanyWithGoogle,
    loginCompany,
    logout,
    publishJob,
    updateJob,
    confirmJobAvailability,
    closeJob,
    reopenJobForApproval,
    toggleJobActive,
    deleteJob,
    toast,
    showToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
}
