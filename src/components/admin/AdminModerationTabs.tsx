import React, { useState } from 'react';
import {
  Ban,
  CalendarCheck,
  Check,
  CheckCircle2,
  Pause,
  Pencil,
  Phone,
  Search,
  ShieldAlert,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  AccountStatus,
  JobModerationStatus,
  JobReport,
  ManagedCompany,
  ManagedJob,
  ManagedWorker,
  ReportStatus,
} from '../../types/admin';
import { formatConfirmationDate, getCategoryLabel } from '../../data/seedData';

interface ModerationProps {
  section: 'workers' | 'companies' | 'jobs' | 'reports' | 'blocked';
  initialJobFilter?: 'all' | JobModerationStatus;
  workers: ManagedWorker[];
  companies: ManagedCompany[];
  jobs: ManagedJob[];
  reports: JobReport[];
  onWorkerStatus: (id: string, status: AccountStatus, reason: string) => Promise<void>;
  onCompanyStatus: (id: string, status: AccountStatus, reason: string) => Promise<void>;
  onJobStatus: (id: string, status: JobModerationStatus, rejectionReason?: string) => Promise<void>;
  onSaveJob: (job: ManagedJob) => Promise<void>;
  onDeleteJob: (id: string) => Promise<void>;
  onReportStatus: (id: string, status: ReportStatus, note: string) => Promise<void>;
}

const JOB_STATUS_META: Record<JobModerationStatus, { label: string; filterLabel: string; cls: string }> = {
  approved: { label: 'Aprovada', filterLabel: 'Aprovadas', cls: 'text-[#16A34A]' },
  pending: { label: 'Pendente (aguardando aprovação)', filterLabel: 'Pendentes', cls: 'text-amber-700' },
  rejected: { label: 'Rejeitada', filterLabel: 'Rejeitadas', cls: 'text-red-700' },
  closed: { label: 'Encerrada', filterLabel: 'Encerradas', cls: 'text-[#647C72]' },
  paused: { label: 'Pausada', filterLabel: 'Pausadas', cls: 'text-[#647C72]' },
};

const REPORT_STATUS_META: Record<ReportStatus, { label: string; cls: string }> = {
  open: { label: 'Aberta', cls: 'text-red-700' },
  reviewing: { label: 'Em análise', cls: 'text-amber-700' },
  resolved: { label: 'Resolvida', cls: 'text-[#16A34A]' },
  dismissed: { label: 'Descartada', cls: 'text-[#647C72]' },
};

export const AdminModerationTabs: React.FC<ModerationProps> = ({
  section,
  initialJobFilter = 'pending',
  workers,
  companies,
  jobs,
  reports,
  onWorkerStatus,
  onCompanyStatus,
  onJobStatus,
  onSaveJob,
  onDeleteJob,
  onReportStatus,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [jobFilter, setJobFilter] = useState<'all' | JobModerationStatus>(initialJobFilter);
  const [blockReason, setBlockReason] = useState('');
  const [blockingTarget, setBlockingTarget] = useState<{ type: 'worker' | 'company'; id: string } | null>(null);
  const [editingJob, setEditingJob] = useState<ManagedJob | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [rejectingJobId, setRejectingJobId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [reportNote, setReportNote] = useState<Record<string, string>>({});

  const q = searchTerm.trim().toLowerCase();

  if (section === 'workers') {
    const filtered = workers.filter(
      (w) =>
        !q ||
        w.name.toLowerCase().includes(q) ||
        w.email.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q),
    );
    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0A291F]">
            Gerenciamento de Trabalhadores
          </h2>
          <p className="text-sm text-[#415A50]">
            Visualize contas registradas e bloqueie perfis suspeitos ou fraudulentos.
          </p>
        </div>

        <label className="relative flex items-center max-w-md">
          <Search className="w-4 h-4 text-[#647C72] absolute left-4" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar trabalhador por nome, e-mail ou cidade"
            className="w-full min-h-[46px] pl-11 pr-4 rounded-full bg-white shadow-app-card border border-transparent text-sm focus:outline-none focus:border-[#16A34A]"
          />
        </label>

        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#647C72]">
              Nenhum trabalhador registrado no Firestore ainda.
            </p>
          ) : (
            filtered.map((worker) => (
              <div key={worker.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#0A291F] text-sm">
                      {worker.name}{' '}
                      <span
                        className={`ml-1 text-xs font-semibold ${
                          worker.status === 'blocked' ? 'text-red-700' : 'text-[#16A34A]'
                        }`}
                      >
                        · {worker.status === 'blocked' ? 'Bloqueado' : 'Ativo'}
                      </span>
                    </p>
                    <p className="text-xs text-[#647C72] mt-0.5">
                      {worker.email} · {worker.city}
                      {worker.phone ? ` · ${worker.phone}` : ''}
                    </p>
                    {worker.status === 'blocked' && worker.blockReason && (
                      <p className="text-xs text-red-700 mt-1">Motivo: {worker.blockReason}</p>
                    )}
                  </div>
                  {worker.status === 'blocked' ? (
                    <button
                      type="button"
                      onClick={() => onWorkerStatus(worker.id, 'active', '')}
                      className="min-h-[40px] px-4 rounded-full bg-[#DCFCE7] text-[#0B3D2E] text-xs font-bold cursor-pointer self-start sm:self-auto"
                    >
                      Desbloquear conta
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setBlockingTarget({ type: 'worker', id: worker.id });
                        setBlockReason('');
                      }}
                      className="min-h-[40px] px-4 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Bloquear
                    </button>
                  )}
                </div>

                {blockingTarget?.type === 'worker' && blockingTarget.id === worker.id && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#EDF3F0]">
                    <input
                      type="text"
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      placeholder="Motivo do bloqueio (ex: conta fraudulenta)"
                      className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await onWorkerStatus(
                          worker.id,
                          'blocked',
                          blockReason.trim() || 'Bloqueado pelo proprietário',
                        );
                        setBlockingTarget(null);
                      }}
                      className="min-h-[38px] px-4 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirmar bloqueio
                    </button>
                    <button
                      type="button"
                      onClick={() => setBlockingTarget(null)}
                      className="min-h-[38px] px-3 rounded-lg border border-[#DCE7E1] text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (section === 'companies') {
    const filtered = companies.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q),
    );
    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0A291F]">
            Gerenciamento de Empresas
          </h2>
          <p className="text-sm text-[#415A50]">
            Supervisione empresas anunciantes e bloqueie contas suspeitas.
          </p>
        </div>

        <label className="relative flex items-center max-w-md">
          <Search className="w-4 h-4 text-[#647C72] absolute left-4" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar empresa por nome, e-mail ou cidade"
            className="w-full min-h-[46px] pl-11 pr-4 rounded-full bg-white shadow-app-card border border-transparent text-sm focus:outline-none focus:border-[#16A34A]"
          />
        </label>

        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#647C72]">
              Nenhuma empresa cadastrada na coleção <strong>empresas</strong> do Firestore ainda.
            </p>
          ) : (
            filtered.map((company) => {
              const createdDate = company.createdAt
                ? new Date(company.createdAt).toLocaleDateString('pt-BR')
                : 'Não informada';
              return (
                <div key={company.id} className="p-4 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="font-semibold text-[#0A291F] text-sm">
                        {company.name}{' '}
                        <span
                          className={`ml-1 text-xs font-semibold ${
                            company.status === 'blocked' ? 'text-red-700' : 'text-[#16A34A]'
                          }`}
                        >
                          · {company.status === 'blocked' ? 'Bloqueada' : 'Ativa'}
                        </span>
                      </p>
                      <p className="text-xs text-[#415A50]">
                        <strong>E-mail:</strong> {company.email} · <strong>Telefone:</strong>{' '}
                        {company.whatsapp}
                      </p>
                      <p className="text-xs text-[#647C72]">
                        <strong>Cidade:</strong> {company.city}
                        {company.state ? ` - ${company.state}` : ''}
                        {company.neighborhood ? ` (${company.neighborhood})` : ''} ·{' '}
                        <strong>CNPJ:</strong> {company.cnpj ? company.cnpj : 'Não informado'} ·{' '}
                        <span className="tabular-nums">
                          <strong>Cadastro:</strong> {createdDate}
                        </span>
                      </p>
                      {company.sector && (
                        <p className="text-xs text-[#647C72]">
                          <strong>Ramo:</strong> {company.sector}
                        </p>
                      )}
                      {company.status === 'blocked' && company.blockReason && (
                        <p className="text-xs text-red-700 mt-1">Motivo: {company.blockReason}</p>
                      )}
                    </div>
                  {company.status === 'blocked' ? (
                    <button
                      type="button"
                      onClick={() => onCompanyStatus(company.id, 'active', '')}
                      className="min-h-[40px] px-4 rounded-full bg-[#DCFCE7] text-[#0B3D2E] text-xs font-bold cursor-pointer self-start sm:self-auto"
                    >
                      Reativar empresa
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setBlockingTarget({ type: 'company', id: company.id });
                        setBlockReason('');
                      }}
                      className="min-h-[40px] px-4 rounded-full border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Bloquear
                    </button>
                  )}
                </div>

                {blockingTarget?.type === 'company' && blockingTarget.id === company.id && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#EDF3F0]">
                    <input
                      type="text"
                      value={blockReason}
                      onChange={(e) => setBlockReason(e.target.value)}
                      placeholder="Motivo do bloqueio (ex: vagas enganosas)"
                      className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await onCompanyStatus(
                          company.id,
                          'blocked',
                          blockReason.trim() || 'Bloqueada pelo proprietário',
                        );
                        setBlockingTarget(null);
                      }}
                      className="min-h-[38px] px-4 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirmar bloqueio
                    </button>
                    <button
                      type="button"
                      onClick={() => setBlockingTarget(null)}
                      className="min-h-[38px] px-3 rounded-lg border border-[#DCE7E1] text-xs cursor-pointer"
                    >
                      Cancelar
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
  }

  if (section === 'jobs') {
    const filtered = jobs.filter((job) => {
      if (jobFilter !== 'all' && job.status !== jobFilter) return false;
      if (
        q &&
        !`${job.title} ${job.companyName} ${job.city} ${job.neighborhood}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });

    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0A291F]">
            Aprovação, Edição e Remoção de Vagas
          </h2>
          <p className="text-sm text-[#415A50]">
            Modere anúncios publicados antes e depois de aparecerem no aplicativo.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <label className="relative flex items-center max-w-md">
            <Search className="w-4 h-4 text-[#647C72] absolute left-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar vaga, empresa ou bairro"
              className="w-full min-h-[46px] pl-11 pr-4 rounded-full bg-white shadow-app-card border border-transparent text-sm focus:outline-none focus:border-[#16A34A]"
            />
          </label>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {(['pending', 'all', 'approved', 'rejected', 'closed', 'paused'] as const).map((status) => {
              const count = status === 'all' ? jobs.length : jobs.filter((j) => j.status === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setJobFilter(status)}
                  className={`min-h-[40px] px-4 rounded-full text-xs font-bold shrink-0 cursor-pointer tabular-nums transition-all ${
                    jobFilter === status
                      ? 'bg-[#0B3D2E] text-white shadow-sm'
                      : 'bg-white text-[#415A50] shadow-app-card'
                  }`}
                >
                  {status === 'all' ? `Todas (${count})` : `${JOB_STATUS_META[status].filterLabel} (${count})`}
                </button>
              );
            })}
          </div>
        </div>

        {editingJob && (
          <div className="bg-white rounded-3xl shadow-app-card border border-[#86EFAC] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#0A291F]">
                Editando: {editingJob.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="p-1.5 text-[#647C72] hover:text-[#0A291F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                value={editingJob.title}
                onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                placeholder="Título"
                className="min-h-[40px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-sm"
              />
              <input
                type="text"
                value={editingJob.salary || ''}
                onChange={(e) => setEditingJob({ ...editingJob, salary: e.target.value })}
                placeholder="Salário"
                className="min-h-[40px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-sm"
              />
              <input
                type="text"
                value={editingJob.city}
                onChange={(e) => setEditingJob({ ...editingJob, city: e.target.value })}
                placeholder="Cidade"
                className="min-h-[40px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-sm"
              />
              <input
                type="text"
                value={editingJob.neighborhood}
                onChange={(e) => setEditingJob({ ...editingJob, neighborhood: e.target.value })}
                placeholder="Bairro"
                className="min-h-[40px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={editingJob.description || ''}
              onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
              placeholder="Descrição"
              className="w-full p-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-sm"
            />
            <button
              type="button"
              onClick={async () => {
                await onSaveJob(editingJob);
                setEditingJob(null);
              }}
              className="min-h-[40px] px-5 rounded-lg bg-[#16A34A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Salvar alterações
            </button>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#647C72]">
              Nenhuma vaga encontrada neste filtro.
            </p>
          ) : (
            filtered.map((job) => (
              <div key={job.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs text-[#647C72] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className={`font-semibold ${JOB_STATUS_META[job.status].cls}`}>
                        {JOB_STATUS_META[job.status].label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={job.isDemo ? 'text-amber-700 font-semibold' : 'text-[#0B3D2E] font-semibold'}>
                        {job.isDemo ? 'Demonstração' : 'Real'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getCategoryLabel(job.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{job.publishedAt}</span>
                    </p>
                    <h3 className="font-display text-base font-bold text-[#0A291F] truncate">
                      {job.title}
                    </h3>
                    <p className="text-xs text-[#415A50]">
                      Empresa: <strong>{job.companyName}</strong> · Cidade: {job.neighborhood},{' '}
                      {job.city}{job.state ? ` - ${job.state}` : ''} · Salário:{' '}
                      <strong className="tabular-nums">{job.salary || 'A combinar'}</strong>
                    </p>
                    <p className="text-xs text-[#415A50] inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#16A34A]" />
                      Telefone de contato: <strong>{job.whatsapp || 'Não informado'}</strong>
                    </p>
                    {job.description && (
                      <p className="text-xs text-[#415A50] bg-[#F6F9F7] border border-[#EDF3F0] rounded-xl p-2.5 mt-1 leading-relaxed">
                        <strong className="text-[#0A291F]">Descrição:</strong> {job.description}
                      </p>
                    )}
                    <p className="text-xs text-[#647C72] inline-flex items-center gap-1 tabular-nums">
                      <CalendarCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                      Última confirmação: {formatConfirmationDate(job.lastConfirmedAt)}
                    </p>
                    {job.status === 'rejected' && job.rejectionReason && (
                      <p className="text-xs text-red-700 mt-1">
                        Motivo da rejeição: {job.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {job.status !== 'approved' && (
                      <button
                        type="button"
                        onClick={() => onJobStatus(job.id, 'approved')}
                        className="min-h-[40px] px-4 rounded-full bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        APROVAR
                      </button>
                    )}
                    {job.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingJobId(job.id);
                          setRejectionReason(job.rejectionReason || '');
                        }}
                        className="min-h-[40px] px-4 rounded-full border border-red-200 text-red-700 hover:bg-red-50 active:scale-[0.98] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <XCircle className="w-4 h-4" />
                        REJEITAR
                      </button>
                    )}
                    {job.status !== 'closed' && (
                      <button
                        type="button"
                        onClick={() => onJobStatus(job.id, 'closed')}
                        className="min-h-[40px] px-4 rounded-full border border-[#DCE7E1] text-xs font-bold text-[#415A50] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Pause className="w-3.5 h-3.5" />
                        Encerrar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingJob(job)}
                      className="min-h-[40px] px-4 rounded-full border border-[#DCE7E1] text-xs font-bold text-[#0B3D2E] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>
                    {confirmDeleteId === job.id ? (
                      <button
                        type="button"
                        onClick={async () => {
                          await onDeleteJob(job.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[40px] px-4 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Confirmar exclusão
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(job.id)}
                        aria-label="Excluir vaga"
                        className="min-h-[40px] min-w-[40px] rounded-full border border-[#DCE7E1] text-[#647C72] hover:text-red-700 hover:border-red-200 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {rejectingJobId === job.id && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#EDF3F0]">
                    <input
                      type="text"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Motivo da rejeição (ex: empresa não identificada ou anúncio suspeito)"
                      className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-xs"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        await onJobStatus(
                          job.id,
                          'rejected',
                          rejectionReason.trim() || 'Rejeitada pela moderação de autenticidade.',
                        );
                        setRejectingJobId(null);
                        setRejectionReason('');
                      }}
                      className="min-h-[38px] px-4 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Confirmar rejeição
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRejectingJobId(null);
                        setRejectionReason('');
                      }}
                      className="min-h-[38px] px-3 rounded-lg border border-[#DCE7E1] text-xs cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (section === 'reports') {
    return (
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0A291F]">
            Denúncias de Vagas Falsas
          </h2>
          <p className="text-sm text-[#415A50]">
            Analise relatos enviados pelos usuários e remova oportunidades suspeitas imediatamente.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          {reports.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <ShieldAlert className="w-8 h-8 text-[#16A34A] mx-auto" strokeWidth={1.6} />
              <p className="text-sm font-semibold text-[#0A291F]">
                Nenhuma denúncia pendente
              </p>
              <p className="text-xs text-[#647C72]">
                Quando um usuário denunciar uma vaga pelo aplicativo, o relato aparecerá aqui com segurança.
              </p>
            </div>
          ) : (
            reports.map((report) => (
              <div key={report.id} className="p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div>
                    <p className="text-xs">
                      <span className={`font-semibold ${REPORT_STATUS_META[report.status].cls}`}>
                        {REPORT_STATUS_META[report.status].label}
                      </span>{' '}
                      · <span className="text-[#647C72] tabular-nums">{report.createdAt.slice(0, 10)}</span>
                    </p>
                    <h3 className="font-display text-base font-bold text-[#0A291F] mt-0.5">
                      {report.jobTitle}
                    </h3>
                    <p className="text-xs text-[#415A50]">
                      Empresa: {report.companyName || 'Não informada'} · Motivo:{' '}
                      <strong>{report.reason}</strong>
                    </p>
                    {report.details && (
                      <p className="text-xs text-[#415A50] mt-1 bg-[#F6F9F7] p-2.5 rounded-lg">
                        {report.details}
                      </p>
                    )}
                    {report.reporterContact && (
                      <p className="text-xs text-[#647C72] mt-1">
                        Contato do denunciante: {report.reporterContact}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#EDF3F0]">
                  <input
                    type="text"
                    value={reportNote[report.id] ?? report.adminNote ?? ''}
                    onChange={(e) =>
                      setReportNote((prev) => ({ ...prev, [report.id]: e.target.value }))
                    }
                    placeholder="Nota interna da moderação..."
                    className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#F6F9F7] border border-[#DCE7E1] text-xs"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onReportStatus(report.id, 'resolved', reportNote[report.id] ?? report.adminNote ?? '')
                      }
                      className="min-h-[38px] px-3 rounded-lg bg-[#16A34A] text-white text-xs font-semibold cursor-pointer"
                    >
                      Resolver
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onReportStatus(report.id, 'dismissed', reportNote[report.id] ?? report.adminNote ?? '')
                      }
                      className="min-h-[38px] px-3 rounded-lg border border-[#DCE7E1] text-[#415A50] text-xs font-semibold cursor-pointer"
                    >
                      Descartar
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onJobStatus(report.jobId, 'rejected', `Rejeitada após denúncia: ${report.reason}`)
                      }
                      className="min-h-[38px] px-3 rounded-lg border border-red-200 text-red-700 text-xs font-semibold cursor-pointer"
                    >
                      Rejeitar vaga
                    </button>
                    <button
                      type="button"
                      onClick={() => onJobStatus(report.jobId, 'closed')}
                      className="min-h-[38px] px-3 rounded-lg border border-[#DCE7E1] text-[#415A50] text-xs font-semibold cursor-pointer"
                    >
                      Encerrar vaga
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Blocked accounts unified view
  const blockedWorkers = workers.filter((w) => w.status === 'blocked');
  const blockedCompanies = companies.filter((c) => c.status === 'blocked');

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0A291F]">
          Contas Bloqueadas
        </h2>
        <p className="text-sm text-[#415A50]">
          Central antifraude com todos os trabalhadores e empresas suspensos.
        </p>
      </div>

      {blockedWorkers.length === 0 && blockedCompanies.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-app-card p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-[#0A291F]">Nenhuma conta bloqueada</p>
          <p className="text-xs text-[#647C72]">
            Quando você bloquear uma conta nas abas Trabalhadores ou Empresas, ela ficará listada aqui.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-app-card divide-y divide-[#EDF3F0] overflow-hidden">
          {blockedWorkers.map((w) => (
            <div key={w.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0A291F]">
                  {w.name} <span className="text-xs text-red-700">· Trabalhador bloqueado</span>
                </p>
                <p className="text-xs text-[#647C72]">
                  {w.email} · {w.blockReason || 'Sem motivo registrado'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onWorkerStatus(w.id, 'active', '')}
                className="min-h-[38px] px-3.5 rounded-lg bg-[#ECFDF3] text-[#0B3D2E] text-xs font-semibold cursor-pointer"
              >
                Reativar
              </button>
            </div>
          ))}
          {blockedCompanies.map((c) => (
            <div key={c.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#0A291F]">
                  {c.name} <span className="text-xs text-red-700">· Empresa bloqueada</span>
                </p>
                <p className="text-xs text-[#647C72]">
                  {c.email} · {c.blockReason || 'Sem motivo registrado'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onCompanyStatus(c.id, 'active', '')}
                className="min-h-[38px] px-3.5 rounded-lg bg-[#ECFDF3] text-[#0B3D2E] text-xs font-semibold cursor-pointer"
              >
                Reativar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
