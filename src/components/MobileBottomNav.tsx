import React from 'react';
import { Building2, Heart, Home, Search, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RouteKey } from '../types';

export const MobileBottomNav: React.FC = () => {
  const { route, navigate, favorites, currentCompany } = useApp();

  const items: {
    key: string;
    label: string;
    target: RouteKey;
    icon: (active: boolean) => React.ReactNode;
    active: boolean;
    badge?: number;
  }[] = [
    {
      key: 'home',
      label: 'Início',
      target: 'home',
      icon: (active) => (
        <Home
          className="w-[21px] h-[21px]"
          strokeWidth={active ? 2.4 : 1.9}
        />
      ),
      active: route === 'home' || route === 'job-detail' || route === 'no-experience',
    },
    {
      key: 'search',
      label: 'Buscar',
      target: 'categories',
      icon: (active) => (
        <Search
          className="w-[21px] h-[21px]"
          strokeWidth={active ? 2.5 : 1.9}
        />
      ),
      active: route === 'categories',
    },
    {
      key: 'favorites',
      label: 'Favoritos',
      target: 'favorites',
      icon: (active) => (
        <Heart
          className="w-[21px] h-[21px]"
          strokeWidth={active ? 2.3 : 1.9}
          fill={active ? 'currentColor' : 'none'}
        />
      ),
      active: route === 'favorites',
      badge: favorites.length,
    },
    {
      key: 'companies',
      label: 'Empresas',
      target: currentCompany ? 'company-dashboard' : 'company-auth',
      icon: (active) => (
        <Building2
          className="w-[21px] h-[21px]"
          strokeWidth={active ? 2.4 : 1.9}
        />
      ),
      active: route === 'company-auth' || route === 'company-dashboard' || route === 'publish-job',
    },
    {
      key: 'account',
      label: 'Conta',
      target: 'account-center',
      icon: (active) => (
        <User
          className="w-[21px] h-[21px]"
          strokeWidth={active ? 2.4 : 1.9}
        />
      ),
      active: route === 'account-center' || route === 'worker-profile' || route === 'worker-auth',
    },
  ];

  return (
    <nav
      aria-label="Navegação principal do aplicativo"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-[#E6EFEA] shadow-app-nav pb-safe px-safe"
    >
      <div className="grid grid-cols-5 h-[64px] items-center px-1">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => navigate(item.target)}
            aria-current={item.active ? 'page' : undefined}
            className="relative flex flex-col items-center justify-center min-h-[48px] h-full px-0.5 cursor-pointer active:scale-95 transition-transform duration-150"
          >
            <span
              className={`relative flex items-center justify-center w-14 h-8 rounded-full transition-colors duration-200 ${
                item.active
                  ? 'bg-[#DCFCE7] text-[#0B3D2E]'
                  : 'bg-transparent text-[#647C72]'
              }`}
            >
              {item.icon(item.active)}
              {item.badge && item.badge > 0 ? (
                <span className="absolute -top-0.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#16A34A] text-white text-[10px] font-bold flex items-center justify-center tabular-nums leading-none ring-2 ring-white">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              ) : null}
            </span>
            <span
              className={`text-[10.5px] leading-none mt-1 whitespace-nowrap tracking-tight transition-colors ${
                item.active ? 'font-bold text-[#0B3D2E]' : 'font-medium text-[#647C72]'
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};
