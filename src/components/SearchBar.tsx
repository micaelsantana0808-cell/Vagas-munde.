import React from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAZILIAN_CITIES, normalizeText, PROFESSION_SUGGESTIONS } from '../data/seedData';

interface SearchBarProps {
  onSearchSubmit?: () => void;
  showNoExperienceToggle?: boolean;
  variant?: 'hero' | 'compact';
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearchSubmit,
  showNoExperienceToggle = true,
  variant = 'hero',
}) => {
  const { filters, updateFilters, resetFilters, activeJobs, filteredJobs, showToast } = useApp();

  const availableCities = Array.from(
    new Set([...BRAZILIAN_CITIES, ...activeJobs.map((j) => j.city)]),
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const availableNeighborhoods = Array.from(
    new Set(
      activeJobs
        .filter((j) => !filters.city || normalizeText(j.city).includes(normalizeText(filters.city)))
        .map((j) => j.neighborhood),
    ),
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const availableProfessions = Array.from(
    new Set([...PROFESSION_SUGGESTIONS, ...activeJobs.map((j) => j.title)]),
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const hasActiveFilter =
    Boolean(filters.query) ||
    Boolean(filters.city) ||
    Boolean(filters.neighborhood) ||
    filters.category !== 'todas' ||
    filters.onlyNoExperience;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const count = filteredJobs.length;
    showToast(
      count === 0
        ? 'Nenhuma vaga encontrada com esses filtros.'
        : count === 1
          ? '1 vaga encontrada.'
          : `${count} vagas encontradas.`,
    );
    if (onSearchSubmit) onSearchSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`bg-white rounded-2xl border border-[#DCE7E1] ${
        variant === 'hero' ? 'p-4 md:p-5 shadow-sm' : 'p-4'
      }`}
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        {/* Profissão ou cargo */}
        <label className="md:col-span-4 relative flex items-center">
          <span className="sr-only">Buscar por profissão, cargo ou empresa</span>
          <Search
            className="w-4 h-4 text-[#647C72] absolute left-3.5 pointer-events-none"
            strokeWidth={2}
          />
          <input
            type="text"
            list="vagas-munde-professions"
            value={filters.query}
            onChange={(e) => updateFilters({ query: e.target.value })}
            placeholder="Profissão, cargo ou empresa"
            className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:border-[#16A34A] focus:bg-white transition-colors"
          />
          <datalist id="vagas-munde-professions">
            {availableProfessions.map((prof) => (
              <option key={prof} value={prof} />
            ))}
          </datalist>
        </label>

        {/* Cidade */}
        <label className="md:col-span-3 relative flex items-center">
          <span className="sr-only">Cidade</span>
          <MapPin
            className="w-4 h-4 text-[#647C72] absolute left-3.5 pointer-events-none"
            strokeWidth={2}
          />
          <input
            type="text"
            list="vagas-munde-cities"
            value={filters.city}
            onChange={(e) => updateFilters({ city: e.target.value })}
            placeholder="Cidade"
            className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:border-[#16A34A] focus:bg-white transition-colors"
          />
          <datalist id="vagas-munde-cities">
            {availableCities.map((city) => (
              <option key={city} value={city} />
            ))}
          </datalist>
        </label>

        {/* Bairro */}
        <label className="md:col-span-3 relative flex items-center">
          <span className="sr-only">Bairro</span>
          <input
            type="text"
            list="vagas-munde-neighborhoods"
            value={filters.neighborhood}
            onChange={(e) => updateFilters({ neighborhood: e.target.value })}
            placeholder="Bairro (ex: Pinheiros)"
            className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F6F9F7] border border-[#DCE7E1] text-sm text-[#0A291F] placeholder:text-[#647C72] focus:outline-none focus:border-[#16A34A] focus:bg-white transition-colors"
          />
          <datalist id="vagas-munde-neighborhoods">
            {availableNeighborhoods.map((nb) => (
              <option key={nb} value={nb} />
            ))}
          </datalist>
        </label>

        {/* Submit */}
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full min-h-[46px] px-4 bg-[#0B3D2E] hover:bg-[#11513D] text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            Buscar vagas
          </button>
        </div>
      </div>

      {(showNoExperienceToggle || hasActiveFilter) && (
        <div className="mt-3 pt-3 border-t border-[#EDF3F0] flex flex-wrap items-center justify-between gap-3">
          {showNoExperienceToggle ? (
            <button
              type="button"
              onClick={() => updateFilters({ onlyNoExperience: !filters.onlyNoExperience })}
              aria-pressed={filters.onlyNoExperience}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                filters.onlyNoExperience
                  ? 'bg-[#0B3D2E] text-white border-[#0B3D2E]'
                  : 'bg-[#ECFDF3] text-[#0B3D2E] border-[#BBF7D0] hover:bg-[#DCFCE7]'
              }`}
            >
              {filters.onlyNoExperience ? 'Exibindo apenas sem experiência' : 'Filtrar sem experiência'}
            </button>
          ) : (
            <span />
          )}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[38px] px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#415A50] hover:text-[#0B3D2E] cursor-pointer whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              Limpar filtros
            </button>
          )}
        </div>
      )}
    </form>
  );
};
