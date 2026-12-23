import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, MapPin, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APP_IMAGES, getCategoryLabel, normalizeText } from '../data/seedData';
import { BrandImage } from './BrandImage';
import { JobCard } from './JobCard';

export const NoExperienceView: React.FC = () => {
  const { verifiedJobs, demoJobs, showToast } = useApp();
  const [roleQuery, setRoleQuery] = useState('');
  const [cityQuery, setCityQuery] = useState('');
  const [neighborhoodQuery, setNeighborhoodQuery] = useState('');
  const [showDemo, setShowDemo] = useState(true);
  const listRef = useRef<HTMLDivElement | null>(null);

  const filterList = (source: typeof verifiedJobs) => {
    const r = normalizeText(roleQuery);
    const c = normalizeText(cityQuery);
    const nb = normalizeText(neighborhoodQuery);
    return source.filter((job) => {
      if (!job.noExperience) return false;
      if (c && !normalizeText(job.city).includes(c)) return false;
      if (nb && !normalizeText(job.neighborhood).includes(nb)) return false;
      if (r) {
        const haystack = normalizeText(
          `${job.title} ${getCategoryLabel(job.category)} ${job.companyName} ${job.description}`,
        );
        if (!haystack.includes(r)) return false;
      }
      return true;
    });
  };

  const matchingJobs = useMemo(
    () => filterList(verifiedJobs),
    [verifiedJobs, roleQuery, cityQuery, neighborhoodQuery],
  );
  const matchingDemoJobs = useMemo(
    () => filterList(demoJobs),
    [demoJobs, roleQuery, cityQuery, neighborhoodQuery],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const count = matchingJobs.length;
    showToast(
      count === 0
        ? 'Nenhuma vaga verificada sem experiência encontrada.'
        : count === 1
          ? '1 vaga verificada sem experiência encontrada.'
          : `${count} vagas verificadas sem experiência encontradas.`,
    );
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-10 pb-8 space-y-6">
      {/* Editorial hero split */}
      <div className="bg-[#0B3D2E] text-white rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-app-card">
        <div className="lg:col-span-7 p-5 sm:p-8 lg:p-12 flex flex-col justify-center space-y-3">
          <p className="text-xs font-semibold text-[#86EFAC]">Primeiro emprego · Somente verificadas</p>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
            Vagas para pessoas sem experiência
          </h1>
          <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
            Empresas identificadas e aprovadas pela moderação que valorizam sua vontade de aprender desde o primeiro dia.
          </p>
          <div className="pt-1 text-xs sm:text-sm text-[#86EFAC] font-semibold tabular-nums">
            {matchingJobs.length}{' '}
            {matchingJobs.length === 1
              ? 'oportunidade verificada disponível'
              : 'oportunidades verificadas disponíveis'}
          </div>
        </div>
        <div className="hidden lg:block lg:col-span-5 min-h-[240px]">
          <BrandImage
            src={APP_IMAGES.noExperience}
            alt="Jovem trabalhadora recebendo orientação no primeiro emprego"
            className="w-full h-full object-cover"
            fallbackTitle="Sem Experiência"
          />
        </div>
      </div>

      {/* Profession, city and neighborhood filter */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl shadow-app-card p-4 space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <label className="md:col-span-4 relative flex items-center">
            <span className="sr-only">Filtrar por profissão</span>
            <Search className="w-4 h-4 text-[#647C72] absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={roleQuery}
              onChange={(e) => setRoleQuery(e.target.value)}
              placeholder="Profissão (ex: Atendente, Caixa)"
              className="w-full min-h-[48px] pl-11 pr-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </label>
          <label className="md:col-span-3 relative flex items-center">
            <span className="sr-only">Filtrar por cidade</span>
            <MapPin className="w-4 h-4 text-[#647C72] absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder="Cidade (ex: São Paulo)"
              className="w-full min-h-[48px] pl-11 pr-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </label>
          <label className="md:col-span-3 relative flex items-center">
            <span className="sr-only">Filtrar por bairro</span>
            <input
              type="text"
              value={neighborhoodQuery}
              onChange={(e) => setNeighborhoodQuery(e.target.value)}
              placeholder="Bairro (ex: Savassi)"
              className="w-full min-h-[48px] px-4 rounded-2xl bg-[#F3F7F4] border border-transparent text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:border-[#16A34A] focus:bg-white"
            />
          </label>
          <div className="md:col-span-2">
            <button
              type="submit"
              className="w-full min-h-[48px] px-5 rounded-full bg-[#0B3D2E] hover:bg-[#11513D] active:scale-[0.98] text-white text-sm font-bold transition-all cursor-pointer whitespace-nowrap"
            >
              Buscar vagas
            </button>
          </div>
        </div>
        {(roleQuery || cityQuery || neighborhoodQuery) && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setRoleQuery('');
                setCityQuery('');
                setNeighborhoodQuery('');
              }}
              className="text-xs font-semibold text-[#415A50] hover:text-[#0B3D2E] cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </form>

      {/* Verified jobs list */}
      <div ref={listRef} className="space-y-4 scroll-mt-20">
        <div>
          <p className="text-xs font-semibold text-[#16A34A]">Aprovadas pela moderação</p>
          <h2 className="font-display text-2xl font-bold text-[#0A291F]">
            Oportunidades verificadas sem experiência
          </h2>
        </div>

        {matchingJobs.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-app-card p-8 sm:p-10 text-center space-y-2">
            <h3 className="font-display text-lg font-bold text-[#0A291F]">
              Nenhuma vaga verificada sem experiência no momento
            </h3>
            <p className="text-sm text-[#415A50] max-w-md mx-auto">
              Somente oportunidades reais aprovadas são exibidas aqui. Veja abaixo alguns exemplos de demonstração do formato das vagas.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>

      {/* Clearly separated demo examples */}
      {matchingDemoJobs.length > 0 && (
        <section className="space-y-4 pt-5 border-t border-amber-200/80">
          <div className="rounded-3xl bg-amber-50 border border-amber-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-base font-bold text-amber-950">
                  Vagas de demonstração ({matchingDemoJobs.length})
                </h2>
                <p className="text-xs sm:text-sm text-amber-900">
                  Estes registros são apenas exemplos ilustrativos para primeiro emprego e não representam vagas reais.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDemo((prev) => !prev)}
              className="min-h-[40px] px-4 py-2 rounded-full border border-amber-300 bg-white text-amber-900 text-xs font-bold cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              {showDemo ? 'Ocultar exemplos' : 'Mostrar exemplos'}
            </button>
          </div>

          {showDemo && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {matchingDemoJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Helpful tips row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#DCE7E1]">
        <div className="space-y-1.5">
          <h2 className="font-display text-base font-bold text-[#0A291F]">
            01. Apresente-se com clareza
          </h2>
          <p className="text-sm text-[#415A50] leading-relaxed">
            Ao chamar no WhatsApp, diga seu nome, seu bairro e em qual horário você pode trabalhar.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="font-display text-base font-bold text-[#0A291F]">
            02. Destaque sua disposição
          </h2>
          <p className="text-sm text-[#415A50] leading-relaxed">
            Pontualidade, respeito ao cliente e facilidade para trabalhar em equipe contam muito no primeiro emprego.
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="font-display text-base font-bold text-[#0A291F]">
            03. Complete seu perfil
          </h2>
          <p className="text-sm text-[#415A50] leading-relaxed">
            Mantenha suas habilidades e telefone atualizados para agilizar suas candidaturas no aplicativo.
          </p>
        </div>
      </section>
    </div>
  );
};
