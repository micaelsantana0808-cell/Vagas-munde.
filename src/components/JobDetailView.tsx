import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Flag,
  Heart,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  formatConfirmationDate,
  formatPhoneDisplay,
  formatRelativeDate,
  formatWhatsAppUrl,
  getCategoryLabel,
  JOB_STATUS_LABELS,
} from '../data/seedData';
import { submitJobReport } from '../lib/adminService';
import { JobCard } from './JobCard';

export const JobDetailView: React.FC = () => {
  const {
    selectedJob,
    goBack,
    verifiedJobs,
    isFavorite,
    toggleFavorite,
    recordWhatsAppApplication,
    currentWorker,
    showToast,
  } = useApp();

  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('Vaga falsa ou golpe');
  const [reportDetails, setReportDetails] = useState('');
  const [reportContact, setReportContact] = useState('');
  const [sendingReport, setSendingReport] = useState(false);
  const [reportSent, setReportSent] = useState(false);

  if (!selectedJob) {
    return (
      <div className="max-w-xl mx-auto px-4 md:px-8 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0A291F]">Vaga não encontrada</h1>
        <p className="text-sm text-[#415A50]">
          Esta oportunidade pode ter sido removida ou encerrada pela empresa.
        </p>
        <button
          type="button"
          onClick={goBack}
          className="min-h-[46px] px-6 bg-[#0B3D2E] text-white text-sm font-bold rounded-full cursor-pointer"
        >
          Voltar para as vagas
        </button>
      </div>
    );
  }

  const fav = isFavorite(selectedJob.id);
  const isVerifiedReal = !selectedJob.isDemo && selectedJob.status === 'approved';
  const whatsappUrl =
    isVerifiedReal && selectedJob.whatsapp
      ? formatWhatsAppUrl(
          selectedJob.whatsapp,
          selectedJob.title,
          selectedJob.companyName,
          currentWorker?.name,
        )
      : '';
  const telDigits = selectedJob.whatsapp.replace(/\D/g, '');
  const telHref = telDigits
    ? `tel:+${telDigits.startsWith('55') ? telDigits : `55${telDigits}`}`
    : '';

  const initials = selectedJob.companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'VM';

  const relatedJobs = verifiedJobs
    .filter(
      (j) =>
        j.id !== selectedJob.id &&
        (j.category === selectedJob.category || j.city === selectedJob.city),
    )
    .slice(0, 3);

  const handleShare = async () => {
    const label = selectedJob.isDemo ? '[Exemplo de demonstração] ' : '';
    const text = `${label}Vaga de ${selectedJob.title} na empresa ${selectedJob.companyName} (${selectedJob.city} · ${selectedJob.neighborhood}) — ${selectedJob.salary} no VAGAS MUNDE.`;
    if (navigator.share) {
      try {
        await navigator.share({ title: selectedJob.title, text });
        return;
      } catch {
        // User canceled share
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        showToast('Resumo da vaga copiado!');
        return;
      } catch {
        // Clipboard unavailable
      }
    }
    showToast('Use o botão compartilhar do seu navegador.');
  };

  return (
    <div
      className={`max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 ${
        isVerifiedReal && whatsappUrl ? 'pb-24 md:pb-12' : 'pb-8 md:pb-12'
      }`}
    >
      <button
        type="button"
        onClick={goBack}
        className="hidden md:inline-flex items-center gap-1.5 text-sm font-semibold text-[#415A50] hover:text-[#0B3D2E] mb-5 cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
        Voltar para resultados
      </button>

      {/* Authenticity Banner */}
      {selectedJob.isDemo ? (
        <div className="mb-4 p-4 rounded-3xl bg-amber-50 flex items-start gap-3 text-sm text-amber-950 shadow-app-card">
          <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
          <div>
            <p className="font-bold text-sm">Vaga de demonstração — não real</p>
            <p className="text-xs text-amber-900 mt-0.5 leading-relaxed">
              Exemplo ilustrativo do formato de publicação no VAGAS MUNDE.
            </p>
          </div>
        </div>
      ) : isVerifiedReal ? (
        <div className="mb-4 px-4 py-3 rounded-3xl bg-[#ECFDF3] flex items-center gap-3 text-xs sm:text-sm text-[#0B3D2E]">
          <ShieldCheck className="w-5 h-5 shrink-0 text-[#16A34A]" />
          <div className="min-w-0">
            <p className="font-bold">Vaga verificada e aprovada</p>
            <p className="text-[11px] sm:text-xs text-[#415A50] tabular-nums">
              Confirmada pela empresa em {formatConfirmationDate(selectedJob.lastConfirmedAt)}
            </p>
          </div>
        </div>
      ) : (
        <div className="mb-4 px-4 py-3 rounded-3xl bg-white shadow-app-card flex items-center gap-3 text-xs sm:text-sm text-[#0A291F]">
          <Info className="w-5 h-5 shrink-0 text-[#647C72]" />
          <div>
            <p className="font-bold">Status: {JOB_STATUS_LABELS[selectedJob.status]}</p>
            <p className="text-xs text-[#647C72]">
              Não está disponível publicamente neste momento.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Header summary card */}
          <div className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-13 h-13 rounded-2xl bg-[#ECFDF3] text-[#0B3D2E] font-display text-base font-extrabold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold text-[#16A34A]">
                    {getCategoryLabel(selectedJob.category)}
                    {selectedJob.noExperience ? ' · Sem experiência' : ''}
                  </p>
                  <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#0A291F] leading-tight">
                    {selectedJob.title}
                  </h1>
                  <p className="text-sm font-medium text-[#415A50] flex items-center gap-1.5 truncate">
                    <Building2 className="w-4 h-4 text-[#647C72] shrink-0" />
                    <strong className="text-[#0A291F] truncate">{selectedJob.companyName}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleFavorite(selectedJob.id)}
                  aria-label={fav ? 'Remover dos favoritos' : 'Favoritar vaga'}
                  className={`min-h-[42px] min-w-[42px] rounded-full flex items-center justify-center transition-all active:scale-90 cursor-pointer ${
                    fav
                      ? 'bg-[#ECFDF3] text-[#16A34A]'
                      : 'bg-[#F3F7F4] text-[#415A50] hover:text-[#0B3D2E]'
                  }`}
                >
                  <Heart className="w-5 h-5" fill={fav ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Compartilhar vaga"
                  className="min-h-[42px] min-w-[42px] rounded-full bg-[#F3F7F4] text-[#415A50] hover:text-[#0B3D2E] flex items-center justify-center transition-all active:scale-90 cursor-pointer"
                >
                  <Share2 className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Key info mini grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-[#ECFDF3] p-3.5 col-span-2 sm:col-span-1">
                <p className="text-[11px] font-medium text-[#415A50]">Salário</p>
                <p className="font-display text-lg font-extrabold text-[#0B3D2E] tabular-nums mt-0.5">
                  {selectedJob.salary}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F3F7F4] p-3.5">
                <p className="text-[11px] font-medium text-[#647C72]">Contratação</p>
                <p className="text-sm font-bold text-[#0A291F] mt-0.5">
                  {selectedJob.contractType} · {selectedJob.workModel}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F3F7F4] p-3.5">
                <p className="text-[11px] font-medium text-[#647C72]">Local</p>
                <p className="text-sm font-bold text-[#0A291F] mt-0.5 truncate">
                  {selectedJob.neighborhood}, {selectedJob.city}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#415A50] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#16A34A]" />
                {selectedJob.schedule}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#16A34A]" />
                {selectedJob.city} - {selectedJob.state}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-4 h-4 text-[#647C72]" />
                {formatRelativeDate(selectedJob.publishedAt)}
              </span>
            </div>
          </div>

          {/* Description */}
          <section className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-2.5">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0A291F]">
              Sobre a oportunidade
            </h2>
            <p className="text-sm sm:text-base text-[#415A50] leading-relaxed whitespace-pre-line">
              {selectedJob.description}
            </p>
          </section>

          {/* Requirements */}
          {selectedJob.requirements.length > 0 && (
            <section className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-3">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#0A291F]">
                Requisitos
              </h2>
              <ul className="space-y-2">
                {selectedJob.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-[#415A50]">
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Benefits */}
          {selectedJob.benefits.length > 0 && (
            <section className="bg-white rounded-3xl shadow-app-card p-5 sm:p-7 space-y-3">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#0A291F]">
                Benefícios
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedJob.benefits.map((ben, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2.5 text-sm text-[#0A291F] bg-[#F3F7F4] px-3.5 py-2.5 rounded-2xl"
                  >
                    <Check className="w-4 h-4 text-[#16A34A] shrink-0" strokeWidth={2.5} />
                    <span>{ben}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Side action & safety card */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl shadow-app-card p-5 sm:p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0A291F]">
              {selectedJob.isDemo
                ? 'Exemplo ilustrativo'
                : isVerifiedReal
                  ? 'Candidatar-se agora'
                  : 'Candidatura indisponível'}
            </h2>

            {isVerifiedReal && whatsappUrl ? (
              <div className="space-y-2.5">
                <p className="text-xs sm:text-sm text-[#415A50] leading-relaxed">
                  Converse diretamente com <strong>{selectedJob.companyName}</strong>.
                </p>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => recordWhatsAppApplication(selectedJob)}
                  className="w-full min-h-[50px] px-5 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white font-bold text-sm rounded-full flex items-center justify-center gap-2 transition-all"
                >
                  <MessageCircle className="w-5 h-5" strokeWidth={2.3} />
                  <span>Candidatar-se pelo WhatsApp</span>
                </a>

                {telHref && (
                  <a
                    href={telHref}
                    className="w-full min-h-[46px] px-5 bg-[#ECFDF3] hover:bg-[#DCFCE7] active:scale-[0.98] text-[#0B3D2E] font-bold text-sm rounded-full flex items-center justify-center gap-2 tabular-nums transition-all"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Ligar: {formatPhoneDisplay(selectedJob.whatsapp)}</span>
                  </a>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#415A50] leading-relaxed">
                {selectedJob.isDemo
                  ? 'Somente vagas aprovadas e verificadas exibem contato direto.'
                  : `Status atual: "${JOB_STATUS_LABELS[selectedJob.status]}".`}
              </p>
            )}

            <div className="pt-3 border-t border-[#EEF4F0] space-y-2.5 text-xs text-[#415A50]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <p>
                  <strong className="text-[#0A291F]">Dica:</strong> nunca pague taxas para entrevistas ou envio de currículo.
                </p>
              </div>

              {reportSent ? (
                <p className="text-xs font-semibold text-[#16A34A]">
                  Denúncia enviada para análise.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowReportForm((prev) => !prev)}
                  className="min-h-[38px] inline-flex items-center gap-1.5 text-xs font-bold text-red-700 hover:underline cursor-pointer"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Denunciar vaga suspeita
                </button>
              )}

              {showReportForm && !reportSent && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setSendingReport(true);
                    try {
                      await submitJobReport({
                        jobId: selectedJob.id,
                        jobTitle: selectedJob.title,
                        companyName: selectedJob.companyName,
                        reason: reportReason,
                        details: reportDetails.trim(),
                        reporterContact: reportContact.trim() || currentWorker?.email || '',
                      });
                      setReportSent(true);
                      setShowReportForm(false);
                      showToast('Denúncia registrada com sucesso.');
                    } catch {
                      showToast('Não foi possível enviar a denúncia agora.');
                    } finally {
                      setSendingReport(false);
                    }
                  }}
                  className="space-y-2.5 pt-1"
                >
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F3F7F4] text-xs focus:outline-none focus:ring-2 focus:ring-red-300"
                  >
                    <option value="Vaga falsa ou golpe">Vaga falsa ou golpe</option>
                    <option value="Cobrança de taxa indevida">Cobrança de taxa indevida</option>
                    <option value="Uso indevido de nome de empresa">
                      Uso indevido de nome de empresa
                    </option>
                    <option value="Salário ou informações enganosas">
                      Salário ou informações enganosas
                    </option>
                    <option value="Vaga já encerrada">Vaga já encerrada</option>
                  </select>
                  <textarea
                    rows={2}
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    placeholder="Descreva o ocorrido (opcional)"
                    className="w-full p-3 rounded-2xl bg-[#F3F7F4] text-xs focus:outline-none focus:ring-2 focus:ring-red-300"
                  />
                  <input
                    type="text"
                    value={reportContact}
                    onChange={(e) => setReportContact(e.target.value)}
                    placeholder="Seu e-mail ou WhatsApp (opcional)"
                    className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[#F3F7F4] text-xs focus:outline-none focus:ring-2 focus:ring-red-300"
                  />
                  <button
                    type="submit"
                    disabled={sendingReport}
                    className="w-full min-h-[44px] rounded-full bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                  >
                    {sendingReport ? 'Enviando...' : 'Enviar denúncia'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </aside>
      </div>

      {relatedJobs.length > 0 && (
        <section className="mt-8 space-y-3.5">
          <h2 className="font-display text-lg md:text-xl font-bold text-[#0A291F]">
            Outras vagas parecidas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {relatedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile sticky thumb-zone CTA pinned cleanly above bottom nav */}
      {isVerifiedReal && whatsappUrl && (
        <div className="md:hidden fixed bottom-[calc(64px+max(0.5rem,env(safe-area-inset-bottom)))] left-0 right-0 z-30 px-4 py-2.5 bg-gradient-to-t from-[#F3F7F4] via-[#F3F7F4]/95 to-transparent">
          <div className="flex items-center gap-2">
            {telHref && (
              <a
                href={telHref}
                aria-label="Ligar para empresa"
                className="min-h-[50px] min-w-[50px] rounded-full bg-white text-[#0B3D2E] shadow-app-card-hover flex items-center justify-center shrink-0 active:scale-95 transition-transform"
              >
                <Phone className="w-5 h-5" />
              </a>
            )}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => recordWhatsAppApplication(selectedJob)}
              className="flex-1 min-h-[50px] px-5 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white font-bold text-sm rounded-full flex items-center justify-center gap-2 shadow-app-card-hover transition-all"
            >
              <MessageCircle className="w-5 h-5" strokeWidth={2.3} />
              <span>Candidatar-se pelo WhatsApp</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
