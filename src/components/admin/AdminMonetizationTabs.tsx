import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  DollarSign,
  Eye,
  LayoutGrid,
  MousePointerClick,
  Plus,
  Smartphone,
  Star,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AdSlot,
  AppSettings,
  DailyMetric,
  formatBRL,
  ManagedJob,
  RevenueEntry,
} from '../../types/admin';
import { AdminGrowthChart } from './AdminCharts';

interface MonetizationProps {
  section: 'monetization' | 'sponsored' | 'ad-slots' | 'growth';
  jobs: ManagedJob[];
  adSlots: AdSlot[];
  revenueEntries: RevenueEntry[];
  dailyMetrics: DailyMetric[];
  settings: AppSettings;
  adminEmail: string;
  onSaveAdSlot: (slot: AdSlot) => Promise<void>;
  onCreateDefaultSlots: () => Promise<void>;
  onAddRevenueEntry: (entry: RevenueEntry) => Promise<void>;
  onDeleteRevenueEntry: (id: string) => Promise<void>;
  onUpdateSponsorship: (
    jobId: string,
    sponsored: boolean,
    tier: string,
    expiresAt: string,
    amountCents: number,
  ) => Promise<void>;
  onSaveDailyMetric: (metric: DailyMetric) => Promise<void>;
  onSaveSettings: (next: AppSettings) => Promise<void>;
}

type MonetizationSubTab = 'overview' | 'reports' | 'ad-slots' | 'sponsored' | 'admob';

const PLACEMENT_LABEL: Record<AdSlot['placement'], string> = {
  home_top: 'Topo da tela inicial',
  home_feed: 'Entre as vagas na home',
  job_detail: 'Tela de detalhes da vaga',
  categories: 'Aba de categorias',
};

const SOURCE_LABEL: Record<RevenueEntry['source'], string> = {
  admob: 'Publicidade (AdMob)',
  sponsored_job: 'Vaga patrocinada',
  direct_banner: 'Anúncio de empresa',
};

const MONTH_NAMES_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  const idx = Number(month) - 1;
  if (!year || idx < 0 || idx > 11) return ym;
  return `${MONTH_NAMES_PT[idx]}/${year}`;
}

export const AdminMonetizationTabs: React.FC<MonetizationProps> = ({
  section,
  jobs,
  adSlots,
  revenueEntries,
  dailyMetrics,
  settings,
  adminEmail,
  onSaveAdSlot,
  onCreateDefaultSlots,
  onAddRevenueEntry,
  onDeleteRevenueEntry,
  onUpdateSponsorship,
  onSaveDailyMetric,
  onSaveSettings,
}) => {
  const [subTab, setSubTab] = useState<MonetizationSubTab>(() =>
    section === 'ad-slots' ? 'ad-slots' : section === 'sponsored' ? 'sponsored' : 'overview',
  );

  // Revenue form state
  const [revDate, setRevDate] = useState(new Date().toISOString().slice(0, 10));
  const [revSource, setRevSource] = useState<RevenueEntry['source']>('admob');
  const [revDesc, setRevDesc] = useState('');
  const [revImpressions, setRevImpressions] = useState('');
  const [revClicks, setRevClicks] = useState('');
  const [revAmountReais, setRevAmountReais] = useState('');
  const [revFilterSource, setRevFilterSource] = useState<'all' | RevenueEntry['source']>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savingRev, setSavingRev] = useState(false);

  // Sponsorship editor state
  const [sponsorJobId, setSponsorJobId] = useState<string | null>(null);
  const [sponsorTier, setSponsorTier] = useState('Destaque Home');
  const [sponsorExpires, setSponsorExpires] = useState('');
  const [sponsorReais, setSponsorReais] = useState('19.90');
  const [defaultSponsorReais, setDefaultSponsorReais] = useState(
    ((settings.sponsoredDailyPriceCents ?? 1990) / 100).toFixed(2),
  );

  // Ad slot editing state
  const [editingSlots, setEditingSlots] = useState<Record<string, AdSlot>>({});

  // Google AdMob form state
  const [admobEnabled, setAdmobEnabled] = useState(Boolean(settings.admobEnabled));
  const [admobAppId, setAdmobAppId] = useState(settings.admobAppId || '');
  const [admobBannerId, setAdmobBannerId] = useState(settings.admobBannerId || '');
  const [admobInterstitialId, setAdmobInterstitialId] = useState(
    settings.admobInterstitialId || '',
  );
  const [savingAdmob, setSavingAdmob] = useState(false);
  const [admobSavedMsg, setAdmobSavedMsg] = useState('');

  // Daily metric form state
  const [metricDate, setMetricDate] = useState(new Date().toISOString().slice(0, 10));
  const [metricVisits, setMetricVisits] = useState('');
  const [metricClicks, setMetricClicks] = useState('');
  const [metricImpressions, setMetricImpressions] = useState('');
  const [metricAdClicks, setMetricAdClicks] = useState('');
  const [metricRevenueReais, setMetricRevenueReais] = useState('');

  // REAL totals ONLY — NEVER fabricated!
  const totals = useMemo(() => {
    const admobCents = revenueEntries
      .filter((e) => e.source === 'admob')
      .reduce((sum, e) => sum + (e.amountCents || 0), 0);
    const sponsoredCents = revenueEntries
      .filter((e) => e.source === 'sponsored_job')
      .reduce((sum, e) => sum + (e.amountCents || 0), 0);
    const companyAdsCents = revenueEntries
      .filter((e) => e.source === 'direct_banner')
      .reduce((sum, e) => sum + (e.amountCents || 0), 0);
    const totalRevenueCents = admobCents + sponsoredCents + companyAdsCents;

    const totalImpressions =
      revenueEntries.reduce((sum, e) => sum + (e.impressions || 0), 0) +
      adSlots.reduce((sum, s) => sum + (s.impressions || 0), 0);
    const totalClicks =
      revenueEntries.reduce((sum, e) => sum + (e.clicks || 0), 0) +
      adSlots.reduce((sum, s) => sum + (s.clicks || 0), 0);
    const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0,00';

    return {
      admobCents,
      sponsoredCents,
      companyAdsCents,
      totalRevenueCents,
      totalImpressions,
      totalClicks,
      ctr,
    };
  }, [revenueEntries, adSlots]);

  // REAL monthly reports aggregated from revenueEntries
  const monthlyReports = useMemo(() => {
    const map = new Map<
      string,
      {
        month: string;
        label: string;
        admobCents: number;
        sponsoredCents: number;
        companyAdsCents: number;
        totalCents: number;
        impressions: number;
        clicks: number;
        count: number;
      }
    >();

    for (const entry of revenueEntries) {
      const ym = (entry.date || entry.createdAt || '').slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(ym)) continue;
      const cur = map.get(ym) ?? {
        month: ym,
        label: formatMonthLabel(ym),
        admobCents: 0,
        sponsoredCents: 0,
        companyAdsCents: 0,
        totalCents: 0,
        impressions: 0,
        clicks: 0,
        count: 0,
      };
      if (entry.source === 'admob') cur.admobCents += entry.amountCents || 0;
      else if (entry.source === 'sponsored_job') cur.sponsoredCents += entry.amountCents || 0;
      else cur.companyAdsCents += entry.amountCents || 0;

      cur.totalCents += entry.amountCents || 0;
      cur.impressions += entry.impressions || 0;
      cur.clicks += entry.clicks || 0;
      cur.count += 1;
      map.set(ym, cur);
    }

    return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month));
  }, [revenueEntries]);

  const chartData = useMemo(
    () =>
      [...monthlyReports].reverse().map((m) => ({
        mes: m.label,
        Publicidade: Number((m.admobCents / 100).toFixed(2)),
        Patrocinadas: Number((m.sponsoredCents / 100).toFixed(2)),
        Empresas: Number((m.companyAdsCents / 100).toFixed(2)),
      })),
    [monthlyReports],
  );

  const filteredEntries = useMemo(
    () =>
      revFilterSource === 'all'
        ? revenueEntries
        : revenueEntries.filter((e) => e.source === revFilterSource),
    [revenueEntries, revFilterSource],
  );

  const admobConfigured = Boolean(settings.admobAppId?.trim() && settings.admobBannerId?.trim());

  const handleAddRevenue = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(revAmountReais.replace(',', '.'));
    if (Number.isNaN(amountNum) || amountNum < 0) return;

    setSavingRev(true);
    try {
      const entry: RevenueEntry = {
        id: `rev_${Date.now()}`,
        date: revDate,
        source: revSource,
        description: revDesc.trim() || 'Registro manual verificado',
        impressions: Math.max(0, Math.round(Number(revImpressions) || 0)),
        clicks: Math.max(0, Math.round(Number(revClicks) || 0)),
        amountCents: Math.round(amountNum * 100),
        createdBy: adminEmail,
        createdAt: new Date().toISOString(),
      };
      await onAddRevenueEntry(entry);
      setRevDesc('');
      setRevImpressions('');
      setRevClicks('');
      setRevAmountReais('');
    } finally {
      setSavingRev(false);
    }
  };

  const handleSaveAdmob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAdmob(true);
    setAdmobSavedMsg('');
    try {
      await onSaveSettings({
        ...settings,
        admobEnabled,
        admobAppId: admobAppId.trim(),
        admobBannerId: admobBannerId.trim(),
        admobInterstitialId: admobInterstitialId.trim(),
      });
      setAdmobSavedMsg('Configuração do Google AdMob salva no Firestore.');
    } finally {
      setSavingAdmob(false);
    }
  };

  const handleSaveDefaultPrice = async () => {
    const parsed = Number(defaultSponsorReais.replace(',', '.'));
    if (Number.isNaN(parsed) || parsed < 0) return;
    await onSaveSettings({
      ...settings,
      sponsoredDailyPriceCents: Math.round(parsed * 100),
    });
  };

  const handleMetricSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const revNum = Number((metricRevenueReais || '0').replace(',', '.'));
    await onSaveDailyMetric({
      date: metricDate,
      visits: Math.max(0, Math.round(Number(metricVisits) || 0)),
      whatsappClicks: Math.max(0, Math.round(Number(metricClicks) || 0)),
      adImpressions: Math.max(0, Math.round(Number(metricImpressions) || 0)),
      adClicks: Math.max(0, Math.round(Number(metricAdClicks) || 0)),
      revenueCents: Number.isNaN(revNum) ? 0 : Math.max(0, Math.round(revNum * 100)),
    });
    setMetricVisits('');
    setMetricClicks('');
    setMetricImpressions('');
    setMetricAdClicks('');
    setMetricRevenueReais('');
  };

  // Dedicated growth section preserved
  if (section === 'growth') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0A291F]">
            Gráficos de Crescimento
          </h2>
          <p className="text-sm text-[#415A50]">
            Evolução real de visitas, cliques no WhatsApp, impressões e receitas registradas.
          </p>
        </div>

        <AdminGrowthChart metrics={dailyMetrics} jobs={jobs} compact={false} />

        <form
          onSubmit={handleMetricSubmit}
          className="bg-white rounded-3xl shadow-app-card p-5 sm:p-6 space-y-4"
        >
          <h3 className="font-display text-base font-bold text-[#0A291F]">
            Registrar fechamento diário real
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <input
              type="date"
              value={metricDate}
              onChange={(e) => setMetricDate(e.target.value)}
              required
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
            <input
              type="number"
              min="0"
              value={metricVisits}
              onChange={(e) => setMetricVisits(e.target.value)}
              placeholder="Visitas"
              required
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
            <input
              type="number"
              min="0"
              value={metricClicks}
              onChange={(e) => setMetricClicks(e.target.value)}
              placeholder="Cliques WhatsApp"
              required
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
            <input
              type="number"
              min="0"
              value={metricImpressions}
              onChange={(e) => setMetricImpressions(e.target.value)}
              placeholder="Impressões anúncio"
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
            <input
              type="number"
              min="0"
              value={metricAdClicks}
              onChange={(e) => setMetricAdClicks(e.target.value)}
              placeholder="Cliques anúncio"
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
            <input
              type="text"
              value={metricRevenueReais}
              onChange={(e) => setMetricRevenueReais(e.target.value)}
              placeholder="Receita dia (R$)"
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>
          <button
            type="submit"
            className="min-h-[46px] px-6 py-2 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-sm font-bold rounded-full cursor-pointer transition-all"
          >
            Salvar indicadores do dia
          </button>
        </form>
      </div>
    );
  }

  // Reusable ad slots block
  const renderAdSlots = () => (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0A291F]">
            Configuração dos espaços publicitários
          </h3>
          <p className="text-xs sm:text-sm text-[#415A50]">
            Defina formato, ativação e Ad Unit ID real do Google AdMob. Nenhum anúncio falso é exibido.
          </p>
        </div>
        {adSlots.length === 0 && (
          <button
            type="button"
            onClick={onCreateDefaultSlots}
            className="min-h-[44px] px-5 bg-[#0B3D2E] hover:bg-[#11513D] text-white text-xs font-bold rounded-full cursor-pointer self-start sm:self-auto"
          >
            Criar 4 espaços padrão
          </button>
        )}
      </div>

      {adSlots.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-app-card p-8 text-center space-y-3">
          <LayoutGrid className="w-8 h-8 text-[#16A34A] mx-auto" />
          <p className="text-sm font-semibold text-[#0A291F]">
            Nenhum espaço publicitário configurado ainda
          </p>
          <p className="text-xs text-[#647C72] max-w-sm mx-auto">
            Clique em &quot;Criar 4 espaços padrão&quot; para preparar os blocos do aplicativo com valores zerados.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adSlots.map((rawSlot) => {
            const slot = editingSlots[rawSlot.id] || rawSlot;
            const setLocal = (patch: Partial<AdSlot>) =>
              setEditingSlots((prev) => ({
                ...prev,
                [rawSlot.id]: { ...slot, ...patch },
              }));

            return (
              <div
                key={rawSlot.id}
                className="bg-white rounded-3xl shadow-app-card p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#16A34A]">
                      {PLACEMENT_LABEL[slot.placement]}
                    </p>
                    <h4 className="font-display text-base font-bold text-[#0A291F] mt-0.5">
                      {slot.name}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLocal({ enabled: !slot.enabled })}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      slot.enabled
                        ? 'bg-[#DCFCE7] text-[#0B3D2E]'
                        : 'bg-[#F3F7F4] text-[#647C72]'
                    }`}
                  >
                    {slot.enabled ? 'Ativo' : 'Desativado'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#647C72] block">Formato</label>
                    <select
                      value={slot.format || 'banner'}
                      onChange={(e) => setLocal({ format: e.target.value as AdSlot['format'] })}
                      className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    >
                      <option value="banner">Banner</option>
                      <option value="native">Nativo</option>
                      <option value="inline">Inline</option>
                      <option value="interstitial">Intersticial</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#647C72] block">
                      Ad Unit ID (AdMob)
                    </label>
                    <input
                      type="text"
                      value={slot.adUnitId || ''}
                      onChange={(e) => setLocal({ adUnitId: e.target.value })}
                      placeholder="ca-app-pub-..."
                      className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs font-mono focus:outline-none focus:border-[#16A34A] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#EDF3F0] text-xs text-[#647C72] tabular-nums">
                  <span>
                    {(slot.impressions || 0).toLocaleString('pt-BR')} exib. ·{' '}
                    {(slot.clicks || 0).toLocaleString('pt-BR')} cliques ·{' '}
                    {formatBRL(slot.revenueCents || 0)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSaveAdSlot(slot)}
                    className="min-h-[38px] px-4 rounded-full bg-[#0B3D2E] hover:bg-[#11513D] text-white font-bold cursor-pointer"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // Reusable sponsored jobs config block
  const renderSponsored = () => {
    const sponsoredJobs = jobs.filter((j) => j.sponsored);
    const totalActiveSponsoredCents = sponsoredJobs.reduce(
      (sum, j) => sum + (j.sponsorAmountCents || 0),
      0,
    );

    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0A291F]">
              Configuração de vagas patrocinadas
            </h3>
            <p className="text-xs sm:text-sm text-[#415A50]">
              Defina o valor diário sugerido e gerencie quais vagas possuem destaque pago ativo.
            </p>
          </div>
          <div className="bg-white rounded-full shadow-app-card px-4 py-2 text-xs self-start sm:self-auto">
            <span className="text-[#647C72]">Destaques ativos: </span>
            <strong className="text-[#0B3D2E] tabular-nums">
              {sponsoredJobs.length} ({formatBRL(totalActiveSponsoredCents)})
            </strong>
          </div>
        </div>

        {/* Default daily pricing card */}
        <div className="bg-white rounded-3xl shadow-app-card p-5 flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 space-y-1.5">
            <label className="text-xs font-bold text-[#0A291F] block">
              Preço sugerido por dia para vaga patrocinada (R$)
            </label>
            <input
              type="text"
              value={defaultSponsorReais}
              onChange={(e) => setDefaultSponsorReais(e.target.value)}
              placeholder="19.90"
              className="w-full sm:max-w-[220px] min-h-[44px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </div>
          <button
            type="button"
            onClick={handleSaveDefaultPrice}
            className="min-h-[44px] px-5 rounded-full bg-[#0B3D2E] hover:bg-[#11513D] text-white text-xs font-bold cursor-pointer self-start sm:self-auto"
          >
            Salvar preço padrão
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          {jobs.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#647C72]">
              Nenhuma vaga real cadastrada no Firestore ainda.
            </p>
          ) : (
            jobs.map((job) => {
              const isEditing = sponsorJobId === job.id;
              return (
                <div key={job.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {job.sponsored && (
                          <Star className="w-4 h-4 text-[#16A34A] shrink-0" fill="currentColor" />
                        )}
                        <h4 className="font-display text-base font-bold text-[#0A291F] truncate">
                          {job.title}
                        </h4>
                      </div>
                      <p className="text-xs text-[#647C72] mt-0.5">
                        {job.companyName} · {job.city} ({job.neighborhood})
                        {job.sponsored && job.sponsorTier ? ` · Plano: ${job.sponsorTier}` : ''}
                        {job.sponsored && job.sponsorExpiresAt
                          ? ` · Até ${job.sponsorExpiresAt}`
                          : ''}
                        {job.sponsored && job.sponsorAmountCents
                          ? ` · ${formatBRL(job.sponsorAmountCents)}`
                          : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (isEditing) {
                            setSponsorJobId(null);
                          } else {
                            setSponsorJobId(job.id);
                            setSponsorTier(job.sponsorTier || 'Destaque Home');
                            setSponsorExpires(job.sponsorExpiresAt || '');
                            setSponsorReais(
                              job.sponsorAmountCents
                                ? (job.sponsorAmountCents / 100).toFixed(2)
                                : ((settings.sponsoredDailyPriceCents || 1990) / 100).toFixed(2),
                            );
                          }
                        }}
                        className="min-h-[40px] px-4 rounded-full bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#0B3D2E] text-xs font-bold cursor-pointer"
                      >
                        {job.sponsored ? 'Editar patrocínio' : 'Patrocinar vaga'}
                      </button>
                      {job.sponsored && (
                        <button
                          type="button"
                          onClick={() => onUpdateSponsorship(job.id, false, '', '', 0)}
                          className="min-h-[40px] px-4 rounded-full border border-[#DCE7E1] text-xs font-bold text-[#415A50] hover:text-red-700 cursor-pointer"
                        >
                          Remover
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing && (
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-3 border-t border-[#EDF3F0]">
                      <input
                        type="text"
                        value={sponsorTier}
                        onChange={(e) => setSponsorTier(e.target.value)}
                        placeholder="Plano (ex: Destaque Home)"
                        className="min-h-[42px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs focus:outline-none focus:border-[#16A34A] focus:bg-white"
                      />
                      <input
                        type="date"
                        value={sponsorExpires}
                        onChange={(e) => setSponsorExpires(e.target.value)}
                        className="min-h-[42px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs focus:outline-none focus:border-[#16A34A] focus:bg-white"
                      />
                      <input
                        type="text"
                        value={sponsorReais}
                        onChange={(e) => setSponsorReais(e.target.value)}
                        placeholder="Valor cobrado (R$)"
                        className="min-h-[42px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const cents = Math.round(
                            Math.max(0, Number(sponsorReais.replace(',', '.')) || 0) * 100,
                          );
                          await onUpdateSponsorship(
                            job.id,
                            true,
                            sponsorTier,
                            sponsorExpires,
                            cents,
                          );
                          setSponsorJobId(null);
                        }}
                        className="min-h-[42px] px-5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        Salvar destaque
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  };

  // Monthly reports block
  const renderMonthlyReports = () => (
    <div className="space-y-5">
      <div>
        <h3 className="font-display text-lg sm:text-xl font-bold text-[#0A291F]">
          Relatórios mensais
        </h3>
        <p className="text-xs sm:text-sm text-[#415A50]">
          Resumo consolidado mês a mês usando apenas receitas reais registradas no Firestore.
        </p>
      </div>

      {monthlyReports.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-app-card p-8 sm:p-10 text-center space-y-2">
          <BarChart3 className="w-9 h-9 text-[#16A34A] mx-auto" strokeWidth={1.7} />
          <p className="font-display text-lg font-bold text-[#0A291F] tabular-nums">
            Total acumulado: {formatBRL(0)}
          </p>
          <p className="text-sm text-[#647C72] max-w-md mx-auto">
            Ainda não há lançamentos reais registrados. Assim que você registrar receitas do Google AdMob, vagas patrocinadas ou anúncios de empresas, o relatório mensal será gerado automaticamente aqui.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-3xl shadow-app-card p-5 space-y-3">
            <h4 className="font-display text-base font-bold text-[#0A291F]">
              Receita mensal por origem (R$)
            </h4>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDF3F0" />
                  <XAxis dataKey="mes" tick={{ fontSize: 11, fill: '#647C72' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#647C72' }} />
                  <Tooltip
                    formatter={(val: unknown) => [`R$ ${Number(val).toFixed(2)}`, '']}
                    contentStyle={{
                      borderRadius: '14px',
                      border: '1px solid #DCE7E1',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="Publicidade" fill="#0B3D2E" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Patrocinadas" fill="#16A34A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Empresas" fill="#4ADE80" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-app-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F3F7F4] text-xs text-[#647C72] border-b border-[#EDF3F0]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Mês</th>
                    <th className="px-4 py-3 font-semibold text-right">Publicidade</th>
                    <th className="px-4 py-3 font-semibold text-right">Patrocinadas</th>
                    <th className="px-4 py-3 font-semibold text-right">Empresas</th>
                    <th className="px-4 py-3 font-semibold text-right">Exibições</th>
                    <th className="px-4 py-3 font-semibold text-right">Cliques</th>
                    <th className="px-4 py-3 font-semibold text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF3F0]">
                  {monthlyReports.map((row) => (
                    <tr key={row.month} className="hover:bg-[#F7FBF8]">
                      <td className="px-4 py-3 font-bold text-[#0A291F] whitespace-nowrap">
                        {row.label}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                        {formatBRL(row.admobCents)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                        {formatBRL(row.sponsoredCents)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                        {formatBRL(row.companyAdsCents)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {row.impressions.toLocaleString('pt-BR')}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {row.clicks.toLocaleString('pt-BR')}
                      </td>
                      <td className="px-4 py-3 text-right font-extrabold text-[#0B3D2E] tabular-nums whitespace-nowrap">
                        {formatBRL(row.totalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );

  // Google AdMob integration setup block
  const renderAdmobSetup = () => (
    <form
      onSubmit={handleSaveAdmob}
      className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="w-11 h-11 rounded-2xl bg-[#DCFCE7] text-[#0B3D2E] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold text-[#0A291F]">
              Integração com Google AdMob
            </h3>
            <p className="text-xs sm:text-sm text-[#415A50]">
              Insira os IDs oficiais gerados no seu painel Google AdMob. Nenhum anúncio ou clique simulado será exibido enquanto os IDs reais não estiverem ativos.
            </p>
          </div>
        </div>
        <span
          className={`self-start px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 ${
            admobConfigured && admobEnabled
              ? 'bg-[#DCFCE7] text-[#0B3D2E]'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}
        >
          {admobConfigured && admobEnabled ? 'IDs configurados' : 'Aguardando IDs reais'}
        </span>
      </div>

      {admobSavedMsg && (
        <div role="status" className="p-3.5 rounded-2xl bg-[#DCFCE7] text-[#0B3D2E] text-sm font-medium">
          {admobSavedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2 space-y-1.5">
          <label className="text-xs font-bold text-[#0A291F] block">Google AdMob App ID</label>
          <input
            type="text"
            value={admobAppId}
            onChange={(e) => setAdmobAppId(e.target.value)}
            placeholder="ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx"
            className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs sm:text-sm font-mono focus:outline-none focus:border-[#16A34A] focus:bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#0A291F] block">
            Ad Unit ID — Banner principal
          </label>
          <input
            type="text"
            value={admobBannerId}
            onChange={(e) => setAdmobBannerId(e.target.value)}
            placeholder="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
            className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs sm:text-sm font-mono focus:outline-none focus:border-[#16A34A] focus:bg-white"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#0A291F] block">
            Ad Unit ID — Intersticial
          </label>
          <input
            type="text"
            value={admobInterstitialId}
            onChange={(e) => setAdmobInterstitialId(e.target.value)}
            placeholder="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx"
            className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-xs sm:text-sm font-mono focus:outline-none focus:border-[#16A34A] focus:bg-white"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setAdmobEnabled((prev) => !prev)}
        className={`w-full sm:w-auto min-h-[44px] px-5 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer transition-colors ${
          admobEnabled ? 'bg-[#DCFCE7] text-[#0B3D2E]' : 'bg-[#F3F7F4] text-[#647C72]'
        }`}
      >
        <span
          className={`w-2.5 h-2.5 rounded-full ${admobEnabled ? 'bg-[#16A34A]' : 'bg-[#94A89E]'}`}
        />
        Google AdMob: {admobEnabled ? 'Ativado' : 'Desativado'}
      </button>

      <div className="pt-2">
        <button
          type="submit"
          disabled={savingAdmob}
          className="min-h-[48px] px-6 rounded-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 active:scale-[0.98] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all"
        >
          <Check className="w-4 h-4" />
          {savingAdmob ? 'Salvando...' : 'Salvar IDs do Google AdMob'}
        </button>
      </div>
    </form>
  );

  // If opened directly from sidebar shortcut for ad-slots or sponsored
  if (section === 'ad-slots') {
    return <div className="space-y-6">{renderAdSlots()}</div>;
  }

  if (section === 'sponsored') {
    return <div className="space-y-6">{renderSponsored()}</div>;
  }

  // ---------- UNIFIED CENTRAL DE MONETIZAÇÃO ----------
  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#16A34A]">Central do Proprietário</p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F]">
            Central de Monetização
          </h2>
          <p className="text-xs sm:text-sm text-[#415A50]">
            Apenas receitas, exibições e cliques reais registrados. Nenhum pagamento ou métrica é simulado.
          </p>
        </div>
        <span
          className={`self-start px-3.5 py-1.5 rounded-full text-xs font-bold ${
            admobConfigured
              ? 'bg-[#DCFCE7] text-[#0B3D2E]'
              : 'bg-amber-50 text-amber-800 border border-amber-200'
          }`}
        >
          {admobConfigured ? 'AdMob configurado' : 'AdMob aguardando IDs reais'}
        </span>
      </div>

      {/* Horizontal scrollable pill tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {(
          [
            { key: 'overview', label: 'Receitas e Histórico' },
            { key: 'reports', label: 'Relatórios mensais' },
            { key: 'ad-slots', label: 'Espaços publicitários' },
            { key: 'sponsored', label: 'Vagas patrocinadas' },
            { key: 'admob', label: 'Google AdMob' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSubTab(tab.key)}
            className={`min-h-[40px] px-4 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-all ${
              subTab === tab.key
                ? 'bg-[#0B3D2E] text-white shadow-sm'
                : 'bg-white text-[#415A50] shadow-app-card'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'overview' && (
        <div className="space-y-5">
          {/* 1. Painel de receita total (featured dark-green card) */}
          <div className="rounded-3xl bg-gradient-to-br from-[#0B3D2E] to-[#11513D] text-white p-5 sm:p-6 shadow-app-card-hover flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#86EFAC]">
                Receita total registrada
              </p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold mt-1 tabular-nums">
                {formatBRL(totals.totalRevenueCents)}
              </p>
              <p className="text-xs text-white/75 mt-1">
                {revenueEntries.length === 0
                  ? 'Nenhuma receita real lançada ainda.'
                  : `${revenueEntries.length} ${revenueEntries.length === 1 ? 'lançamento real' : 'lançamentos reais'} no histórico.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="bg-white/10 rounded-2xl px-4 py-3 min-w-[116px]">
                <p className="text-white/70 flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-[#86EFAC]" /> Exibições
                </p>
                <p className="font-display text-xl font-extrabold mt-0.5 tabular-nums">
                  {totals.totalImpressions.toLocaleString('pt-BR')}
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl px-4 py-3 min-w-[116px]">
                <p className="text-white/70 flex items-center gap-1">
                  <MousePointerClick className="w-3.5 h-3.5 text-[#86EFAC]" /> Cliques
                </p>
                <p className="font-display text-xl font-extrabold mt-0.5 tabular-nums">
                  {totals.totalClicks.toLocaleString('pt-BR')}
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl px-4 py-3 min-w-[92px]">
                <p className="text-white/70">CTR real</p>
                <p className="font-display text-xl font-extrabold text-[#86EFAC] mt-0.5 tabular-nums">
                  {totals.ctr}%
                </p>
              </div>
            </div>
          </div>

          {/* 2, 3, 4. Breakdown by revenue source */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="bg-white rounded-3xl shadow-app-card p-5">
              <p className="text-xs font-semibold text-[#647C72]">Receita por publicidade (AdMob)</p>
              <p className="font-display text-2xl font-extrabold text-[#0B3D2E] mt-1 tabular-nums">
                {formatBRL(totals.admobCents)}
              </p>
            </div>
            <div className="bg-white rounded-3xl shadow-app-card p-5">
              <p className="text-xs font-semibold text-[#647C72]">Receita por vagas patrocinadas</p>
              <p className="font-display text-2xl font-extrabold text-[#16A34A] mt-1 tabular-nums">
                {formatBRL(totals.sponsoredCents)}
              </p>
            </div>
            <div className="bg-white rounded-3xl shadow-app-card p-5">
              <p className="text-xs font-semibold text-[#647C72]">Receita por anúncios de empresas</p>
              <p className="font-display text-2xl font-extrabold text-[#0A291F] mt-1 tabular-nums">
                {formatBRL(totals.companyAdsCents)}
              </p>
            </div>
          </div>

          {/* Register real revenue entry */}
          <form
            onSubmit={handleAddRevenue}
            className="bg-white rounded-3xl shadow-app-card p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[#16A34A]" />
              <h3 className="font-display text-base font-bold text-[#0A291F]">
                Registrar receita real recebida
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <input
                type="date"
                value={revDate}
                onChange={(e) => setRevDate(e.target.value)}
                required
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
              <select
                value={revSource}
                onChange={(e) => setRevSource(e.target.value as RevenueEntry['source'])}
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              >
                <option value="admob">Publicidade (Google AdMob)</option>
                <option value="sponsored_job">Vaga patrocinada</option>
                <option value="direct_banner">Anúncio de empresa</option>
              </select>
              <input
                type="text"
                value={revDesc}
                onChange={(e) => setRevDesc(e.target.value)}
                placeholder="Descrição (ex: Extrato AdMob)"
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
              <input
                type="number"
                min="0"
                value={revImpressions}
                onChange={(e) => setRevImpressions(e.target.value)}
                placeholder="Exibições"
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
              <input
                type="number"
                min="0"
                value={revClicks}
                onChange={(e) => setRevClicks(e.target.value)}
                placeholder="Cliques"
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
              <input
                type="text"
                value={revAmountReais}
                onChange={(e) => setRevAmountReais(e.target.value)}
                placeholder="Valor (R$)"
                required
                className="min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm tabular-nums focus:outline-none focus:border-[#16A34A] focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={savingRev}
              className="min-h-[46px] px-6 rounded-full bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 active:scale-[0.98] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              {savingRev ? 'Registrando...' : 'Adicionar lançamento real'}
            </button>
          </form>

          {/* 5. Histórico de receitas */}
          <div className="bg-white rounded-3xl shadow-app-card overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-[#EDF3F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-display text-base font-bold text-[#0A291F]">
                Histórico de receitas ({filteredEntries.length})
              </h3>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(
                  [
                    { key: 'all', label: 'Todas' },
                    { key: 'admob', label: 'AdMob' },
                    { key: 'sponsored_job', label: 'Patrocinadas' },
                    { key: 'direct_banner', label: 'Empresas' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setRevFilterSource(f.key)}
                    className={`min-h-[34px] px-3.5 rounded-full text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                      revFilterSource === f.key
                        ? 'bg-[#0B3D2E] text-white'
                        : 'bg-[#F3F7F4] text-[#415A50]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#647C72]">
                Nenhuma receita registrada ainda. O saldo permanece em {formatBRL(0)} até que valores reais sejam lançados.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#F3F7F4] text-xs text-[#647C72] border-b border-[#EDF3F0]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Data</th>
                      <th className="px-4 py-3 font-semibold">Origem</th>
                      <th className="px-4 py-3 font-semibold">Descrição</th>
                      <th className="px-4 py-3 font-semibold text-right">Exibições</th>
                      <th className="px-4 py-3 font-semibold text-right">Cliques</th>
                      <th className="px-4 py-3 font-semibold text-right">Valor</th>
                      <th className="px-4 py-3 font-semibold text-right">Ação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF3F0]">
                    {filteredEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#F7FBF8]">
                        <td className="px-4 py-3 tabular-nums whitespace-nowrap">{entry.date}</td>
                        <td className="px-4 py-3 whitespace-nowrap font-medium text-[#0B3D2E]">
                          {SOURCE_LABEL[entry.source]}
                        </td>
                        <td className="px-4 py-3 text-[#415A50]">{entry.description}</td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {(entry.impressions || 0).toLocaleString('pt-BR')}
                        </td>
                        <td className="px-4 py-3 text-right tabular-nums">
                          {(entry.clicks || 0).toLocaleString('pt-BR')}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-[#0B3D2E] tabular-nums whitespace-nowrap">
                          {formatBRL(entry.amountCents)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {confirmDeleteId === entry.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  await onDeleteRevenueEntry(entry.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="min-h-[30px] px-2.5 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                              >
                                Confirmar
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="min-h-[30px] px-2.5 rounded-full bg-[#F3F7F4] text-[#415A50] text-xs font-semibold cursor-pointer"
                              >
                                Não
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(entry.id)}
                              aria-label="Excluir lançamento"
                              className="p-2 text-[#647C72] hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'reports' && renderMonthlyReports()}
      {subTab === 'ad-slots' && renderAdSlots()}
      {subTab === 'sponsored' && renderSponsored()}
      {subTab === 'admob' && renderAdmobSetup()}
    </div>
  );
};
