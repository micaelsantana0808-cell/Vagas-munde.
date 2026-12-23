import React, { useState } from 'react';
import { Heart, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JobCard } from './JobCard';

export const FavoritesView: React.FC = () => {
  const { jobs, favorites, clearFavorites, navigate } = useApp();
  const [confirmClear, setConfirmClear] = useState(false);

  const favoriteJobs = favorites
    .map((id) => jobs.find((j) => j.id === id))
    .filter((j): j is NonNullable<typeof j> => Boolean(j));

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-6 md:pb-12 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-[#16A34A] hidden md:block">Salvas para ver depois</p>
          <h1 className="hidden md:block font-display text-3xl font-extrabold text-[#0A291F]">
            Vagas favoritas
          </h1>
          <p className="text-sm text-[#415A50] tabular-nums">
            {favoriteJobs.length}{' '}
            {favoriteJobs.length === 1 ? 'vaga salva' : 'vagas salvas'} neste aparelho
          </p>
        </div>

        {favoriteJobs.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    clearFavorites();
                    setConfirmClear(false);
                  }}
                  className="min-h-[42px] px-4 py-2 bg-[#0B3D2E] text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Confirmar limpeza
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[42px] px-4 py-2 bg-white border border-[#DCE7E1] text-[#415A50] text-xs font-semibold rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[42px] px-4 py-2 bg-white hover:bg-[#F6F9F7] border border-[#DCE7E1] text-[#415A50] text-xs font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Limpar lista
              </button>
            )}
          </div>
        )}
      </div>

      {favoriteJobs.length === 0 ? (
        <div className="bg-white rounded-3xl shadow-app-card p-8 md:p-14 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#ECFDF3] text-[#16A34A] flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7" strokeWidth={1.9} />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A291F]">
            Você ainda não favoritou nenhuma vaga
          </h2>
          <p className="text-sm text-[#415A50] max-w-md mx-auto leading-relaxed">
            Toque no coração em qualquer vaga para guardá-la aqui e comparar antes de chamar no WhatsApp.
          </p>
          <div className="pt-1 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="min-h-[46px] px-6 bg-[#0B3D2E] hover:bg-[#11513D] active:scale-95 text-white text-sm font-bold rounded-full cursor-pointer transition-all"
            >
              Explorar vagas
            </button>
            <button
              type="button"
              onClick={() => navigate('no-experience')}
              className="min-h-[46px] px-6 bg-[#ECFDF3] hover:bg-[#DCFCE7] active:scale-95 text-[#0B3D2E] text-sm font-bold rounded-full cursor-pointer transition-all"
            >
              Sem experiência
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {favoriteJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
};
