import React from 'react';
import {
  Check,
  CheckCircle2,
  Heart,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { Job } from '../types';
import {
  formatConfirmationDate,
  formatPhoneDisplay,
  formatWhatsAppUrl,
  getCategoryLabel,
  JOB_STATUS_LABELS,
} from '../data/seedData';
import { useApp } from '../context/AppContext';

interface JobCardProps {
  job: Job;
}

export const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const { isFavorite, toggleFavorite, navigate, recordWhatsAppApplication, currentWorker } = useApp();
  const fav = isFavorite(job.id);
  const isVerifiedReal = !job.isDemo && job.status === 'approved';
  const whatsappUrl =
    isVerifiedReal && job.whatsapp
      ? formatWhatsAppUrl(job.whatsapp, job.title, job.companyName, currentWorker?.name)
      : '';
  const phoneDisplay = formatPhoneDisplay(job.whatsapp);
  const telDigits = job.whatsapp.replace(/\D/g, '');
  const telHref = telDigits
    ? `tel:+${telDigits.startsWith('55') ? telDigits : `55${telDigits}`}`
    : '';
  const visibleRequirements = job.requirements.slice(0, 2);
  const extraReqCount = Math.max(0, job.requirements.length - visibleRequirements.length);

  const initials = job.companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'VM';

  return (
    <article
      className={`group rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-all duration-200 shadow-app-card hover:shadow-app-card-hover ${
        job.isDemo ? 'bg-[#FBFCFB]' : 'bg-white'
      }`}
    >
      <div className="space-y-3">
        {/* Card header with native company monogram avatar + favorite action */}
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate('job-detail', { jobId: job.id })}
            aria-label={`Abrir vaga ${job.title}`}
            className={`w-11 h-11 rounded-2xl font-display text-sm font-extrabold flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-transform ${
              job.isDemo
                ? 'bg-amber-100 text-amber-800'
                : 'bg-[#ECFDF3] text-[#0B3D2E]'
            }`}
          >
            {initials}
          </button>

          <button
            type="button"
            onClick={() => navigate('job-detail', { jobId: job.id })}
            className="text-left flex-1 min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] rounded"
          >
            <p
              className={`text-[11px] font-semibold mb-0.5 truncate inline-flex items-center gap-1 ${
                job.isDemo
                  ? 'text-amber-700'
                  : isVerifiedReal
                    ? 'text-[#16A34A]'
                    : 'text-[#647C72]'
              }`}
            >
              {job.isDemo ? (
                <>
                  <Info className="w-3 h-3 shrink-0" />
                  <span>Demonstração · Não real</span>
                </>
              ) : isVerifiedReal ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {job.sponsored ? 'Destaque · ' : ''}Verificada · {getCategoryLabel(job.category)}
                  </span>
                </>
              ) : (
                <span>
                  {JOB_STATUS_LABELS[job.status]} · {getCategoryLabel(job.category)}
                </span>
              )}
            </p>
            <h3 className="font-display text-[17px] font-bold text-[#0A291F] group-hover:text-[#0B3D2E] leading-snug line-clamp-2">
              {job.title}
            </h3>
            <p className="text-xs font-medium text-[#415A50] mt-0.5 truncate">
              {job.companyName}
            </p>
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(job.id)}
            aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            aria-pressed={fav}
            className={`min-h-[42px] min-w-[42px] -mr-1.5 -mt-1 flex items-center justify-center rounded-full shrink-0 transition-all active:scale-90 cursor-pointer ${
              fav
                ? 'text-[#16A34A] bg-[#ECFDF3]'
                : 'text-[#647C72] hover:text-[#0B3D2E] hover:bg-[#F3F7F4]'
            }`}
          >
            <Heart className="w-5 h-5" fill={fav ? 'currentColor' : 'none'} strokeWidth={2} />
          </button>
        </div>

        {/* Unboxed metadata row */}
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#647C72]">
          <span className="inline-flex items-center gap-1 font-medium text-[#415A50]">
            <MapPin className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
            {job.neighborhood}, {job.city} ({job.state})
          </span>
          <span aria-hidden="true">·</span>
          <span>{job.workModel}</span>
          {job.noExperience && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#0B3D2E] font-semibold">Sem experiência</span>
            </>
          )}
        </div>

        {/* Salary highlight */}
        <div className="flex items-baseline justify-between gap-2 pt-2.5 border-t border-[#EEF4F0]">
          <span className="font-display text-lg font-extrabold text-[#0B3D2E] tabular-nums">
            {job.salary}
          </span>
          <span className="text-xs font-semibold text-[#415A50] whitespace-nowrap">
            {job.contractType}
          </span>
        </div>

        {/* Compact requirements preview */}
        {visibleRequirements.length > 0 && (
          <ul className="space-y-1">
            {visibleRequirements.map((req, idx) => (
              <li key={idx} className="flex items-start gap-1.5 text-xs text-[#415A50] leading-snug">
                <Check className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span className="line-clamp-1">{req}</span>
              </li>
            ))}
            {extraReqCount > 0 && (
              <li className="pl-5">
                <button
                  type="button"
                  onClick={() => navigate('job-detail', { jobId: job.id })}
                  className="text-[11px] font-semibold text-[#16A34A] hover:underline cursor-pointer"
                >
                  + {extraReqCount} {extraReqCount === 1 ? 'requisito' : 'requisitos'}
                </button>
              </li>
            )}
          </ul>
        )}

        {/* Confirmation + direct phone */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EEF4F0] text-[11px] text-[#647C72]">
          <span className="inline-flex items-center gap-1 tabular-nums">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
            {formatConfirmationDate(job.lastConfirmedAt)}
          </span>
          {isVerifiedReal && telHref ? (
            <a
              href={telHref}
              className="inline-flex items-center gap-1 font-semibold text-[#0B3D2E] hover:text-[#16A34A] tabular-nums"
            >
              <Phone className="w-3 h-3 shrink-0" strokeWidth={2.2} />
              <span>{phoneDisplay}</span>
            </a>
          ) : (
            <span className="font-medium">
              {job.isDemo ? 'Somente exemplo' : 'Contato indisponível'}
            </span>
          )}
        </div>
      </div>

      {/* Rounded native Android CTA buttons */}
      <div className="flex items-center gap-2 pt-0.5">
        {isVerifiedReal && whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => recordWhatsAppApplication(job)}
            className="flex-1 min-h-[44px] px-4 py-2 bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white text-sm font-bold rounded-full flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={2.3} />
            <span>WhatsApp</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => navigate('job-detail', { jobId: job.id })}
            className="flex-1 min-h-[44px] px-4 py-2 bg-amber-50 hover:bg-amber-100 active:scale-[0.98] text-amber-900 text-sm font-bold rounded-full flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer"
          >
            <Info className="w-4 h-4 shrink-0" />
            <span>{job.isDemo ? 'Ver exemplo' : JOB_STATUS_LABELS[job.status]}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => navigate('job-detail', { jobId: job.id })}
          className="min-h-[44px] px-5 py-2 bg-[#ECFDF3] hover:bg-[#DCFCE7] active:scale-[0.98] text-[#0B3D2E] text-sm font-bold rounded-full transition-all whitespace-nowrap cursor-pointer"
        >
          Ver vaga
        </button>
      </div>
    </article>
  );
};
