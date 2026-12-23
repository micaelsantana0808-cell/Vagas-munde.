import React from 'react';
import { ChevronLeft, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RouteKey } from '../types';
import { VagasMundeLogoMark } from './SplashScreen';

interface HeaderProps {
  isVerifiedAdmin?: boolean;
  onOpenAdmin?: () => void;
}

const MOBILE_PAGE_TITLES: Record<RouteKey, string> = {
  home: 'VAGAS MUNDE',
  categories: 'Buscar vagas',
  'no-experience': 'Sem experiência',
  favorites: 'Favoritos',
  'job-detail': 'Detalhes da vaga',
  'worker-auth': 'Entrar',
  'worker-profile': 'Meu perfil',
  'company-auth': 'Empresas',
  'company-dashboard': 'Painel da empresa',
  'publish-job': 'Publicar vaga',
  'account-center': 'Conta e Atendimento',
};

export const Header: React.FC<HeaderProps> = ({ isVerifiedAdmin = false, onOpenAdmin }) => {
  const { route, navigate, goBack, currentWorker, currentCompany, favorites, editingJobId } =
    useApp();
  const isRegularUserLoggedIn = Boolean(currentWorker || currentCompany);
  const showVerifiedAdminButton = isVerifiedAdmin && !isRegularUserLoggedIn && Boolean(onOpenAdmin);
  const showAdminLoginButton = !isVerifiedAdmin && !isRegularUserLoggedIn && Boolean(onOpenAdmin);

  const isHome = route === 'home';
  const showMobileBack =
    route === 'job-detail' ||
    route === 'publish-job' ||
    route === 'no-experience';

  const handlePrimaryAction = () => {
    if (currentCompany) {
      navigate('publish-job');
    } else if (currentWorker) {
      navigate('worker-profile');
    } else {
      navigate('worker-auth');
    }
  };

  const primaryLabel = currentCompany
    ? 'Publicar Vaga'
    : currentWorker
      ? currentWorker.name.split(' ')[0]
      : 'Entrar';

  const mobileTitle =
    route === 'publish-job' && editingJobId ? 'Editar vaga' : MOBILE_PAGE_TITLES[route];

  const navItems: { label: string; route: RouteKey }[] = [
    { label: 'Início', route: 'home' },
    { label: 'Buscar', route: 'categories' },
    { label: 'Sem Experiência', route: 'no-experience' },
    { label: favorites.length > 0 ? `Favoritos (${favorites.length})` : 'Favoritos', route: 'favorites' },
    { label: 'Empresas', route: currentCompany ? 'company-dashboard' : 'company-auth' },
    { label: 'Conta e Ajuda', route: 'account-center' },
  ];

  const isNavActive = (itemRoute: RouteKey) => {
    if (itemRoute === 'home') return route === 'home' || route === 'job-detail';
    if (itemRoute === 'company-dashboard' || itemRoute === 'company-auth') {
      return route === 'company-dashboard' || route === 'company-auth' || route === 'publish-job';
    }
    return route === itemRoute;
  };

  return (
    <header
      className={`sticky top-0 z-30 pt-safe transition-colors duration-200 ${
        isHome
          ? 'bg-[#0B3D2E] md:bg-white/95 md:backdrop-blur-md md:border-b md:border-[#DCE7E1]'
          : 'bg-white/95 backdrop-blur-md border-b border-[#E6EFEA]'
      }`}
    >
      <div className="max-w-7xl mx-auto h-[54px] md:h-16 px-3.5 sm:px-4 md:px-8 flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
        {/* Zone 1: Brand mark (desktop & mobile home) or native Android back + title (mobile subpages) */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          {showMobileBack && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Voltar"
              className="md:hidden min-h-[42px] min-w-[42px] -ml-2 flex items-center justify-center rounded-full text-[#0B3D2E] hover:bg-[#ECFDF3] active:scale-95 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={2.3} />
            </button>
          )}

          {/* Mobile title / brand */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="md:hidden flex items-center gap-2 min-w-0 cursor-pointer"
          >
            {isHome ? (
              <>
                <VagasMundeLogoMark className="w-7 h-7 shrink-0" />
                <span className="font-display text-[17px] font-extrabold tracking-tight text-white whitespace-nowrap">
                  VAGAS MUNDE
                </span>
              </>
            ) : (
              <span className="font-display text-[17px] font-bold tracking-tight text-[#0A291F] truncate">
                {mobileTitle}
              </span>
            )}
          </button>

          {/* Desktop brand wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="hidden md:flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-[#0B3D2E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16A34A] rounded"
          >
            <VagasMundeLogoMark className="w-8 h-8 shrink-0" />
            <span>VAGAS MUNDE</span>
          </button>
        </div>

        {/* Zone 2: Desktop single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#415A50]"
        >
          {navItems.map((item) => {
            const active = isNavActive(item.route);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#0B3D2E] ${
                  active ? 'text-[#0B3D2E] font-semibold' : ''
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[21px] h-[2.5px] bg-[#16A34A] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Admin access button (hidden for workers/companies) + primary action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {showVerifiedAdminButton && (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Abrir Central do Proprietário"
              className={`min-h-[36px] md:min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs md:text-sm font-semibold rounded-full inline-flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                isHome
                  ? 'bg-[#22C55E]/20 text-[#DCFCE7] border border-[#4ADE80]/40 md:bg-[#ECFDF3] md:text-[#0B3D2E] md:border-[#86EFAC]'
                  : 'bg-[#ECFDF3] hover:bg-[#DCFCE7] text-[#0B3D2E] border border-[#86EFAC]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Central</span>
            </button>
          )}
          {showAdminLoginButton && (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Acesso do administrador"
              className={`min-h-[36px] md:min-h-[40px] px-2.5 sm:px-3 py-1.5 text-xs md:text-sm font-semibold rounded-full inline-flex items-center gap-1 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
                isHome
                  ? 'bg-white/10 text-white/90 border border-white/20 md:bg-[#F3F7F4] md:text-[#415A50] md:border-[#DCE7E1]'
                  : 'bg-[#F3F7F4] hover:bg-[#ECFDF3] text-[#415A50] hover:text-[#0B3D2E] border border-[#DCE7E1]'
              }`}
            >
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Adm</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePrimaryAction}
            className={`min-h-[36px] md:min-h-[40px] px-3.5 sm:px-4 py-1.5 text-xs md:text-sm font-bold rounded-full transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer max-w-[125px] sm:max-w-[150px] truncate ${
              isHome
                ? 'bg-[#22C55E] text-[#062118] hover:bg-[#4ADE80] md:bg-[#0B3D2E] md:text-white md:hover:bg-[#11513D]'
                : 'bg-[#0B3D2E] hover:bg-[#11513D] text-white'
            }`}
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </header>
  );
};
