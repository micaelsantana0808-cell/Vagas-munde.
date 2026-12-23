import React, { useState } from 'react';
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  Eye,
  Headphones,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatConfirmationDate,
  formatRelativeDate,
  getCategoryLabel,
  JOB_STATUS_LABELS,
} from '../data/seedData';
import { JobStatus } from '../types';

const STATUS_TEXT_CLASS: Record<JobStatus, string> = {
  approved: 'text-[#16A34A]',
  pending: 'text-amber-700',
  rejected: 'text-red-700',
  closed: 'text-[#647C72]',
};

export const CompanyDashboardView: React.FC = () => {
  const {
    currentCompany,
    jobs,
    navigate,
    confirmJobAvailability,
    closeJob,
    reopenJobForApproval,
    deleteJob,
    logout,
  } = useApp();

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!currentCompany) {
    return (
      <div className="max-w-xl mx-auto px-4 md:px-8 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0A291F]">
          Acesse o painel da sua empresa
        </h1>
        <p className="text-sm text-[#415A50]">
          Cadastre sua empresa ou faça login para publicar e gerenciar suas vagas.
        </p>
        <button
          type="button"
          onClick={() => navigate('company-auth')}
          className="min-h-[48px] px-7 py-2.5 bg-[#0B3D2E] active:scale-[0.98] text-white text-sm font-bold rounded-full cursor-pointer transition-all"
        >
          Entrar como empresa
        </button>
      </div>
    );
  }

  const companyJobs = jobs.filter((job) => job.companyId === currentCompany.id);
  const approvedCount = companyJobs.filter((j) => j.status === 'approved' && !j.isDemo).length;
  const pendingCount = companyJobs.filter((j) => j.status === 'pending').length;
  const totalClicks = companyJobs.reduce((acc, j) => acc + j.whatsappClicks, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-8 md:pb-12 space-y-5">
      {/* Header banner */}
      <section className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#ECFDF3] text-[#0B3D2E] flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.9} />
          </div>
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-bold text-[#16A34A]">Painel da empresa</p>
            <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#0A291F] truncate">
              {currentCompany.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#647C72] truncate">
              {currentCompany.sector} · {currentCompany.city} - {currentCompany.state}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('publish-job')}
            className="flex-1 sm:flex-none min-h-[46px] px-5 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-sm font-bold rounded-full inline-flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            Publicar nova vaga
          </button>
          <button
            type="button"
            onClick={() => navigate('account-center')}
            className="min-h-[46px] px-4 bg-[#DCFCE7] hover:bg-[#BBF7D0] active:scale-[0.98] text-[#0B3D2E] text-sm font-bold rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap"
          >
            <Headphones className="w-4 h-4 text-[#16A34A]" />
            Conta e Ajuda
          </button>
          <button
            type="button"
            onClick={logout}
            className="min-h-[46px] px-4 bg-[#F3F7F4] hover:bg-[#ECFDF3] active:scale-[0.98] text-[#415A50] text-sm font-bold rounded-full inline-flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>
      </section>

      {/* Metrics row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs text-[#647C72]">Vagas publicadas</p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0A291F] mt-1 tabular-nums">
            {companyJobs.length}
          </p>
        </div>
        <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs text-[#647C72]">Aprovadas</p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#16A34A] mt-1 tabular-nums">
            {approvedCount}
          </p>
        </div>
        <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs text-[#647C72]">Pendentes</p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1 tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="bg-white rounded-3xl shadow-app-card p-4 sm:p-5">
          <p className="text-[11px] sm:text-xs text-[#647C72] flex items-center gap-1">
            <MessageCircle className="w-3.5 h-3.5 text-[#16A34A]" />
            WhatsApp
          </p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B3D2E] mt-1 tabular-nums">
            {totalClicks}
          </p>
        </div>
      </div>

      {/* Authenticity guidance note */}
      <section className="rounded-2xl bg-[#ECFDF3] border border-[#BBF7D0] px-5 py-4 text-sm text-[#0B3D2E] flex items-start gap-3">
        <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Para manter o <strong>VAGAS MUNDE</strong> confiável, novas vagas ou edições entram como{' '}
          <strong>Aguardando aprovação</strong> antes de serem exibidas como oportunidades verificadas.
          Confirme periodicamente se suas vagas continuam abertas e encerre quando preencher a função.
        </p>
      </section>

      {/* Published jobs list */}
      <section className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A291F]">
          Suas vagas
        </h2>

        {companyJobs.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-app-card p-8 text-center space-y-3.5">
            <h3 className="font-display text-lg font-bold text-[#0A291F]">
              Nenhuma vaga publicada ainda
            </h3>
            <p className="text-xs sm:text-sm text-[#415A50] max-w-md mx-auto">
              Publique sua primeira vaga agora mesmo. Após aprovação do administrador, ela aparecerá como verificada.
            </p>
            <button
              type="button"
              onClick={() => navigate('publish-job')}
              className="min-h-[46px] px-6 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-sm font-bold rounded-full inline-flex items-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="w-4 h-4" />
              Publicar primeira vaga
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {companyJobs.map((job) => (
              <div key={job.id} className="bg-white rounded-3xl shadow-app-card p-5 space-y-3.5">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      <span className={`font-bold ${STATUS_TEXT_CLASS[job.status]}`}>
                        {JOB_STATUS_LABELS[job.status]}
                      </span>
                      {job.isDemo && (
                        <>
                          <span aria-hidden="true" className="text-[#DCE7E1]">·</span>
                          <span className="text-amber-700 font-semibold">Demonstração</span>
                        </>
                      )}
                      <span aria-hidden="true" className="text-[#DCE7E1]">·</span>
                      <span className="text-[#647C72]">{getCategoryLabel(job.category)}</span>
                      {job.noExperience && (
                        <>
                          <span aria-hidden="true" className="text-[#DCE7E1]">·</span>
                          <span className="text-[#0B3D2E] font-medium">Sem experiência</span>
                        </>
                      )}
                      <span aria-hidden="true" className="text-[#DCE7E1]">·</span>
                      <span className="text-[#647C72] tabular-nums">
                        {formatRelativeDate(job.publishedAt)}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#0A291F] truncate">
                      {job.title}
                    </h3>

                    <p className="text-sm text-[#415A50]">
                      Empresa responsável:{' '}
                      <span className="font-semibold text-[#0A291F]">{job.companyName}</span> ·{' '}
                      {job.neighborhood}, {job.city} - {job.state} ·{' '}
                      <span className="font-semibold text-[#0B3D2E] tabular-nums">{job.salary}</span>
                    </p>

                    <p className="text-xs text-[#647C72] inline-flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <CalendarCheck className="w-3.5 h-3.5 text-[#16A34A]" />
                        Última confirmação: {formatConfirmationDate(job.lastConfirmedAt)}
                      </span>
                      <span className="tabular-nums">
                        {job.whatsappClicks}{' '}
                        {job.whatsappClicks === 1 ? 'clique no WhatsApp' : 'cliques no WhatsApp'}
                      </span>
                    </p>

                    {job.status === 'rejected' && job.rejectionReason && (
                      <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 mt-2">
                        <strong>Motivo da rejeição:</strong> {job.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate('job-detail', { jobId: job.id })}
                      className="min-h-[42px] px-4 py-2 rounded-full border border-[#DCE7E1] bg-white hover:bg-[#F6F9F7] active:scale-[0.98] text-[#0B3D2E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Eye className="w-4 h-4" />
                      Ver
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('publish-job', { editJobId: job.id })}
                      className="min-h-[42px] px-4 py-2 rounded-full border border-[#DCE7E1] bg-white hover:bg-[#ECFDF3] active:scale-[0.98] text-[#0B3D2E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Pencil className="w-4 h-4" />
                      Editar
                    </button>

                    {(job.status === 'approved' || job.status === 'pending') && (
                      <button
                        type="button"
                        onClick={() => confirmJobAvailability(job.id)}
                        className="min-h-[42px] px-4 py-2 rounded-full bg-[#DCFCE7] hover:bg-[#BBF7D0] active:scale-[0.98] text-[#0B3D2E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <CalendarCheck className="w-4 h-4 text-[#16A34A]" />
                        Confirmar disponibilidade
                      </button>
                    )}

                    {job.status !== 'closed' ? (
                      <button
                        type="button"
                        onClick={() => closeJob(job.id)}
                        className="min-h-[42px] px-4 py-2 rounded-full border border-[#DCE7E1] bg-white hover:bg-[#F6F9F7] active:scale-[0.98] text-[#415A50] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <XCircle className="w-4 h-4" />
                        Encerrar vaga
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => reopenJobForApproval(job.id)}
                        className="min-h-[42px] px-4 py-2 rounded-full bg-[#DCFCE7] hover:bg-[#BBF7D0] active:scale-[0.98] text-[#0B3D2E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <RefreshCw className="w-4 h-4 text-[#16A34A]" />
                        Reenviar para aprovação
                      </button>
                    )}

                    {job.status === 'rejected' && (
                      <button
                        type="button"
                        onClick={() => reopenJobForApproval(job.id)}
                        className="min-h-[42px] px-4 py-2 rounded-full bg-[#DCFCE7] hover:bg-[#BBF7D0] active:scale-[0.98] text-[#0B3D2E] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <RefreshCw className="w-4 h-4 text-[#16A34A]" />
                        Reenviar para aprovação
                      </button>
                    )}

                    {confirmDeleteId === job.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            deleteJob(job.id);
                            setConfirmDeleteId(null);
                          }}
                          className="min-h-[42px] px-4 py-2 rounded-full bg-red-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Excluir mesmo
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[42px] px-4 py-2 rounded-full border border-[#DCE7E1] text-xs font-semibold text-[#415A50] cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(job.id)}
                        aria-label="Excluir vaga"
                        className="min-h-[42px] min-w-[42px] rounded-full border border-[#DCE7E1] bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-[#647C72] flex items-center justify-center cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
