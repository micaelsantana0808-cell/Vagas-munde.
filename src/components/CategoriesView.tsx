import React, { useRef, useState } from 'react';
import { AlertTriangle, GraduationCap, MapPin, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAZILIAN_CITIES, CATEGORIES, getCategoryLabel } from '../data/seedData';
import { CategoryIcon } from './CategoryIcon';
import { JobCard } from './JobCard';

export const CategoriesView: React.FC = () => {
  const { verifiedJobs, filteredJobs, filteredDemoJobs, filters, updateFilters, resetFilters } =
    useApp();
  const listRef = useRef<HTMLElement | null>(null);
  const [showDemo, setShowDemo] = useState(true);

  const countByCategory = (catId: string) =>
    verifiedJobs.filter((job) => job.category === catId).length;

  const availableCities = Array.from(
    new Set([...BRAZILIAN_CITIES, ...verifiedJobs.map((j) => j.city)]),
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const hasActiveFilter =
    Boolean(filters.query) ||
    Boolean(filters.city) ||
    Boolean(filters.neighborhood) ||
    filters.category !== 'todas' ||
    filters.onlyNoExperience;

  const selectCategory = (catId: typeof filters.category) => {
    updateFilters({ category: catId });
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-6 md:pb-12 space-y-6">
      {/* Modern native Search panel */}
      <section className="bg-white rounded-3xl shadow-app-card p-4 sm:p-6 space-y-3.5">
        <div className="hidden md:block mb-1">
          <h1 className="font-display text-2xl font-extrabold text-[#0A291F]">
            Buscar vagas
          </h1>
          <p className="text-sm text-[#647C72]">
            Pesquise por cargo, cidade, bairro ou explore por área de atuação.
          </p>
        </div>

        <label className="relative flex items-center">
          <Search
            className="w-5 h-5 text-[#16A34A] absolute left-4 pointer-events-none"
            strokeWidth={2.3}
          />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => updateFilters({ query: e.target.value })}
            placeholder="Cargo, profissão ou empresa"
            className="w-full min-h-[50px] pl-12 pr-10 rounded-full bg-[#F3F7F4] text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/40 focus:bg-white transition-all"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => updateFilters({ query: '' })}
              aria-label="Limpar busca"
              className="absolute right-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#647C72] hover:bg-[#DCE7E1]/50 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="relative flex items-center">
            <MapPin className="w-4 h-4 text-[#647C72] absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              list="search-cities-list"
              value={filters.city}
              onChange={(e) => updateFilters({ city: e.target.value })}
              placeholder="Cidade"
              className="w-full min-h-[46px] pl-10 pr-3.5 rounded-2xl bg-[#F3F7F4] text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/40 focus:bg-white transition-all"
            />
            <datalist id="search-cities-list">
              {availableCities.map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </label>
          <input
            type="text"
            value={filters.neighborhood}
            onChange={(e) => updateFilters({ neighborhood: e.target.value })}
            placeholder="Bairro (ex: Centro, Pinheiros)"
            className="w-full min-h-[46px] px-4 rounded-2xl bg-[#F3F7F4] text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:ring-2 focus:ring-[#16A34A]/40 focus:bg-white transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => updateFilters({ onlyNoExperience: !filters.onlyNoExperience })}
            aria-pressed={filters.onlyNoExperience}
            className={`min-h-[40px] px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
              filters.onlyNoExperience
                ? 'bg-[#16A34A] text-white'
                : 'bg-[#ECFDF3] text-[#0B3D2E]'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>
              {filters.onlyNoExperience ? 'Só sem experiência' : 'Aceita sem experiência'}
            </span>
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[40px] px-3.5 rounded-full text-xs font-bold text-[#415A50] hover:text-[#0B3D2E] inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Limpar filtros
            </button>
          )}
        </div>
      </section>

      {/* Modern category tile grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base md:text-lg font-bold text-[#0A291F]">
            Explorar por área
          </h2>
          {filters.category !== 'todas' && (
            <button
              type="button"
              onClick={() => updateFilters({ category: 'todas' })}
              className="text-xs font-bold text-[#16A34A] cursor-pointer"
            >
              Mostrar todas
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => {
            const count = countByCategory(cat.id);
            const active = filters.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategory(active ? 'todas' : cat.id)}
                className={`text-left p-4 rounded-3xl transition-all active:scale-[0.97] cursor-pointer flex flex-col justify-between gap-3 min-h-[112px] shadow-app-card ${
                  active ? 'bg-[#0B3D2E] text-white' : 'bg-white text-[#0A291F]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-white/15 text-[#86EFAC]' : 'bg-[#ECFDF3] text-[#16A34A]'
                    }`}
                  >
                    <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      active ? 'text-[#86EFAC]' : 'text-[#647C72]'
                    }`}
                  >
                    {count}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold leading-snug">{cat.label}</h3>
                  <p
                    className={`text-[11px] mt-0.5 line-clamp-1 ${
                      active ? 'text-white/75' : 'text-[#647C72]'
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Results list */}
      <section ref={listRef} className="space-y-4 scroll-mt-20">
        <div>
          <h2 className="font-display text-lg md:text-2xl font-bold text-[#0A291F]">
            {filters.category === 'todas'
              ? 'Resultados verificados'
              : getCategoryLabel(filters.category)}
          </h2>
          <p className="text-xs text-[#647C72] tabular-nums">
            {filteredJobs.length}{' '}
            {filteredJobs.length === 1 ? 'vaga verificada encontrada' : 'vagas verificadas encontradas'}
          </p>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-app-card p-8 text-center space-y-3">
            <h3 className="font-display text-base font-bold text-[#0A291F]">
              Nenhuma vaga verificada encontrada
            </h3>
            <p className="text-xs sm:text-sm text-[#415A50] max-w-md mx-auto">
              Ajuste sua pesquisa ou limpe os filtros para ver todas as oportunidades aprovadas.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[44px] px-5 bg-[#0B3D2E] text-white text-sm font-bold rounded-full cursor-pointer active:scale-95 transition-transform"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>

      {/* Clearly separated demonstration section */}
      {filteredDemoJobs.length > 0 && (
        <section className="space-y-3.5 pt-2">
          <div className="rounded-3xl bg-amber-50 p-4 flex items-center justify-between gap-3 shadow-app-card">
            <div className="flex items-start gap-2.5 min-w-0">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold text-amber-950">
                  Demonstração ({filteredDemoJobs.length})
                </h2>
                <p className="text-xs text-amber-900">
                  Exemplos ilustrativos — não são vagas reais.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDemo((prev) => !prev)}
              className="min-h-[38px] px-3.5 rounded-full bg-white text-amber-950 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              {showDemo ? 'Ocultar' : 'Ver'}
            </button>
          </div>

          {showDemo && (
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
