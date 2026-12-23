import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Database,
  DollarSign,
  History,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  MapPin,
  Menu,
  Phone,
  RefreshCw,
  Settings,
  ShieldAlert,
  Star,
  TrendingUp,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  addRevenueEntry,
  DEFAULT_AD_SLOTS,
  deleteManagedJob,
  deleteRevenueEntry,
  fetchAdminSnapshot,
  importCatalogToFirestore,
  logAdminAction,
  removeAdminMember,
  saveAdminMember,
  saveAdSlot,
  saveAppSettings,
  saveDailyMetric,
  saveManagedJob,
  subscribeToCompanies,
  subscribeToJobs,
  updateCompanyStatus,
  updateJobModeration,
  updateJobSponsorship,
  updateReportStatus,
  updateWorkerStatus,
} from '../../lib/adminService';
import {
  AccountStatus,
  AdminLog,
  AdminSectionKey,
  AdminUserDoc,
  AdSlot,
  AppSettings,
  DailyMetric,
  formatBRL,
  JobModerationStatus,
  JobReport,
  ManagedCompany,
  ManagedJob,
  ManagedWorker,
  ReportStatus,
  RevenueEntry,
} from '../../types/admin';
import { AdminGrowthChart } from './AdminCharts';
import { AdminModerationTabs } from './AdminModerationTabs';
import { AdminMonetizationTabs } from './AdminMonetizationTabs';

interface OwnerControlCenterProps {
  admin: { uid: string; email: string; name: string; role: 'owner' | 'admin' };
  onExit: () => void;
  onSignOut: () => Promise<void>;
}

const NAV_ITEMS: { key: AdminSectionKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { key: 'pending-jobs', label: 'Pendentes', icon: <Clock className="w-4 h-4" /> },
  { key: 'workers', label: 'Trabalhadores', icon: <Users className="w-4 h-4" /> },
  { key: 'companies', label: 'Empresas', icon: <Building2 className="w-4 h-4" /> },
  { key: 'jobs', label: 'Vagas', icon: <Briefcase className="w-4 h-4" /> },
  { key: 'reports', label: 'Denúncias', icon: <ShieldAlert className="w-4 h-4" /> },
  { key: 'blocked', label: 'Bloqueados', icon: <Ban className="w-4 h-4" /> },
  { key: 'monetization', label: 'Monetização', icon: <DollarSign className="w-4 h-4" /> },
  { key: 'sponsored', label: 'Patrocinadas', icon: <Star className="w-4 h-4" /> },
  { key: 'ad-slots', label: 'Publicidade', icon: <LayoutGrid className="w-4 h-4" /> },
  { key: 'growth', label: 'Crescimento', icon: <TrendingUp className="w-4 h-4" /> },
  { key: 'logs', label: 'Histórico', icon: <History className="w-4 h-4" /> },
  { key: 'settings', label: 'Configurações', icon: <Settings className="w-4 h-4" /> },
];

export const OwnerControlCenter: React.FC<OwnerControlCenterProps> = ({
  admin,
  onExit,
  onSignOut,
}) => {
  const [section, setSection] = useState<AdminSectionKey>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [importing, setImporting] = useState(false);

  const [workers, setWorkers] = useState<ManagedWorker[]>([]);
  const [companies, setCompanies] = useState<ManagedCompany[]>([]);
  const [jobs, setJobs] = useState<ManagedJob[]>([]);
  const [reports, setReports] = useState<JobReport[]>([]);
  const [adSlots, setAdSlots] = useState<AdSlot[]>([]);
  const [revenueEntries, setRevenueEntries] = useState<RevenueEntry[]>([]);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetric[]>([]);
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [admins, setAdmins] = useState<AdminUserDoc[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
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
  });

  // Extra admin form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  // Quick rejection inside Dashboard pending queue
  const [dashRejectingId, setDashRejectingId] = useState<string | null>(null);
  const [dashRejectReason, setDashRejectReason] = useState('');

  const notify = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(''), 3500);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const snap = await fetchAdminSnapshot();
      setWorkers(snap.workers);
      setCompanies(snap.companies);
      setJobs(snap.jobs);
      setReports(snap.reports);
      setAdSlots(snap.adSlots);
      setRevenueEntries(snap.revenueEntries);
      setDailyMetrics(snap.dailyMetrics);
      setLogs(snap.logs);
      setSettings(snap.settings);
      setAdmins(snap.admins);
    } catch {
      notify('Erro ao carregar dados do Firestore. Verifique suas permissões.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const unsubscribeCompanies = subscribeToCompanies(
      (liveCompanies) => {
        setCompanies(liveCompanies);
      },
      () => {
        notify('Não foi possível sincronizar a coleção empresas em tempo real.');
      },
    );
    const unsubscribeJobs = subscribeToJobs(
      (liveJobs) => {
        setJobs(liveJobs);
      },
      () => {
        notify('Não foi possível sincronizar a coleção jobs em tempo real.');
      },
    );
    return () => {
      unsubscribeCompanies();
      unsubscribeJobs();
    };
  }, [loadData]);

  const handleJobModeration = async (
    id: string,
    status: JobModerationStatus,
    rejectionReason?: string,
  ) => {
    const targetJob = jobs.find((j) => j.id === id);
    await updateJobModeration(id, status, rejectionReason);
    const jobLabel = targetJob ? `"${targetJob.title}" (${targetJob.companyName})` : id;
    await logAdminAction(
      admin,
      `VAGA_${status.toUpperCase()}`,
      'job',
      id,
      rejectionReason
        ? `Vaga ${jobLabel} alterada para ${status}. Motivo: ${rejectionReason}`
        : `Vaga ${jobLabel} alterada para ${status}.`,
    );
    await loadData();
    if (status === 'approved') {
      notify('Vaga aprovada e publicada como verificada.');
    } else if (status === 'rejected') {
      notify('Vaga rejeitada e registrada no histórico.');
    } else if (status === 'closed') {
      notify('Vaga encerrada e registrada no histórico.');
    } else {
      notify('Situação da vaga atualizada.');
    }
  };

  const handleImportCatalog = async () => {
    setImporting(true);
    try {
      await importCatalogToFirestore({ uid: admin.uid, email: admin.email });
      await loadData();
      notify('Espaços AdMob e configurações padrão criados no Firestore (sem dados fictícios).');
    } finally {
      setImporting(false);
    }
  };

  const pendingJobs = jobs.filter((j) => j.status === 'pending');

  const openReportsCount = reports.filter((r) => r.status === 'open').length;
  const pendingJobsCount = jobs.filter((j) => j.status === 'pending').length;
  const totalWhatsappClicks = jobs.reduce((sum, j) => sum + (j.whatsappClicks || 0), 0);
  const totalVisits = dailyMetrics.reduce((sum, m) => sum + m.visits, 0);
  const totalRevenueCents = revenueEntries.reduce((sum, r) => sum + r.amountCents, 0);

  const handleSelectSection = (next: AdminSectionKey) => {
    setSection(next);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F3F7F4] text-[#0A291F] flex overflow-x-clip">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0B3D2E] text-white shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-white/10">
          <span className="font-display text-lg font-extrabold tracking-tight block">
            VAGAS MUNDE
          </span>
          <p className="text-xs text-[#86EFAC] mt-0.5">Central do Proprietário</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = section === item.key;
            const badge =
              item.key === 'reports'
                ? openReportsCount
                : item.key === 'pending-jobs'
                  ? pendingJobsCount
                  : 0;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectSection(item.key)}
                className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-sm font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#0B3D2E] font-bold'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {badge > 0 && (
                  <span
                    className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums ${
                      active ? 'bg-[#16A34A] text-white' : 'bg-[#22C55E] text-[#062118]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <p className="text-white/70 truncate">{admin.email}</p>
          <button
            type="button"
            onClick={onExit}
            className="w-full min-h-[38px] px-3 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar ao app
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="w-full min-h-[38px] px-3 rounded-lg border border-white/15 hover:bg-white/10 text-white/85 font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sair
          </button>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex">
          <div className="w-76 max-w-[85vw] bg-[#0B3D2E] text-white h-full flex flex-col pt-safe pb-safe shadow-2xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <p className="font-display text-base font-extrabold">VAGAS MUNDE</p>
                <p className="text-[11px] text-[#86EFAC]">Central do Proprietário</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const badge =
                  item.key === 'reports'
                    ? openReportsCount
                    : item.key === 'pending-jobs'
                      ? pendingJobsCount
                      : 0;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleSelectSection(item.key)}
                    className={`w-full min-h-[44px] px-3.5 rounded-full text-sm flex items-center justify-between gap-2.5 cursor-pointer transition-colors ${
                      section === item.key
                        ? 'bg-white text-[#0B3D2E] font-bold'
                        : 'text-white/85 hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badge > 0 && (
                      <span
                        className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums ${
                          section === item.key
                            ? 'bg-[#16A34A] text-white'
                            : 'bg-[#22C55E] text-[#062118]'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2">
              <p className="text-[11px] text-white/65 truncate px-1">{admin.email}</p>
              <button
                type="button"
                onClick={onExit}
                className="w-full min-h-[42px] px-4 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Voltar ao app
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full min-h-[42px] px-4 rounded-full border border-white/20 text-white/90 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sair da conta
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 pt-safe bg-[#0B3D2E] text-white lg:bg-white lg:text-[#0A291F] lg:border-b lg:border-[#DCE7E1]">
          <div className="h-[54px] px-3 sm:px-4 md:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menu"
                className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-white hover:bg-white/10 active:scale-[0.96] cursor-pointer"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] text-[#86EFAC] font-semibold leading-none lg:hidden">
                  Central do Proprietário
                </p>
                <p className="text-sm font-bold lg:font-normal lg:text-[#647C72] truncate leading-tight mt-0.5 lg:mt-0">
                  <span className="hidden lg:inline">Central / </span>
                  <span className="lg:font-semibold lg:text-[#0A291F]">
                    {NAV_ITEMS.find((i) => i.key === section)?.label}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onExit}
                className="lg:hidden min-h-[36px] px-3 rounded-full bg-white/12 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                App
              </button>
              <button
                type="button"
                onClick={loadData}
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white lg:bg-white lg:hover:bg-[#F6F9F7] lg:border lg:border-[#DCE7E1] lg:text-[#0B3D2E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-[0.97] transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Atualizar</span>
              </button>
            </div>
          </div>
        </header>

        <main
          key={section}
          className="app-screen-enter flex-1 p-4 md:p-8 pb-28 lg:pb-8 max-w-7xl w-full mx-auto space-y-5"
        >
          {feedback && (
            <div
              role="status"
              className="px-4 py-3 rounded-2xl bg-[#0B3D2E] text-white text-sm font-medium shadow-app-card"
            >
              {feedback}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-24 rounded-3xl bg-white shadow-app-card animate-pulse"
                />
              ))}
            </div>
          ) : section === 'dashboard' ? (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#16A34A]">Visão geral em tempo real</p>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F]">
                    Dashboard Administrativo
                  </h1>
                </div>

                {jobs.length === 0 && (
                  <button
                    type="button"
                    disabled={importing}
                    onClick={handleImportCatalog}
                    className="min-h-[44px] px-5 py-2 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] disabled:opacity-60 text-white text-xs font-bold rounded-full inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-all"
                  >
                    <Database className="w-4 h-4" />
                    {importing ? 'Inicializando...' : 'Inicializar espaços AdMob e configurações'}
                  </button>
                )}
              </div>

              {/* 6 main KPI cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
                  <p className="text-xs text-[#647C72]">Trabalhadores</p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F] mt-1 tabular-nums">
                    {workers.length}
                  </p>
                </div>
                <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
                  <p className="text-xs text-[#647C72]">Empresas</p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F] mt-1 tabular-nums">
                    {companies.length}
                  </p>
                </div>
                <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
                  <p className="text-xs text-[#647C72]">Vagas (pendentes: {pendingJobsCount})</p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B3D2E] mt-1 tabular-nums">
                    {jobs.length}
                  </p>
                </div>
                <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
                  <p className="text-xs text-[#647C72]">Candidaturas (WhatsApp)</p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#16A34A] mt-1 tabular-nums">
                    {totalWhatsappClicks}
                  </p>
                </div>
                <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
                  <p className="text-xs text-[#647C72]">Visitas registradas</p>
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F] mt-1 tabular-nums">
                    {totalVisits.toLocaleString('pt-BR')}
                  </p>
                </div>
                <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
                  <p className="text-xs text-[#647C72]">Receita real registrada</p>
                  <p className="font-display text-xl sm:text-3xl font-extrabold text-[#0B3D2E] mt-1 tabular-nums">
                    {formatBRL(totalRevenueCents)}
                  </p>
                </div>
              </div>

              {/* Fila prioritária: vagas aguardando aprovação */}
              <section className="bg-white rounded-3xl shadow-app-card overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-[#EDF3F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div>
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#0A291F]">
                      Vagas aguardando aprovação ({pendingJobs.length})
                    </h2>
                    <p className="text-xs text-[#647C72]">
                      Somente vagas aprovadas aparecem publicamente como verificadas no VAGAS MUNDE.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectSection('jobs')}
                    className="min-h-[38px] px-4 rounded-full bg-[#F3F7F4] hover:bg-[#DCFCE7] text-xs font-bold text-[#0B3D2E] cursor-pointer whitespace-nowrap self-start sm:self-auto transition-colors"
                  >
                    Gerenciar todas
                  </button>
                </div>

                {pendingJobs.length === 0 ? (
                  <p className="p-6 text-center text-sm text-[#647C72]">
                    Nenhuma vaga pendente no momento. Assim que uma empresa enviar uma vaga, ela aparecerá aqui em tempo real.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EDF3F0]">
                    {pendingJobs.map((job) => (
                      <div key={job.id} className="p-4 sm:p-5 space-y-3">
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                              <span className="font-bold text-amber-700">
                                PENDENTE
                              </span>
                              <span aria-hidden="true" className="text-[#DCE7E1]">·</span>
                              <span className="text-[#0B3D2E] font-semibold">
                                {job.companyName}
                              </span>
                              <span aria-hidden="true" className="text-[#DCE7E1]">·</span>
                              <span className="text-[#647C72] tabular-nums">{job.publishedAt}</span>
                            </div>

                            <h3 className="font-display text-base font-bold text-[#0A291F]">
                              {job.title}
                            </h3>

                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#415A50]">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-[#16A34A]" />
                                {job.neighborhood}, {job.city}
                                {job.state ? ` - ${job.state}` : ''}
                              </span>
                              <span className="font-semibold text-[#0B3D2E] tabular-nums">
                                Salário: {job.salary || 'A combinar'}
                              </span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Phone className="w-3.5 h-3.5 text-[#16A34A]" />
                                Contato: {job.whatsapp || 'Não informado'}
                              </span>
                            </div>

                            {job.description && (
                              <p className="text-xs text-[#415A50] bg-[#F3F7F4] rounded-2xl p-3 leading-relaxed">
                                {job.description}
                              </p>
                            )}
                          </div>

                          <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={() => handleJobModeration(job.id, 'approved')}
                              className="min-h-[44px] px-5 rounded-full bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              APROVAR
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDashRejectingId(job.id);
                                setDashRejectReason('');
                              }}
                              className="min-h-[44px] px-5 rounded-full border border-red-200 bg-white text-red-700 hover:bg-red-50 active:scale-[0.98] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                            >
                              <XCircle className="w-4 h-4" />
                              REJEITAR
                            </button>
                          </div>
                        </div>

                        {dashRejectingId === job.id && (
                          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#EDF3F0]">
                            <input
                              type="text"
                              value={dashRejectReason}
                              onChange={(e) => setDashRejectReason(e.target.value)}
                              placeholder="Motivo da rejeição (opcional)"
                              className="flex-1 min-h-[42px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs focus:outline-none focus:border-red-300 focus:bg-white"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await handleJobModeration(
                                  job.id,
                                  'rejected',
                                  dashRejectReason.trim() || 'Rejeitada pela moderação de autenticidade.',
                                );
                                setDashRejectingId(null);
                                setDashRejectReason('');
                              }}
                              className="min-h-[42px] px-5 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                            >
                              Confirmar rejeição
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDashRejectingId(null);
                                setDashRejectReason('');
                              }}
                              className="min-h-[42px] px-4 rounded-full border border-[#DCE7E1] text-xs font-semibold cursor-pointer"
                            >
                              Cancelar
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <AdminGrowthChart metrics={dailyMetrics} jobs={jobs} compact />

              {openReportsCount > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-red-900">
                      {openReportsCount}{' '}
                      {openReportsCount === 1
                        ? 'denúncia de vaga falsa aguardando análise'
                        : 'denúncias de vagas falsas aguardando análise'}
                    </p>
                    <p className="text-xs text-red-700 mt-0.5">
                      Revise rapidamente para proteger os trabalhadores da plataforma.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSection('reports')}
                    className="min-h-[40px] px-4 rounded-xl bg-red-600 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Abrir denúncias
                  </button>
                </div>
              )}
            </div>
          ) : section === 'workers' ||
            section === 'companies' ||
            section === 'jobs' ||
            section === 'pending-jobs' ||
            section === 'reports' ||
            section === 'blocked' ? (
            <AdminModerationTabs
              key={section}
              section={section === 'pending-jobs' ? 'jobs' : section}
              initialJobFilter={section === 'pending-jobs' ? 'pending' : 'all'}
              workers={workers}
              companies={companies}
              jobs={jobs}
              reports={reports}
              onWorkerStatus={async (id: string, status: AccountStatus, reason: string) => {
                await updateWorkerStatus(id, status, reason);
                await logAdminAction(
                  admin,
                  status === 'blocked' ? 'BLOQUEAR_TRABALHADOR' : 'DESBLOQUEAR_TRABALHADOR',
                  'worker',
                  id,
                  `Trabalhador ${id} alterado para ${status}. ${reason}`,
                );
                await loadData();
                notify(status === 'blocked' ? 'Trabalhador bloqueado.' : 'Trabalhador reativado.');
              }}
              onCompanyStatus={async (id: string, status: AccountStatus, reason: string) => {
                await updateCompanyStatus(id, status, reason);
                await logAdminAction(
                  admin,
                  status === 'blocked' ? 'BLOQUEAR_EMPRESA' : 'DESBLOQUEAR_EMPRESA',
                  'company',
                  id,
                  `Empresa ${id} alterada para ${status}. ${reason}`,
                );
                await loadData();
                notify(status === 'blocked' ? 'Empresa bloqueada.' : 'Empresa reativada.');
              }}
              onJobStatus={handleJobModeration}
              onSaveJob={async (job: ManagedJob) => {
                await saveManagedJob(job);
                await logAdminAction(
                  admin,
                  'EDITAR_VAGA',
                  'job',
                  job.id,
                  `Editou a vaga "${job.title}".`,
                );
                await loadData();
                notify('Vaga atualizada.');
              }}
              onDeleteJob={async (id: string) => {
                await deleteManagedJob(id);
                await logAdminAction(admin, 'REMOVER_VAGA', 'job', id, `Removeu a vaga ${id}.`);
                await loadData();
                notify('Vaga removida.');
              }}
              onReportStatus={async (id: string, status: ReportStatus, note: string) => {
                await updateReportStatus(id, status, note);
                await logAdminAction(
                  admin,
                  'ATUALIZAR_DENUNCIA',
                  'report',
                  id,
                  `Denúncia ${id} marcada como ${status}.`,
                );
                await loadData();
                notify('Denúncia atualizada.');
              }}
            />
          ) : section === 'monetization' ||
            section === 'sponsored' ||
            section === 'ad-slots' ||
            section === 'growth' ? (
            <AdminMonetizationTabs
              key={section}
              section={section}
              jobs={jobs}
              adSlots={adSlots}
              revenueEntries={revenueEntries}
              dailyMetrics={dailyMetrics}
              settings={settings}
              adminEmail={admin.email}
              onSaveSettings={async (next: AppSettings) => {
                await saveAppSettings(next);
                setSettings(next);
                await logAdminAction(
                  admin,
                  'ATUALIZAR_MONETIZACAO',
                  'settings',
                  'general',
                  'Atualizou configurações de monetização / Google AdMob.',
                );
                await loadData();
                notify('Configurações de monetização salvas no Firestore.');
              }}
              onSaveAdSlot={async (slot: AdSlot) => {
                await saveAdSlot(slot);
                await logAdminAction(
                  admin,
                  'CONFIGURAR_ANUNCIO',
                  'ad_slot',
                  slot.id,
                  `Atualizou espaço de publicidade "${slot.name}" (${slot.enabled ? 'ativo' : 'desativado'}).`,
                );
                await loadData();
                notify('Espaço de publicidade salvo.');
              }}
              onCreateDefaultSlots={async () => {
                for (const slot of DEFAULT_AD_SLOTS) {
                  await saveAdSlot(slot);
                }
                await logAdminAction(
                  admin,
                  'CRIAR_ESPACOS_ANUNCIO',
                  'ad_slot',
                  'all',
                  'Criou os 4 espaços padrão de publicidade (AdMob).',
                );
                await loadData();
                notify('Espaços de publicidade criados.');
              }}
              onAddRevenueEntry={async (entry: RevenueEntry) => {
                await addRevenueEntry(entry);
                await logAdminAction(
                  admin,
                  'REGISTRAR_RECEITA',
                  'revenue',
                  entry.id,
                  `Registrou ${formatBRL(entry.amountCents)} (${entry.source}).`,
                );
                await loadData();
                notify('Receita real registrada.');
              }}
              onDeleteRevenueEntry={async (id: string) => {
                await deleteRevenueEntry(id);
                await logAdminAction(
                  admin,
                  'REMOVER_RECEITA',
                  'revenue',
                  id,
                  `Removeu lançamento de receita ${id}.`,
                );
                await loadData();
                notify('Lançamento removido.');
              }}
              onUpdateSponsorship={async (jobId, sponsored, tier, expiresAt, amountCents) => {
                await updateJobSponsorship(jobId, sponsored, tier, expiresAt, amountCents);
                await logAdminAction(
                  admin,
                  sponsored ? 'ATIVAR_PATROCINIO' : 'REMOVER_PATROCINIO',
                  'job',
                  jobId,
                  sponsored
                    ? `Ativou patrocínio "${tier}" (${formatBRL(amountCents)}) na vaga ${jobId}.`
                    : `Removeu patrocínio da vaga ${jobId}.`,
                );
                await loadData();
                notify(sponsored ? 'Vaga destacada como patrocinada.' : 'Patrocínio removido.');
              }}
              onSaveDailyMetric={async (metric: DailyMetric) => {
                await saveDailyMetric(metric);
                await logAdminAction(
                  admin,
                  'REGISTRAR_METRICA_DIARIA',
                  'metric',
                  metric.date,
                  `Atualizou indicadores do dia ${metric.date}: ${metric.visits} visitas, ${metric.whatsappClicks} cliques.`,
                );
                await loadData();
                notify('Indicadores diários salvos.');
              }}
            />
          ) : section === 'logs' ? (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0A291F]">
                  Histórico de Ações Administrativas
                </h2>
                <p className="text-sm text-[#415A50]">
                  Registro imutável (somente leitura e inserção) de todas as decisões tomadas na Central.
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#DCE7E1] divide-y divide-[#EDF3F0] overflow-hidden">
                {logs.length === 0 ? (
                  <p className="p-8 text-center text-sm text-[#647C72]">
                    Nenhuma ação administrativa registrada ainda.
                  </p>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#16A34A]">{log.action}</p>
                        <p className="text-sm text-[#0A291F] mt-0.5">{log.summary}</p>
                        <p className="text-xs text-[#647C72] mt-0.5">Por: {log.adminEmail}</p>
                      </div>
                      <span className="text-xs text-[#647C72] tabular-nums whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString('pt-BR')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            /* Settings + Google AdMob + Authorized Admins */
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0A291F]">
                  Configurações Gerais
                </h2>
                <p className="text-sm text-[#415A50]">
                  Gerencie o funcionamento da plataforma, integração com Google AdMob e administradores autorizados.
                </p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveAppSettings(settings);
                  await logAdminAction(
                    admin,
                    'SALVAR_CONFIGURACOES',
                    'settings',
                    'general',
                    'Atualizou configurações gerais e parâmetros do Google AdMob.',
                  );
                  await loadData();
                  notify('Configurações salvas no Firestore.');
                }}
                className="bg-white rounded-2xl border border-[#DCE7E1] p-6 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#0A291F] block">
                      Nome do aplicativo
                    </label>
                    <input
                      type="text"
                      value={settings.appName}
                      onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#0A291F] block">
                      E-mail de contato público
                    </label>
                    <input
                      type="email"
                      value={settings.contactEmail || ''}
                      onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#0A291F] block">
                      Google AdMob App ID
                    </label>
                    <input
                      type="text"
                      value={settings.admobAppId || ''}
                      onChange={(e) => setSettings({ ...settings, admobAppId: e.target.value })}
                      placeholder="ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx"
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#0A291F] block">
                      Google AdMob Banner ID
                    </label>
                    <input
                      type="text"
                      value={settings.admobBannerId || ''}
                      onChange={(e) => setSettings({ ...settings, admobBannerId: e.target.value })}
                      placeholder="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#0A291F] block">
                      Google AdMob Interstitial ID
                    </label>
                    <input
                      type="text"
                      value={settings.admobInterstitialId || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, admobInterstitialId: e.target.value })
                      }
                      placeholder="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-xs font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#0A291F] block">
                      Preço sugerido/dia vaga patrocinada (centavos BRL)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={settings.sponsoredDailyPriceCents || 0}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          sponsoredDailyPriceCents: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  {[
                    { key: 'requireJobApproval', label: 'Aprovar vagas manualmente' },
                    { key: 'admobEnabled', label: 'Ativar Google AdMob' },
                    { key: 'allowNewWorkers', label: 'Aceitar trabalhadores' },
                    { key: 'maintenanceMode', label: 'Modo manutenção' },
                  ].map((toggle) => {
                    const checked = Boolean(settings[toggle.key as keyof AppSettings]);
                    return (
                      <button
                        key={toggle.key}
                        type="button"
                        onClick={() =>
                          setSettings((prev) => ({
                            ...prev,
                            [toggle.key]: !checked,
                          }))
                        }
                        className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold text-left transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#ECFDF3] border-[#86EFAC] text-[#0B3D2E]'
                            : 'bg-[#F6F9F7] border-[#DCE7E1] text-[#647C72]'
                        }`}
                      >
                        {toggle.label}: {checked ? 'Sim' : 'Não'}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="submit"
                  className="min-h-[44px] px-6 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold rounded-xl cursor-pointer"
                >
                  Salvar configurações
                </button>
              </form>

              {/* Extra admins list */}
              <div className="bg-white rounded-2xl border border-[#DCE7E1] p-6 space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0A291F]">
                    Administradores autorizados
                  </h3>
                  <p className="text-xs text-[#647C72]">
                    O proprietário principal ({admin.email}) está sempre protegido pelas regras do servidor e Firestore.
                  </p>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
                    await saveAdminMember({
                      uid: newAdminUid.trim(),
                      email: newAdminEmail.trim().toLowerCase(),
                      name: newAdminName.trim() || 'Administrador',
                      role: 'admin',
                      createdAt: new Date().toISOString(),
                    });
                    await logAdminAction(
                      admin,
                      'ADICIONAR_ADMIN',
                      'admin',
                      newAdminUid.trim(),
                      `Autorizou administrador ${newAdminEmail.trim()}.`,
                    );
                    setNewAdminUid('');
                    setNewAdminEmail('');
                    setNewAdminName('');
                    await loadData();
                    notify('Administrador autorizado.');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    type="text"
                    value={newAdminUid}
                    onChange={(e) => setNewAdminUid(e.target.value)}
                    placeholder="UID do Firebase Auth"
                    required
                    className="min-h-[40px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-xs font-mono"
                  />
                  <input
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder="E-mail Google verificado"
                    required
                    className="min-h-[40px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-xs"
                  />
                  <input
                    type="text"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    placeholder="Nome"
                    className="min-h-[40px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-xs"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] px-4 rounded-lg bg-[#0B3D2E] text-white text-xs font-semibold cursor-pointer"
                  >
                    Autorizar admin
                  </button>
                </form>

                {admins.length > 0 && (
                  <ul className="divide-y divide-[#EDF3F0]">
                    {admins.map((m) => (
                      <li key={m.uid} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                        <span>
                          <strong className="text-[#0A291F]">{m.name || m.email}</strong> · {m.email}
                        </span>
                        {m.uid !== admin.uid && (
                          <button
                            type="button"
                            onClick={async () => {
                              await removeAdminMember(m.uid);
                              await logAdminAction(
                                admin,
                                'REMOVER_ADMIN',
                                'admin',
                                m.uid,
                                `Revogou administrador ${m.email}.`,
                              );
                              await loadData();
                              notify('Administrador removido.');
                            }}
                            className="text-red-700 hover:underline font-semibold cursor-pointer"
                          >
                            Revogar
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile bottom navigation bar for Central do Proprietário */}
      <nav
        aria-label="Navegação da Central do Proprietário"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-lg shadow-app-nav pb-safe"
      >
        <div className="grid grid-cols-5 h-[64px] px-1">
          {(
            [
              {
                key: 'dashboard',
                label: 'Início',
                icon: LayoutDashboard,
                badge: 0,
                onClick: () => handleSelectSection('dashboard'),
                active: section === 'dashboard',
              },
              {
                key: 'pending-jobs',
                label: 'Pendentes',
                icon: Clock,
                badge: pendingJobsCount,
                onClick: () => handleSelectSection('pending-jobs'),
                active: section === 'pending-jobs',
              },
              {
                key: 'companies',
                label: 'Empresas',
                icon: Building2,
                badge: 0,
                onClick: () => handleSelectSection('companies'),
                active: section === 'companies',
              },
              {
                key: 'jobs',
                label: 'Vagas',
                icon: Briefcase,
                badge: 0,
                onClick: () => handleSelectSection('jobs'),
                active: section === 'jobs',
              },
              {
                key: 'more',
                label: 'Mais',
                icon: Menu,
                badge: openReportsCount,
                onClick: () => setMobileMenuOpen(true),
                active:
                  section !== 'dashboard' &&
                  section !== 'pending-jobs' &&
                  section !== 'companies' &&
                  section !== 'jobs',
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={item.onClick}
                className="flex flex-col items-center justify-center gap-0.5 cursor-pointer active:scale-[0.94] transition-transform"
              >
                <span
                  className={`relative px-3.5 py-1 rounded-full transition-colors ${
                    item.active ? 'bg-[#DCFCE7] text-[#0B3D2E]' : 'text-[#647C72]'
                  }`}
                >
                  <Icon className="w-[20px] h-[20px]" strokeWidth={item.active ? 2.4 : 1.9} />
                  {item.badge > 0 && (
                    <span className="absolute -top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#16A34A] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </span>
                <span
                  className={`text-[11px] leading-tight truncate max-w-full ${
                    item.active ? 'font-bold text-[#0B3D2E]' : 'font-medium text-[#647C72]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
