import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  GraduationCap,
  Info,
  Search,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORIES } from '../data/seedData';
import { CategoryIcon } from './CategoryIcon';
import { SearchBar } from './SearchBar';
import { JobCard } from './JobCard';

export const HomeView: React.FC = () => {
  const {
    verifiedJobs,
    filteredJobs,
    filteredDemoJobs,
    demoJobs,
    filters,
    updateFilters,
    resetFilters,
    navigate,
    currentCompany,
    currentWorker,
  } = useApp();

  const [showDemoExamples, setShowDemoExamples] = useState(true);
  const resultsRef = useRef<HTMLElement | null>(null);

  const verifiedNoExpCount = verifiedJobs.filter((j) => j.noExperience).length;
  const cityCount = new Set(verifiedJobs.map((j) => j.city)).size;

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const greeting = currentCompany
    ? `Olá, ${currentCompany.name.split(' ')[0]}`
    : currentWorker
      ? `Olá, ${currentWorker.name.split(' ')[0]}`
      : 'Encontre sua vaga';

  return (
    <div className="space-y-5 md:space-y-10 pb-6 md:pb-12">
      {/* Compact native Android dark-green curved top app header */}
      <section className="bg-[#0B3D2E] text-white rounded-b-[28px] md:rounded-none shadow-app-card md:shadow-none">
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-2 pb-6 md:pt-10 md:pb-12 space-y-4 md:space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#86EFAC] inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Vagas verificadas no seu bairro</span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-tight text-white">
                {greeting}
              </h1>
            </div>

            {/* Compact real-count KPI pills on desktop */}
            <div className="hidden md:flex items-center gap-6 text-right">
              <div>
                <p className="font-display text-2xl font-bold text-white tabular-nums">
                  {verifiedJobs.length}
                </p>
                <p className="text-xs text-white/75">Verificadas</p>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div>
                <p className="font-display text-2xl font-bold text-[#86EFAC] tabular-nums">
                  {verifiedNoExpCount}
                </p>
                <p className="text-xs text-white/75">Sem experiência</p>
              </div>
              <div className="h-8 w-px bg-white/15" />
              <div>
                <p className="font-display text-2xl font-bold text-white tabular-nums">
                  {cityCount}
                </p>
                <p className="text-xs text-white/75">Cidades</p>
              </div>
            </div>
          </div>

          {/* Mobile: tappable native search field launching modern Buscar screen */}
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="md:hidden w-full min-h-[50px] px-4 rounded-full bg-white text-[#647C72] shadow-lg flex items-center justify-between gap-3 cursor-pointer active:scale-[0.985] transition-transform"
          >
            <span className="flex items-center gap-2.5 text-sm truncate">
              <Search className="w-4.5 h-4.5 text-[#16A34A] shrink-0" strokeWidth={2.4} />
              <span className="truncate">
                {filters.query || filters.city
                  ? [filters.query, filters.city].filter(Boolean).join(' · ')
                  : 'Cargo, empresa ou bairro...'}
              </span>
            </span>
            <span className="w-8 h-8 rounded-full bg-[#ECFDF3] text-[#0B3D2E] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </span>
          </button>

          {/* Desktop: full inline search bar */}
          <div className="hidden md:block">
            <SearchBar onSearchSubmit={scrollToResults} variant="hero" />
          </div>

          {/* Mobile compact real counts */}
          <div className="md:hidden grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="rounded-2xl bg-white/10 py-2 px-1">
              <p className="font-display text-lg font-extrabold text-white leading-tight tabular-nums">
                {verifiedJobs.length}
              </p>
              <p className="text-[11px] text-white/80 mt-0.5">Verificadas</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('no-experience')}
              className="rounded-2xl bg-white/10 py-2 px-1 active:scale-95 transition-transform cursor-pointer"
            >
              <p className="font-display text-lg font-extrabold text-[#86EFAC] leading-tight tabular-nums">
                {verifiedNoExpCount}
              </p>
              <p className="text-[11px] text-white/80 mt-0.5">1º emprego</p>
            </button>
            <div className="rounded-2xl bg-white/10 py-2 px-1">
              <p className="font-display text-lg font-extrabold text-white leading-tight tabular-nums">
                {cityCount}
              </p>
              <p className="text-[11px] text-white/80 mt-0.5">Cidades</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick horizontal filter chips (native Android style) */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base md:text-lg font-bold text-[#0A291F]">
            Categorias
          </h2>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="text-xs md:text-sm font-bold text-[#16A34A] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            Ver todas
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
          <button
            type="button"
            onClick={() => updateFilters({ category: 'todas', onlyNoExperience: false })}
            className={`min-h-[40px] px-4 rounded-full text-xs md:text-sm font-bold whitespace-nowrap shrink-0 transition-all active:scale-95 cursor-pointer shadow-app-card ${
              filters.category === 'todas' && !filters.onlyNoExperience
                ? 'bg-[#0B3D2E] text-white'
                : 'bg-white text-[#415A50]'
            }`}
          >
            Todas
          </button>
          <button
            type="button"
            onClick={() => updateFilters({ onlyNoExperience: !filters.onlyNoExperience })}
            className={`min-h-[40px] px-4 rounded-full text-xs md:text-sm font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-app-card ${
              filters.onlyNoExperience
                ? 'bg-[#16A34A] text-white'
                : 'bg-white text-[#0B3D2E]'
            }`}
          >
            <GraduationCap className="w-4 h-4 shrink-0" />
            <span>Sem experiência</span>
          </button>
          {CATEGORIES.slice(0, 7).map((cat) => {
            const active = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateFilters({ category: active ? 'todas' : cat.id })}
                className={`min-h-[40px] px-4 rounded-full text-xs md:text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-app-card ${
                  active ? 'bg-[#0B3D2E] text-white' : 'bg-white text-[#415A50]'
                }`}
              >
                <CategoryIcon name={cat.iconName} className="w-3.5 h-3.5 shrink-0" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main VERIFIED job feed */}
      <section ref={resultsRef} className="max-w-7xl mx-auto px-4 md:px-8 scroll-mt-20 space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg md:text-2xl font-bold text-[#0A291F]">
              {filters.city
                ? `Vagas em ${filters.city}`
                : 'Vagas verificadas'}
            </h2>
            <p className="text-xs text-[#647C72] tabular-nums">
              {filteredJobs.length}{' '}
              {filteredJobs.length === 1 ? 'oportunidade real aprovada' : 'oportunidades reais aprovadas'}
            </p>
          </div>
          {(filters.category !== 'todas' || filters.onlyNoExperience || filters.city || filters.query) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[#16A34A] cursor-pointer whitespace-nowrap"
            >
              Limpar
            </button>
          )}
        </div>

        {filteredJobs.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-app-card p-7 md:p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#ECFDF3] text-[#16A34A] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#0A291F]">
              {verifiedJobs.length === 0
                ? 'Aguardando primeiras vagas aprovadas'
                : 'Nenhuma vaga com esses filtros'}
            </h3>
            <p className="text-xs sm:text-sm text-[#415A50] max-w-md mx-auto leading-relaxed">
              {verifiedJobs.length === 0
                ? 'Exibimos apenas vagas reais aprovadas pela administração. Assim que uma empresa publicar e for aprovada, aparecerá aqui.'
                : 'Tente mudar a categoria, cidade ou limpar os filtros.'}
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => navigate(currentCompany ? 'publish-job' : 'company-auth')}
                className="min-h-[44px] px-5 bg-[#16A34A] hover:bg-[#15803D] active:scale-95 text-white text-sm font-bold rounded-full cursor-pointer transition-all"
              >
                {currentCompany ? 'Publicar vaga' : 'Sou empresa'}
              </button>
              {verifiedJobs.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[44px] px-5 bg-[#ECFDF3] text-[#0B3D2E] text-sm font-bold rounded-full cursor-pointer active:scale-95 transition-all"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* Compact action cards for First Job & Companies */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 md:gap-5">
        <button
          type="button"
          onClick={() => navigate('no-experience')}
          className="text-left bg-white rounded-3xl shadow-app-card hover:shadow-app-card-hover p-5 flex items-center gap-4 cursor-pointer active:scale-[0.985] transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#ECFDF3] text-[#16A34A] flex items-center justify-center shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-base font-bold text-[#0A291F]">Primeiro emprego</p>
            <p className="text-xs text-[#647C72] mt-0.5 leading-snug">
              Veja vagas que aceitam pessoas sem experiência
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-[#16A34A] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => navigate(currentCompany ? 'publish-job' : 'company-auth')}
          className="text-left bg-[#0B3D2E] text-white rounded-3xl shadow-app-card hover:shadow-app-card-hover p-5 flex items-center gap-4 cursor-pointer active:scale-[0.985] transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#22C55E]/20 text-[#86EFAC] flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-display text-base font-bold">
              {currentCompany ? 'Publicar nova vaga' : 'Contratar pelo app'}
            </p>
            <p className="text-xs text-white/80 mt-0.5 leading-snug">
              {currentCompany
                ? 'Envie oportunidades para aprovação rápida'
                : 'Cadastre sua empresa e receba no WhatsApp'}
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-[#4ADE80] shrink-0" />
        </button>
      </section>

      {/* Clearly separated DEMONSTRATION section */}
      {demoJobs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 md:px-8 space-y-3.5">
          <div className="rounded-3xl bg-amber-50 p-4 sm:p-5 flex items-center justify-between gap-3 shadow-app-card">
            <div className="flex items-start gap-3 min-w-0">
              <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h2 className="font-display text-sm sm:text-base font-bold text-amber-950">
                  Exemplos de demonstração ({filteredDemoJobs.length})
                </h2>
                <p className="text-xs text-amber-900 mt-0.5 leading-snug">
                  Apenas ilustrativos — não são vagas reais abertas.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDemoExamples((prev) => !prev)}
              className="min-h-[38px] px-3.5 rounded-full bg-white text-amber-950 text-xs font-bold whitespace-nowrap cursor-pointer shrink-0 active:scale-95 transition-transform"
            >
              {showDemoExamples ? 'Ocultar' : 'Ver'}
            </button>
          </div>

          {showDemoExamples && filteredDemoJobs.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
              {filteredDemoJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
